import {
  DEFAULT_MT9219_RIU_CONFIG,
  MT9219_CLKDBG_MODULE_FALLBACK_PATH,
  MT9219_CLKDBG_MODULE_PATH,
  RIU_PROC_PATH,
  buildBatchWriteCommands,
  buildRegisterWriteCommands,
  computeMt9219PhysAddr,
  formatHex,
  formatRiuBankHex,
  formatRiuDumpCommand,
  formatRiuWordReadCommand,
  formatRiuWriteCommand,
  parseBankDumpOutput,
  parseClkdbgReadOutput,
  parseClkdbgWriteOutputs,
  parseDevmemReadOutput,
  parsePanelRegDumpOutput,
  parseWordReadOutput,
  resolveMt9219Config,
  unpackRegisterFromDump,
} from '../core/riuCodec';
import type { RiuFormatOptions } from '../core/riuCodec';
import type {
  BankDumpMap,
  DevmemWidthMode,
  Mt9219RiuConfig,
  Mt9219WriteBackend,
  RegisterItem,
  RiuProtocolMode,
  RiuWriteCommand,
} from '../core/types';
import type { UartTransport } from './types';

const ANSI_RE = /\x1b\[[0-9;?]*[ -/]*[@-~]/g;
const MMIO_ERR_RE =
  /(?:permission denied|operation not permitted|cannot open|no such file|not found|not support|parsing error|bad width|bad address|bus error|segmentation fault|read-only file system|required key not available|invalid module format)/i;

export type BoardProbeResult = {
  shellOk: boolean;
  riuinfoOk: boolean;
  mt9219SysfsOk: boolean;
  clkdbgOk: boolean;
  clkdbgLoadedByProbe?: boolean;
  clkdbgError?: string;
  devmemOk: boolean;
  devmemNodeOk: boolean;
  devmemBin?: string;
  devmemWidthMode?: DevmemWidthMode;
  detectedProtocol?: RiuProtocolMode;
  detectedWriteBackend?: Mt9219WriteBackend;
};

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
  private protocol: RiuProtocolMode = 'utopia-riuinfo';
  private mt9219Config: Mt9219RiuConfig = { ...DEFAULT_MT9219_RIU_CONFIG };
  private clkdbgReady: boolean | null = null;
  private devmemAvailable: boolean | null = null;
  private log: SessionLogFn;
  private onUnexpectedDisconnect?: (reason?: string) => void;
  private onProtocolAutoSwitched?: (
    protocol: RiuProtocolMode,
    mt9219Config: Mt9219RiuConfig,
  ) => void;
  private rxObservers = new Set<(cleanChunk: string) => void>();

  constructor(
    log: SessionLogFn,
    onUnexpectedDisconnect?: (reason?: string) => void,
    onProtocolAutoSwitched?: (
      protocol: RiuProtocolMode,
      mt9219Config: Mt9219RiuConfig,
    ) => void,
  ) {
    this.log = log;
    this.onUnexpectedDisconnect = onUnexpectedDisconnect;
    this.onProtocolAutoSwitched = onProtocolAutoSwitched;
  }

  getProtocol(): RiuProtocolMode {
    return this.protocol;
  }

  getMt9219Config(): Mt9219RiuConfig {
    return { ...this.mt9219Config };
  }

  getFormatOptions(): RiuFormatOptions {
    return {
      protocol: this.protocol,
      mt9219: this.mt9219Config,
    };
  }

  setProtocol(protocol: RiuProtocolMode, mt9219Config?: Partial<Mt9219RiuConfig>): void {
    this.protocol = protocol;
    if (mt9219Config) {
      const next = resolveMt9219Config({ ...this.mt9219Config, ...mt9219Config });
      if (
        next.clkdbgProcPath !== this.mt9219Config.clkdbgProcPath ||
        next.clkdbgModulePath !== this.mt9219Config.clkdbgModulePath ||
        next.writeBackend !== this.mt9219Config.writeBackend
      ) {
        this.clkdbgReady = null;
      }
      if (
        next.devmemBin !== this.mt9219Config.devmemBin ||
        next.writeBackend !== this.mt9219Config.writeBackend
      ) {
        this.devmemAvailable = null;
      }
      this.mt9219Config = next;
    }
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
    this.clkdbgReady = null;
    this.devmemAvailable = null;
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
      const endRe = new RegExp(`(?:^|[\\r\\n])${cap.endMarker}(?:\\r\\n|[\\r\\n]|$)`);
      const endMatch = endRe.exec(cap.buffer);
      if (endMatch) {
        this.activeCapture = null;
        clearTimeout(cap.timer);
        const beforeEnd = cap.buffer.slice(0, endMatch.index);
        const beginRe = new RegExp(`(?:^|[\\r\\n])${cap.beginMarker}(?:\\r\\n|[\\r\\n])`);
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

  private static hasMarkerToken(out: string, tok: string): boolean {
    return new RegExp(`(?:^|\\r?\\n)\\s*${tok}\\s*(?:\\r?\\n|$)`).test(out);
  }

  private async ensureClkdbgReadyUnlocked(): Promise<{
    ok: boolean;
    loadedNow: boolean;
    errDetail?: string;
    devmemNodeOk: boolean;
  }> {
    const proc = this.mt9219Config.clkdbgProcPath;
    const mod = this.mt9219Config.clkdbgModulePath;
    const fallbackMod =
      mod === MT9219_CLKDBG_MODULE_FALLBACK_PATH
        ? MT9219_CLKDBG_MODULE_PATH
        : MT9219_CLKDBG_MODULE_FALLBACK_PATH;

    const cmd = [
      `([ -e ${proc} ] && echo __CLKDBG""_EXIST__) || (((insmod ${mod} 2>&1 || insmod ${fallbackMod} 2>&1) || true) && ([ -e ${proc} ] && echo __CLKDBG""_LOADED__ || echo __CLKDBG""_MISSING__))`,
      `[ -c /dev/mem ] && echo __DEVMEM""_DEV_OK__ || echo __DEVMEM""_DEV_MISSING__`,
    ].join('; ');

    const out = await this.runFramed(cmd, 4000, false);
    const existed = RiuSession.hasMarkerToken(out, '__CLKDBG_EXIST__');
    const loadedNow = RiuSession.hasMarkerToken(out, '__CLKDBG_LOADED__');
    const devmemNodeOk = RiuSession.hasMarkerToken(out, '__DEVMEM_DEV_OK__');

    if (existed || loadedNow) {
      this.clkdbgReady = true;
      if (loadedNow) {
        this.log('info', `Loaded clk_dbg.ko -> ${proc} ready for MT9219 RIU R/W`);
      }
      return { ok: true, loadedNow, devmemNodeOk };
    }

    this.clkdbgReady = false;
    const errLines = out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^__(?:CLKDBG|DEVMEM|RIU)_[A-Z0-9_]+__$/.test(l));
    const errDetail = errLines[0];
    return { ok: false, loadedNow: false, errDetail, devmemNodeOk };
  }

  private async probeBoardUnlocked(): Promise<BoardProbeResult> {
    const dumpNode = `${this.mt9219Config.sysfsDbgDir}/panel_reg_dump`;
    const stage1Cmd = [
      `test -r ${RIU_PROC_PATH} && echo __RIU""_OK__ || echo __RIU""_MISSING__`,
      `test -r ${dumpNode} && echo __MT9219""_SYSFS_OK__ || echo __MT9219""_SYSFS_MISSING__`,
    ].join('; ');

    const out1 = await this.runFramed(stage1Cmd, 3500, false);
    const riuinfoOk = RiuSession.hasMarkerToken(out1, '__RIU_OK__');
    const mt9219SysfsOk = RiuSession.hasMarkerToken(out1, '__MT9219_SYSFS_OK__');

    let clkdbgOk = false;
    let clkdbgLoadedByProbe = false;
    let clkdbgError: string | undefined;
    let devmemNodeOk = false;
    let devmemBin: string | undefined;
    let devmemOk = false;
    let devmemWidthMode: DevmemWidthMode | undefined;
    let detectedWriteBackend: Mt9219WriteBackend | undefined;

    if (mt9219SysfsOk) {
      const clkRes = await this.ensureClkdbgReadyUnlocked();
      clkdbgOk = clkRes.ok;
      clkdbgLoadedByProbe = clkRes.loadedNow;
      clkdbgError = clkRes.errDetail;
      devmemNodeOk = clkRes.devmemNodeOk;

      const devmemProbeCmd = [
        `(test -x /vendor/bin/devmem && echo __DEVMEM""_VENDOR__) || (command -v devmem >/dev/null 2>&1 && echo __DEVMEM""_PATH__) || (test -x /vendor/bin/busybox && echo __DEVMEM""_BUSYBOX__) || echo __DEVMEM""_MISSING__`,
        `((/vendor/bin/devmem --help 2>&1 || devmem --help 2>&1) | grep -qi bytes) && echo __DEVMEM""_BYTES__ || echo __DEVMEM""_BITS__`,
      ].join('; ');
      const out2 = await this.runFramed(devmemProbeCmd, 3500, false);

      if (RiuSession.hasMarkerToken(out2, '__DEVMEM_VENDOR__')) {
        devmemBin = '/vendor/bin/devmem';
      } else if (RiuSession.hasMarkerToken(out2, '__DEVMEM_PATH__')) {
        devmemBin = 'devmem';
      } else if (RiuSession.hasMarkerToken(out2, '__DEVMEM_BUSYBOX__')) {
        devmemBin = '/vendor/bin/busybox devmem';
      }

      devmemWidthMode = devmemBin
        ? devmemBin === '/vendor/bin/busybox devmem'
          ? 'bits'
          : RiuSession.hasMarkerToken(out2, '__DEVMEM_BYTES__')
            ? 'bytes'
            : 'bits'
        : undefined;

      devmemOk = devmemNodeOk && Boolean(devmemBin);
      this.devmemAvailable = devmemOk;

      if (clkdbgOk) {
        detectedWriteBackend = 'clkdbg';
      } else if (devmemOk) {
        detectedWriteBackend = 'devmem';
      }

      this.mt9219Config = resolveMt9219Config({
        ...this.mt9219Config,
        ...(detectedWriteBackend ? { writeBackend: detectedWriteBackend } : {}),
        ...(devmemBin ? { devmemBin } : {}),
        ...(devmemWidthMode ? { devmemWidthMode } : {}),
      });
    }

    let detectedProtocol: RiuProtocolMode | undefined;
    if (mt9219SysfsOk) {
      detectedProtocol = 'mt9219-sysfs-devmem';
    } else if (riuinfoOk) {
      detectedProtocol = 'utopia-riuinfo';
    }

    return {
      shellOk: true,
      riuinfoOk,
      mt9219SysfsOk,
      clkdbgOk,
      clkdbgLoadedByProbe,
      clkdbgError,
      devmemOk,
      devmemNodeOk,
      devmemBin,
      devmemWidthMode,
      detectedProtocol,
      detectedWriteBackend,
    };
  }

  private async tryAutoSwitchToGkiUnlocked(): Promise<boolean> {
    if (this.protocol !== 'utopia-riuinfo') return false;
    const probe = await this.probeBoardUnlocked();
    if (probe.detectedProtocol !== 'mt9219-sysfs-devmem') return false;
    this.protocol = 'mt9219-sysfs-devmem';
    this.log(
      'info',
      `Detected GKI panel_reg_dump (MT9603/MT9219) — auto-switched from ${RIU_PROC_PATH} to sysfs + ${this.mt9219Config.writeBackend}`,
    );
    this.onProtocolAutoSwitched?.(this.protocol, this.getMt9219Config());
    return true;
  }

  async probeBoard(): Promise<BoardProbeResult> {
    return this.enqueue(() => this.probeBoardUnlocked());
  }

  private async dumpBankSysfsUnlocked(bank20: number): Promise<Uint16Array> {
    const cmd = formatRiuDumpCommand(bank20, this.getFormatOptions());
    const out = await this.runFramed(cmd, 4500, true);
    const parsed = parsePanelRegDumpOutput(out, bank20);
    if (!parsed || parsed.rowsParsed < 1) {
      throw new Error(
        `Failed to parse GKI panel_reg_dump output for Bank ${formatHex(bank20 & 0xffff, 4)} (check ${this.mt9219Config.sysfsDbgDir}/panel_reg_dump permissions)`,
      );
    }
    this.bankDumps.set(bank20, parsed.words);
    this.log(
      'info',
      `Read Bank ${formatHex(bank20 & 0xffff, 4)} via panel_reg_dump (${parsed.rowsParsed * 8} words)`,
    );
    return parsed.words;
  }

  async dumpBank(bank20: number): Promise<Uint16Array> {
    return this.enqueue(async () => {
      if (this.protocol === 'mt9219-sysfs-devmem') {
        return this.dumpBankSysfsUnlocked(bank20);
      }

      const opts = this.getFormatOptions();
      const cmd = `${formatRiuDumpCommand(bank20, opts)}; dmesg | tail -n 28`;
      const out = await this.runFramed(cmd, 4500, true);
      const parsed = parseBankDumpOutput(out, bank20);
      if (!parsed || parsed.rowsParsed < 1) {
        if (await this.tryAutoSwitchToGkiUnlocked()) {
          return this.dumpBankSysfsUnlocked(bank20);
        }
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

  private async readWordGkiUnlocked(bank20: number, offset: number): Promise<number> {
    const off = offset & 0x7f;
    const physHex = formatHex(
      computeMt9219PhysAddr(bank20, off, this.mt9219Config.riuPhysBase),
      8,
    );

    // 1. Primary GKI single-word read via kernel /proc/clkdbg (clk_dbg.ko)
    if (this.mt9219Config.writeBackend === 'clkdbg') {
      if (this.clkdbgReady === null) {
        await this.ensureClkdbgReadyUnlocked();
      }
      if (this.clkdbgReady === true) {
        const cmd = formatRiuWordReadCommand(bank20, off, this.getFormatOptions());
        const out = await this.runFramed(cmd, 3000, true);
        const val = MMIO_ERR_RE.test(out) ? null : parseClkdbgReadOutput(out);
        if (val !== null) {
          let words = this.bankDumps.get(bank20);
          if (!words) {
            words = new Uint16Array(128);
            this.bankDumps.set(bank20, words);
          }
          words[off] = val;
          this.log(
            'rx',
            `clkdbg ${physHex} (${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}]) = ${formatHex(val, 4)}`,
          );
          return val;
        }
        if (/no such file/i.test(out)) {
          this.clkdbgReady = null;
        }
        this.log(
          'warn',
          `clkdbg read unavailable for ${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}]; falling back to panel_reg_dump`,
        );
      }
    } else if (this.devmemAvailable !== false) {
      // 2. Optional devmem backend read (when /dev/mem exists on eng kernels)
      const cmd = formatRiuWordReadCommand(bank20, off, this.getFormatOptions());
      const out = await this.runFramed(cmd, 3000, true);
      const val = MMIO_ERR_RE.test(out) ? null : parseDevmemReadOutput(out);
      if (val !== null) {
        let words = this.bankDumps.get(bank20);
        if (!words) {
          words = new Uint16Array(128);
          this.bankDumps.set(bank20, words);
        }
        words[off] = val;
        this.log(
          'rx',
          `devmem ${physHex} (${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}]) = ${formatHex(val, 4)}`,
        );
        return val;
      }
      this.log(
        'warn',
        `devmem read unavailable for ${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}]; falling back to panel_reg_dump`,
      );
    }

    // 3. Universal read fallback: dump bank via sysfs panel_reg_dump and extract word
    const dumpCmd = formatRiuDumpCommand(bank20, this.getFormatOptions());
    const dumpOut = await this.runFramed(dumpCmd, 4500, true);
    const parsed = parsePanelRegDumpOutput(dumpOut, bank20);
    if (!parsed || parsed.rowsParsed < 1) {
      throw new Error(
        `Failed to read ${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}] via ${this.mt9219Config.writeBackend} or panel_reg_dump`,
      );
    }
    this.bankDumps.set(bank20, parsed.words);
    const val = parsed.words[off];
    this.log(
      'rx',
      `panel_reg_dump ${formatHex(bank20 & 0xffff, 4)}[${formatHex(off, 2)}] = ${formatHex(val, 4)}`,
    );
    return val;
  }

  async readWord(bank20: number, offset: number): Promise<number> {
    return this.enqueue(async () => {
      if (this.protocol === 'mt9219-sysfs-devmem') {
        return this.readWordGkiUnlocked(bank20, offset);
      }

      const opts = this.getFormatOptions();
      const cmd = `${formatRiuWordReadCommand(bank20, offset, opts)}; dmesg | tail -n 8`;
      const out = await this.runFramed(cmd, 3000, true);
      const val = parseWordReadOutput(out, bank20, offset);
      if (val === null) {
        if (await this.tryAutoSwitchToGkiUnlocked()) {
          return this.readWordGkiUnlocked(bank20, offset);
        }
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

  private async writeCommandsUnlocked(cmds: RiuWriteCommand[], allowAutoSwitch = true): Promise<void> {
    const isMt9219 = this.protocol === 'mt9219-sysfs-devmem';

    // Ensure GKI /proc/clkdbg (clk_dbg.ko) is loaded before sending writes
    if (isMt9219 && this.mt9219Config.writeBackend === 'clkdbg' && this.clkdbgReady !== true) {
      const clkRes = await this.ensureClkdbgReadyUnlocked();
      if (!clkRes.ok) {
        if (clkRes.devmemNodeOk) {
          this.mt9219Config = resolveMt9219Config({
            ...this.mt9219Config,
            writeBackend: 'devmem',
          });
          this.log(
            'warn',
            `${this.mt9219Config.clkdbgProcPath} unavailable (${clkRes.errDetail || 'insmod failed'}); falling back to ${this.mt9219Config.devmemBin}`,
          );
        } else {
          throw new Error(
            `GKI write backend unavailable: ${this.mt9219Config.clkdbgProcPath} could not be loaded${clkRes.errDetail ? ` (${clkRes.errDetail})` : ''} and /dev/mem does not exist. Verify root shell (su), SELinux (setenforce 0), or run: insmod ${this.mt9219Config.clkdbgModulePath}`,
          );
        }
      }
    }

    const opts = this.getFormatOptions();
    const usingClkdbg = isMt9219 && this.mt9219Config.writeBackend === 'clkdbg';
    const maxChunkCount = isMt9219 ? 3 : 6;
    const maxLineChars = isMt9219 ? 220 : 480;

    // Chunk commands respecting both count and UART line-buffer length
    const chunks: Array<{ items: RiuWriteCommand[]; shellBody: string }> = [];
    let curItems: RiuWriteCommand[] = [];
    let curParts: string[] = [];
    let curLen = 0;

    for (const c of cmds) {
      const text = formatRiuWriteCommand(c, opts);
      const addedLen = curParts.length > 0 ? text.length + 2 : text.length;
      if (
        curItems.length > 0 &&
        (curItems.length >= maxChunkCount || curLen + addedLen > maxLineChars)
      ) {
        chunks.push({ items: curItems, shellBody: curParts.join('; ') });
        curItems = [];
        curParts = [];
        curLen = 0;
      }
      curItems.push(c);
      curParts.push(text);
      curLen += curParts.length > 1 ? text.length + 2 : text.length;
    }
    if (curItems.length > 0) {
      chunks.push({ items: curItems, shellBody: curParts.join('; ') });
    }

    for (let chunkIdx = 0; chunkIdx < chunks.length; chunkIdx += 1) {
      const chunk = chunks[chunkIdx];
      let out = await this.runFramed(chunk.shellBody, 4000, true);

      // If /proc/utopia_mdb/riuinfo does not exist on a Linux 5.x GKI MT9603/MT9219 board,
      // auto-switch to GKI panel_reg_dump + /proc/clkdbg and retry the write batch seamlessly.
      if (
        !isMt9219 &&
        allowAutoSwitch &&
        chunkIdx === 0 &&
        /(?:no such file|can't create|cannot create|not found)/i.test(out)
      ) {
        if (await this.tryAutoSwitchToGkiUnlocked()) {
          return this.writeCommandsUnlocked(cmds, false);
        }
      }

      // If board rebooted mid-session and /proc/clkdbg vanished, auto-reload clk_dbg.ko and retry once
      if (usingClkdbg && /no such file/i.test(out)) {
        this.clkdbgReady = null;
        const reload = await this.ensureClkdbgReadyUnlocked();
        if (reload.ok) {
          out = await this.runFramed(chunk.shellBody, 4000, true);
        }
      }

      if (usingClkdbg) {
        if (MMIO_ERR_RE.test(out)) {
          const firstLine = out.trim().split(/\r?\n/)[0] || out.trim();
          if (/no such file/i.test(out)) this.clkdbgReady = null;
          throw new Error(
            `GKI /proc/clkdbg write failed: ${firstLine} (verify root shell / SELinux / clk_dbg.ko)`,
          );
        }
        const confirmedVals = parseClkdbgWriteOutputs(out);
        if (confirmedVals.length < chunk.items.length) {
          const firstLine = out.trim().split(/\r?\n/)[0];
          throw new Error(
            `GKI /proc/clkdbg write unconfirmed (${confirmedVals.length}/${chunk.items.length} writel responses${firstLine ? `: ${firstLine}` : ''}). Check ${this.mt9219Config.clkdbgProcPath} permissions or SELinux.`,
          );
        }
        // Update local dump cache with exact hardware readback returned by clk_dbg.ko
        for (let idx = 0; idx < chunk.items.length; idx += 1) {
          const c = chunk.items[idx];
          const words = this.bankDumps.get(c.bank20);
          if (!words) continue;
          words[c.offset & 0x7f] = confirmedVals[idx] & 0xffff;
        }
        continue;
      }

      if (isMt9219 && MMIO_ERR_RE.test(out)) {
        const firstLine = out.trim().split(/\r?\n/)[0] || out.trim();
        throw new Error(
          `GKI devmem write failed: ${firstLine} (try switching Write Backend to /proc/clkdbg in Bank Map if /dev/mem is disabled)`,
        );
      }

      // Optimistically update local dump cache for modified words
      for (const c of chunk.items) {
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
  }

  async writeCommands(cmds: RiuWriteCommand[]): Promise<void> {
    if (cmds.length === 0) return;
    return this.enqueue(() => this.writeCommandsUnlocked(cmds, true));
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
