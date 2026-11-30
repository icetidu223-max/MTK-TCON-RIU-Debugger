import type { ParsedTconWorkbook } from '../core/types';
import { formatHex } from '../core/riuCodec';
import type { SerialPortDescriptor, UartTransport } from './types';

/**
 * Realistic virtual MT9603/MT9016 UART shell simulator implementing `/proc/utopia_mdb/riuinfo`
 * (`Dump`, `WordR`, `WordW`, `WordW1`), `dmesg | tail -n N`, and echo-safe shell quoting.
 * Allows testing and demonstrating live read/write/diff workflows without physical hardware.
 */
export class MockBoardTransport implements UartTransport {
  readonly kind = 'mock-board' as const;
  readonly label = 'Virtual Board Simulator (MT9603/MT9216)';

  private connected = false;
  private banks = new Map<number, Uint16Array>();
  private dmesgLines: string[] = [];
  private bootSec = 102.4;
  private dataListeners = new Set<(chunk: string) => void>();
  private disconnectListeners = new Set<(reason?: string) => void>();
  private lineBuffer = '';

  constructor(workbook?: ParsedTconWorkbook) {
    this.seedDefaults();
    if (workbook) this.seedFromWorkbook(workbook);
  }

  seedDefaults(): void {
    this.banks.clear();
    this.dmesgLines = [
      '[    6.172576] virtual_tcon: model MT9603/MT9016 compatible simulator ready',
      '[   14.895066] utopia_mdb: /proc/utopia_mdb/riuinfo registered',
    ];
    // Pre-seed TCBK4 GPO double-buffer ctrl
    const tcbk4 = this.ensureBank(0x12444);
    tcbk4[0x50] = 0x8008;
    tcbk4[0x56] = 0xffff;
    tcbk4[0x59] = 0x0000;
  }

  seedFromWorkbook(workbook: ParsedTconWorkbook, injectDemoDiff = true): void {
    this.seedDefaults();
    for (const sheet of workbook.sheets) {
      for (const item of sheet.items) {
        if (!item.addressable || item.excelValue === null || item.sscRole) continue;
        const bigVal = BigInt(Math.max(0, Math.trunc(item.excelValue)));
        for (const seg of item.segments) {
          const words = this.ensureBank(seg.riuBank20);
          const fieldMask = (1n << BigInt(seg.width)) - 1n;
          const partVal = Number((bigVal >> BigInt(seg.valueShift)) & fieldMask);
          const shifted = (partVal << seg.lsb) & seg.mask16;
          words[seg.offset] = (words[seg.offset] & ~seg.mask16) | shifted;
        }
      }
    }
    // Inject a realistic small hardware-vs-Excel diff on GPO0 LCNT (101 on board vs 100 in Excel)
    if (injectDemoDiff) {
      const tcbk6 = this.ensureBank(0x12446);
      if ((tcbk6[0x05] & 0x1fff) === 100) {
        tcbk6[0x05] = (tcbk6[0x05] & ~0x1fff) | 101;
      }
    }
  }

  private ensureBank(bank20: number): Uint16Array {
    let words = this.banks.get(bank20);
    if (!words) {
      words = new Uint16Array(128);
      this.banks.set(bank20, words);
    }
    return words;
  }

  getBankWord(bank20: number, offset: number): number {
    return this.ensureBank(bank20)[offset & 0x7f];
  }

  isAvailable(): boolean {
    return true;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async listPorts(): Promise<SerialPortDescriptor[]> {
    return [{ id: 'MOCK-UART0', label: 'MOCK-UART0 (Virtual Board)' }];
  }

  async connect(options: { portId?: string; baudRate: number }): Promise<string> {
    this.connected = true;
    const label = `${options.portId || 'MOCK-UART0'} @ ${options.baudRate} (Mock)`;
    this.emitRx('\r\nconsole:/ # ');
    return label;
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }

  async write(text: string): Promise<void> {
    if (!this.connected) throw new Error('Virtual serial port is not connected');
    if (text.includes('\x03')) {
      this.lineBuffer = '';
      this.emitRx('^C\r\nconsole:/ # ');
      return;
    }
    // Echo just like a real Linux UART TTY
    this.emitRx(text.replace(/\r?\n/g, '\r\n'));
    this.lineBuffer += text;
    let idx: number;
    while ((idx = this.lineBuffer.search(/[\r\n]/)) >= 0) {
      const cmdLine = this.lineBuffer.slice(0, idx).trim();
      const rest = this.lineBuffer.slice(idx + 1);
      this.lineBuffer = rest.startsWith('\n') && this.lineBuffer[idx] === '\r' ? rest.slice(1) : rest;
      if (cmdLine) {
        this.executeShellLine(cmdLine);
      }
      this.emitRx('console:/ # ');
    }
  }

  private executeShellLine(line: string): void {
    const segments = line
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      this.executeSingleCmd(seg);
    }
  }

  private executeSingleCmd(cmd: string): void {
    // 1. echo <args> > /proc/utopia_mdb/riuinfo
    const riuMatch = /^echo\s+(.+?)\s*>\s*\/proc\/utopia_mdb\/riuinfo$/i.exec(cmd);
    if (riuMatch) {
      this.handleRiuCommand(riuMatch[1].trim().replace(/^['"]|['"]$/g, ''));
      return;
    }

    // 2. dmesg | tail -n N
    const dmesgMatch = /^dmesg(?:\s*\|\s*tail\s+-n\s+(\d+))?$/i.exec(cmd);
    if (dmesgMatch) {
      const n = dmesgMatch[1] ? Number.parseInt(dmesgMatch[1], 10) : 40;
      const slice = this.dmesgLines.slice(-n);
      this.emitRx(slice.join('\r\n') + '\r\n');
      return;
    }

    // 3. ls /proc/utopia_mdb/riuinfo
    if (/^ls\s+\/proc\/utopia_mdb\/riuinfo$/i.test(cmd)) {
      this.emitRx('/proc/utopia_mdb/riuinfo\r\n');
      return;
    }

    if (/^cat\s+\/proc\/utopia_mdb\/pnl$/i.test(cmd)) {
      this.emitRx(
        '----------------  MTK MOD Info (Mock) -----------------\r\nHtotal/Vtotal : 2200, 2250\r\nSSC Enable    : Enable\r\n',
      );
      return;
    }

    // 4. Plain echo (strip shell empty-quote tricks like __RIU""_B_1__)
    const echoMatch = /^echo\s+(.*)$/i.exec(cmd);
    if (echoMatch) {
      const evaluated = echoMatch[1].replace(/""/g, '').replace(/''/g, '');
      this.emitRx(evaluated + '\r\n');
      return;
    }

    if (cmd === 'noreset') {
      this.emitRx('watchdog disabled (mock)\r\n');
      return;
    }

    this.emitRx(`sh: ${cmd.split(/\s+/)[0]}: mock ok\r\n`);
  }

  private handleRiuCommand(payload: string): void {
    const parts = payload.split(',').map((s) => s.trim());
    const op = parts[0];
    this.bootSec += 0.017;
    const ts = `[${this.bootSec.toFixed(6).padStart(10, ' ')}]`;

    if (op === 'Dump' && parts.length >= 2) {
      const bank20 = Number.parseInt(parts[1], 16);
      const bank16 = bank20 & 0xffff;
      const words = this.ensureBank(bank20);
      this.dmesgLines.push(`${ts} `);
      this.dmesgLines.push(`${ts} Bank: ${formatHex(bank16, 4, false)}`);
      this.dmesgLines.push(`${ts} Bit8/16`);
      for (let row = 0; row < 16; row += 1) {
        const wordBase = row * 8;
        const byteBase = wordBase * 2;
        const hexCells: string[] = [];
        for (let col = 0; col < 8; col += 1) {
          hexCells.push(words[wordBase + col].toString(16).padStart(4, '0'));
        }
        const hByte = byteBase.toString(16).padStart(2, '0');
        const hWord = wordBase.toString(16).padStart(2, '0');
        this.dmesgLines.push(`${ts}  h${hByte}/${hWord} ${hexCells.join(' ')}`);
      }
      this.dmesgLines.push(`${ts} `);
      this.trimDmesg();
      return;
    }

    if (op === 'WordR' && parts.length >= 3) {
      const bank20 = Number.parseInt(parts[1], 16);
      const offset = Number.parseInt(parts[2], 16) & 0x7f;
      const words = this.ensureBank(bank20);
      const val = words[offset];
      const addrStr = (bank20 & 0xffff).toString(16) + offset.toString(16);
      this.dmesgLines.push(`${ts} `);
      this.dmesgLines.push(`${ts} Reg 0x${addrStr} (16BitOffset) = 0x${val.toString(16).padStart(4, '0')}`);
      this.dmesgLines.push(`${ts} `);
      this.trimDmesg();
      return;
    }

    if (op === 'WordW' && parts.length >= 5) {
      const bank20 = Number.parseInt(parts[1], 16);
      const offset = Number.parseInt(parts[2], 16) & 0x7f;
      const value = Number.parseInt(parts[3], 16) & 0xffff;
      const mask = Number.parseInt(parts[4], 16) & 0xffff;
      const words = this.ensureBank(bank20);
      words[offset] = ((words[offset] & ~mask) | (value & mask)) & 0xffff;
      return;
    }

    if (op === 'WordW1' && parts.length >= 5) {
      const bank20 = Number.parseInt(parts[1], 16);
      const offset = Number.parseInt(parts[2], 16) & 0x7f;
      const bitVal = Number.parseInt(parts[3], 10) ? 1 : 0;
      const bit = Number.parseInt(parts[4], 10) & 0xf;
      const words = this.ensureBank(bank20);
      const mask = 1 << bit;
      words[offset] = bitVal ? (words[offset] | mask) & 0xffff : words[offset] & ~mask;
      return;
    }

    this.dmesgLines.push(`${ts} --------- RIU Info Help---------`);
    this.trimDmesg();
  }

  private trimDmesg(): void {
    if (this.dmesgLines.length > 400) {
      this.dmesgLines = this.dmesgLines.slice(-300);
    }
  }

  private emitRx(text: string): void {
    for (const fn of this.dataListeners) {
      fn(text);
    }
  }

  onData(listener: (chunk: string) => void): () => void {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }

  onDisconnect(listener: (reason?: string) => void): () => void {
    this.disconnectListeners.add(listener);
    return () => this.disconnectListeners.delete(listener);
  }
}
