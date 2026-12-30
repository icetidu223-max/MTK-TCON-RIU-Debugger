import type { ParsedTconWorkbook, RiuProtocolMode } from '../core/types';
import { MT9219_DEFAULT_RIU_PHYS_BASE, formatHex } from '../core/riuCodec';
import type { SerialPortDescriptor, UartTransport } from './types';

/**
 * Realistic virtual MediaTek UART shell simulator implementing BOTH:
 * - Legacy Utopia `/proc/utopia_mdb/riuinfo` (`Dump`, `WordR`, `WordW`, `WordW1`) + `dmesg` (MT9603 / MT9216)
 * - Linux 5.x GKI MT9219 (`mt5873`) sysfs `/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump`
 *   + kernel `/proc/clkdbg` (`clk_dbg.ko`: `reg_read` / `reg_write` / `reg_set` / `reg_clr`, auto-loaded via `insmod`)
 *   + optional Toybox `/vendor/bin/devmem` (4-byte width, disabled by default on GKI where `/dev/mem` is absent)
 *   + `tcon_status` / `panel_mod_status` / `tg_param` / `dither_reg`
 */
export class MockBoardTransport implements UartTransport {
  readonly kind = 'mock-board' as const;
  readonly label = 'Virtual Board Simulator (MT9603/MT9219/MT9216)';

  private connected = false;
  private protocol: RiuProtocolMode = 'utopia-riuinfo';
  private riuPhysBase = MT9219_DEFAULT_RIU_PHYS_BASE;
  private selectedMt9219DumpBank16 = 0x2446;
  private clkdbgLoaded = false;
  private clkdbgAllowInsmod = true;
  private clkdbgLastCmd = '';
  private hasDevMemNode = false;
  private banks = new Map<number, Uint16Array>(); // keyed by 16-bit bank ID (bank & 0xFFFF)
  private dmesgLines: string[] = [];
  private bootSec = 102.4;
  private dataListeners = new Set<(chunk: string) => void>();
  private disconnectListeners = new Set<(reason?: string) => void>();
  private lineBuffer = '';

  constructor(workbook?: ParsedTconWorkbook) {
    this.seedDefaults();
    if (workbook) this.seedFromWorkbook(workbook);
  }

  getProtocol(): RiuProtocolMode {
    return this.protocol;
  }

  setProtocol(protocol: RiuProtocolMode, riuPhysBase = MT9219_DEFAULT_RIU_PHYS_BASE): void {
    this.protocol = protocol;
    this.riuPhysBase = riuPhysBase >>> 0;
  }

  setMt9219Capabilities(opts: {
    clkdbgLoaded?: boolean;
    clkdbgAllowInsmod?: boolean;
    hasDevMemNode?: boolean;
  }): void {
    if (opts.clkdbgLoaded !== undefined) this.clkdbgLoaded = opts.clkdbgLoaded;
    if (opts.clkdbgAllowInsmod !== undefined) this.clkdbgAllowInsmod = opts.clkdbgAllowInsmod;
    if (opts.hasDevMemNode !== undefined) this.hasDevMemNode = opts.hasDevMemNode;
  }

  isClkdbgLoaded(): boolean {
    return this.clkdbgLoaded;
  }

  seedDefaults(): void {
    this.banks.clear();
    this.dmesgLines =
      this.protocol === 'mt9219-sysfs-devmem'
        ? [
            '[    4.210112] mediatek-drm-tv-kms: virtual MT9219 (mt5873) mtk_dbg sysfs ready',
            '[    5.881004] mtk_hwreg: RIU base 0x1c000000 mapped',
          ]
        : [
            '[    6.172576] virtual_tcon: model MT9603/MT9016 compatible simulator ready',
            '[   14.895066] utopia_mdb: /proc/utopia_mdb/riuinfo registered',
          ];
    // Pre-seed TCBK4 GPO double-buffer ctrl (bank16 = 0x2444)
    const tcbk4 = this.ensureBank(0x2444);
    tcbk4[0x50] = 0x8008;
    tcbk4[0x56] = 0xffff;
    tcbk4[0x59] = 0x0000;
  }

  seedFromWorkbook(workbook: ParsedTconWorkbook, injectDemoDiff = true): void {
    this.protocol = workbook.riuProtocol;
    this.seedDefaults();
    for (const sheet of workbook.sheets) {
      for (const item of sheet.items) {
        if (!item.addressable || item.excelValue === null || item.sscRole) continue;
        const bigVal = BigInt(Math.max(0, Math.trunc(item.excelValue)));
        for (const seg of item.segments) {
          const words = this.ensureBank(seg.bank16);
          const fieldMask = (1n << BigInt(seg.width)) - 1n;
          const partVal = Number((bigVal >> BigInt(seg.valueShift)) & fieldMask);
          const shifted = (partVal << seg.lsb) & seg.mask16;
          words[seg.offset] = (words[seg.offset] & ~seg.mask16) | shifted;
        }
      }
    }
    // Inject a realistic small hardware-vs-Excel diff on GPO0 LCNT (101 on board vs 100 in Excel)
    if (injectDemoDiff) {
      const tcbk6 = this.ensureBank(0x2446);
      if ((tcbk6[0x05] & 0x1fff) === 100) {
        tcbk6[0x05] = (tcbk6[0x05] & ~0x1fff) | 101;
      }
    }
  }

  private ensureBank(bank: number): Uint16Array {
    const key = bank & 0xffff;
    let words = this.banks.get(key);
    if (!words) {
      words = new Uint16Array(128);
      this.banks.set(key, words);
    }
    return words;
  }

  getBankWord(bank: number, offset: number): number {
    return this.ensureBank(bank)[offset & 0x7f];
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
    // 0. Probe feature checks (utopia riuinfo, MT9219 panel_reg_dump, /proc/clkdbg, /dev/mem & devmem binary)
    if (/^test\s+-r\s+\/proc\/utopia_mdb\/riuinfo\b/i.test(cmd)) {
      this.emitRx(
        this.protocol === 'utopia-riuinfo' ? '__RIU_OK__\r\n' : '__RIU_MISSING__\r\n',
      );
      return;
    }
    if (/^test\s+-r\s+\S*panel_reg_dump\b/i.test(cmd)) {
      this.emitRx(
        this.protocol === 'mt9219-sysfs-devmem'
          ? '__MT9219_SYSFS_OK__\r\n'
          : '__MT9219_SYSFS_MISSING__\r\n',
      );
      return;
    }
    if (cmd.includes('__CLKDBG""_EXIST__') || cmd.includes('__CLKDBG_EXIST__')) {
      if (this.protocol === 'mt9219-sysfs-devmem' && this.clkdbgLoaded) {
        this.emitRx('__CLKDBG_EXIST__\r\n');
      } else if (this.protocol === 'mt9219-sysfs-devmem' && this.clkdbgAllowInsmod) {
        this.clkdbgLoaded = true;
        this.emitRx('__CLKDBG_LOADED__\r\n');
      } else {
        this.emitRx('insmod: failed to load /vendor/lib/modules/clk_dbg.ko: Permission denied\r\n__CLKDBG_MISSING__\r\n');
      }
      return;
    }
    if (cmd.includes('__DEVMEM""_DEV_OK__') || cmd.includes('__DEVMEM_DEV_OK__')) {
      this.emitRx(
        this.protocol === 'mt9219-sysfs-devmem' && this.hasDevMemNode
          ? '__DEVMEM_DEV_OK__\r\n'
          : '__DEVMEM_DEV_MISSING__\r\n',
      );
      return;
    }
    if (cmd.includes('__DEVMEM""_VENDOR__') || cmd.includes('__DEVMEM_VENDOR__')) {
      this.emitRx(
        this.protocol === 'mt9219-sysfs-devmem'
          ? '__DEVMEM_VENDOR__\r\n'
          : '__DEVMEM_MISSING__\r\n',
      );
      return;
    }
    if (cmd.includes('__DEVMEM""_BYTES__') || cmd.includes('__DEVMEM_BYTES__')) {
      this.emitRx('__DEVMEM_BYTES__\r\n');
      return;
    }
    if (/^insmod\s+\S*clk_dbg\.ko$/i.test(cmd)) {
      if (this.protocol === 'mt9219-sysfs-devmem' && this.clkdbgAllowInsmod) {
        this.clkdbgLoaded = true;
      } else {
        this.emitRx('insmod: failed to load clk_dbg.ko: Permission denied\r\n');
      }
      return;
    }

    // 1. MT9219 sysfs panel_reg_dump write & read
    const sysfsDumpStore = /^echo\s+(0x[0-9a-f]+|\d+)\s*>\s*\S*\/panel_reg_dump$/i.exec(cmd);
    if (sysfsDumpStore) {
      const raw = sysfsDumpStore[1];
      const parsed = raw.toLowerCase().startsWith('0x')
        ? Number.parseInt(raw.slice(2), 16)
        : Number.parseInt(raw, 10);
      this.selectedMt9219DumpBank16 = parsed & 0xffff;
      return;
    }
    if (/^cat\s+\S*\/panel_reg_dump$/i.test(cmd)) {
      const bank16 = this.selectedMt9219DumpBank16;
      const words = this.ensureBank(bank16);
      const lines: string[] = ['', '', `[BANK_REG]:0x${bank16.toString(16).toUpperCase().padStart(4, '0')}`, ''];
      for (let row = 0; row < 16; row += 1) {
        const wordBase = row * 8;
        let rowStr = ` [${wordBase.toString(16).toUpperCase().padStart(2, '0')}]`;
        for (let col = 0; col < 8; col += 1) {
          rowStr += `  ${words[wordBase + col].toString(16).toUpperCase().padStart(4, '0')}`;
        }
        lines.push(rowStr);
      }
      lines.push('');
      this.emitRx(lines.join('\r\n') + '\r\n');
      return;
    }

    // 1b. MT9219 sysfs status nodes (tcon_status / panel_mod_status / tg_param / dither_reg)
    if (/^cat\s+\S*\/tcon_status$/i.test(cmd)) {
      this.emitRx(
        '---------- MT9219 TCON Status (Mock) ----------\r\nTCON Enable   : 1\r\nInterface     : mini-LVDS / P2P\r\nGPO VDB En    : 0xFFFF\r\n',
      );
      return;
    }
    if (/^cat\s+\S*\/panel_mod_status$/i.test(cmd)) {
      this.emitRx(
        '---------- MT9219 MOD Status (Mock) -----------\r\nSwing Bias    : 0x40\r\nPE En CH13..0 : 0x3FFF\r\n',
      );
      return;
    }
    if (/^cat\s+\S*\/tg_param$/i.test(cmd)) {
      const sca0 = this.ensureBank(0xa3a0);
      const htt = (sca0[0x13] || 2199) + 1;
      const vtt = (sca0[0x23] || 1124) + 1;
      this.emitRx(
        `---------- MT9219 TG Param (Mock) -------------\r\nHTotal / VTotal : ${htt} / ${vtt}\r\nOutput Rate     : 60.00 Hz\r\n`,
      );
      return;
    }
    if (/^cat\s+\S*\/dither_reg$/i.test(cmd)) {
      const sc24 = this.ensureBank(0xa324);
      const frcOn = sc24[0x3f] & 1;
      this.emitRx(
        `dither register(Bank 0xA324 16bit addr):\r\n\t\t- h'3F[0]  dither_frc_on        = ${frcOn}\r\n`,
      );
      return;
    }

    // 1c-0. MT9219 /proc/clkdbg masked RMW one-liner:
    //   echo "reg_read 0x1C488C14" > /proc/clkdbg && v=$(cat /proc/clkdbg) && v=${v##* } && [ "${v#0x}" != "$v" ] && echo "reg_write 0x1C488C14 $(printf '0x%04X' $(( ($v & 0xE000) | 0x0069 )))" > /proc/clkdbg && cat /proc/clkdbg
    const clkdbgRmw =
      /^echo\s+"reg_read\s+(0x[0-9a-f]+)"\s*>\s*\S+\s*&&\s*v=\$\(cat\s+\S+\)\s*&&\s*v=\$\{v##\* \}\s*&&\s*\[\s*"\$\{v#0x\}"\s*!=\s*"\$v"\s*\]\s*&&\s*echo\s+"reg_write\s+(0x[0-9a-f]+)\s+\$\(printf\s+'[^']+'\s+\$\(\(\s*(.+?)\s*\)\)\)"\s*>\s*\S+\s*&&\s*cat\s+\S+$/i.exec(
        cmd,
      );
    if (clkdbgRmw) {
      if (!this.clkdbgLoaded) {
        this.emitRx('sh: can\'t create /proc/clkdbg: No such file or directory\r\n');
        return;
      }
      const physAddr = Number.parseInt(clkdbgRmw[1].slice(2), 16) >>> 0;
      const expr = clkdbgRmw[3];
      const decoded = this.decodeMt9219PhysAddr(physAddr);
      if (!decoded) {
        this.emitRx('parsing error\r\n');
        return;
      }
      const words = this.ensureBank(decoded.bank16);
      const cur = words[decoded.offset] & 0xffff;
      let next = cur;
      const andOrMatch = /\(\s*\$?v\s*&\s*(0x[0-9a-f]+)\s*\)\s*\|\s*(0x[0-9a-f]+)/i.exec(expr);
      const andOnlyMatch = /^\$?v\s*&\s*(0x[0-9a-f]+)$/i.exec(expr);
      const orOnlyMatch = /^\$?v\s*\|\s*(0x[0-9a-f]+)$/i.exec(expr);
      if (andOrMatch) {
        const keep = Number.parseInt(andOrMatch[1].slice(2), 16) & 0xffff;
        const setBits = Number.parseInt(andOrMatch[2].slice(2), 16) & 0xffff;
        next = ((cur & keep) | setBits) & 0xffff;
      } else if (andOnlyMatch) {
        const keep = Number.parseInt(andOnlyMatch[1].slice(2), 16) & 0xffff;
        next = (cur & keep) & 0xffff;
      } else if (orOnlyMatch) {
        const setBits = Number.parseInt(orOnlyMatch[1].slice(2), 16) & 0xffff;
        next = (cur | setBits) & 0xffff;
      }
      words[decoded.offset] = next;
      const virtHex = ((0xfa000000 | (physAddr & 0x00ffffff)) >>> 0).toString(16).padStart(8, '0');
      const valHex = next.toString(16).padStart(8, '0');
      this.emitRx(`writel(0x${virtHex}, 0x${valHex}): 0x${valHex}\r\n`);
      return;
    }

    // 1c-1. MT9219 /proc/clkdbg combined command: echo "<op> <addr> [val]" > /proc/clkdbg && cat /proc/clkdbg
    const clkdbgExec = /^echo\s+"([^"]+)"\s*>\s*\S*clkdbg\s*&&\s*cat\s+\S*clkdbg$/i.exec(cmd);
    if (clkdbgExec) {
      if (!this.clkdbgLoaded) {
        this.emitRx('sh: can\'t create /proc/clkdbg: No such file or directory\r\n');
        return;
      }
      this.clkdbgLastCmd = clkdbgExec[1].trim();
      this.executeClkdbgShow();
      return;
    }
    const clkdbgWriteOnly = /^echo\s+"?([^">]+)"?\s*>\s*\S*clkdbg$/i.exec(cmd);
    if (clkdbgWriteOnly) {
      if (!this.clkdbgLoaded) {
        this.emitRx('sh: can\'t create /proc/clkdbg: No such file or directory\r\n');
        return;
      }
      this.clkdbgLastCmd = clkdbgWriteOnly[1].trim();
      return;
    }
    if (/^cat\s+\S*clkdbg$/i.test(cmd)) {
      if (!this.clkdbgLoaded) {
        this.emitRx('cat: /proc/clkdbg: No such file or directory\r\n');
        return;
      }
      this.executeClkdbgShow();
      return;
    }

    // 1c. MT9219 devmem atomic RMW one-liner:
    //   v=$(devmem 0x1C488C14 4) && devmem 0x1C488C14 4 $(printf '0x%04X' $(( ($v & 0xE000) | 0x0069 )))
    //   v=$(devmem 0x1C4888E4 4) && devmem 0x1C4888E4 4 $(printf '0x%04X' $(( $v & 0xFFFE )))
    const devmemRmw =
      /^v=\$\((?:(?:\/vendor\/bin\/)?(?:busybox\s+)?devmem)\s+(0x[0-9a-f]+)\s+\d+\)\s*&&\s*(?:(?:\/vendor\/bin\/)?(?:busybox\s+)?devmem)\s+(0x[0-9a-f]+)\s+\d+\s+\$\(printf\s+'[^']+'\s+\$\(\(\s*(.+?)\s*\)\)\)$/i.exec(
        cmd,
      );
    if (devmemRmw) {
      if (!this.hasDevMemNode) {
        this.emitRx('devmem: /dev/mem: No such file or directory\r\n');
        return;
      }
      const physAddr = Number.parseInt(devmemRmw[1].slice(2), 16) >>> 0;
      const expr = devmemRmw[3];
      const decoded = this.decodeMt9219PhysAddr(physAddr);
      if (decoded) {
        const words = this.ensureBank(decoded.bank16);
        const cur = words[decoded.offset] & 0xffff;
        let next = cur;
        const andOrMatch = /\(\s*\$?v\s*&\s*(0x[0-9a-f]+)\s*\)\s*\|\s*(0x[0-9a-f]+)/i.exec(expr);
        const andOnlyMatch = /^\$?v\s*&\s*(0x[0-9a-f]+)$/i.exec(expr);
        const orOnlyMatch = /^\$?v\s*\|\s*(0x[0-9a-f]+)$/i.exec(expr);
        if (andOrMatch) {
          const keep = Number.parseInt(andOrMatch[1].slice(2), 16) & 0xffff;
          const setBits = Number.parseInt(andOrMatch[2].slice(2), 16) & 0xffff;
          next = ((cur & keep) | setBits) & 0xffff;
        } else if (andOnlyMatch) {
          const keep = Number.parseInt(andOnlyMatch[1].slice(2), 16) & 0xffff;
          next = (cur & keep) & 0xffff;
        } else if (orOnlyMatch) {
          const setBits = Number.parseInt(orOnlyMatch[1].slice(2), 16) & 0xffff;
          next = (cur | setBits) & 0xffff;
        }
        words[decoded.offset] = next;
      }
      return;
    }

    // 1d. MT9219 direct devmem read/write: devmem 0x1C488C14 [width [0xVALUE]]
    const devmemDirect =
      /^(?:\/vendor\/bin\/)?(?:busybox\s+)?devmem\s+(0x[0-9a-f]+)(?:\s+(\d+))?(?:\s+(0x[0-9a-f]+|\d+))?$/i.exec(
        cmd,
      );
    if (devmemDirect) {
      if (!this.hasDevMemNode) {
        this.emitRx('devmem: /dev/mem: No such file or directory\r\n');
        return;
      }
      const physAddr = Number.parseInt(devmemDirect[1].slice(2), 16) >>> 0;
      const valToken = devmemDirect[3];
      const decoded = this.decodeMt9219PhysAddr(physAddr);
      if (!decoded) {
        this.emitRx('0x00000000\r\n');
        return;
      }
      const words = this.ensureBank(decoded.bank16);
      if (valToken !== undefined) {
        const val = valToken.toLowerCase().startsWith('0x')
          ? Number.parseInt(valToken.slice(2), 16)
          : Number.parseInt(valToken, 10);
        words[decoded.offset] = val & 0xffff;
      } else {
        const cur = words[decoded.offset] & 0xffff;
        this.emitRx(`0x${cur.toString(16).padStart(8, '0')}\r\n`);
      }
      return;
    }

    // 2. echo <args> > /proc/utopia_mdb/riuinfo
    const riuMatch = /^echo\s+(.+?)\s*>\s*\/proc\/utopia_mdb\/riuinfo$/i.exec(cmd);
    if (riuMatch) {
      if (this.protocol !== 'utopia-riuinfo') {
        this.emitRx('sh: can\'t create /proc/utopia_mdb/riuinfo: No such file or directory\r\n');
        return;
      }
      this.handleRiuCommand(riuMatch[1].trim().replace(/^['"]|['"]$/g, ''));
      return;
    }

    // 3. dmesg | tail -n N
    const dmesgMatch = /^dmesg(?:\s*\|\s*tail\s+-n\s+(\d+))?$/i.exec(cmd);
    if (dmesgMatch) {
      const n = dmesgMatch[1] ? Number.parseInt(dmesgMatch[1], 10) : 40;
      const slice = this.dmesgLines.slice(-n);
      this.emitRx(slice.join('\r\n') + '\r\n');
      return;
    }

    // 4. ls /proc/utopia_mdb/riuinfo
    if (/^ls\s+\/proc\/utopia_mdb\/riuinfo$/i.test(cmd)) {
      if (this.protocol === 'utopia-riuinfo') {
        this.emitRx('/proc/utopia_mdb/riuinfo\r\n');
      } else {
        this.emitRx('ls: /proc/utopia_mdb/riuinfo: No such file or directory\r\n');
      }
      return;
    }

    if (/^cat\s+\/proc\/utopia_mdb\/pnl$/i.test(cmd)) {
      if (this.protocol === 'utopia-riuinfo') {
        this.emitRx(
          '----------------  MTK MOD Info (Mock) -----------------\r\nHtotal/Vtotal : 2200, 2250\r\nSSC Enable    : Enable\r\n',
        );
      } else {
        this.emitRx('cat: /proc/utopia_mdb/pnl: No such file or directory\r\n');
      }
      return;
    }

    // 5. Plain echo (strip shell empty-quote tricks like __RIU""_B_1__)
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

  private executeClkdbgShow(): void {
    const parts = this.clkdbgLastCmd.split(/\s+/).filter(Boolean);
    const op = parts[0] ?? '';
    const parseNum = (tok?: string): number | null => {
      if (!tok) return null;
      const v = /^0x[0-9a-f]+$/i.test(tok)
        ? Number.parseInt(tok.slice(2), 16)
        : Number.parseInt(tok, 10);
      return Number.isFinite(v) ? v >>> 0 : null;
    };

    const physAddr = parseNum(parts[1]);
    if (physAddr === null || physAddr >= 0x20000000) {
      this.emitRx('parsing error\r\n');
      return;
    }
    const decoded = this.decodeMt9219PhysAddr(physAddr);
    if (!decoded) {
      this.emitRx('parsing error\r\n');
      return;
    }

    const words = this.ensureBank(decoded.bank16);
    const virtHex = ((0xfa000000 | (physAddr & 0x00ffffff)) >>> 0).toString(16).padStart(8, '0');

    if (op === 'reg_read') {
      const valHex = (words[decoded.offset] & 0xffff).toString(16).padStart(8, '0');
      this.emitRx(`readl(0x${virtHex}): 0x${valHex}\r\n`);
      return;
    }

    const argVal = parseNum(parts[2]);
    if (argVal === null) {
      this.emitRx('parsing error\r\n');
      return;
    }

    if (op === 'reg_write') {
      words[decoded.offset] = argVal & 0xffff;
    } else if (op === 'reg_set') {
      words[decoded.offset] = (words[decoded.offset] | (argVal & 0xffff)) & 0xffff;
    } else if (op === 'reg_clr') {
      words[decoded.offset] = (words[decoded.offset] & ~(argVal & 0xffff)) & 0xffff;
    } else {
      this.emitRx('not support\r\n');
      return;
    }

    const argHex = (argVal & 0xffff).toString(16).padStart(8, '0');
    const newHex = (words[decoded.offset] & 0xffff).toString(16).padStart(8, '0');
    this.emitRx(`writel(0x${virtHex}, 0x${argHex}): 0x${newHex}\r\n`);
  }

  private decodeMt9219PhysAddr(physAddr: number): { bank16: number; offset: number } | null {
    const delta = (physAddr - this.riuPhysBase) >>> 0;
    if (physAddr < this.riuPhysBase || delta >= 0x02000000) return null;
    const bank16 = (delta >>> 9) & 0xffff;
    const offset = (delta >>> 2) & 0x7f;
    return { bank16, offset };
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
