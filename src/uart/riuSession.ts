import {
  RIU_PROC_PATH,
  buildBatchWriteCommands,
  buildRegisterWriteCommands,
  formatHex,
  formatRiuBankHex,
  formatRiuDumpCommand,
  formatRiuWordReadCommand,
  formatRiuWriteCommand,
  parseBankDumpOutput,
  parseWordReadOutput,
  unpackRegisterFromDump,
} from '../core/riuCodec';
import type { BankDumpMap, RegisterItem, RiuWriteCommand } from '../core/types';
import type { UartTransport } from './types';

const ANSI_RE = /\x1b\[[0-9;?]*[ -/]*[@-~]/g;

export type SessionLogFn = (
  direction: 'tx' | 'rx' | 'info' | 'warn' | 'err',
  text: string,
) => void;

type ActiveCapture = {
  beginMarker: string;
  endMarker: string;
  buffer: string;
  resolve: (captured: string) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

export class RiuSession {
  private transport: UartTransport | null = null;
  private unsubData: (() => void) | null = null;
  private unsubDisc: (() => void) | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private seq = 0;
  private activeCapture: ActiveCapture | null = null;
  private bankDumps: BankDumpMap = new Map();
  private log: SessionLogFn;
  private onUnexpectedDisconnect?: (reason?: string) => void;
  private rxObservers = new Set<(cleanChunk: string) => void>();

  constructor(
    log: SessionLogFn,
    onUnexpectedDisconnect?: (reason?: string) => void,
  ) {
    this.log = log;
    this.onUnexpectedDisconnect = onUnexpectedDisconnect;
  }

  getTransport(): UartTransport | null {
    return this.transport;
  }

  isConnected(): boolean {
    return this.transport?.isConnected() ?? false;
  }

  getBankDumps(): BankDumpMap {
    return this.bankDumps;
  }

  clearCache(): void {
    this.bankDumps.clear();
  }

  attach(transport: UartTransport): void {
    this.detach();
    this.transport = transport;
    this.unsubData = transport.onData((chunk) => this.handleIncomingChunk(chunk));
    this.unsubDisc = transport.onDisconnect((reason) => {
      if (this.activeCapture) {
        const cap = this.activeCapture;
        this.activeCapture = null;
        clearTimeout(cap.timer);
        cap.reject(new Error(reason || 'Serial connection closed'));
      }
      this.log('warn', `Serial disconnected: ${reason || 'connection closed'}`);
      this.onUnexpectedDisconnect?.(reason);
    });
  }

  detach(): void {
    if (this.activeCapture) {
      const cap = this.activeCapture;
      this.activeCapture = null;
      clearTimeout(cap.timer);
      cap.reject(new Error('Serial session closed'));
    }
    this.unsubData?.();
    this.unsubDisc?.();
    this.unsubData = null;
    this.unsubDisc = null;
    this.transport = null;
  }

  onRawRx(listener: (cleanChunk: string) => void): () => void {
    this.rxObservers.add(listener);
    return () => this.rxObservers.delete(listener);
  }

  private handleIncomingChunk(chunk: string): void {
    const clean = chunk.replace(ANSI_RE, '');
    for (const obs of this.rxObservers) {
      obs(clean);
    }
    if (this.activeCapture) {
      this.activeCapture.buffer += clean;
      const cap = this.activeCapture;
      const endRe = new RegExp(`(?:^|[\\r\\n])${cap.endMarker}(?:\\r?\\n|$)`);
      const endMatch = endRe.exec(cap.buffer);
      if (endMatch) {
        this.activeCapture = null;
        clearTimeout(cap.timer);
        const beforeEnd = cap.buffer.slice(0, endMatch.index);
        const beginRe = new RegExp(`(?:^|[\\r\\n])${cap.beginMarker}\\r?\\n`);
        const beginMatch = beginRe.exec(beforeEnd);
        const body = beginMatch
          ? beforeEnd.slice(beginMatch.index + beginMatch[0].length)
          : beforeEnd;
        cap.resolve(body);
      }
    } else {
      const trimmed = clean.replace(/\r\n/g, '\n');
      if (trimmed.trim()) {
        this.log('rx', trimmed.trimEnd());
      }
    }
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task, task);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async runFramed(shellBody: string, timeoutMs = 4000, quietRx = false): Promise<string> {
    if (!this.transport || !this.transport.isConnected()) {
      throw new Error('Please connect a serial port first');
    }
    this.seq += 1;
    const id = this.seq;
    const beginMarker = `__RIU_B_${id}__`;
    const endMarker = `__RIU_E_${id}__`;
    const beginExpr = `__RIU""_B_${id}__`;
    const endExpr = `__RIU""_E_${id}__`;
    const fullLine = `echo ${beginExpr}; ${shellBody}; echo ${endExpr}\n`;

    this.log('tx', shellBody);

    return new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.activeCapture && this.activeCapture.endMarker === endMarker) {
          this.activeCapture = null;
          reject(
            new Error(
              `Command timed out (${timeoutMs}ms): no terminal response. Verify the board is at an interactive shell prompt (e.g. console:/ #) and the baud rate is correct.`,
            ),
          );
        }
      }, timeoutMs);

      this.activeCapture = {
        beginMarker,
        endMarker,
        buffer: '',
        resolve: (body) => {
          if (!quietRx && body.trim()) {
            this.log('rx', body.trimEnd());
          }
          resolve(body);
        },
        reject,
        timer,
      };

      this.transport!.write(fullLine).catch((err) => {
        if (this.activeCapture && this.activeCapture.endMarker === endMarker) {
          this.activeCapture = null;
          clearTimeout(timer);
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      });
    });
  }

  async sendRawLine(line: string): Promise<void> {
    return this.enqueue(async () => {
      if (!this.transport || !this.transport.isConnected()) {
        throw new Error('Serial port is not connected');
      }
      this.log('tx', line);
      await this.transport.write(line.endsWith('\n') ? line : line + '\n');
    });
  }

  async sendControlChar(raw: string, logLabel?: string): Promise<void> {
    if (!this.transport || !this.transport.isConnected()) {
      throw new Error('Serial port is not connected');
    }
    if (logLabel) this.log('tx', logLabel);
    await this.transport.write(raw);
  }

  async probeBoard(): Promise<{ shellOk: boolean; riuinfoOk: boolean }> {
    return this.enqueue(async () => {
      const out = await this.runFramed(`ls ${RIU_PROC_PATH}`, 3000, false);
      const riuinfoOk = out.includes(RIU_PROC_PATH);
      return { shellOk: true, riuinfoOk };
    });
  }

  async dumpBank(bank20: number): Promise<Uint16Array> {
    return this.enqueue(async () => {
      const cmd = `${formatRiuDumpCommand(bank20)}; dmesg | tail -n 28`;
      const out = await this.runFramed(cmd, 4500, true);
      const parsed = parseBankDumpOutput(out, bank20);
      if (!parsed || parsed.rowsParsed < 1) {
        throw new Error(
          `Failed to parse Dump output for Bank ${formatRiuBankHex(bank20)} (check dmesg permissions or RIU bank addressing mode)`,
        );
      }
      this.bankDumps.set(bank20, parsed.words);
      this.log(
        'info',
        `Read Bank ${formatRiuBankHex(bank20)} (${parsed.rowsParsed * 8} words)`,
      );
      return parsed.words;
    });
  }

  async dumpBanks(
    bankList: number[],
    onProgress?: (done: number, total: number, bank20: number) => void,
  ): Promise<BankDumpMap> {
    const unique = [...new Set(bankList)].sort((a, b) => a - b);
    for (let i = 0; i < unique.length; i += 1) {
      const bank20 = unique[i];
      await this.dumpBank(bank20);
      onProgress?.(i + 1, unique.length, bank20);
    }
    return this.bankDumps;
  }

  async readWord(bank20: number, offset: number): Promise<number> {
    return this.enqueue(async () => {
      const cmd = `${formatRiuWordReadCommand(bank20, offset)}; dmesg | tail -n 8`;
      const out = await this.runFramed(cmd, 3000, true);
      const val = parseWordReadOutput(out, bank20, offset);
      if (val === null) {
        throw new Error(
          `Failed to parse WordR output for ${formatRiuBankHex(bank20)}[${formatHex(offset, 2)}]`,
        );
      }
      let words = this.bankDumps.get(bank20);
      if (!words) {
        words = new Uint16Array(128);
        this.bankDumps.set(bank20, words);
      }
      words[offset & 0x7f] = val;
      this.log(
        'rx',
        `WordR ${formatRiuBankHex(bank20)}[${formatHex(offset, 2)}] = ${formatHex(val, 4)}`,
      );
      return val;
    });
  }

  async readRegister(item: RegisterItem): Promise<number | null> {
    if (!item.addressable) return null;

    if (item.indirect && item.indirect.readSeg) {
      const ind = item.indirect;
      const rd = ind.readSeg!;
      if (ind.selector && ind.selector.segment.offset !== rd.offset) {
        const s = ind.selector.segment;
        await this.writeCommands([
          {
            kind: 'WordW',
            bank20: s.riuBank20,
            offset: s.offset,
            value: (ind.selector.index << s.lsb) & s.mask16,
            mask: s.mask16,
          },
        ]);
      }
      const raw = await this.readWord(rd.riuBank20, rd.offset);
      return (raw & rd.mask16) >>> rd.lsb;
    }

    const touchedWords = new Map<string, { bank20: number; offset: number }>();
    for (const seg of item.segments) {
      touchedWords.set(`${seg.riuBank20}:${seg.offset}`, {
        bank20: seg.riuBank20,
        offset: seg.offset,
      });
    }
    for (const w of touchedWords.values()) {
      await this.readWord(w.bank20, w.offset);
    }
    return unpackRegisterFromDump(item, this.bankDumps);
  }

  async writeCommands(cmds: RiuWriteCommand[]): Promise<void> {
    if (cmds.length === 0) return;
    return this.enqueue(async () => {
      const chunkSize = 6;
      for (let i = 0; i < cmds.length; i += chunkSize) {
        const chunk = cmds.slice(i, i + chunkSize);
        const shellBody = chunk.map((c) => formatRiuWriteCommand(c)).join('; ');
        await this.runFramed(shellBody, 3500, true);
        // Optimistically update local dump cache for modified words
        for (const c of chunk) {
          const words = this.bankDumps.get(c.bank20);
          if (!words) continue;
          if (c.kind === 'WordW') {
            words[c.offset & 0x7f] =
              ((words[c.offset & 0x7f] & ~c.mask) | (c.value & c.mask)) & 0xffff;
          } else {
            const bitMask = 1 << c.bit;
            words[c.offset & 0x7f] = c.value
              ? (words[c.offset & 0x7f] | bitMask) & 0xffff
              : words[c.offset & 0x7f] & ~bitMask;
          }
        }
      }
    });
  }

  async writeRegister(
    item: RegisterItem,
    value: number,
    autoGpoCommit = true,
  ): Promise<RiuWriteCommand[]> {
    const cmds = buildRegisterWriteCommands(item, value, { autoGpoCommit });
    await this.writeCommands(cmds);
    return cmds;
  }

  async writeBatch(
    entries: Array<{ item: RegisterItem; value: number }>,
    autoGpoCommit = true,
  ): Promise<RiuWriteCommand[]> {
    const cmds = buildBatchWriteCommands(entries, { autoGpoCommit });
    await this.writeCommands(cmds);
    return cmds;
  }
}
