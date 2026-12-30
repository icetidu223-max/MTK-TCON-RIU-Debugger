import { patchBiff8Xls } from '../core/biff8Patch';
import {
  type BuiltinSocPresetId,
  createBuiltinPresetWorkbook,
} from '../core/demoWorkbook';
import {
  DEFAULT_BANK_PREFIX_RULES,
  DEFAULT_MT9219_RIU_CONFIG,
  buildBatchWriteCommands,
  buildRegisterWriteCommands,
  formatHex,
  formatRiuBankHex,
  formatRiuScript,
  formatRiuStatusCommand,
  mapBank16ToRiu20,
  resolveMt9219Config,
  unpackRegisterFromDump,
} from '../core/riuCodec';
import type { RiuFormatOptions } from '../core/riuCodec';
import {
  LPLL_BANK16,
  LPLL_OFFSET_SET_HI,
  LPLL_OFFSET_SET_LO,
  LPLL_OFFSET_SPAN,
  LPLL_OFFSET_STEP,
  LPLL_SSC_MASK,
  buildSscWriteCommands,
  decodeFmodFromHardware,
  decodePercentageFromHardware,
  readLpllSetFromDumps,
} from '../core/sscFormula';
import type {
  BankPrefixRule,
  ConsoleLogEntry,
  Mt9219RiuConfig,
  ParsedTconWorkbook,
  PatchItem,
  RegisterItem,
  RegisterSheet,
  RiuBankMode,
  RiuProtocolMode,
  RiuWriteCommand,
} from '../core/types';
import {
  formatExcelCellValue,
  parseTconWorkbookBuffer,
  reapplyBankPrefixRules,
} from '../core/workbookParser';
import {
  buildPatchedFileName,
  coalescePatches,
  exportPatchedWorkbook,
  patchXlsxZip,
} from '../core/xlsxPatch';
import { MockBoardTransport } from '../uart/mockBoardTransport';
import { NeutralinoComTransport, isNeutralinoDesktop } from '../uart/neutralinoTransport';
import { RiuSession } from '../uart/riuSession';
import type { SerialPortDescriptor, TransportKind, UartTransport } from '../uart/types';
import { WebSerialTransport } from '../uart/webSerialTransport';

export type ModalKind = null | 'banks' | 'script' | 'save';

export type AppState = {
  presetId: BuiltinSocPresetId | 'custom';
  workbook: ParsedTconWorkbook;
  activeSheet: string;
  activeGroup: string; // '__ALL__' or group name
  interfaceFilter: string; // '__ALL__' or interface name
  showHidden: boolean;
  onlyChangedOrDiff: boolean;
  searchQuery: string;
  searchAllSheets: boolean;
  selectedItemId: string | null;
  expandedBitItems: Set<string>;

  // Bank prefix & protocol config
  prefixRules: BankPrefixRule[];
  bankOverrides: Record<string, number>;
  riuProtocol: RiuProtocolMode;
  mt9219Config: Mt9219RiuConfig;

  // UART state
  transportKind: TransportKind;
  ports: SerialPortDescriptor[];
  selectedPortId: string;
  baudRate: number;
  connected: boolean;
  connectionLabel: string;
  busyLabel: string | null;
  ctrlCSpamming: boolean;
  autoWriteOnEdit: boolean;
  autoGpoCommit: boolean;

  // Console & layout & modals
  rawBank20: number;
  rawWordOffset: number;
  consoleOpen: boolean;
  consoleHeight: number;
  sidebarWidth: number;
  consoleLogs: ConsoleLogEntry[];
  activeModal: ModalKind;
  toast: { kind: 'ok' | 'warn' | 'err'; text: string } | null;
};

type Listener = () => void;

export class DebuggerStore {
  private state: AppState;
  private listeners = new Set<Listener>();
  private logSeq = 0;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private ctrlCTimer: ReturnType<typeof setInterval> | null = null;
  private ctrlCRxTail = '';
  private unsubCtrlCRx: (() => void) | null = null;
  private probedProtocol: RiuProtocolMode | null = null;

  private neutralinoTransport = new NeutralinoComTransport();
  private webSerialTransport = new WebSerialTransport();
  private mockTransport: MockBoardTransport;
  readonly session: RiuSession;

  constructor() {
    const demo = createBuiltinPresetWorkbook('mt9603');
    this.mockTransport = new MockBoardTransport(demo);
    this.session = new RiuSession(
      (dir, text) => this.appendLog(dir, text),
      () => {
        this.stopCtrlCFlood(false);
        this.probedProtocol = null;
        this.state.connected = false;
        this.state.connectionLabel = '';
        this.state.busyLabel = null;
        this.emit();
      },
      (protocol, mt9219Config) => {
        this.probedProtocol = protocol;
        this.state.riuProtocol = protocol;
        this.state.workbook.riuProtocol = protocol;
        this.state.mt9219Config = resolveMt9219Config(mt9219Config);
        this.showToast(
          'ok',
          `Auto-switched to GKI sysfs panel_reg_dump + ${this.state.mt9219Config.writeBackend}`,
          4500,
        );
        this.emit();
      },
    );

    const defaultKind: TransportKind = isNeutralinoDesktop()
      ? 'neutralino-com'
      : this.webSerialTransport.isAvailable()
        ? 'web-serial'
        : 'mock-board';

    const firstSheet = demo.sheets[0]?.name ?? '';
    const firstGroup = demo.sheets[0]?.groups[0]?.name ?? '__ALL__';

    this.state = {
      presetId: 'mt9603',
      workbook: demo,
      activeSheet: firstSheet,
      activeGroup: firstGroup,
      interfaceFilter: '__ALL__',
      showHidden: false,
      onlyChangedOrDiff: false,
      searchQuery: '',
      searchAllSheets: false,
      selectedItemId: demo.sheets[0]?.groups[0]?.items[0]?.id ?? null,
      expandedBitItems: new Set<string>(),

      prefixRules: DEFAULT_BANK_PREFIX_RULES.map((r) => ({ ...r })),
      bankOverrides: {},
      riuProtocol: demo.riuProtocol,
      mt9219Config: { ...DEFAULT_MT9219_RIU_CONFIG },

      transportKind: defaultKind,
      ports: [],
      selectedPortId: '',
      baudRate: 115200,
      connected: false,
      connectionLabel: '',
      busyLabel: null,
      ctrlCSpamming: false,
      autoWriteOnEdit: true,
      autoGpoCommit: true,

      rawBank20: demo.banks.find((b) => b.bank16 === 0x2446)?.riuBank20 ?? demo.banks[0]?.riuBank20 ?? 0x12446,
      rawWordOffset: 0x05,
      consoleOpen: true,
      consoleHeight: readStoredNumber('tcon_riu_console_h', 195, 76, 650),
      sidebarWidth: readStoredNumber('tcon_riu_sidebar_w', 240, 160, 460),
      consoleLogs: [],
      activeModal: null,
      toast: null,
    };

    this.appendLog(
      'info',
      `Loaded built-in Eye-Diagram & TCON preset (MOD OUTPUT_SWING / PRE_EMPHASIS / PE_ENHANCE / VCM_CTRL, Panel SSC, P2P_CMD0/1). Connect UART to start tuning immediately, or drop any .xls / .xlsx workbook.`,
    );
  }

  getState(): AppState {
    return this.state;
  }

  getRiuFormatOptions(): RiuFormatOptions {
    return {
      protocol: this.state.riuProtocol,
      mt9219: this.state.mt9219Config,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  showToast(kind: 'ok' | 'warn' | 'err', text: string, durationMs = 3200): void {
    this.state.toast = { kind, text };
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.state.toast = null;
      this.emit();
    }, durationMs);
    this.emit();
  }

  appendLog(direction: ConsoleLogEntry['direction'], text: string): void {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timestamp = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    this.logSeq += 1;
    this.state.consoleLogs.push({
      id: this.logSeq,
      timestamp,
      direction,
      text,
    });
    if (this.state.consoleLogs.length > 600) {
      this.state.consoleLogs = this.state.consoleLogs.slice(-450);
    }
    this.emit();
  }

  clearLogs(): void {
    this.state.consoleLogs = [];
    this.emit();
  }

  // ---------- Workbook & Navigation ----------

  async loadWorkbookFile(fileName: string, buffer: ArrayBuffer): Promise<void> {
    try {
      const parsed = parseTconWorkbookBuffer(fileName, buffer, {
        prefixRules: this.state.prefixRules,
        bankOverrides: this.state.bankOverrides,
      });
      if (parsed.sheets.length === 0) {
        throw new Error('No register sheets with Name / Bank / Address / Value columns found in workbook.');
      }
      this.state.presetId = 'custom';
      this.state.workbook = parsed;
      this.state.activeSheet = parsed.sheets[0].name;
      this.state.activeGroup = parsed.sheets[0].groups[0]?.name ?? '__ALL__';
      this.state.interfaceFilter = parsed.meta.panelInterface || '__ALL__';
      if (
        this.state.interfaceFilter !== '__ALL__' &&
        !parsed.interfaces.includes(this.state.interfaceFilter)
      ) {
        this.state.interfaceFilter = '__ALL__';
      }
      this.state.selectedItemId = parsed.sheets[0].groups[0]?.items[0]?.id ?? null;
      this.state.expandedBitItems.clear();
      this.state.rawBank20 =
        parsed.banks.find((b) => b.bank16 === 0x2446 || b.bank16 === 0x3039)?.riuBank20 ??
        parsed.banks[0]?.riuBank20 ??
        0x12446;
      this.state.searchQuery = '';
      const activeProto =
        this.state.connected && this.probedProtocol ? this.probedProtocol : parsed.riuProtocol;
      this.state.riuProtocol = activeProto;
      parsed.riuProtocol = activeProto;
      this.session.setProtocol(activeProto, this.state.mt9219Config);
      this.session.clearCache();
      this.mockTransport.seedFromWorkbook(parsed, true);

      const totalRegs = parsed.itemsById.size;
      const encTag = parsed.wasEncrypted ? ' (RC4 + Graffito decrypted)' : '';
      const mtBackend = this.state.mt9219Config.writeBackend;
      const protoTag =
        activeProto === 'mt9219-sysfs-devmem'
          ? `GKI sysfs+${mtBackend}`
          : `riuinfo ${parsed.riuBankMode}`;
      this.appendLog(
        'info',
        `Loaded ${fileName}${encTag}: ${parsed.sheets.length} sheets, ${totalRegs} registers, ${parsed.banks.length} banks [${protoTag}].`,
      );
      this.showToast('ok', `Loaded ${fileName} (${totalRegs} registers · ${protoTag})`);
      this.emit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Load failed: ${msg}`);
      this.showToast('err', `Load failed: ${msg}`, 5000);
    }
  }

  loadPresetWorkbook(presetId: BuiltinSocPresetId): void {
    const preset = createBuiltinPresetWorkbook(presetId);
    this.state.presetId = presetId;
    this.state.workbook = preset;
    this.state.activeSheet = preset.sheets[0]?.name ?? '';
    this.state.activeGroup = preset.sheets[0]?.groups[0]?.name ?? '__ALL__';
    this.state.interfaceFilter = '__ALL__';
    this.state.searchQuery = '';
    this.state.selectedItemId = preset.sheets[0]?.groups[0]?.items[0]?.id ?? null;
    this.state.expandedBitItems.clear();
    this.state.rawBank20 =
      preset.banks.find((b) => b.bank16 === 0x2423 || b.bank16 === 0x111e)?.riuBank20 ??
      preset.banks[0]?.riuBank20 ??
      0x12446;
    const activeProto =
      this.state.connected && this.probedProtocol ? this.probedProtocol : preset.riuProtocol;
    this.state.riuProtocol = activeProto;
    preset.riuProtocol = activeProto;
    this.session.setProtocol(activeProto, this.state.mt9219Config);
    this.session.clearCache();
    this.mockTransport.seedFromWorkbook(preset, true);
    const mtBackend = this.state.mt9219Config.writeBackend;
    const label =
      presetId === 'mt9219'
        ? `MT9219 / MT5873 (sysfs + ${mtBackend})`
        : presetId === 'mt9216'
          ? 'MT9216 / MT9011'
          : 'MT9603 / MT9016 / MT9633';
    const protoDesc =
      activeProto === 'mt9219-sysfs-devmem'
        ? `GKI sysfs panel_reg_dump + ${mtBackend === 'clkdbg' ? '/proc/clkdbg (clk_dbg.ko)' : this.state.mt9219Config.devmemBin} (base ${formatHex(this.state.mt9219Config.riuPhysBase, 8)})`
        : `RIU ${preset.riuBankMode === '16bit' ? '16-bit raw' : '20-bit prefixed'} /proc/utopia_mdb/riuinfo`;
    this.appendLog(
      'info',
      `Switched to built-in ${label} preset (${protoDesc}; ready for live tuning without .xls).`,
    );
    this.showToast('ok', `Switched preset: ${label}`);
    this.emit();
  }

  toggleExpandBits(itemId: string): void {
    if (this.state.expandedBitItems.has(itemId)) {
      this.state.expandedBitItems.delete(itemId);
    } else {
      this.state.expandedBitItems.add(itemId);
    }
    this.emit();
  }

  getActiveSheetObj(): RegisterSheet | undefined {
    return this.state.workbook.sheets.find((s) => s.name === this.state.activeSheet);
  }

  setActiveSheet(sheetName: string): void {
    if (sheetName === '__RAW_BANK__') {
      this.state.activeSheet = '__RAW_BANK__';
      this.emit();
      return;
    }
    const sheet = this.state.workbook.sheets.find((s) => s.name === sheetName);
    if (!sheet) return;
    this.state.activeSheet = sheetName;
    this.state.activeGroup = sheet.groups[0]?.name ?? '__ALL__';
    this.state.selectedItemId = sheet.groups[0]?.items[0]?.id ?? null;
    this.emit();
  }

  setRawBank(bank20: number): void {
    this.state.rawBank20 = bank20 >>> 0;
    this.emit();
  }

  setRawWordOffset(offset: number): void {
    this.state.rawWordOffset = offset & 0x7f;
    this.emit();
  }

  setConsoleHeight(px: number): void {
    const clamped = Math.max(76, Math.min(720, Math.round(px)));
    this.state.consoleHeight = clamped;
    this.state.consoleOpen = true;
    saveStoredNumber('tcon_riu_console_h', clamped);
    this.emit();
  }

  setSidebarWidth(px: number): void {
    const clamped = Math.max(160, Math.min(480, Math.round(px)));
    this.state.sidebarWidth = clamped;
    saveStoredNumber('tcon_riu_sidebar_w', clamped);
    this.emit();
  }

  setActiveGroup(groupName: string): void {
    this.state.activeGroup = groupName;
    const visible = this.getVisibleItems();
    if (visible.length > 0 && !visible.some((i) => i.id === this.state.selectedItemId)) {
      this.state.selectedItemId = visible[0].id;
    }
    this.emit();
  }

  setInterfaceFilter(iface: string): void {
    this.state.interfaceFilter = iface;
    this.emit();
  }

  setShowHidden(show: boolean): void {
    this.state.showHidden = show;
    this.emit();
  }

  setOnlyChangedOrDiff(only: boolean): void {
    this.state.onlyChangedOrDiff = only;
    this.emit();
  }

  setSearchQuery(query: string): void {
    this.state.searchQuery = query;
    this.emit();
  }

  setSearchAllSheets(all: boolean): void {
    this.state.searchAllSheets = all;
    this.emit();
  }

  selectItem(itemId: string | null): void {
    if (this.state.selectedItemId === itemId) return;
    this.state.selectedItemId = itemId;
    this.emit();
  }

  setConsoleOpen(open: boolean): void {
    this.state.consoleOpen = open;
    this.emit();
  }

  setModal(modal: ModalKind): void {
    this.state.activeModal = modal;
    this.emit();
  }

  setAutoWriteOnEdit(val: boolean): void {
    this.state.autoWriteOnEdit = val;
    this.emit();
  }

  setAutoGpoCommit(val: boolean): void {
    this.state.autoGpoCommit = val;
    this.emit();
  }

  // ---------- Filtering & Diffs ----------

  isItemHiddenByAttr(item: RegisterItem): boolean {
    const a = item.attribute.toLowerCase();
    return (
      a === 'hidden' ||
      a === 'ignore' ||
      a === 'r_private' ||
      a === 'w_private' ||
      a === 'commented'
    );
  }

  isItemModified(item: RegisterItem): boolean {
    return item.currentValue !== item.excelValue;
  }

  isItemBoardDiff(item: RegisterItem): boolean {
    return (
      item.boardValue !== null &&
      item.currentValue !== null &&
      item.boardValue !== item.currentValue
    );
  }

  matchesBaseFilter(item: RegisterItem): boolean {
    if (!this.state.showHidden && this.isItemHiddenByAttr(item)) return false;
    if (
      this.state.interfaceFilter !== '__ALL__' &&
      item.interfaces.length > 0 &&
      !item.interfaces.some(
        (x) => x.toLowerCase() === this.state.interfaceFilter.toLowerCase(),
      )
    ) {
      return false;
    }
    if (
      this.state.onlyChangedOrDiff &&
      !this.isItemModified(item) &&
      !this.isItemBoardDiff(item)
    ) {
      return false;
    }
    const q = this.state.searchQuery.trim().toLowerCase();
    if (q) {
      const hay = [
        item.name,
        item.group,
        item.bankRaw,
        item.addressRaw,
        item.padName ?? '',
        item.description,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  getVisibleItems(): RegisterItem[] {
    const hasSearch = this.state.searchQuery.trim().length > 0;
    if (hasSearch && this.state.searchAllSheets) {
      const result: RegisterItem[] = [];
      for (const sheet of this.state.workbook.sheets) {
        for (const item of sheet.items) {
          if (this.matchesBaseFilter(item)) result.push(item);
        }
      }
      return result;
    }
    const sheet = this.getActiveSheetObj();
    if (!sheet) return [];
    return sheet.items.filter((item) => {
      if (
        !hasSearch &&
        this.state.activeGroup !== '__ALL__' &&
        item.group !== this.state.activeGroup
      ) {
        return false;
      }
      return this.matchesBaseFilter(item);
    });
  }

  getModifiedItems(): RegisterItem[] {
    const out: RegisterItem[] = [];
    for (const sheet of this.state.workbook.sheets) {
      for (const item of sheet.items) {
        if (this.isItemModified(item)) out.push(item);
      }
    }
    return out;
  }

  getSheetModifiedCount(sheetName: string): number {
    const sheet = this.state.workbook.sheets.find((s) => s.name === sheetName);
    if (!sheet) return 0;
    let c = 0;
    for (const item of sheet.items) {
      if (this.isItemModified(item)) c += 1;
    }
    return c;
  }

  getPatches(): PatchItem[] {
    const raw: PatchItem[] = [];
    for (const item of this.getModifiedItems()) {
      raw.push({
        sheet: item.sheet,
        cell: item.valueCell,
        group: item.group,
        name: item.name,
        oldValue: item.originalRawValue,
        newValue: formatExcelCellValue(item, item.currentValue),
      });
    }
    return coalescePatches(raw);
  }

  // ---------- Editing & Hardware Sync ----------

  async updateItemValue(itemId: string, nextValue: number, forceWrite = false): Promise<void> {
    const item = this.state.workbook.itemsById.get(itemId);
    if (!item) return;
    const normalized =
      item.sscRole === 'percentage'
        ? Math.round(nextValue * 100) / 100
        : Math.trunc(nextValue);
    const clamped = Math.max(item.min, Math.min(item.max, normalized));
    item.currentValue = clamped;
    this.state.selectedItemId = itemId;
    this.emit();

    if ((this.state.autoWriteOnEdit || forceWrite) && this.state.connected && item.addressable) {
      await this.writeSingleItem(itemId);
    }
  }

  getLpllBank20(): number {
    const entry = this.state.workbook.bankMap.get('LPLL');
    if (entry) return entry.riuBank20;
    return mapBank16ToRiu20(
      LPLL_BANK16,
      'LPLL',
      this.state.prefixRules,
      this.state.bankOverrides,
      this.state.workbook.riuBankMode,
    );
  }

  private getSscStepMask(): number {
    for (const sheet of this.state.workbook.sheets) {
      for (const it of sheet.items) {
        if (it.sscRole === 'percentage' && it.segments.length > 0) {
          return it.segments[0].mask16;
        }
      }
    }
    return LPLL_SSC_MASK;
  }

  private findSscCompanionValues(): {
    lpllSet: number;
    fmodKhz: number;
    percentage: number;
    stepMask: number;
    fmodItem?: RegisterItem;
    pctItem?: RegisterItem;
    spanRawItem?: RegisterItem;
    stepRawItem?: RegisterItem;
    lpllSetItem?: RegisterItem;
  } {
    const lpll20 = this.getLpllBank20();
    const lpll16 = lpll20 & 0xffff;
    const stepMask = this.getSscStepMask();
    let lpllSet = readLpllSetFromDumps(this.session.getBankDumps(), lpll20) ?? 0;
    let fmodKhz = 40;
    let percentage = 1;
    let fmodItem: RegisterItem | undefined;
    let pctItem: RegisterItem | undefined;
    let spanRawItem: RegisterItem | undefined;
    let stepRawItem: RegisterItem | undefined;
    let lpllSetItem: RegisterItem | undefined;

    for (const sheet of this.state.workbook.sheets) {
      for (const it of sheet.items) {
        if (it.sscRole === 'fmodulation') {
          fmodItem = it;
          if (it.currentValue !== null && it.currentValue > 0) fmodKhz = it.currentValue;
        } else if (it.sscRole === 'percentage') {
          pctItem = it;
          if (it.currentValue !== null && it.currentValue >= 0) percentage = it.currentValue;
        } else if (it.name.trim().toUpperCase() === 'LPLL_SET') {
          lpllSetItem = it;
          if (lpllSet <= 0 && it.boardValue && it.boardValue > 0) lpllSet = it.boardValue;
          if (lpllSet <= 0 && it.currentValue && it.currentValue > 0) lpllSet = it.currentValue;
        } else if (
          !it.sscRole &&
          it.segments.length === 1 &&
          it.segments[0].bank16 === lpll16
        ) {
          if (it.segments[0].offset === LPLL_OFFSET_SPAN) spanRawItem = it;
          if (it.segments[0].offset === LPLL_OFFSET_STEP) stepRawItem = it;
        }
      }
    }
    if (lpllSet <= 0) lpllSet = 0xba2eab;
    return { lpllSet, fmodKhz, percentage, stepMask, fmodItem, pctItem, spanRawItem, stepRawItem, lpllSetItem };
  }

  resolveCommandsForItem(item: RegisterItem, valueOverride?: number): RiuWriteCommand[] {
    const val = valueOverride ?? item.currentValue;
    if (!item.addressable || val === null) return [];
    if (item.sscRole) {
      const ctx = this.findSscCompanionValues();
      const fmodKhz = item.sscRole === 'fmodulation' ? val : ctx.fmodKhz;
      const percentage = item.sscRole === 'percentage' ? val : ctx.percentage;
      return buildSscWriteCommands({
        role: item.sscRole,
        lpllBank20: this.getLpllBank20(),
        lpllSet: ctx.lpllSet,
        fmodKhz,
        percentage,
        stepMask: ctx.stepMask,
      }).cmds;
    }
    return buildRegisterWriteCommands(item, val, { autoGpoCommit: this.state.autoGpoCommit });
  }

  private unpackItemFromDumps(item: RegisterItem): number | null {
    const dumps = this.session.getBankDumps();
    if (item.sscRole) {
      const lpll20 = this.getLpllBank20();
      const words = dumps.get(lpll20);
      if (!words) return null;
      const lpllSet = readLpllSetFromDumps(dumps, lpll20);
      if (!lpllSet) return null;
      const span = words[LPLL_OFFSET_SPAN] & LPLL_SSC_MASK;
      const step = words[LPLL_OFFSET_STEP] & this.getSscStepMask();
      if (item.sscRole === 'fmodulation') {
        return decodeFmodFromHardware(lpllSet, span);
      }
      return decodePercentageFromHardware(lpllSet, span, step);
    }
    return unpackRegisterFromDump(item, dumps);
  }

  getBatchTunableChannelItems(): RegisterItem[] {
    const visible = this.getVisibleItems();
    return visible.filter(
      (i) =>
        i.addressable &&
        i.uiType !== 'combobox' &&
        (i.uiType !== 'checkbox' || i.totalBits > 16) &&
        /(?:^|_)ch[0-9a-f]+(?:_|$)/i.test(i.name),
    );
  }

  async triggerP2pCmdCommit(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const tcbk1 =
      this.state.workbook.bankMap.get('TCBK1')?.riuBank20 ??
      mapBank16ToRiu20(
        0x2441,
        'TCBK1',
        this.state.prefixRules,
        this.state.bankOverrides,
        this.state.workbook.riuBankMode,
      );
    try {
      await this.session.writeCommands([
        { kind: 'WordW1', bank20: tcbk1, offset: 0x7d, value: 0, bit: 9 },
        { kind: 'WordW1', bank20: tcbk1, offset: 0x7d, value: 1, bit: 9 },
      ]);
      this.showToast('ok', `Triggered P2P CMD latch (${formatRiuBankHex(tcbk1)}[0x7D].bit9)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.showToast('err', `P2P CMD latch failed: ${msg}`);
    }
  }

  async applyBatchChannelValue(value: number, maxChannels?: number): Promise<void> {
    const channels = this.getBatchTunableChannelItems();
    const targets = maxChannels !== undefined ? channels.slice(0, maxChannels) : channels;
    if (targets.length === 0) return;

    const entries: Array<{ item: RegisterItem; value: number }> = [];
    for (const item of targets) {
      const clamped = Math.max(item.min, Math.min(item.max, Math.trunc(value)));
      item.currentValue = clamped;
      entries.push({ item, value: clamped });
    }
    this.emit();

    if (this.state.connected && this.state.autoWriteOnEdit) {
      try {
        this.state.busyLabel = `Batch writing ${entries.length} channels...`;
        this.emit();
        await this.session.writeBatch(entries, this.state.autoGpoCommit);
        for (const e of entries) e.item.boardValue = e.value;
        this.state.busyLabel = null;
        this.appendLog('info', `Set ${entries.length} channels to ${value} and wrote to board.`);
        this.showToast('ok', `Set ${entries.length} channels = ${value} and wrote to board`);
        this.emit();
      } catch (err) {
        this.state.busyLabel = null;
        const msg = err instanceof Error ? err.message : String(err);
        this.appendLog('err', `Batch channel write failed: ${msg}`);
        this.showToast('err', `Batch channel write failed: ${msg}`, 4500);
        this.emit();
      }
    } else {
      this.showToast('ok', `Updated ${entries.length} channels to ${value} locally`);
    }
  }

  async revertItem(itemId: string): Promise<void> {
    const item = this.state.workbook.itemsById.get(itemId);
    if (!item) return;
    item.currentValue = item.excelValue;
    this.emit();
    if (
      this.state.autoWriteOnEdit &&
      this.state.connected &&
      item.addressable &&
      item.currentValue !== null
    ) {
      await this.writeSingleItem(itemId);
    }
  }

  revertGroup(groupName: string): void {
    const sheet = this.getActiveSheetObj();
    if (!sheet) return;
    for (const item of sheet.items) {
      if (groupName === '__ALL__' || item.group === groupName) {
        item.currentValue = item.excelValue;
      }
    }
    this.showToast('ok', `Reverted ${groupName === '__ALL__' ? sheet.name : groupName} to Excel baseline`);
    this.emit();
  }

  syncBoardToEdit(scope: 'group' | 'sheet'): void {
    const sheet = this.getActiveSheetObj();
    if (!sheet) return;
    let count = 0;
    for (const item of sheet.items) {
      if (
        scope === 'group' &&
        this.state.activeGroup !== '__ALL__' &&
        item.group !== this.state.activeGroup
      ) {
        continue;
      }
      if (item.boardValue !== null && item.boardValue !== item.currentValue) {
        item.currentValue = item.boardValue;
        count += 1;
      }
    }
    this.showToast(
      count > 0 ? 'ok' : 'warn',
      count > 0 ? `Synced ${count} hardware values to current edit values` : 'No hardware diffs to sync (read board first)',
    );
    this.emit();
  }

  // ---------- Bank Prefix Configuration ----------

  updateBankOverrides(
    rules: BankPrefixRule[],
    overrides: Record<string, number>,
    bankMode?: RiuBankMode,
    protocol?: RiuProtocolMode,
    mt9219Config?: Partial<Mt9219RiuConfig>,
  ): void {
    this.state.prefixRules = rules.map((r) => ({ ...r }));
    this.state.bankOverrides = { ...overrides };
    if (protocol) {
      this.state.riuProtocol = protocol;
      this.state.workbook.riuProtocol = protocol;
      if (this.state.connected) {
        this.probedProtocol = protocol;
      }
    }
    if (mt9219Config) {
      this.state.mt9219Config = resolveMt9219Config({
        ...this.state.mt9219Config,
        ...mt9219Config,
      });
    }
    this.session.setProtocol(this.state.riuProtocol, this.state.mt9219Config);
    this.mockTransport.setProtocol(this.state.riuProtocol, this.state.mt9219Config.riuPhysBase);
    reapplyBankPrefixRules(
      this.state.workbook,
      this.state.prefixRules,
      this.state.bankOverrides,
      bankMode ?? this.state.workbook.riuBankMode,
    );
    this.state.rawBank20 =
      this.state.workbook.banks.find((b) => (b.bank16 === 0x2446 || b.bank16 === 0x111e))?.riuBank20 ??
      this.state.workbook.banks[0]?.riuBank20 ??
      this.state.rawBank20;
    this.session.clearCache();
    this.mockTransport.seedFromWorkbook(this.state.workbook, true);
    const protoLabel =
      this.state.riuProtocol === 'mt9219-sysfs-devmem'
        ? `MT9219 sysfs+${this.state.mt9219Config.writeBackend} @ ${formatHex(this.state.mt9219Config.riuPhysBase, 8)}`
        : `riuinfo (${this.state.workbook.riuBankMode === '16bit' ? '16-bit raw' : '20-bit prefixed'})`;
    this.showToast('ok', `RIU configuration updated (${protoLabel})`);
    this.emit();
  }

  // ---------- UART Transport Management ----------

  getAvailableTransports(): Array<{ kind: TransportKind; label: string; available: boolean }> {
    return [
      {
        kind: 'neutralino-com',
        label: this.neutralinoTransport.label,
        available: this.neutralinoTransport.isAvailable(),
      },
      {
        kind: 'web-serial',
        label: this.webSerialTransport.label,
        available: this.webSerialTransport.isAvailable(),
      },
      {
        kind: 'mock-board',
        label: this.mockTransport.label,
        available: true,
      },
    ];
  }

  private resolveTransport(kind: TransportKind): UartTransport {
    if (kind === 'neutralino-com') return this.neutralinoTransport;
    if (kind === 'web-serial') return this.webSerialTransport;
    return this.mockTransport;
  }

  async setTransportKind(kind: TransportKind): Promise<void> {
    if (this.state.connected) {
      await this.disconnectUart();
    }
    this.state.transportKind = kind;
    this.state.ports = [];
    this.state.selectedPortId = '';
    this.emit();
    await this.refreshPorts();
  }

  setSelectedPortId(portId: string): void {
    this.state.selectedPortId = portId;
    this.emit();
  }

  setBaudRate(baud: number): void {
    this.state.baudRate = baud;
    this.emit();
  }

  async refreshPorts(): Promise<void> {
    const transport = this.resolveTransport(this.state.transportKind);
    if (!transport.isAvailable()) {
      this.state.ports = [];
      this.state.selectedPortId = '';
      this.emit();
      return;
    }
    try {
      const ports = await transport.listPorts();
      this.state.ports = ports;
      if (!ports.some((p) => p.id === this.state.selectedPortId)) {
        this.state.selectedPortId = ports[0]?.id ?? '';
      }
      this.emit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Failed to list serial ports: ${msg}`);
      this.showToast('err', `Failed to list ports: ${msg}`);
    }
  }

  async connectUart(): Promise<void> {
    const transport = this.resolveTransport(this.state.transportKind);
    if (!transport.isAvailable()) {
      this.showToast('err', 'Selected serial transport is unavailable in this environment.');
      return;
    }
    try {
      this.state.busyLabel = 'Connecting UART...';
      this.emit();
      if (this.state.transportKind === 'mock-board') {
        this.mockTransport.seedFromWorkbook(this.state.workbook, true);
        this.mockTransport.setProtocol(this.state.riuProtocol, this.state.mt9219Config.riuPhysBase);
      }
      this.session.setProtocol(this.state.riuProtocol, this.state.mt9219Config);
      const label = await transport.connect({
        portId: this.state.selectedPortId || undefined,
        baudRate: this.state.baudRate,
      });
      this.session.attach(transport);
      this.state.connected = true;
      this.state.connectionLabel = label;
      this.state.busyLabel = null;
      this.appendLog('info', `UART connected: ${label}`);
      this.showToast('ok', `Connected ${label}`);
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Connection failed: ${msg}`);
      this.showToast('err', `Connection failed: ${msg}`, 4500);
      this.emit();
    }
  }

  async disconnectUart(): Promise<void> {
    this.stopCtrlCFlood(false);
    const t = this.session.getTransport();
    this.session.detach();
    if (t) {
      try {
        await t.disconnect();
      } catch {
        // ignore
      }
    }
    this.state.connected = false;
    this.probedProtocol = null;
    this.state.connectionLabel = '';
    this.state.busyLabel = null;
    this.appendLog('info', 'UART disconnected.');
    this.emit();
  }

  async probeBoard(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      this.state.busyLabel = 'Probing RIU / MT9219 sysfs...';
      this.emit();
      const res = await this.session.probeBoard();
      this.state.busyLabel = null;

      if (res.detectedProtocol === 'mt9219-sysfs-devmem') {
        const switched = this.state.riuProtocol !== 'mt9219-sysfs-devmem';
        this.probedProtocol = 'mt9219-sysfs-devmem';
        this.state.riuProtocol = 'mt9219-sysfs-devmem';
        this.state.workbook.riuProtocol = 'mt9219-sysfs-devmem';
        this.state.mt9219Config = this.session.getMt9219Config();
        this.session.setProtocol('mt9219-sysfs-devmem', this.state.mt9219Config);
        const rwReady = res.clkdbgOk || res.devmemOk;
        const backendInfo = res.clkdbgOk
          ? `${this.state.mt9219Config.clkdbgProcPath} (clk_dbg.ko${res.clkdbgLoadedByProbe ? ', auto-loaded' : ''})`
          : res.devmemOk
            ? `${this.state.mt9219Config.devmemBin} (${this.state.mt9219Config.devmemWidthMode === 'bytes' ? 'Toybox 4B' : 'BusyBox 32b'})`
            : `read-only (/proc/clkdbg unavailable${res.clkdbgError ? `: ${res.clkdbgError}` : ''} & /dev/mem missing — try 'su; setenforce 0; insmod ${this.state.mt9219Config.clkdbgModulePath}')`;
        const msg = switched
          ? `Detected GKI sysfs panel_reg_dump + ${backendInfo} — switched protocol automatically`
          : `Probe OK: GKI sysfs panel_reg_dump + ${backendInfo}`;
        this.appendLog(rwReady ? 'info' : 'warn', msg);
        this.showToast(rwReady ? 'ok' : 'warn', msg, rwReady ? 4500 : 6500);
      } else if (res.riuinfoOk) {
        const switched = this.state.riuProtocol !== 'utopia-riuinfo';
        this.probedProtocol = 'utopia-riuinfo';
        this.state.riuProtocol = 'utopia-riuinfo';
        this.state.workbook.riuProtocol = 'utopia-riuinfo';
        this.session.setProtocol('utopia-riuinfo');
        const msg = switched
          ? 'Detected /proc/utopia_mdb/riuinfo — switched protocol to Legacy Utopia'
          : 'Probe OK: /proc/utopia_mdb/riuinfo is accessible';
        this.appendLog('info', msg);
        this.showToast('ok', msg);
      } else {
        this.showToast(
          'warn',
          'Shell responded, but neither /proc/utopia_mdb/riuinfo nor MT9219 panel_reg_dump was found',
          5000,
        );
      }
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', msg);
      this.showToast('err', msg, 5000);
      this.emit();
    }
  }

  async sendStatusCommand(): Promise<void> {
    await this.sendManualShellLine(formatRiuStatusCommand(this.getRiuFormatOptions()));
  }

  async readSingleItem(itemId: string): Promise<void> {
    const item = this.state.workbook.itemsById.get(itemId);
    if (!item || !item.addressable) return;
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      if (item.sscRole) {
        const lpll20 = this.getLpllBank20();
        await this.session.readWord(lpll20, LPLL_OFFSET_SET_LO);
        await this.session.readWord(lpll20, LPLL_OFFSET_SET_HI);
        await this.session.readWord(lpll20, LPLL_OFFSET_STEP);
        await this.session.readWord(lpll20, LPLL_OFFSET_SPAN);
        const ctx = this.findSscCompanionValues();
        if (ctx.lpllSetItem) ctx.lpllSetItem.boardValue = readLpllSetFromDumps(this.session.getBankDumps(), lpll20);
        if (ctx.spanRawItem) ctx.spanRawItem.boardValue = unpackRegisterFromDump(ctx.spanRawItem, this.session.getBankDumps());
        if (ctx.stepRawItem) ctx.stepRawItem.boardValue = unpackRegisterFromDump(ctx.stepRawItem, this.session.getBankDumps());
        if (ctx.fmodItem) ctx.fmodItem.boardValue = this.unpackItemFromDumps(ctx.fmodItem);
        if (ctx.pctItem) ctx.pctItem.boardValue = this.unpackItemFromDumps(ctx.pctItem);
        this.emit();
        return;
      }
      const val = await this.session.readRegister(item);
      if (val !== null) {
        item.boardValue = val;
        this.emit();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Failed to read ${item.name}: ${msg}`);
      this.showToast('err', `Read failed: ${msg}`, 4500);
    }
  }

  async writeSingleItem(itemId: string): Promise<void> {
    const item = this.state.workbook.itemsById.get(itemId);
    if (!item || !item.addressable || item.currentValue === null) return;
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      if (item.sscRole) {
        const lpll20 = this.getLpllBank20();
        if (!readLpllSetFromDumps(this.session.getBankDumps(), lpll20)) {
          await this.session.readWord(lpll20, LPLL_OFFSET_SET_LO);
          await this.session.readWord(lpll20, LPLL_OFFSET_SET_HI);
        }
        const ctx = this.findSscCompanionValues();
        const { cmds, span, step } = buildSscWriteCommands({
          role: item.sscRole,
          lpllBank20: lpll20,
          lpllSet: ctx.lpllSet,
          fmodKhz: item.sscRole === 'fmodulation' ? item.currentValue : ctx.fmodKhz,
          percentage: item.sscRole === 'percentage' ? item.currentValue : ctx.percentage,
          stepMask: ctx.stepMask,
        });
        await this.session.writeCommands(cmds);
        item.boardValue = item.currentValue;
        if (ctx.spanRawItem && item.sscRole === 'fmodulation') ctx.spanRawItem.boardValue = span;
        if (ctx.stepRawItem) ctx.stepRawItem.boardValue = step;
        if (ctx.lpllSetItem) ctx.lpllSetItem.boardValue = ctx.lpllSet;
        this.appendLog(
          'info',
          `Wrote ${item.name} = ${item.currentValue} using LPLL_SET=${formatHex(ctx.lpllSet, 6)} (SPAN=0x${span.toString(16).toUpperCase()}, STEP=0x${step.toString(16).toUpperCase()})`,
        );
        this.emit();
        return;
      }

      const cmds = await this.session.writeRegister(
        item,
        item.currentValue,
        this.state.autoGpoCommit,
      );
      item.boardValue = item.currentValue;
      const gpoNote =
        this.state.autoGpoCommit && item.gpoCommit
          ? ` (+ GPO${item.gpoCommit.gpoIndex} VSync latch)`
          : '';
      this.appendLog(
        'info',
        `Wrote ${item.name} = ${item.displayFormat === 'hex' ? formatHex(item.currentValue, 1) : item.currentValue} [${cmds.length} cmds]${gpoNote}`,
      );
      this.emit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Failed to write ${item.name}: ${msg}`);
      this.showToast('err', `Write failed: ${msg}`, 4500);
    }
  }

  async readActiveGroup(): Promise<void> {
    if (this.state.activeSheet === '__RAW_BANK__') {
      await this.dumpRawBank(this.state.rawBank20);
      return;
    }
    const visible = this.getVisibleItems().filter((i) => i.addressable);
    const directItems = visible.filter((i) => i.segments.length > 0);
    const indirectItems = visible.filter((i) => i.segments.length === 0 && i.indirect?.readSeg);

    if (directItems.length > 0) {
      await this.readItemsViaBankDump(directItems, `Group (${this.state.activeGroup})`);
    }
    if (indirectItems.length > 0 && this.state.connected) {
      this.state.busyLabel = `Reading indirect regs 0/${indirectItems.length}...`;
      this.emit();
      let done = 0;
      for (const item of indirectItems) {
        try {
          const val = await this.session.readRegister(item);
          if (val !== null) item.boardValue = val;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          this.appendLog('warn', `Skipped indirect register ${item.name}: ${msg}`);
        }
        done += 1;
        this.state.busyLabel = `Reading indirect regs ${done}/${indirectItems.length}...`;
        this.emit();
      }
      this.state.busyLabel = null;
      this.showToast('ok', `Read ${directItems.length + indirectItems.length} registers in active group`);
      this.emit();
    } else if (directItems.length === 0) {
      this.showToast('warn', 'No readable registers in current group');
    }
  }

  async readActiveSheet(): Promise<void> {
    if (this.state.activeSheet === '__RAW_BANK__') {
      await this.dumpRawBank(this.state.rawBank20);
      return;
    }
    const sheet = this.getActiveSheetObj();
    if (!sheet) return;
    const items = sheet.items.filter((i) => i.addressable && i.segments.length > 0);
    await this.readItemsViaBankDump(items, `Sheet (${sheet.name})`);
  }

  async readAllSheets(): Promise<void> {
    const allDirect: RegisterItem[] = [];
    for (const sheet of this.state.workbook.sheets) {
      for (const item of sheet.items) {
        if (item.addressable && item.segments.length > 0) {
          allDirect.push(item);
        }
      }
    }
    await this.readItemsViaBankDump(allDirect, 'All Sheets');
  }

  getActivePageWritableItems(): RegisterItem[] {
    const sheet = this.getActiveSheetObj();
    if (!sheet) return [];
    const iface = this.state.interfaceFilter;
    return sheet.items.filter((item) => {
      if (this.state.activeGroup !== '__ALL__' && item.group !== this.state.activeGroup) {
        return false;
      }
      if (!item.addressable || item.currentValue === null) return false;
      if (
        iface !== '__ALL__' &&
        item.interfaces.length > 0 &&
        !item.interfaces.some((x) => x.toLowerCase() === iface.toLowerCase())
      ) {
        return false;
      }
      if (!this.state.showHidden) {
        const attr = item.attribute.toLowerCase();
        if (attr === 'ignore' || attr === 'r_private' || attr === 'commented') {
          return false;
        }
      }
      return true;
    });
  }

  async writeActivePageToHardware(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const items = this.getActivePageWritableItems();
    if (items.length === 0) {
      this.showToast('warn', 'No writable registers in current page');
      return;
    }
    const pageLabel =
      this.state.activeGroup === '__ALL__'
        ? this.state.activeSheet
        : this.state.activeGroup;
    await this.writeRegisterSetToHardware(items, pageLabel);
  }

  async writeActiveGroup(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const visible = this.getVisibleItems().filter(
      (i) => i.addressable && i.currentValue !== null,
    );
    if (visible.length === 0) {
      this.showToast('warn', 'No writable registers in current group');
      return;
    }
    const label =
      this.state.activeGroup === '__ALL__'
        ? this.state.activeSheet
        : this.state.activeGroup;
    await this.writeRegisterSetToHardware(visible, label);
  }

  private async writeRegisterSetToHardware(
    items: RegisterItem[],
    label: string,
  ): Promise<void> {
    const isPowerSeq = this.state.activeSheet.toLowerCase() === 'power_sequence';
    try {
      this.state.busyLabel = `Writing ${label} (${items.length} regs)...`;
      this.emit();

      let totalCmds = 0;
      if (isPowerSeq) {
        const ordered = [...items].sort(
          (a, b) => (a.priority ?? a.rowIndex) - (b.priority ?? b.rowIndex),
        );
        for (let i = 0; i < ordered.length; i += 1) {
          const item = ordered[i];
          this.state.busyLabel = `Power sequence ${i + 1}/${ordered.length}: ${item.name}`;
          this.emit();
          const sent = await this.session.writeRegister(item, item.currentValue!, false);
          totalCmds += sent.length;
          item.boardValue = item.currentValue;
          if (item.delayMs && item.delayMs > 0) {
            await delayMsAsync(item.delayMs);
          }
        }
      } else {
        const standardEntries = items
          .filter((i) => !i.sscRole)
          .map((item) => ({ item, value: item.currentValue! }));
        const sscItems = items.filter((i) => Boolean(i.sscRole));

        if (standardEntries.length > 0) {
          const sent = await this.session.writeBatch(standardEntries, this.state.autoGpoCommit);
          totalCmds += sent.length;
          for (const { item, value } of standardEntries) {
            item.boardValue = value;
          }
        }
        if (sscItems.length > 0) {
          const lpll20 = this.getLpllBank20();
          if (!readLpllSetFromDumps(this.session.getBankDumps(), lpll20)) {
            await this.session.readWord(lpll20, LPLL_OFFSET_SET_LO);
            await this.session.readWord(lpll20, LPLL_OFFSET_SET_HI);
          }
          const ctx = this.findSscCompanionValues();
          const { cmds } = buildSscWriteCommands({
            role: sscItems.some((i) => i.sscRole === 'fmodulation') ? 'fmodulation' : 'percentage',
            lpllBank20: lpll20,
            lpllSet: ctx.lpllSet,
            fmodKhz: ctx.fmodKhz,
            percentage: ctx.percentage,
            stepMask: ctx.stepMask,
          });
          await this.session.writeCommands(cmds);
          totalCmds += cmds.length;
          for (const item of sscItems) {
            item.boardValue = item.currentValue;
          }
        }
      }

      this.state.busyLabel = null;
      this.appendLog(
        'info',
        `Wrote ${label}: ${items.length} registers (${totalCmds} RIU cmds) to HW.`,
      );
      this.showToast('ok', `Wrote ${label} (${items.length} regs · ${totalCmds} cmds) to HW`);
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Write ${label} failed: ${msg}`);
      this.showToast('err', `Write ${label} failed: ${msg}`, 5000);
      this.emit();
    }
  }

  async dumpRawBank(bank20: number): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      this.state.busyLabel = `Dump Bank ${formatRiuBankHex(bank20)}...`;
      this.emit();
      await this.session.dumpBank(bank20);
      // Also refresh any Excel items mapped to this bank!
      const dumps = this.session.getBankDumps();
      for (const sheet of this.state.workbook.sheets) {
        for (const item of sheet.items) {
          if (item.addressable && item.segments.some((s) => s.riuBank20 === bank20)) {
            const val = unpackRegisterFromDump(item, dumps);
            if (val !== null) item.boardValue = val;
          }
        }
      }
      this.state.busyLabel = null;
      this.showToast('ok', `Read Bank ${formatRiuBankHex(bank20)} (128 words)`);
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', msg);
      this.showToast('err', msg, 4500);
      this.emit();
    }
  }

  async readRawBankWord(bank20: number, offset: number): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      const val = await this.session.readWord(bank20, offset);
      this.showToast('ok', `${formatRiuBankHex(bank20)}[${formatHex(offset, 2)}] = ${formatHex(val, 4)}`);
      this.emit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.showToast('err', msg, 4500);
    }
  }

  async writeRawBankWord(
    bank20: number,
    offset: number,
    value: number,
    mask: number,
  ): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      await this.session.writeCommands([
        {
          kind: 'WordW',
          bank20,
          offset,
          value: value & 0xffff,
          mask: mask & 0xffff,
        },
      ]);
      // Read back that word to confirm actual hardware state
      const rb = await this.session.readWord(bank20, offset);
      const dumps = this.session.getBankDumps();
      for (const sheet of this.state.workbook.sheets) {
        for (const item of sheet.items) {
          if (item.addressable && item.segments.some((s) => s.riuBank20 === bank20 && s.offset === offset)) {
            const v = unpackRegisterFromDump(item, dumps);
            if (v !== null) item.boardValue = v;
          }
        }
      }
      this.showToast(
        'ok',
        `Wrote ${formatRiuBankHex(bank20)}[${formatHex(offset, 2)}] → readback ${formatHex(rb, 4)}`,
      );
      this.emit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', msg);
      this.showToast('err', msg, 4500);
    }
  }

  private async readItemsViaBankDump(items: RegisterItem[], label: string): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const bankSet = new Set<number>();
    for (const item of items) {
      for (const seg of item.segments) bankSet.add(seg.riuBank20);
    }
    const bankList = [...bankSet].sort((a, b) => a - b);
    if (bankList.length === 0) {
      this.showToast('warn', `No direct register banks to read in ${label}`);
      return;
    }

    try {
      this.state.busyLabel = `Dump ${label}: 0/${bankList.length} banks...`;
      this.emit();
      await this.session.dumpBanks(bankList, (done, total, bank20) => {
        this.state.busyLabel = `Dump ${formatRiuBankHex(bank20)} (${done}/${total})...`;
        this.emit();
      });

      // Unpack EVERY item in the workbook whose banks exist in dumps!
      let updated = 0;
      let diffs = 0;
      for (const sheet of this.state.workbook.sheets) {
        for (const item of sheet.items) {
          if (!item.addressable || item.segments.length === 0) continue;
          const val = this.unpackItemFromDumps(item);
          if (val !== null) {
            item.boardValue = val;
            updated += 1;
            if (item.currentValue !== null && val !== item.currentValue) {
              diffs += 1;
            }
          }
        }
      }
      this.state.busyLabel = null;
      this.showToast(
        'ok',
        `Read ${bankList.length} banks, decoded ${updated} registers (${diffs} differ from edit values)`,
      );
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Batch read failed: ${msg}`);
      this.showToast('err', `Batch read failed: ${msg}`, 5000);
      this.emit();
    }
  }

  async writeAllModifiedToBoard(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const entries = this.getModifiedItems()
      .filter((i) => i.addressable && i.currentValue !== null)
      .map((item) => ({ item, value: item.currentValue! }));

    if (entries.length === 0) {
      this.showToast('warn', 'No modified writable registers to send');
      return;
    }

    try {
      this.state.busyLabel = `Batch writing ${entries.length} registers...`;
      this.emit();
      const standardEntries = entries.filter((e) => !e.item.sscRole);
      const sscEntries = entries.filter((e) => Boolean(e.item.sscRole));

      let totalCmds = 0;
      if (standardEntries.length > 0) {
        const cmds = await this.session.writeBatch(standardEntries, this.state.autoGpoCommit);
        totalCmds += cmds.length;
        for (const { item, value } of standardEntries) {
          item.boardValue = value;
        }
      }
      if (sscEntries.length > 0) {
        const lpll20 = this.getLpllBank20();
        if (!readLpllSetFromDumps(this.session.getBankDumps(), lpll20)) {
          await this.session.readWord(lpll20, LPLL_OFFSET_SET_LO);
          await this.session.readWord(lpll20, LPLL_OFFSET_SET_HI);
        }
        const ctx = this.findSscCompanionValues();
        const { cmds } = buildSscWriteCommands({
          role: sscEntries.some((e) => e.item.sscRole === 'fmodulation') ? 'fmodulation' : 'percentage',
          lpllBank20: lpll20,
          lpllSet: ctx.lpllSet,
          fmodKhz: ctx.fmodKhz,
          percentage: ctx.percentage,
          stepMask: ctx.stepMask,
        });
        await this.session.writeCommands(cmds);
        totalCmds += cmds.length;
        for (const { item, value } of sscEntries) {
          item.boardValue = value;
        }
      }
      this.state.busyLabel = null;
      this.appendLog('info', `Batch write complete: ${entries.length} registers (${totalCmds} RIU commands).`);
      this.showToast('ok', `Wrote ${entries.length} modified registers to board`);
      this.emit();
    } catch (err) {
      this.state.busyLabel = null;
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', `Batch write failed: ${msg}`);
      this.showToast('err', `Batch write failed: ${msg}`, 5000);
      this.emit();
    }
  }

  async triggerGpoCommitForActiveGroup(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    const items = this.getVisibleItems();
    const targets = new Map<number, { riuBank20: number; offset: number; bit: number; gpoIndex: number }>();
    for (const item of items) {
      if (item.gpoCommit) targets.set(item.gpoCommit.gpoIndex, item.gpoCommit);
    }
    if (targets.size === 0) {
      this.showToast('warn', 'Current group contains no GPO0..23 registers');
      return;
    }
    const cmds: RiuWriteCommand[] = [];
    for (const g of targets.values()) {
      cmds.push({ kind: 'WordW1', bank20: g.riuBank20, offset: g.offset, value: 0, bit: g.bit });
      cmds.push({ kind: 'WordW1', bank20: g.riuBank20, offset: g.offset, value: 1, bit: g.bit });
    }
    try {
      await this.session.writeCommands(cmds);
      const list = [...targets.keys()].map((n) => `GPO${n}`).join(', ');
      this.showToast('ok', `Triggered VSync latch: ${list}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.showToast('err', `Latch failed: ${msg}`);
    }
  }

  async sendManualShellLine(line: string): Promise<void> {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (!this.state.connected) {
      this.showToast('warn', 'Connect UART before sending terminal commands');
      return;
    }
    try {
      await this.session.sendRawLine(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', msg);
    }
  }

  async sendSingleCtrlC(): Promise<void> {
    if (!this.state.connected) {
      this.showToast('warn', 'Please connect UART first');
      return;
    }
    try {
      await this.session.sendControlChar('\x03', '^C (Ctrl+C)');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.appendLog('err', msg);
    }
  }

  toggleCtrlCFlood(): void {
    if (this.state.ctrlCSpamming) {
      this.stopCtrlCFlood(true);
      return;
    }
    if (!this.state.connected) {
      this.showToast('warn', 'Connect UART before starting Ctrl+C break flood');
      return;
    }

    this.state.ctrlCSpamming = true;
    this.ctrlCRxTail = '';
    this.appendLog('info', 'Started continuous Ctrl+C flood (every 40ms); will auto-stop on interactive console prompt...');
    this.showToast('warn', 'Sending continuous Ctrl+C — power on board to break into console...');

    // Match real interactive shell prompts (e.g. "console:/ $", "console:/ #", "root@host:~# ")
    // without falsely triggering on kernel boot lines like "console [ttyS0] enabled" or "console=ttyS0".
    const PROMPT_RE =
      /(?:(?:^|\n)(?:[A-Za-z0-9_@.-]+\s+)?[A-Za-z0-9_@.-]{1,36}:\/\s*[$#]\s*$|console:\/\s*[$#]|root@[A-Za-z0-9_.-]+[:~/#\s]*#\s*$)/;

    this.unsubCtrlCRx?.();
    this.unsubCtrlCRx = this.session.onRawRx((chunk) => {
      if (!this.state.ctrlCSpamming) return;
      this.ctrlCRxTail = (this.ctrlCRxTail + chunk.replace(/\r/g, '')).slice(-240);
      if (PROMPT_RE.test(this.ctrlCRxTail)) {
        this.stopCtrlCFlood(false);
        this.appendLog('info', 'Interactive console prompt detected; stopped Ctrl+C flood automatically.');
        this.showToast('ok', 'Console prompt detected; Ctrl+C flood stopped');
      }
    });

    let sending = false;
    const fireOnce = (): void => {
      if (!this.state.ctrlCSpamming || !this.state.connected || sending) return;
      sending = true;
      void this.session
        .sendControlChar('\x03')
        .catch(() => {
          this.stopCtrlCFlood(false);
        })
        .finally(() => {
          sending = false;
        });
    };

    fireOnce();
    this.ctrlCTimer = setInterval(fireOnce, 40);
    this.emit();
  }

  stopCtrlCFlood(userStopped = true): void {
    if (this.ctrlCTimer) {
      clearInterval(this.ctrlCTimer);
      this.ctrlCTimer = null;
    }
    this.unsubCtrlCRx?.();
    this.unsubCtrlCRx = null;
    this.ctrlCRxTail = '';
    if (this.state.ctrlCSpamming) {
      this.state.ctrlCSpamming = false;
      if (userStopped) {
        this.appendLog('info', 'Stopped Ctrl+C flood.');
      }
      this.emit();
    }
  }

  // ---------- Script Generation & Lossless Save ----------

  buildScriptForModified(): string {
    const entries = this.getModifiedItems()
      .filter((i) => i.addressable && i.currentValue !== null)
      .map((item) => ({ item, value: item.currentValue! }));
    const standard = entries.filter((e) => !e.item.sscRole);
    const ssc = entries.filter((e) => Boolean(e.item.sscRole));
    const cmds: RiuWriteCommand[] = buildBatchWriteCommands(standard, {
      autoGpoCommit: this.state.autoGpoCommit,
    });
    if (ssc.length > 0) {
      const ctx = this.findSscCompanionValues();
      const sscOut = buildSscWriteCommands({
        role: ssc.some((e) => e.item.sscRole === 'fmodulation') ? 'fmodulation' : 'percentage',
        lpllBank20: this.getLpllBank20(),
        lpllSet: ctx.lpllSet,
        fmodKhz: ctx.fmodKhz,
        percentage: ctx.percentage,
        stepMask: ctx.stepMask,
      });
      cmds.push(...sscOut.cmds);
    }
    return formatRiuScript(
      cmds,
      `TCON RIU Patch Script (${entries.length} registers from ${this.state.workbook.fileName})`,
      this.getRiuFormatOptions(),
    );
  }

  buildScriptForSingleItem(item: RegisterItem): string {
    if (!item.addressable || item.currentValue === null) return '';
    const cmds = this.resolveCommandsForItem(item, item.currentValue);
    return formatRiuScript(
      cmds,
      `${item.sheet} / ${item.group} / ${item.name}`,
      this.getRiuFormatOptions(),
    );
  }

  exportLosslessWorkbook(): { fileName: string; bytes: Uint8Array; modeLabel: string } {
    const wb = this.state.workbook;
    const patches = this.getPatches();
    if (patches.length === 0) {
      throw new Error('No modified registers to export.');
    }

    if (wb.sourceExt === 'xls' && wb.sourceBuffer) {
      const bytes = patchBiff8Xls(wb.sourceBuffer, patches);
      return {
        fileName: buildPatchedFileName(wb.fileName, 'xls'),
        bytes,
        modeLabel: wb.wasEncrypted
          ? 'Lossless binary .xls (preserves 100% styles & original RC4 encryption)'
          : 'Lossless binary .xls (preserves 100% styles)',
      };
    }

    if ((wb.sourceExt === 'xlsx' || wb.sourceExt === 'xlsm') && wb.sourceBuffer) {
      const bytes = patchXlsxZip(wb.sourceBuffer, patches);
      return {
        fileName: buildPatchedFileName(wb.fileName, wb.sourceExt),
        bytes,
        modeLabel: `Lossless ZIP .${wb.sourceExt} (patches only target cell XML)`,
      };
    }

    if (!wb.rawWorkbook) {
      throw new Error('Current workbook cannot be exported');
    }
    const bytes = exportPatchedWorkbook(wb.rawWorkbook, patches, 'xlsx');
    return {
      fileName: buildPatchedFileName(wb.fileName, 'xlsx'),
      bytes,
      modeLabel: 'Standard .xlsx export',
    };
  }
}

function readStoredNumber(key: string, fallback: number, min: number, max: number): number {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const n = Number.parseInt(raw, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  } catch {
    return fallback;
  }
}

function saveStoredNumber(key: string, val: number): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, String(val));
    }
  } catch {
    // ignore storage errors
  }
}

function delayMsAsync(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

