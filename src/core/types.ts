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
