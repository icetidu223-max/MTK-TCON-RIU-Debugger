import * as XLSX from 'xlsx';
import { decodeWorkbookGraffito, decryptMtkXlsBuffer } from './mtkXlsDecrypt';
import {
  DEFAULT_BANK_PREFIX_RULES,
  formatHex,
  inferGpoCommitTarget,
  mapBank16ToRiu20,
  parseRegisterAddress,
} from './riuCodec';
import {
  LPLL_BANK16,
  LPLL_OFFSET_SPAN,
  LPLL_OFFSET_STEP,
  detectSscFormulaRole,
} from './sscFormula';
import type {
  BankEntry,
  BankPrefixRule,
  EnumOption,
  ParsedTconWorkbook,
  RegisterGroup,
  RegisterItem,
  RegisterSheet,
  RiuBankMode,
  RiuProtocolMode,
  UiControlKind,
  WorkbookMeta,
} from './types';

const SKIP_SHEETS = new Set([
  'main',
  'version',
  'history',
  'od_2d',
  'spatialod_table',
  'gamma',
]);

export type ParseWorkbookOptions = {
  prefixRules?: BankPrefixRule[];
  bankOverrides?: Record<string, number>;
  bankModeOverride?: RiuBankMode;
  protocolOverride?: RiuProtocolMode;
};

/**
 * Detect whether a workbook belongs to MT9219 (MT5873, Linux 5.x GKI):
 * - Explicit chipFamily / projectName / fileName matching 9219, 5873, or merak
 * - Or unified 0x24xx/0xA3xx bank map that includes MT9219-specific BK1730 (0x1730)
 */
export function isMt9219Workbook(
  meta: WorkbookMeta,
  rawBankEntries: Array<{ name: string; bank16: number }>,
  fileName = '',
): boolean {
  const hintText = `${fileName} ${meta.chipFamily} ${meta.projectName ?? ''}`;
  if (/9219|5873|merak/i.test(hintText)) {
    return true;
  }
  const bankSet = new Set(rawBankEntries.map((b) => b.bank16));
  const hasUnifiedTcon =
    bankSet.has(0x2446) ||
    bankSet.has(0x2423) ||
    bankSet.has(0x2430) ||
    rawBankEntries.some((b) => b.bank16 >= 0xa000 && b.bank16 <= 0xafff);
  if (hasUnifiedTcon && bankSet.has(0x1730)) {
    return true;
  }
  return false;
}

export function detectRiuProtocolMode(
  meta: WorkbookMeta,
  rawBankEntries: Array<{ name: string; bank16: number }>,
  fileName = '',
): RiuProtocolMode {
  return isMt9219Workbook(meta, rawBankEntries, fileName)
    ? 'mt9219-sysfs-devmem'
    : 'utopia-riuinfo';
}

export function detectRiuBankMode(
  meta: WorkbookMeta,
  rawBankEntries: Array<{ name: string; bank16: number }>,
  fileName = '',
): RiuBankMode {
  // MT9219 (MT5873) uses raw 16-bit bank IDs in panel_reg_dump (0x2423, 0x2446, 0xA3A0, 0x1730)
  if (isMt9219Workbook(meta, rawBankEntries, fileName)) {
    return '16bit';
  }
  const bankSet = new Set(rawBankEntries.map((b) => b.bank16));
  const nameSet = new Set(rawBankEntries.map((b) => b.name.toUpperCase()));
  // MT9603 / MT9016 / MT9633 indicators (20-bit RIU bank prefix: 0x1xxxx / 0x3xxxx)
  if (
    bankSet.has(0x2446) ||
    bankSet.has(0x2423) ||
    bankSet.has(0x2430) ||
    rawBankEntries.some((b) => b.bank16 >= 0xa000 && b.bank16 <= 0xafff) ||
    meta.deviceIdNo.toLowerCase() === '0x0111'
  ) {
    return '20bit';
  }
  // MT9216 / MT9011 indicators (16-bit raw RIU bank IDs: 0x1031, 0x111E, 0x3038/39/3A)
  if (
    bankSet.has(0x111e) ||
    bankSet.has(0x1031) ||
    bankSet.has(0x3038) ||
    bankSet.has(0x3039) ||
    nameSet.has('MODA') ||
    meta.deviceIdNo.toLowerCase() === '0xfb' ||
    /9216|9011/i.test(meta.chipFamily)
  ) {
    return '16bit';
  }
  return '20bit';
}

export function parseTconWorkbookBuffer(
  fileName: string,
  buffer: ArrayBuffer,
  options: ParseWorkbookOptions = {},
): ParsedTconWorkbook {
  const prefixRules = options.prefixRules ?? DEFAULT_BANK_PREFIX_RULES;
  const bankOverrides = options.bankOverrides ?? {};

  const lowerName = fileName.toLowerCase();
  const sourceExt: ParsedTconWorkbook['sourceExt'] = lowerName.endsWith('.xlsm')
    ? 'xlsm'
    : lowerName.endsWith('.xlsx')
      ? 'xlsx'
      : 'xls';

  const dec =
    sourceExt === 'xls'
      ? decryptMtkXlsBuffer(buffer)
      : { buffer, isOle2: false, wasEncrypted: false };

  const rawWorkbook = XLSX.read(new Uint8Array(dec.buffer), {
    type: 'array',
    cellFormula: true,
    cellStyles: false,
  });
  decodeWorkbookGraffito(rawWorkbook);

  const { meta, riuBankMode, riuProtocol, banks, bankMap, activeValueCols } = parseMainAndVersion(
    rawWorkbook,
    fileName,
    prefixRules,
    bankOverrides,
    options.bankModeOverride,
    options.protocolOverride,
  );

  const sheets: RegisterSheet[] = [];
  const itemsById = new Map<string, RegisterItem>();
  const interfaceSet = new Set<string>();
  if (meta.panelInterface) interfaceSet.add(meta.panelInterface);

  for (const sheetName of rawWorkbook.SheetNames) {
    if (SKIP_SHEETS.has(sheetName.toLowerCase())) continue;
    const ws = rawWorkbook.Sheets[sheetName];
    if (!ws) continue;
    const parsedSheet = parseRegisterSheet(
      sheetName,
      ws,
      bankMap,
      activeValueCols.get(sheetName.toLowerCase()),
      prefixRules,
      bankOverrides,
      riuBankMode,
    );
    if (!parsedSheet || parsedSheet.items.length === 0) continue;
    sheets.push(parsedSheet);
    for (const item of parsedSheet.items) {
      itemsById.set(item.id, item);
      for (const iface of item.interfaces) {
        interfaceSet.add(iface);
      }
    }
  }

  return {
    fileName,
    sourceExt,
    sourceBuffer: buffer,
    wasEncrypted: dec.wasEncrypted,
    rawWorkbook,
    riuBankMode,
    riuProtocol,
    meta,
    banks,
    bankMap,
    interfaces: [...interfaceSet].sort(),
    sheets,
    itemsById,
  };
}

/**
 * Recompute RIU bank mappings for an already-loaded workbook after the user
 * edits Bank mode (16-bit vs 20-bit), prefix rules, or per-bank overrides in Settings.
 */
export function reapplyBankPrefixRules(
  workbook: ParsedTconWorkbook,
  prefixRules: BankPrefixRule[],
  bankOverrides: Record<string, number>,
  bankMode: RiuBankMode = workbook.riuBankMode,
): void {
  workbook.riuBankMode = bankMode;
  for (const bank of workbook.banks) {
    bank.riuBank20 = mapBank16ToRiu20(bank.bank16, bank.name, prefixRules, bankOverrides, bankMode);
    bank.customOverride =
      bankOverrides[bank.name.toUpperCase()] !== undefined ||
      bankOverrides[formatHex(bank.bank16, 4).toUpperCase()] !== undefined;
  }

  for (const sheet of workbook.sheets) {
    const bankSet = new Set<number>();
    for (const item of sheet.items) {
      for (const seg of item.segments) {
        seg.riuBank20 = mapBank16ToRiu20(
          seg.bank16,
          seg.bankName,
          prefixRules,
          bankOverrides,
          bankMode,
        );
        bankSet.add(seg.riuBank20);
      }
      if (item.indirect) {
        const ind = item.indirect;
        const allSegs = [
          ind.selector?.segment,
          ind.cmd?.segment,
          ind.readSeg,
          ind.writeSeg,
          ind.writeTrigger,
        ];
        for (const seg of allSegs) {
          if (!seg) continue;
          seg.riuBank20 = mapBank16ToRiu20(
            seg.bank16,
            seg.bankName,
            prefixRules,
            bankOverrides,
            bankMode,
          );
          bankSet.add(seg.riuBank20);
        }
      }
      if (item.gpoCommit) {
        const isMt9216 = item.segments.some(
          (s) => s.bank16 === 0x3038 || s.bank16 === 0x3039 || s.bank16 === 0x303a,
        );
        if (isMt9216) {
          item.gpoCommit.riuBank20 = mapBank16ToRiu20(
            0x3038,
            'TCBK8',
            prefixRules,
            bankOverrides,
            bankMode,
          );
        } else {
          const ctrl16 = item.gpoCommit.gpoIndex >= 16 ? 0x2445 : 0x2444;
          item.gpoCommit.riuBank20 = mapBank16ToRiu20(
            ctrl16,
            item.gpoCommit.gpoIndex >= 16 ? 'TCBK5' : 'TCBK4',
            prefixRules,
            bankOverrides,
            bankMode,
          );
        }
      }
    }
    sheet.uniqueRiuBanks = [...bankSet].sort((a, b) => a - b);
  }
}

function parseMainAndVersion(
  wb: XLSX.WorkBook,
  fileName: string,
  prefixRules: BankPrefixRule[],
  bankOverrides: Record<string, number>,
  bankModeOverride?: RiuBankMode,
  protocolOverride?: RiuProtocolMode,
): {
  meta: WorkbookMeta;
  riuBankMode: RiuBankMode;
  riuProtocol: RiuProtocolMode;
  banks: BankEntry[];
  bankMap: Map<string, BankEntry>;
  activeValueCols: Map<string, string>;
} {
  const meta: WorkbookMeta = {
    formatVersion: '',
    toolVersion: '',
    projectName: '',
    chipFamily: '',
    panelInterface: '',
    deviceIdAddr: '',
    deviceIdNo: '',
  };
  const rawBankRows: Array<{ name: string; parsedBank: number; bank16: number }> = [];
  const activeValueCols = new Map<string, string>();

  const mainSheet = wb.Sheets['Main'];
  if (mainSheet) {
    const rows = XLSX.utils.sheet_to_json(mainSheet, { header: 1, defval: '' }) as unknown[][];
    let inBankTable = false;

    for (let r = 0; r < rows.length; r += 1) {
      const row = rows[r] ?? [];
      const col0 = cellStr(row[0]);
      const col1 = cellStr(row[1]);
      const col2 = cellStr(row[2]);
      const lower0 = col0.toLowerCase();

      if (lower0 === 'format version') meta.formatVersion = col1;
      else if (lower0 === 'tool version') meta.toolVersion = col1;
      else if (lower0 === 'project name') meta.projectName = col1;
      else if (lower0 === 'chip family') meta.chipFamily = col1;
      else if (lower0 === 'chip device id address') meta.deviceIdAddr = col1;
      else if (lower0 === 'chip device id no.') meta.deviceIdNo = col1;

      if (col1.toLowerCase() === 'panel interface' && r + 1 < rows.length) {
        const nextVal = cellStr((rows[r + 1] ?? [])[1]) || cellStr((rows[r + 1] ?? [])[0]);
        if (nextVal) meta.panelInterface = nextVal;
      }
      if (lower0 === 'panel interface' && col1) {
        meta.panelInterface = col1;
      }

      if (lower0 === 'bank name' && col1.toLowerCase().includes('bank number')) {
        inBankTable = true;
        continue;
      }
      if (inBankTable) {
        if (!col0 || !col1) {
          if (rawBankRows.length > 0) inBankTable = false;
        } else {
          const parsedBank = parseNumericToken(col1);
          if (parsedBank !== null) {
            const bank16 = parsedBank > 0xffff ? parsedBank & 0xffff : parsedBank;
            rawBankRows.push({ name: col0, parsedBank, bank16 });
          } else {
            inBankTable = false;
          }
        }
      }

      for (const candidate of [col0, col1, col2]) {
        if (!candidate.includes('.')) continue;
        for (const line of candidate.split(/\r?\n|\r/)) {
          const m = /^([A-Za-z0-9_]+)\.(Value(?:\.[A-Za-z0-9_]+)?)$/i.exec(line.trim());
          if (m) {
            activeValueCols.set(m[1].toLowerCase(), m[2]);
          }
        }
      }
    }
  }

  const verSheet = wb.Sheets['Version'];
  if (verSheet && !meta.panelInterface) {
    const rows = XLSX.utils.sheet_to_json(verSheet, { header: 1, defval: '' }) as unknown[][];
    for (const row of rows) {
      const k = cellStr(row[0]).toLowerCase();
      if (k.includes('interface') && cellStr(row[1])) {
        meta.panelInterface = cellStr(row[1]);
        break;
      }
    }
  }

  const riuProtocol = protocolOverride ?? detectRiuProtocolMode(meta, rawBankRows, fileName);
  const riuBankMode = bankModeOverride ?? detectRiuBankMode(meta, rawBankRows, fileName);
  const banks: BankEntry[] = [];
  const bankMap = new Map<string, BankEntry>();
  for (const row of rawBankRows) {
    const riuBank20 =
      row.parsedBank > 0xffff
        ? row.parsedBank
        : mapBank16ToRiu20(row.bank16, row.name, prefixRules, bankOverrides, riuBankMode);
    const entry: BankEntry = {
      name: row.name,
      bank16: row.bank16,
      riuBank20,
      customOverride:
        bankOverrides[row.name.toUpperCase()] !== undefined ||
        bankOverrides[formatHex(row.bank16, 4).toUpperCase()] !== undefined,
    };
    banks.push(entry);
    bankMap.set(row.name.toUpperCase(), entry);
    bankMap.set(formatHex(row.bank16, 4).toUpperCase(), entry);
  }

  return { meta, riuBankMode, riuProtocol, banks, bankMap, activeValueCols };
}

function parseRegisterSheet(
  sheetName: string,
  ws: XLSX.WorkSheet,
  bankMap: Map<string, BankEntry>,
  preferredValueCol: string | undefined,
  prefixRules: BankPrefixRule[],
  bankOverrides: Record<string, number>,
  riuBankMode: RiuBankMode,
): RegisterSheet | null {
  if (sheetName.toLowerCase() === 'power_sequence') {
    return parsePowerSequenceSheet(sheetName, ws, bankMap, prefixRules, bankOverrides, riuBankMode);
  }
  const ref = ws['!ref'];
  if (!ref) return null;
  const range = XLSX.utils.decode_range(ref);

  // Locate header row containing "Name", "Bank", "Address" (usually row 2, 0-based index 1)
  let headerRowIdx = -1;
  let headers: string[] = [];
  for (let r = range.s.r; r <= Math.min(range.e.r, 5); r += 1) {
    const rowVals: string[] = [];
    for (let c = range.s.c; c <= range.e.c; c += 1) {
      rowVals.push(getCellText(ws, r, c));
    }
    const lowerSet = new Set(rowVals.map((h) => h.toLowerCase()));
    if (lowerSet.has('name') && lowerSet.has('bank') && lowerSet.has('address')) {
      headerRowIdx = r;
      headers = rowVals;
      break;
    }
  }
  if (headerRowIdx < 0) return null;

  const findCol = (pred: (lower: string) => boolean): number =>
    headers.findIndex((h) => pred(h.toLowerCase()));

  const colSheetTarget = findCol((h) => h === 'sheetname');
  const colPosition = findCol((h) => h === 'position');
  const colGroup = findCol((h) => h === 'group');
  const colName = findCol((h) => h === 'name');
  const colAttr = findCol((h) => h === 'attribute');
  const colIface = findCol((h) => h === 'interface');
  const colBank = findCol((h) => h === 'bank');
  const colSubBank = findCol((h) => h === 'sub-bank' || h === 'subbank');
  const colAddr = findCol((h) => h === 'address');
  const colPad = findCol((h) => h === 'pad name');
  const colUi = findCol((h) => h === 'ui type' || h === 'uitype');
  const colRange = findCol((h) => h === 'range');
  const colDesc = findCol((h) => h === 'description');
  const colFormula = findCol((h) => h === 'formula');

  let colVal = -1;
  if (preferredValueCol) {
    colVal = findCol((h) => h === preferredValueCol.toLowerCase());
  }
  if (colVal < 0) {
    colVal = findCol((h) => h === 'value.2d');
  }
  if (colVal < 0) {
    colVal = findCol((h) => h === 'value');
  }
  if (colVal < 0) {
    colVal = findCol((h) => h.startsWith('value'));
  }
  if (colVal < 0) return null;

  const valueColHeader = headers[colVal] || 'Value';
  const items: RegisterItem[] = [];
  const groupOrder: string[] = [];
  const groupMap = new Map<string, RegisterItem[]>();
  const bankSet = new Set<number>();

  let currentGroup = sheetName;
  let currentSheetTarget = '';
  let currentPosition = '';

  for (let r = headerRowIdx + 1; r <= range.e.r; r += 1) {
    const rawTarget = colSheetTarget >= 0 ? getCellText(ws, r, range.s.c + colSheetTarget) : '';
    const rawPos = colPosition >= 0 ? getCellText(ws, r, range.s.c + colPosition) : '';
    const groupCell = colGroup >= 0 ? getCellText(ws, r, range.s.c + colGroup) : '';

    if (rawTarget) currentSheetTarget = rawTarget;
    if (rawPos) currentPosition = rawPos;
    if (groupCell) currentGroup = groupCell;

    const name = getCellText(ws, r, range.s.c + colName);
    const bankRaw = getCellText(ws, r, range.s.c + colBank);
    const subBankRaw = colSubBank >= 0 ? getCellText(ws, r, range.s.c + colSubBank) : '';
    const addressRaw = getCellText(ws, r, range.s.c + colAddr);

    // Skip blank rows and visual separator rows ("-" with no address)
    if (!name && !addressRaw) continue;
    if (name === '-' && !addressRaw && !bankRaw) continue;

    const isCommented =
      rawTarget.startsWith('//') ||
      groupCell.startsWith('//') ||
      name.startsWith('//') ||
      currentGroup.startsWith('//');

    const rawAttr = colAttr >= 0 ? getCellText(ws, r, range.s.c + colAttr).toLowerCase() : '';
    const attribute = rawAttr || (isCommented ? 'commented' : '');
    const ifaceRaw = colIface >= 0 ? getCellText(ws, r, range.s.c + colIface) : '';
    const padName = colPad >= 0 ? getCellText(ws, r, range.s.c + colPad) || undefined : undefined;
    const uiTypeRaw = colUi >= 0 ? getCellText(ws, r, range.s.c + colUi) : '';
    const rangeRaw = colRange >= 0 ? getCellText(ws, r, range.s.c + colRange) : '';
    const description = colDesc >= 0 ? getCellText(ws, r, range.s.c + colDesc) : '';
    const formula = colFormula >= 0 ? getCellText(ws, r, range.s.c + colFormula) || undefined : undefined;

    const absValCol = range.s.c + colVal;
    const valueCell = XLSX.utils.encode_cell({ r, c: absValCol });
    const rawCellObj = ws[valueCell] as XLSX.CellObject | undefined;
    const originalRawValue = extractRawCellValue(rawCellObj);
    const { parsedNum, isHex } = parseValueWithFormat(originalRawValue);

    const parsedAddr = parseRegisterAddress(
      bankRaw,
      addressRaw,
      bankMap,
      prefixRules,
      bankOverrides,
      riuBankMode,
    );

    const sscRole = detectSscFormulaRole({ name, formula, bankRaw, addressRaw });
    if (sscRole) {
      const lpllEntry = bankMap.get('LPLL');
      const lpll16 = lpllEntry?.bank16 ?? LPLL_BANK16;
      const lpll20 =
        lpllEntry?.riuBank20 ??
        mapBank16ToRiu20(lpll16, 'LPLL', prefixRules, bankOverrides, riuBankMode);
      bankSet.add(lpll20);
      if (!parsedAddr.addressable) {
        parsedAddr.addressable = true;
        parsedAddr.unresolvedReason = undefined;
      }
      if (parsedAddr.segments.length === 0) {
        const stepWidth = addressRaw.includes('0x17[15:0]') ? 16 : 14;
        const isSpan = sscRole === 'fmodulation';
        const w = isSpan ? 14 : stepWidth;
        parsedAddr.segments = [
          {
            bankName: 'LPLL',
            bank16: lpll16,
            riuBank20: lpll20,
            offset: isSpan ? LPLL_OFFSET_SPAN : LPLL_OFFSET_STEP,
            msb: w - 1,
            lsb: 0,
            width: w,
            mask16: ((1 << w) - 1) & 0xffff,
            valueShift: 0,
          },
        ];
        parsedAddr.totalBits = w;
      }
    }

    const { options, min, max, rangeIsHex } = parseRangeSpec(
      rangeRaw,
      parsedAddr.totalBits,
    );
    const uiType = normalizeUiType(uiTypeRaw, options.length > 0, min, max);

    const effectiveGroup =
      colSheetTarget >= 0
        ? [
            (rawTarget || currentSheetTarget).replace(/^\/\//, ''),
            rawPos || currentPosition,
            groupCell || currentGroup,
          ]
            .filter(Boolean)
            .join(' / ') || sheetName
        : currentGroup;

    const gpoCommit = inferGpoCommitTarget(
      effectiveGroup,
      parsedAddr.segments,
      prefixRules,
      bankOverrides,
      riuBankMode,
    );

    for (const seg of parsedAddr.segments) {
      bankSet.add(seg.riuBank20);
    }
    if (parsedAddr.indirect?.readSeg) {
      bankSet.add(parsedAddr.indirect.readSeg.riuBank20);
    }
    if (parsedAddr.indirect?.writeSeg) {
      bankSet.add(parsedAddr.indirect.writeSeg.riuBank20);
    }

    const displayFormat: 'dec' | 'hex' = isHex || (originalRawValue === null && rangeIsHex) ? 'hex' : 'dec';

    const item: RegisterItem = {
      id: `${sheetName}!${valueCell}`,
      sheet: sheetName,
      rowIndex: r + 1,
      group: effectiveGroup,
      name: name || `(Row ${r + 1})`,
      attribute,
      interfaces: parseInterfaceList(ifaceRaw),
      padName,
      bankRaw,
      subBankRaw,
      addressRaw,
      valueCell,
      valueColHeader,
      originalRawValue,
      displayFormat,
      excelValue: parsedNum,
      currentValue: parsedNum,
      boardValue: null,
      uiType,
      uiTypeRaw,
      min,
      max,
      totalBits: parsedAddr.totalBits,
      options,
      rangeRaw,
      description,
      segments: parsedAddr.segments,
      indirect: parsedAddr.indirect,
      gpoCommit,
      formula,
      sscRole,
      patchTarget: colSheetTarget >= 0 ? (rawTarget || currentSheetTarget) : undefined,
      addressable: parsedAddr.addressable,
      unresolvedReason: parsedAddr.unresolvedReason,
    };

    items.push(item);
    let grpItems = groupMap.get(effectiveGroup);
    if (!grpItems) {
      grpItems = [];
      groupMap.set(effectiveGroup, grpItems);
      groupOrder.push(effectiveGroup);
    }
    grpItems.push(item);
  }

  const groups: RegisterGroup[] = groupOrder.map((gName) => ({
    name: gName,
    items: groupMap.get(gName)!,
  }));

  return {
    name: sheetName,
    valueColHeader,
    groups,
    items,
    uniqueRiuBanks: [...bankSet].sort((a, b) => a - b),
  };
}

function parsePowerSequenceSheet(
  sheetName: string,
  ws: XLSX.WorkSheet,
  bankMap: Map<string, BankEntry>,
  prefixRules: BankPrefixRule[],
  bankOverrides: Record<string, number>,
  riuBankMode: RiuBankMode,
): RegisterSheet | null {
  const ref = ws['!ref'];
  if (!ref) return null;
  const range = XLSX.utils.decode_range(ref);

  const items: RegisterItem[] = [];
  const groupOrder: string[] = [];
  const groupMap = new Map<string, RegisterItem[]>();
  const bankSet = new Set<number>();

  let currentGroup = 'Power_Sequence_On';
  let colBank = 0;
  let colSub = 1;
  let colAddr = 2;
  let colVal = 3;
  let colDelay = 4;
  let colPrio = 5;
  let colDesc = 6;
  let inSection = false;

  for (let r = range.s.r; r <= range.e.r; r += 1) {
    const c0 = getCellText(ws, r, range.s.c);
    if (/^Power_Sequence/i.test(c0)) {
      currentGroup = c0;
      inSection = false;
      continue;
    }

    const rowHeaders: string[] = [];
    for (let c = range.s.c; c <= Math.min(range.e.c, range.s.c + 10); c += 1) {
      rowHeaders.push(getCellText(ws, r, c).toLowerCase());
    }
    if (rowHeaders.includes('bank') && rowHeaders.includes('address') && rowHeaders.includes('value')) {
      colBank = rowHeaders.indexOf('bank');
      colSub = rowHeaders.indexOf('sub-bank');
      colAddr = rowHeaders.indexOf('address');
      colVal = rowHeaders.indexOf('value');
      colDelay = rowHeaders.findIndex((h) => h.includes('delay'));
      colPrio = rowHeaders.findIndex((h) => h.includes('priority'));
      colDesc = rowHeaders.indexOf('description');
      inSection = true;
      continue;
    }
    if (!inSection) continue;

    const bankRaw = getCellText(ws, r, range.s.c + colBank);
    const subBankRaw = colSub >= 0 ? getCellText(ws, r, range.s.c + colSub) : '';
    const addressRaw = getCellText(ws, r, range.s.c + colAddr);
    if (!bankRaw && !addressRaw) continue;

    const absValCol = range.s.c + colVal;
    const valueCell = XLSX.utils.encode_cell({ r, c: absValCol });
    const rawCellObj = ws[valueCell] as XLSX.CellObject | undefined;
    const originalRawValue = extractRawCellValue(rawCellObj);
    const { parsedNum, isHex } = parseValueWithFormat(originalRawValue);
    const delayMs = colDelay >= 0 ? parseNumericToken(getCellText(ws, r, range.s.c + colDelay)) ?? 0 : 0;
    const priority = colPrio >= 0 ? parseNumericToken(getCellText(ws, r, range.s.c + colPrio)) ?? undefined : undefined;
    const description = colDesc >= 0 ? getCellText(ws, r, range.s.c + colDesc) : '';

    const parsedAddr = parseRegisterAddress(
      bankRaw,
      addressRaw,
      bankMap,
      prefixRules,
      bankOverrides,
      riuBankMode,
    );
    for (const seg of parsedAddr.segments) {
      bankSet.add(seg.riuBank20);
    }

    const maxVal = parsedAddr.totalBits > 0 && parsedAddr.totalBits <= 32 ? Math.pow(2, parsedAddr.totalBits) - 1 : 0xffff;
    const stepPrefix = priority !== undefined ? `#${priority} ` : '';
    const delaySuffix = delayMs > 0 ? ` (${delayMs}ms)` : '';
    const name = `${stepPrefix}${description || `${bankRaw} ${addressRaw}`}${delaySuffix}`.trim();

    const item: RegisterItem = {
      id: `${sheetName}!${valueCell}`,
      sheet: sheetName,
      rowIndex: r + 1,
      group: currentGroup,
      name,
      attribute: '',
      interfaces: [],
      bankRaw,
      subBankRaw,
      addressRaw,
      valueCell,
      valueColHeader: 'Value',
      originalRawValue,
      displayFormat: isHex ? 'hex' : 'dec',
      excelValue: parsedNum,
      currentValue: parsedNum,
      boardValue: null,
      uiType: parsedAddr.totalBits === 1 ? 'checkbox' : 'editbox',
      uiTypeRaw: parsedAddr.totalBits === 1 ? 'Checkbox' : 'Editbox',
      min: 0,
      max: maxVal,
      totalBits: parsedAddr.totalBits,
      options: [],
      rangeRaw: `[0,${isHex ? formatHex(maxVal, 1) : maxVal}]`,
      description,
      segments: parsedAddr.segments,
      indirect: parsedAddr.indirect,
      delayMs,
      priority,
      addressable: parsedAddr.addressable,
      unresolvedReason: parsedAddr.unresolvedReason,
    };

    items.push(item);
    let grpItems = groupMap.get(currentGroup);
    if (!grpItems) {
      grpItems = [];
      groupMap.set(currentGroup, grpItems);
      groupOrder.push(currentGroup);
    }
    grpItems.push(item);
  }

  if (items.length === 0) return null;
  return {
    name: sheetName,
    valueColHeader: 'Value',
    groups: groupOrder.map((gName) => ({ name: gName, items: groupMap.get(gName)! })),
    items,
    uniqueRiuBanks: [...bankSet].sort((a, b) => a - b),
  };
}

function getCellText(ws: XLSX.WorkSheet, r: number, c: number): string {
  const addr = XLSX.utils.encode_cell({ r, c });
  const cell = ws[addr] as XLSX.CellObject | undefined;
  if (!cell || cell.v === undefined || cell.v === null) return '';
  return String(cell.v).trim();
}

function extractRawCellValue(cell: XLSX.CellObject | undefined): string | number | null {
  if (!cell || cell.v === undefined || cell.v === null) return null;
  if (typeof cell.v === 'number') return cell.v;
  const s = String(cell.v).trim();
  return s === '' ? null : s;
}

export function parseNumericToken(raw: string | number | null): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  const s = raw.trim();
  if (!s) return null;
  if (/^0x[0-9a-f]+$/i.test(s)) {
    return Number.parseInt(s.slice(2), 16);
  }
  if (/^-?\d+$/.test(s)) {
    return Number.parseInt(s, 10);
  }
  if (/^-?\d+\.\d+$/.test(s)) {
    const f = Number.parseFloat(s);
    return Number.isFinite(f) ? f : null;
  }
  return null;
}

function parseValueWithFormat(raw: string | number | null): {
  parsedNum: number | null;
  isHex: boolean;
} {
  if (raw === null) return { parsedNum: null, isHex: false };
  if (typeof raw === 'number') return { parsedNum: Number.isFinite(raw) ? raw : null, isHex: false };
  const s = raw.trim();
  if (/^0x[0-9a-f]+$/i.test(s)) {
    return { parsedNum: Number.parseInt(s.slice(2), 16), isHex: true };
  }
  return { parsedNum: parseNumericToken(s), isHex: false };
}

export function parseRangeSpec(
  rangeRaw: string,
  totalBits: number,
): {
  options: EnumOption[];
  min: number;
  max: number;
  rangeIsHex: boolean;
} {
  const fallbackMax = totalBits > 0 && totalBits <= 32 ? Math.pow(2, totalBits) - 1 : 0xffff;
  const trimmed = rangeRaw.trim();
  if (!trimmed) {
    return { options: [], min: 0, max: fallbackMax, rangeIsHex: false };
  }

  // Bracket numeric range: "[0,255]" or "[0x0,0xFFFF]" or "[1, 0x3FFF]"
  const bracketMatch = /^\[\s*(-?(?:0x[0-9a-f]+|\d+))\s*,\s*(-?(?:0x[0-9a-f]+|\d+))\s*\]$/i.exec(
    trimmed,
  );
  if (bracketMatch) {
    const a = parseNumericToken(bracketMatch[1]) ?? 0;
    const b = parseNumericToken(bracketMatch[2]) ?? fallbackMax;
    const rangeIsHex = /0x/i.test(bracketMatch[1]) || /0x/i.test(bracketMatch[2]);
    return {
      options: [],
      min: Math.min(a, b),
      max: Math.max(a, b),
      rangeIsHex,
    };
  }

  // Enum lines: "0: Disable\n1: Enable" or "0x0: Foo\n0x4: Bar"
  const options: EnumOption[] = [];
  for (const line of trimmed.split(/\r?\n|\r/)) {
    const m = /^\s*(0x[0-9a-f]+|\d+)\s*[:=]\s*(.+)$/i.exec(line);
    if (!m) continue;
    const val = parseNumericToken(m[1]);
    if (val === null) continue;
    options.push({ value: val, label: m[2].trim() });
  }
  if (options.length > 0) {
    const vals = options.map((o) => o.value);
    return {
      options,
      min: Math.min(...vals),
      max: Math.max(...vals),
      rangeIsHex: /0x/i.test(trimmed),
    };
  }

  return { options: [], min: 0, max: fallbackMax, rangeIsHex: /0x/i.test(trimmed) };
}

function normalizeUiType(
  raw: string,
  hasOptions: boolean,
  min: number,
  max: number,
): UiControlKind {
  const norm = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (norm === 'checkbox') return 'checkbox';
  if (norm === 'combobox') return hasOptions ? 'combobox' : 'editbox';
  if (norm === 'scrollbar+editbox' || norm === 'scrollbar_editbox') return 'scrollbar_editbox';
  if (norm === 'scrollbar') return 'scrollbar';
  if (norm === 'editbox') return 'editbox';
  if (hasOptions) return 'combobox';
  if (min === 0 && max === 1) return 'checkbox';
  return 'editbox';
}

function parseInterfaceList(raw: string): string[] {
  if (!raw.trim()) return [];
  return raw
    .split(/[\r\n,;/|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.toLowerCase() !== 'all');
}

function cellStr(val: unknown): string {
  if (val === undefined || val === null) return '';
  return String(val).trim();
}

/**
 * Format a numeric edit back into the original Excel cell representation (preserving hex vs dec).
 */
export function formatExcelCellValue(item: RegisterItem, value: number | null): string | number | null {
  if (value === null) return null;
  if (item.displayFormat === 'hex') {
    const minDigits =
      typeof item.originalRawValue === 'string' && /^0x([0-9a-f]+)$/i.test(item.originalRawValue)
        ? Math.max(1, item.originalRawValue.length - 2)
        : 1;
    return formatHex(value, minDigits, true);
  }
  return Math.trunc(value);
}
