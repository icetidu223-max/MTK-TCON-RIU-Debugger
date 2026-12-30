import type * as XLSX from 'xlsx';

export type PatchItem = {
  sheet: string;
  cell: string;
  group?: string;
  name?: string;
  oldValue: string | number | null;
  newValue: string | number | null;
};

export type RiuBankMode = '20bit' | '16bit';

export type RiuProtocolMode = 'utopia-riuinfo' | 'mt9219-sysfs-devmem';

export type Mt9219WriteBackend = 'clkdbg' | 'devmem';

export type DevmemWidthMode = 'bytes' | 'bits';

export type Mt9219RiuConfig = {
  /** Linux 5.x GKI mediatek-drm-tv-kms sysfs debug root */
  sysfsDbgDir: string;
  /** SoC RIU physical base address (MT9219 / MT5873 DTB: 0x1C000000) */
  riuPhysBase: number;
  /** Register write & single-word read backend on MT9219: kernel /proc/clkdbg (clk_dbg.ko, default) or /dev/mem */
  writeBackend: Mt9219WriteBackend;
  /** Kernel procfs node provided by clk_dbg.ko (default: '/proc/clkdbg') */
  clkdbgProcPath: string;
  /** Kernel module path auto-loaded if /proc/clkdbg is absent (default: '/vendor/lib/modules/clk_dbg.ko') */
  clkdbgModulePath: string;
  /** devmem command path (e.g. 'devmem', '/vendor/bin/devmem', or 'busybox devmem') */
  devmemBin: string;
  /** Toybox /vendor/bin/devmem takes bytes ('4'); BusyBox devmem takes bits ('32') */
  devmemWidthMode: DevmemWidthMode;
};

export type BankPrefixRule = {
  id: string;
  label: string;
  rangeStart: number;
  rangeEnd: number;
  prefix: number;
};

export type BankEntry = {
  name: string;
  bank16: number;
  riuBank20: number;
  customOverride?: boolean;
};

export type BitSegment = {
  bankName: string;
  bank16: number;
  riuBank20: number;
  offset: number;
  msb: number;
  lsb: number;
  width: number;
  mask16: number;
  valueShift: number;
};

export type IndirectAccessSpec = {
  selector?: {
    tag: string;
    index: number;
    segment: BitSegment;
  };
  cmd?: {
    tag: string;
    value: number;
    segment: BitSegment;
  };
  readSeg?: BitSegment;
  writeSeg?: BitSegment;
  writeTrigger?: BitSegment;
  rawLines: string[];
};

export type GpoCommitTarget = {
  gpoIndex: number;
  riuBank20: number;
  offset: number;
  bit: number;
};

export type UiControlKind =
  | 'checkbox'
  | 'combobox'
  | 'editbox'
  | 'scrollbar'
  | 'scrollbar_editbox';

export type EnumOption = {
  value: number;
  label: string;
};

export type RegisterItem = {
  id: string;
  sheet: string;
  rowIndex: number;
  group: string;
  name: string;
  attribute: string;
  interfaces: string[];
  padName?: string;
  bankRaw: string;
  subBankRaw: string;
  addressRaw: string;
  valueCell: string;
  valueColHeader: string;
  originalRawValue: string | number | null;
  displayFormat: 'dec' | 'hex';
  excelValue: number | null;
  currentValue: number | null;
  boardValue: number | null;
  uiType: UiControlKind;
  uiTypeRaw: string;
  min: number;
  max: number;
  totalBits: number;
  options: EnumOption[];
  rangeRaw: string;
  description: string;
  segments: BitSegment[];
  indirect?: IndirectAccessSpec;
  gpoCommit?: GpoCommitTarget;
  formula?: string;
  sscRole?: 'fmodulation' | 'percentage';
  delayMs?: number;
  priority?: number;
  patchTarget?: string;
  addressable: boolean;
  unresolvedReason?: string;
};

export type RegisterGroup = {
  name: string;
  items: RegisterItem[];
};

export type RegisterSheet = {
  name: string;
  valueColHeader: string;
  groups: RegisterGroup[];
  items: RegisterItem[];
  uniqueRiuBanks: number[];
};

export type WorkbookMeta = {
  formatVersion: string;
  toolVersion: string;
  projectName?: string;
  chipFamily: string;
  panelInterface: string;
  deviceIdAddr: string;
  deviceIdNo: string;
};

export type ParsedTconWorkbook = {
  fileName: string;
  sourceExt: 'xls' | 'xlsx' | 'xlsm' | 'demo';
  sourceBuffer: ArrayBuffer | null;
  wasEncrypted: boolean;
  rawWorkbook: XLSX.WorkBook | null;
  riuBankMode: RiuBankMode;
  riuProtocol: RiuProtocolMode;
  meta: WorkbookMeta;
  banks: BankEntry[];
  bankMap: Map<string, BankEntry>;
  interfaces: string[];
  sheets: RegisterSheet[];
  itemsById: Map<string, RegisterItem>;
};

export type RiuWriteCommand =
  | {
      kind: 'WordW';
      bank20: number;
      offset: number;
      value: number;
      mask: number;
      comment?: string;
    }
  | {
      kind: 'WordW1';
      bank20: number;
      offset: number;
      value: 0 | 1;
      bit: number;
      comment?: string;
    };

export type BankDumpMap = Map<number, Uint16Array>; // riuBank20 -> 128 words (0x00..0x7F)

export type ConsoleLogEntry = {
  id: number;
  timestamp: string;
  direction: 'tx' | 'rx' | 'info' | 'warn' | 'err';
  text: string;
};
