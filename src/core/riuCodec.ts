import type {
  BankDumpMap,
  BankEntry,
  BankPrefixRule,
  BitSegment,
  GpoCommitTarget,
  IndirectAccessSpec,
  Mt9219RiuConfig,
  RegisterItem,
  RiuBankMode,
  RiuProtocolMode,
  RiuWriteCommand,
} from './types';

export const RIU_PROC_PATH = '/proc/utopia_mdb/riuinfo';
export const MT9219_SYSFS_DBG_DIR = '/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg';
export const MT9219_DEFAULT_RIU_PHYS_BASE = 0x1c000000;
export const MT9219_CLKDBG_PROC_PATH = '/proc/clkdbg';
export const MT9219_CLKDBG_MODULE_PATH = '/vendor/lib/modules/clk_dbg.ko';
export const MT9219_CLKDBG_MODULE_FALLBACK_PATH = '/vendor_dlkm/lib/modules/clk_dbg.ko';

export const DEFAULT_MT9219_RIU_CONFIG: Mt9219RiuConfig = {
  sysfsDbgDir: MT9219_SYSFS_DBG_DIR,
  riuPhysBase: MT9219_DEFAULT_RIU_PHYS_BASE,
  writeBackend: 'clkdbg',
  clkdbgProcPath: MT9219_CLKDBG_PROC_PATH,
  clkdbgModulePath: MT9219_CLKDBG_MODULE_PATH,
  devmemBin: 'devmem',
  devmemWidthMode: 'bytes',
};

export type RiuFormatOptions = {
  protocol?: RiuProtocolMode;
  mt9219?: Partial<Mt9219RiuConfig>;
};

export function resolveMt9219Config(partial?: Partial<Mt9219RiuConfig>): Mt9219RiuConfig {
  return {
    sysfsDbgDir: (partial?.sysfsDbgDir || DEFAULT_MT9219_RIU_CONFIG.sysfsDbgDir).replace(/\/+$/, ''),
    riuPhysBase:
      partial?.riuPhysBase !== undefined && Number.isFinite(partial.riuPhysBase)
        ? partial.riuPhysBase >>> 0
        : DEFAULT_MT9219_RIU_CONFIG.riuPhysBase,
    writeBackend: partial?.writeBackend ?? DEFAULT_MT9219_RIU_CONFIG.writeBackend,
    clkdbgProcPath: (partial?.clkdbgProcPath || DEFAULT_MT9219_RIU_CONFIG.clkdbgProcPath).trim() || MT9219_CLKDBG_PROC_PATH,
    clkdbgModulePath:
      (partial?.clkdbgModulePath || DEFAULT_MT9219_RIU_CONFIG.clkdbgModulePath).trim() ||
      MT9219_CLKDBG_MODULE_PATH,
    devmemBin: (partial?.devmemBin || DEFAULT_MT9219_RIU_CONFIG.devmemBin).trim() || 'devmem',
    devmemWidthMode: partial?.devmemWidthMode ?? DEFAULT_MT9219_RIU_CONFIG.devmemWidthMode,
  };
}

export function formatMt9219ClkdbgEnsureCommand(partial?: Partial<Mt9219RiuConfig>): string {
  const cfg = resolveMt9219Config(partial);
  const proc = cfg.clkdbgProcPath;
  const mod = cfg.clkdbgModulePath;
  const fallback =
    mod === MT9219_CLKDBG_MODULE_FALLBACK_PATH
      ? MT9219_CLKDBG_MODULE_PATH
      : MT9219_CLKDBG_MODULE_FALLBACK_PATH;
  return `[ -e ${proc} ] || insmod ${mod} 2>/dev/null || insmod ${fallback}`;
}

/**
 * Compute physical RIU MMIO address on MT9219 (MT5873):
 *   physAddr = riuPhysBase + (bank16 << 9) + (wordOffset << 2)
 * Verified against mt5873 DTB & mtk_hwreg.ko:
 *   - riu-base = 0x1C000000
 *   - TOP  0x1720 -> 0x1C2E4000, BK1730 0x1730 -> 0x1C2E6000
 *   - MOD  0x2420 -> 0x1C484000, LPLL   0x2430 -> 0x1C486000, TCON 0x2440 -> 0x1C488000
 *   - SC   0xA36F -> 0x1D46DE00, BKA4BF 0xA4BF -> 0x1D497E00
 */
export function computeMt9219PhysAddr(
  bank: number,
  offset: number,
  riuPhysBase = MT9219_DEFAULT_RIU_PHYS_BASE,
): number {
  const bank16 = bank & 0xffff;
  const off = offset & 0x7f;
  return (riuPhysBase + (bank16 << 9) + (off << 2)) >>> 0;
}

export function formatMt9219DevmemWidth(cfg: Mt9219RiuConfig): string {
  return cfg.devmemWidthMode === 'bits' ? '32' : '4';
}

export const DEFAULT_BANK_PREFIX_RULES: BankPrefixRule[] = [
  {
    id: 'non-pm-core',
    label: 'TCON / MOD / LPLL / TOP (0x0000–0x7FFF → 0x1xxxx)',
    rangeStart: 0x0000,
    rangeEnd: 0x7fff,
    prefix: 0x10000,
  },
  {
    id: 'scaler-ext',
    label: 'Scaler / OD / Ext Banks (0xA000–0xAFFF → 0x3xxxx)',
    rangeStart: 0xa000,
    rangeEnd: 0xafff,
    prefix: 0x30000,
  },
];

export function formatHex(value: number, minDigits = 2, upper = true): string {
  const unsigned = value < 0 ? value >>> 0 : Math.trunc(value);
  const raw = unsigned.toString(16).padStart(minDigits, '0');
  return '0x' + (upper ? raw.toUpperCase() : raw.toLowerCase());
}

export function formatRiuBankHex(bank: number, upper = true): string {
  const minDigits = bank > 0xffff ? 5 : 4;
  return formatHex(bank, minDigits, upper);
}

export function mapBank16ToRiu20(
  bank16: number,
  bankName = '',
  rules: BankPrefixRule[] = DEFAULT_BANK_PREFIX_RULES,
  overrides: Record<string, number> = {},
  bankMode: RiuBankMode = '20bit',
): number {
  if (bank16 > 0xffff) return bank16;
  const cleanName = bankName.trim().toUpperCase();
  if (cleanName && overrides[cleanName] !== undefined) {
    return overrides[cleanName];
  }
  const hexKey = formatHex(bank16, 4).toUpperCase();
  if (overrides[hexKey] !== undefined) {
    return overrides[hexKey];
  }
  if (bankMode === '16bit') {
    return bank16 & 0xffff;
  }
  for (const rule of rules) {
    if (bank16 >= rule.rangeStart && bank16 <= rule.rangeEnd) {
      return (rule.prefix | bank16) >>> 0;
    }
  }
  return (0x10000 | bank16) >>> 0;
}

export function resolveBankName(
  rawBank: string,
  bankMap: Map<string, BankEntry>,
  rules: BankPrefixRule[] = DEFAULT_BANK_PREFIX_RULES,
  overrides: Record<string, number> = {},
  bankMode: RiuBankMode = '20bit',
): BankEntry | undefined {
  const cleaned = rawBank.trim();
  if (!cleaned) return undefined;
  const upper = cleaned.toUpperCase();
  const direct = bankMap.get(upper);
  if (direct) return direct;

  // Support inline hex bank names like "0x243b" or "0x12446"
  const hexMatch = /^0x([0-9a-f]+)$/i.exec(cleaned);
  if (hexMatch) {
    const num = Number.parseInt(hexMatch[1], 16);
    if (Number.isFinite(num)) {
      const bank16 = num > 0xffff ? num & 0xffff : num;
      const riuBank20 =
        num > 0xffff ? num : mapBank16ToRiu20(bank16, cleaned, rules, overrides, bankMode);
      return { name: cleaned, bank16, riuBank20 };
    }
  }

  // Fallback: match by bank16 hex value inside bankMap
  const shortMatch = /^BK([0-9a-f]{4})$/i.exec(cleaned);
  if (shortMatch) {
    const bank16 = Number.parseInt(shortMatch[1], 16);
    const riuBank20 = mapBank16ToRiu20(bank16, cleaned, rules, overrides, bankMode);
    return { name: upper, bank16, riuBank20 };
  }

  return undefined;
}

function parseSingleBitSpec(
  expr: string,
): { offset: number; msb: number; lsb: number } | undefined {
  const m = /^\s*0x([0-9a-f]+)\s*\[\s*(\d+)\s*(?::\s*(\d+)\s*)?\]\s*$/i.exec(expr);
  if (!m) return undefined;
  const offset = Number.parseInt(m[1], 16);
  const a = Number.parseInt(m[2], 10);
  const b = m[3] !== undefined ? Number.parseInt(m[3], 10) : a;
  const msb = Math.max(a, b);
  const lsb = Math.min(a, b);
  if (!Number.isFinite(offset) || offset < 0 || offset > 0x7f) return undefined;
  if (lsb < 0 || msb > 31) return undefined;
  return { offset, msb, lsb };
}

function expandBitSpecToSegments(
  bankEntry: BankEntry,
  spec: { offset: number; msb: number; lsb: number },
  startValueShift: number,
): { segments: BitSegment[]; nextValueShift: number } {
  const out: BitSegment[] = [];
  let cursor = startValueShift;
  let curBit = spec.lsb;
  while (curBit <= spec.msb) {
    const wordDelta = Math.floor(curBit / 16);
    const wordOffset = spec.offset + wordDelta;
    if (wordOffset > 0x7f) break;
    const localLsb = curBit % 16;
    const localMsb = Math.min(15, spec.msb - wordDelta * 16);
    const width = localMsb - localLsb + 1;
    const mask16 = (((1 << width) - 1) << localLsb) & 0xffff;
    out.push({
      bankName: bankEntry.name,
      bank16: bankEntry.bank16,
      riuBank20: bankEntry.riuBank20,
      offset: wordOffset,
      msb: localMsb,
      lsb: localLsb,
      width,
      mask16,
      valueShift: cursor,
    });
    cursor += width;
    curBit += width;
  }
  return { segments: out, nextValueShift: cursor };
}

export type ParsedAddressResult = {
  segments: BitSegment[];
  indirect?: IndirectAccessSpec;
  totalBits: number;
  addressable: boolean;
  unresolvedReason?: string;
};

export function parseRegisterAddress(
  bankRaw: string,
  addressRaw: string,
  bankMap: Map<string, BankEntry>,
  rules: BankPrefixRule[] = DEFAULT_BANK_PREFIX_RULES,
  overrides: Record<string, number> = {},
  bankMode: RiuBankMode = '20bit',
): ParsedAddressResult {
  const addrLines = addressRaw
    .split(/\r?\n|\r/)
    .map((s) => s.trim())
    .filter(Boolean);
  const bankLines = bankRaw
    .split(/\r?\n|\r/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (addrLines.length === 0) {
    return {
      segments: [],
      totalBits: 0,
      addressable: false,
      unresolvedReason: 'No register address configured',
    };
  }

  // Check if tagged indirect/formula syntax (e.g. "ch0: 0x50[1:1]", "entry24: 0x16[13:8]", "formula0: 0x18[13:0]")
  const hasTags = addrLines.some((line) => /^[a-z][a-z0-9_]*\s*:/i.test(line));
  if (hasTags) {
    return parseTaggedAddress(bankLines, addrLines, bankMap, rules, overrides, bankMode);
  }

  const segments: BitSegment[] = [];
  let bitCursor = 0;

  for (let i = 0; i < addrLines.length; i += 1) {
    const bankToken = bankLines[i] ?? bankLines[0] ?? '';
    const bankEntry = resolveBankName(bankToken, bankMap, rules, overrides, bankMode);
    if (!bankEntry) {
      return {
        segments: [],
        totalBits: 0,
        addressable: false,
        unresolvedReason: bankToken ? `Unknown Bank: ${bankToken}` : 'Missing Bank name',
      };
    }
    const spec = parseSingleBitSpec(addrLines[i]);
    if (!spec) {
      return {
        segments: [],
        totalBits: 0,
        addressable: false,
        unresolvedReason: `Unparseable address expression: ${addrLines[i]}`,
      };
    }
    const expanded = expandBitSpecToSegments(bankEntry, spec, bitCursor);
    segments.push(...expanded.segments);
    bitCursor = expanded.nextValueShift;
  }

  return {
    segments,
    totalBits: bitCursor,
    addressable: segments.length > 0,
  };
}

function parseTaggedAddress(
  bankLines: string[],
  addrLines: string[],
  bankMap: Map<string, BankEntry>,
  rules: BankPrefixRule[],
  overrides: Record<string, number>,
  bankMode: RiuBankMode = '20bit',
): ParsedAddressResult {
  const indirect: IndirectAccessSpec = { rawLines: [...addrLines] };
  let isFormula = false;

  for (let i = 0; i < addrLines.length; i += 1) {
    const m = /^([a-z][a-z0-9_]*)\s*:\s*(.+)$/i.exec(addrLines[i]);
    if (!m) continue;
    const tag = m[1].trim();
    const expr = m[2].trim();
    const tagLower = tag.toLowerCase();
    if (tagLower.startsWith('formula')) {
      isFormula = true;
      continue;
    }

    const bankToken = bankLines[i] ?? bankLines[0] ?? '';
    const bankEntry = resolveBankName(bankToken, bankMap, rules, overrides, bankMode);
    const spec = parseSingleBitSpec(expr);
    if (!bankEntry || !spec) continue;

    const width = spec.msb - spec.lsb + 1;
    const seg: BitSegment = {
      bankName: bankEntry.name,
      bank16: bankEntry.bank16,
      riuBank20: bankEntry.riuBank20,
      offset: spec.offset,
      msb: spec.msb,
      lsb: spec.lsb,
      width,
      mask16: (((1 << width) - 1) << spec.lsb) & 0xffff,
      valueShift: 0,
    };

    const selMatch = /^(?:ch|entry)(\d+)$/i.exec(tagLower);
    const cmdMatch = /^cmd(\d+)$/i.exec(tagLower);
    if (selMatch) {
      indirect.selector = { tag, index: Number.parseInt(selMatch[1], 10), segment: seg };
    } else if (cmdMatch) {
      indirect.cmd = { tag, value: Number.parseInt(cmdMatch[1], 10), segment: seg };
    } else if (tagLower === 'rd') {
      indirect.readSeg = seg;
    } else if (tagLower === 'wr') {
      indirect.writeSeg = seg;
    } else if (tagLower === 'wtg') {
      indirect.writeTrigger = seg;
    }
  }

  if (isFormula) {
    return {
      segments: [],
      indirect,
      totalBits: 16,
      addressable: false,
      unresolvedReason: 'Formula-derived parameter (tune the underlying Bank registers directly)',
    };
  }

  const primarySeg = indirect.writeSeg ?? indirect.readSeg;
  if (!primarySeg) {
    return {
      segments: [],
      indirect,
      totalBits: 0,
      addressable: false,
      unresolvedReason: 'Unrecognized indirect register access definition',
    };
  }

  return {
    segments: [],
    indirect,
    totalBits: primarySeg.width,
    addressable: true,
  };
}

/**
 * Infer GPO double-buffer commit target:
 * - MT9603 / MT9016 / MT9633:
 *     TCBK6 (0x2446) -> GPO0..7   -> TCBK4 (0x12444) 0x59 bit 0..7
 *     TCBK7 (0x2447) -> GPO8..15  -> TCBK4 (0x12444) 0x59 bit 8..15
 *     TCBK8 (0x2448) -> GPO16..23 -> TCBK5 (0x12445) 0x59 bit 0..7
 * - MT9216 / MT9011:
 *     TCBK9 (0x3039) -> GPO0..7   -> TCBK8 (0x13038) 0x59 bit 0..7
 *     TCBKA (0x303A) -> GPO8..15  -> TCBK8 (0x13038) 0x59 bit 8..15
 *     TCBK8 (0x3038) 0x20..0x3F   -> GPO0..15 Region -> TCBK8 (0x13038) 0x59 bit N
 */
export function inferGpoCommitTarget(
  group: string,
  segments: BitSegment[],
  rules: BankPrefixRule[] = DEFAULT_BANK_PREFIX_RULES,
  overrides: Record<string, number> = {},
  bankMode: RiuBankMode = '20bit',
): GpoCommitTarget | undefined {
  // Check MT9216 / MT9011 TCON banks (0x3038 / 0x3039 / 0x303A)
  for (const seg of segments) {
    if (seg.bank16 === 0x3039) {
      const gpoIndex = (seg.offset >> 4) & 0x7;
      return {
        gpoIndex,
        riuBank20: mapBank16ToRiu20(0x3038, 'TCBK8', rules, overrides, bankMode),
        offset: 0x59,
        bit: gpoIndex,
      };
    }
    if (seg.bank16 === 0x303a) {
      const gpoIndex = 8 + ((seg.offset >> 4) & 0x7);
      return {
        gpoIndex,
        riuBank20: mapBank16ToRiu20(0x3038, 'TCBK8', rules, overrides, bankMode),
        offset: 0x59,
        bit: gpoIndex,
      };
    }
    if (seg.bank16 === 0x3038 && seg.offset >= 0x20 && seg.offset <= 0x3f) {
      const gpoIndex = (seg.offset - 0x20) >> 1;
      return {
        gpoIndex,
        riuBank20: mapBank16ToRiu20(0x3038, 'TCBK8', rules, overrides, bankMode),
        offset: 0x59,
        bit: gpoIndex,
      };
    }
  }

  // Check MT9603 / MT9016 / MT9633 / MT9219 TCON banks (0x2446 / 0x2447 / 0x2448)
  let gpoIndex: number | undefined;

  for (const seg of segments) {
    if (seg.bank16 === 0x2446) {
      gpoIndex = (seg.offset >> 4) & 0x7;
      break;
    }
    if (seg.bank16 === 0x2447) {
      gpoIndex = 8 + ((seg.offset >> 4) & 0x7);
      break;
    }
    if (seg.bank16 === 0x2448) {
      gpoIndex = 16 + ((seg.offset >> 4) & 0x7);
      break;
    }
  }

  if (gpoIndex === undefined) {
    const grpMatch = /^GPO(\d+)/i.exec(group.trim());
    if (grpMatch) {
      const idx = Number.parseInt(grpMatch[1], 10);
      const touchesGpoBank = segments.some(
        (s) => s.bank16 >= 0x2446 && s.bank16 <= 0x244b,
      );
      if (touchesGpoBank && idx >= 0 && idx <= 23) {
        gpoIndex = idx;
      }
    }
  }

  if (gpoIndex === undefined || gpoIndex < 0 || gpoIndex > 23) return undefined;

  const isHigh = gpoIndex >= 16;
  const ctrlBank16 = isHigh ? 0x2445 : 0x2444;
  return {
    gpoIndex,
    riuBank20: mapBank16ToRiu20(ctrlBank16, isHigh ? 'TCBK5' : 'TCBK4', rules, overrides, bankMode),
    offset: 0x59,
    bit: isHigh ? gpoIndex - 16 : gpoIndex,
  };
}

/**
 * Unpack a register's logical numeric value from cached 128-word Bank dumps.
 */
export function unpackRegisterFromDump(
  item: RegisterItem,
  dumps: BankDumpMap,
): number | null {
  if (!item.addressable || item.segments.length === 0) return null;
  let acc = 0n;
  for (const seg of item.segments) {
    const bankWords = dumps.get(seg.riuBank20);
    if (!bankWords || seg.offset >= bankWords.length) return null;
    const rawWord = bankWords[seg.offset];
    const fieldVal = (rawWord & seg.mask16) >>> seg.lsb;
    acc |= BigInt(fieldVal) << BigInt(seg.valueShift);
  }
  return Number(acc);
}

/**
 * Build coalesced RIU WordW/WordW1 write commands for one RegisterItem.
 * When `autoGpoCommit` is true and item belongs to GPO0..23, wraps the writes with:
 *   WordW1(0x12444/5, 0x59, 0, bit) -> WordW(...) -> WordW1(0x12444/5, 0x59, 1, bit)
 * for glitch-free atomic VSync double-buffer latching.
 */
export function buildRegisterWriteCommands(
  item: RegisterItem,
  value: number,
  options: { autoGpoCommit?: boolean } = {},
): RiuWriteCommand[] {
  const autoGpoCommit = options.autoGpoCommit ?? true;
  if (!item.addressable) return [];

  const cmds: RiuWriteCommand[] = [];
  const bigVal = BigInt(Math.max(0, Math.trunc(value)));

  // Indirect tagged access (e.g. selector + wr + wtg)
  if (item.indirect && item.indirect.writeSeg) {
    const ind = item.indirect;
    const wr = ind.writeSeg!;
    const fieldMask = (1n << BigInt(wr.width)) - 1n;
    const shiftedVal = Number((bigVal & fieldMask) << BigInt(wr.lsb)) & 0xffff;

    // Special case: trigger-only bit (ch0/rd/wr/wtg all same bit, e.g. lb_force_init_trig / gpo_sw_para_update)
    const isSelfTrigger =
      ind.selector &&
      ind.writeTrigger &&
      ind.selector.segment.riuBank20 === wr.riuBank20 &&
      ind.selector.segment.offset === wr.offset &&
      ind.selector.segment.lsb === wr.lsb &&
      ind.writeTrigger.riuBank20 === wr.riuBank20 &&
      ind.writeTrigger.offset === wr.offset &&
      ind.writeTrigger.lsb === wr.lsb;

    if (isSelfTrigger) {
      const bitVal: 0 | 1 = Number(bigVal & 1n) ? 1 : 0;
      cmds.push({
        kind: 'WordW1',
        bank20: wr.riuBank20,
        offset: wr.offset,
        value: bitVal,
        bit: wr.lsb,
        comment: `${item.name} = ${value}`,
      });
      return cmds;
    }

    if (ind.selector) {
      const s = ind.selector.segment;
      const sVal = ((ind.selector.index << s.lsb) & s.mask16) & 0xffff;
      cmds.push({
        kind: 'WordW',
        bank20: s.riuBank20,
        offset: s.offset,
        value: sVal,
        mask: s.mask16,
        comment: `${item.name} select ${ind.selector.tag}`,
      });
    }
    if (ind.cmd) {
      const c = ind.cmd.segment;
      const cVal = ((ind.cmd.value << c.lsb) & c.mask16) & 0xffff;
      cmds.push({
        kind: 'WordW',
        bank20: c.riuBank20,
        offset: c.offset,
        value: cVal,
        mask: c.mask16,
        comment: `${item.name} ${ind.cmd.tag}`,
      });
    }
    cmds.push({
      kind: 'WordW',
      bank20: wr.riuBank20,
      offset: wr.offset,
      value: shiftedVal,
      mask: wr.mask16,
      comment: `${item.name} = ${value}`,
    });
    if (ind.writeTrigger) {
      const t = ind.writeTrigger;
      cmds.push({
        kind: 'WordW1',
        bank20: t.riuBank20,
        offset: t.offset,
        value: 1,
        bit: t.lsb,
        comment: `${item.name} write trigger`,
      });
      cmds.push({
        kind: 'WordW1',
        bank20: t.riuBank20,
        offset: t.offset,
        value: 0,
        bit: t.lsb,
      });
    }
    return cmds;
  }

  // Standard 1..N bitfield segments — coalesce multiple segments touching the same (bank20, offset)
  const coalescedOrder: string[] = [];
  const coalescedMap = new Map<
    string,
    { bank20: number; offset: number; value: number; mask: number }
  >();

  for (const seg of item.segments) {
    const fieldMask = (1n << BigInt(seg.width)) - 1n;
    const partVal = Number((bigVal >> BigInt(seg.valueShift)) & fieldMask);
    const shiftedVal = (partVal << seg.lsb) & seg.mask16;
    const key = `${seg.riuBank20}:${seg.offset}`;
    const existing = coalescedMap.get(key);
    if (!existing) {
      coalescedOrder.push(key);
      coalescedMap.set(key, {
        bank20: seg.riuBank20,
        offset: seg.offset,
        value: shiftedVal & 0xffff,
        mask: seg.mask16 & 0xffff,
      });
    } else {
      existing.value = (existing.value | shiftedVal) & 0xffff;
      existing.mask = (existing.mask | seg.mask16) & 0xffff;
    }
  }

  const gpo = autoGpoCommit ? item.gpoCommit : undefined;
  if (gpo) {
    cmds.push({
      kind: 'WordW1',
      bank20: gpo.riuBank20,
      offset: gpo.offset,
      value: 0,
      bit: gpo.bit,
      comment: `GPO${gpo.gpoIndex} hold shadow`,
    });
  }

  for (const key of coalescedOrder) {
    const entry = coalescedMap.get(key)!;
    cmds.push({
      kind: 'WordW',
      bank20: entry.bank20,
      offset: entry.offset,
      value: entry.value,
      mask: entry.mask,
      comment: `${item.name} = ${item.displayFormat === 'hex' ? formatHex(value, 1) : value}`,
    });
  }

  if (gpo) {
    cmds.push({
      kind: 'WordW1',
      bank20: gpo.riuBank20,
      offset: gpo.offset,
      value: 1,
      bit: gpo.bit,
      comment: `GPO${gpo.gpoIndex} latch VSync update`,
    });
  }

  return cmds;
}

/**
 * Build a deduplicated batch of write commands for multiple edited items.
 * Coalesces contiguous direct WordW writes touching the same (bank20, offset) into a single
 * masked/full-word write, and groups all GPO latch triggers cleanly around the batch.
 */
export function buildBatchWriteCommands(
  entries: Array<{ item: RegisterItem; value: number }>,
  options: { autoGpoCommit?: boolean } = {},
): RiuWriteCommand[] {
  const autoGpoCommit = options.autoGpoCommit ?? true;
  const gpoTargets = new Map<number, GpoCommitTarget>();
  const coreCmds: RiuWriteCommand[] = [];

  let pendingOrder: string[] = [];
  let pendingMap = new Map<
    string,
    { bank20: number; offset: number; value: number; mask: number; names: string[] }
  >();

  const flushPending = (): void => {
    for (const key of pendingOrder) {
      const e = pendingMap.get(key)!;
      const comment =
        e.names.length <= 2
          ? e.names.join(', ')
          : `${e.names[0]} (+${e.names.length - 1} fields)`;
      coreCmds.push({
        kind: 'WordW',
        bank20: e.bank20,
        offset: e.offset,
        value: e.value,
        mask: e.mask,
        comment,
      });
    }
    pendingOrder = [];
    pendingMap = new Map();
  };

  for (const { item, value } of entries) {
    if (autoGpoCommit && item.gpoCommit) {
      gpoTargets.set(item.gpoCommit.gpoIndex, item.gpoCommit);
    }
    const itemCmds = buildRegisterWriteCommands(item, value, { autoGpoCommit: false });
    if (item.indirect) {
      flushPending();
      coreCmds.push(...itemCmds);
      continue;
    }
    for (const cmd of itemCmds) {
      if (cmd.kind !== 'WordW') {
        flushPending();
        coreCmds.push(cmd);
        continue;
      }
      const key = `${cmd.bank20}:${cmd.offset}`;
      const existing = pendingMap.get(key);
      if (!existing) {
        pendingOrder.push(key);
        pendingMap.set(key, {
          bank20: cmd.bank20,
          offset: cmd.offset,
          value: (cmd.value & cmd.mask) & 0xffff,
          mask: cmd.mask & 0xffff,
          names: [cmd.comment || item.name],
        });
      } else {
        existing.value = ((existing.value & ~cmd.mask) | (cmd.value & cmd.mask)) & 0xffff;
        existing.mask = (existing.mask | cmd.mask) & 0xffff;
        const label = cmd.comment || item.name;
        if (!existing.names.includes(label)) existing.names.push(label);
      }
    }
  }
  flushPending();

  const out: RiuWriteCommand[] = [];
  const sortedGpos = [...gpoTargets.values()].sort((a, b) => a.gpoIndex - b.gpoIndex);
  for (const gpo of sortedGpos) {
    out.push({
      kind: 'WordW1',
      bank20: gpo.riuBank20,
      offset: gpo.offset,
      value: 0,
      bit: gpo.bit,
      comment: `GPO${gpo.gpoIndex} hold shadow`,
    });
  }
  out.push(...coreCmds);
  for (const gpo of sortedGpos) {
    out.push({
      kind: 'WordW1',
      bank20: gpo.riuBank20,
      offset: gpo.offset,
      value: 1,
      bit: gpo.bit,
      comment: `GPO${gpo.gpoIndex} latch VSync update`,
    });
  }
  return out;
}

export function formatRiuWriteCommand(
  cmd: RiuWriteCommand,
  options?: RiuFormatOptions,
): string {
  if (options?.protocol === 'mt9219-sysfs-devmem') {
    const cfg = resolveMt9219Config(options.mt9219);
    const physHex = formatHex(computeMt9219PhysAddr(cmd.bank20, cmd.offset, cfg.riuPhysBase), 8, true);

    if (cfg.writeBackend === 'clkdbg') {
      const proc = cfg.clkdbgProcPath;
      if (cmd.kind === 'WordW1') {
        const bitMaskHex = formatHex((1 << (cmd.bit & 0xf)) & 0xffff, 4, true);
        const op = cmd.value === 1 ? 'reg_set' : 'reg_clr';
        return `echo "${op} ${physHex} ${bitMaskHex}" > ${proc} && cat ${proc}`;
      }
      const mask16 = cmd.mask & 0xffff;
      const val16 = cmd.value & mask16;
      if (mask16 === 0xffff) {
        return `echo "reg_write ${physHex} ${formatHex(val16, 4, true)}" > ${proc} && cat ${proc}`;
      }
      if (val16 === 0) {
        return `echo "reg_clr ${physHex} ${formatHex(mask16, 4, true)}" > ${proc} && cat ${proc}`;
      }
      if (val16 === mask16) {
        return `echo "reg_set ${physHex} ${formatHex(mask16, 4, true)}" > ${proc} && cat ${proc}`;
      }
      const keepMask = (~mask16) & 0xffff;
      return `echo "reg_read ${physHex}" > ${proc} && v=$(cat ${proc}) && v=\${v##* } && [ "\${v#0x}" != "$v" ] && echo "reg_write ${physHex} $(printf '0x%04X' $(( ($v & ${formatHex(keepMask, 4, true)}) | ${formatHex(val16, 4, true)} )))" > ${proc} && cat ${proc}`;
    }

    const width = formatMt9219DevmemWidth(cfg);
    if (cmd.kind === 'WordW1') {
      const bitMask = (1 << (cmd.bit & 0xf)) & 0xffff;
      if (cmd.value === 1) {
        return `v=$(${cfg.devmemBin} ${physHex} ${width}) && ${cfg.devmemBin} ${physHex} ${width} $(printf '0x%04X' $(( ($v & 0xFFFF) | ${formatHex(bitMask, 4, true)} )))`;
      }
      const clearMask = (~bitMask) & 0xffff;
      return `v=$(${cfg.devmemBin} ${physHex} ${width}) && ${cfg.devmemBin} ${physHex} ${width} $(printf '0x%04X' $(( $v & ${formatHex(clearMask, 4, true)} )))`;
    }
    const mask16 = cmd.mask & 0xffff;
    const val16 = cmd.value & mask16;
    if (mask16 === 0xffff) {
      return `${cfg.devmemBin} ${physHex} ${width} ${formatHex(val16, 4, true)}`;
    }
    const keepMask = (~mask16) & 0xffff;
    return `v=$(${cfg.devmemBin} ${physHex} ${width}) && ${cfg.devmemBin} ${physHex} ${width} $(printf '0x%04X' $(( ($v & ${formatHex(keepMask, 4, true)}) | ${formatHex(val16, 4, true)} )))`;
  }

  const bankHex = formatRiuBankHex(cmd.bank20, false);
  const offHex = formatHex(cmd.offset, 2, false);
  if (cmd.kind === 'WordW1') {
    return `echo WordW1,${bankHex},${offHex},${cmd.value},${cmd.bit} > ${RIU_PROC_PATH}`;
  }
  const valHex = formatHex(cmd.value, 4, true);
  const maskHex = formatHex(cmd.mask, 4, true);
  return `echo WordW,${bankHex},${offHex},${valHex},${maskHex} > ${RIU_PROC_PATH}`;
}

export function formatRiuDumpCommand(
  bank20: number,
  options?: RiuFormatOptions,
): string {
  if (options?.protocol === 'mt9219-sysfs-devmem') {
    const cfg = resolveMt9219Config(options.mt9219);
    const bank16Hex = formatHex(bank20 & 0xffff, 4, true);
    const dumpNode = `${cfg.sysfsDbgDir}/panel_reg_dump`;
    return `echo ${bank16Hex} > ${dumpNode}; cat ${dumpNode}`;
  }
  return `echo Dump,${formatRiuBankHex(bank20, false)} > ${RIU_PROC_PATH}`;
}

export function formatRiuWordReadCommand(
  bank20: number,
  offset: number,
  options?: RiuFormatOptions,
): string {
  if (options?.protocol === 'mt9219-sysfs-devmem') {
    const cfg = resolveMt9219Config(options.mt9219);
    const physHex = formatHex(computeMt9219PhysAddr(bank20, offset, cfg.riuPhysBase), 8, true);
    if (cfg.writeBackend === 'clkdbg') {
      return `echo "reg_read ${physHex}" > ${cfg.clkdbgProcPath} && cat ${cfg.clkdbgProcPath}`;
    }
    const width = formatMt9219DevmemWidth(cfg);
    return `${cfg.devmemBin} ${physHex} ${width}`;
  }
  return `echo WordR,${formatRiuBankHex(bank20, false)},${formatHex(offset, 2, false)} > ${RIU_PROC_PATH}`;
}

export function formatRiuStatusCommand(options?: RiuFormatOptions): string {
  if (options?.protocol === 'mt9219-sysfs-devmem') {
    const cfg = resolveMt9219Config(options.mt9219);
    return `cat ${cfg.sysfsDbgDir}/tcon_status; cat ${cfg.sysfsDbgDir}/panel_mod_status; cat ${cfg.sysfsDbgDir}/tg_param`;
  }
  return 'cat /proc/utopia_mdb/pnl';
}

export function formatRiuScript(
  cmds: RiuWriteCommand[],
  title = 'TCON RIU Update Script',
  options?: RiuFormatOptions,
): string {
  const isMt9219 = options?.protocol === 'mt9219-sysfs-devmem';
  const cfg = isMt9219 ? resolveMt9219Config(options?.mt9219) : null;
  const lines = isMt9219 && cfg
    ? cfg.writeBackend === 'clkdbg'
      ? [
          `#!/bin/sh`,
          `# ${title}`,
          `# Target platform: MT9219 / MT5873 (RIU Phys Base: ${formatHex(cfg.riuPhysBase, 8, true)}, backend: ${cfg.clkdbgProcPath} via clk_dbg.ko)`,
          `# Bank dump sysfs: ${cfg.sysfsDbgDir}/panel_reg_dump`,
          '',
          formatMt9219ClkdbgEnsureCommand(cfg),
          '',
        ]
      : [
          `#!/bin/sh`,
          `# ${title}`,
          `# Target platform: MT9219 / MT5873 (RIU Phys Base: ${formatHex(cfg.riuPhysBase, 8, true)}, ${cfg.devmemBin} width=${formatMt9219DevmemWidth(cfg)} [${cfg.devmemWidthMode}])`,
          `# Bank dump sysfs: ${cfg.sysfsDbgDir}/panel_reg_dump`,
          '',
        ]
    : [
        `#!/bin/sh`,
        `# ${title}`,
        `# Target procfs: ${RIU_PROC_PATH}`,
        '',
      ];
  for (const cmd of cmds) {
    const line = formatRiuWriteCommand(cmd, options);
    lines.push(cmd.comment ? `${line}  # ${cmd.comment}` : line);
  }
  return lines.join('\n') + '\n';
}

export type ParsedBankDump = {
  bank16: number | null;
  words: Uint16Array;
  rowsParsed: number;
};

/**
 * Parse MTK /proc/utopia_mdb/riuinfo `Dump` output from `dmesg` text.
 * Supports optional kernel timestamp prefixes (`[  603.279876]`) and selects the LAST
 * matching dump block when multiple dumps exist in the dmesg tail.
 */
export function parseBankDumpOutput(text: string, expectedBank20?: number): ParsedBankDump | null {
  const expected16 = expectedBank20 !== undefined ? expectedBank20 & 0xffff : undefined;
  const lines = text.split(/\r?\n/);

  type Block = { bank16: number | null; words: Uint16Array; rowsMask: number };
  const blocks: Block[] = [];
  let current: Block | null = null;

  const bankRe = /\bBank:\s*0x([0-9a-f]+)/i;
  const rowRe = /\bh([0-9a-f]{2})\/([0-9a-f]{2})\s+((?:[0-9a-f]{4}\s+){7}[0-9a-f]{4})\b/i;

  for (const rawLine of lines) {
    const line = rawLine.replace(/^\s*\[\s*[\d.]+\s*\]\s*/, '');
    const bankMatch = bankRe.exec(line);
    if (bankMatch) {
      current = {
        bank16: Number.parseInt(bankMatch[1], 16) & 0xffff,
        words: new Uint16Array(128),
        rowsMask: 0,
      };
      blocks.push(current);
      continue;
    }

    const rowMatch = rowRe.exec(line);
    if (rowMatch) {
      const wordOffset = Number.parseInt(rowMatch[2], 16);
      const rowIdx = wordOffset >> 3;
      if (rowIdx < 0 || rowIdx >= 16) continue;
      if (!current || (rowIdx === 0 && current.rowsMask !== 0)) {
        current = {
          bank16: null,
          words: new Uint16Array(128),
          rowsMask: 0,
        };
        blocks.push(current);
      }
      const hexWords = rowMatch[3].trim().split(/\s+/);
      for (let i = 0; i < 8 && i < hexWords.length; i += 1) {
        current.words[wordOffset + i] = Number.parseInt(hexWords[i], 16) & 0xffff;
      }
      current.rowsMask |= 1 << rowIdx;
    }
  }

  const countBits = (m: number): number => {
    let c = 0;
    let x = m;
    while (x) {
      c += x & 1;
      x >>>= 1;
    }
    return c;
  };

  // Prefer the last complete block matching expectedBank16
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const b = blocks[i];
    const rows = countBits(b.rowsMask);
    if (rows === 0) continue;
    if (expected16 !== undefined && b.bank16 !== null && b.bank16 !== expected16) continue;
    if (rows === 16) {
      return { bank16: b.bank16, words: b.words, rowsParsed: rows };
    }
  }

  // Fallback: last partial block matching expectedBank16 (or any block if bank header was scrolled off)
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const b = blocks[i];
    const rows = countBits(b.rowsMask);
    if (rows === 0) continue;
    if (expected16 !== undefined && b.bank16 !== null && b.bank16 !== expected16) continue;
    return { bank16: b.bank16, words: b.words, rowsParsed: rows };
  }

  // Fallback to MT9219 mediatek-drm-tv-kms sysfs `panel_reg_dump` format
  return parsePanelRegDumpOutput(text, expectedBank20);
}

/**
 * Parse MT9219 (MT5873) Linux 5.x `mediatek-drm-tv.ko` sysfs `panel_reg_dump` output:
 *   [BANK_REG]:0x2446
 *
 *    [00]  8000  0000  0000  0100  C000  0069  00C8  8000
 *    [08]  0068  00F0  0000  0000  0000  0000  0000  0000
 *   ...
 *    [78]  0123  0001  0000  0000  0000  0000  0000  0000
 */
export function parsePanelRegDumpOutput(
  text: string,
  expectedBank20?: number,
): ParsedBankDump | null {
  const expected16 = expectedBank20 !== undefined ? expectedBank20 & 0xffff : undefined;
  const lines = text.split(/\r?\n/);

  type Block = { bank16: number | null; words: Uint16Array; rowsMask: number };
  const blocks: Block[] = [];
  let current: Block | null = null;

  const bankRe = /\[BANK_REG\]\s*:\s*0x([0-9a-f]{1,6})/i;
  const rowRe = /^\s*\[([0-9a-f]{2})\]\s+((?:[0-9a-f]{4}\s+){7}[0-9a-f]{4})\b/i;

  for (const rawLine of lines) {
    const bankMatch = bankRe.exec(rawLine);
    if (bankMatch) {
      current = {
        bank16: Number.parseInt(bankMatch[1], 16) & 0xffff,
        words: new Uint16Array(128),
        rowsMask: 0,
      };
      blocks.push(current);
      continue;
    }

    const rowMatch = rowRe.exec(rawLine);
    if (rowMatch) {
      const wordOffset = Number.parseInt(rowMatch[1], 16);
      const rowIdx = wordOffset >> 3;
      if (rowIdx < 0 || rowIdx >= 16 || (wordOffset & 7) !== 0) continue;
      if (!current || (rowIdx === 0 && current.rowsMask !== 0)) {
        current = {
          bank16: null,
          words: new Uint16Array(128),
          rowsMask: 0,
        };
        blocks.push(current);
      }
      const hexWords = rowMatch[2].trim().split(/\s+/);
      for (let i = 0; i < 8 && i < hexWords.length; i += 1) {
        current.words[wordOffset + i] = Number.parseInt(hexWords[i], 16) & 0xffff;
      }
      current.rowsMask |= 1 << rowIdx;
    }
  }

  const countBits = (m: number): number => {
    let c = 0;
    let x = m;
    while (x) {
      c += x & 1;
      x >>>= 1;
    }
    return c;
  };

  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const b = blocks[i];
    const rows = countBits(b.rowsMask);
    if (rows === 0) continue;
    if (expected16 !== undefined && b.bank16 !== null && b.bank16 !== expected16) continue;
    if (rows === 16) {
      return { bank16: b.bank16, words: b.words, rowsParsed: rows };
    }
  }

  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const b = blocks[i];
    const rows = countBits(b.rowsMask);
    if (rows === 0) continue;
    if (expected16 !== undefined && b.bank16 !== null && b.bank16 !== expected16) continue;
    return { bank16: b.bank16, words: b.words, rowsParsed: rows };
  }

  return null;
}

/**
 * Parse MT9219 `clk_dbg.ko` `/proc/clkdbg` `reg_read` output:
 *   readl(0xfa488c14): 0x00000069
 * Returns the low 16-bit RIU word from the last matching line, or null if absent.
 */
export function parseClkdbgReadOutput(text: string): number | null {
  const re = /\breadl\(\s*0x[0-9a-f]+\s*\)\s*:\s*0x([0-9a-f]{1,8})\b/gi;
  let lastVal: number | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    lastVal = Number.parseInt(m[1], 16) & 0xffff;
  }
  return lastVal;
}

/**
 * Parse MT9219 `clk_dbg.ko` `/proc/clkdbg` `reg_write` / `reg_set` / `reg_clr` confirmations:
 *   writel(0xfa488964, 0x00000040): 0x00000000
 * Returns the readback 16-bit words in execution order so callers can verify every write committed.
 */
export function parseClkdbgWriteOutputs(text: string): number[] {
  const re = /\bwritel\(\s*0x[0-9a-f]+\s*,\s*0x[0-9a-f]+\s*\)\s*:\s*0x([0-9a-f]{1,8})\b/gi;
  const results: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    results.push(Number.parseInt(m[1], 16) & 0xffff);
  }
  return results;
}

/**
 * Parse Toybox `/vendor/bin/devmem` or BusyBox `devmem` single-word read output.
 * Toybox prints `0x00000069` (or `0x69`) on its own line; ignores echoed commands and markers.
 */
export function parseDevmemReadOutput(text: string): number | null {
  const lines = text.split(/\r?\n/);
  let lastVal: number | null = null;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.includes('__TCON_END_') || line.includes('devmem')) continue;
    const m = /^0x([0-9a-f]{1,8})$/i.exec(line);
    if (m) {
      lastVal = Number.parseInt(m[1], 16) & 0xffff;
    }
  }
  return lastVal;
}

/**
 * Parse MTK /proc/utopia_mdb/riuinfo `WordR` output from `dmesg` text:
 *   Reg 0x24465 (16BitOffset) = 0x0885
 *   Reg 0x244450 (16BitOffset) = 0x8008
 * Note: riuinfo prints `bank16` + unpadded hex offset (e.g. `2446` + `5` -> `0x24465`).
 */
export function parseWordReadOutput(
  text: string,
  expectedBank20?: number,
  expectedOffset?: number,
): number | null {
  const re = /Reg\s+0x([0-9a-f]+)\s*\(16BitOffset\)\s*=\s*0x([0-9a-f]+)/gi;
  const matches: Array<{ addrHex: string; value: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    matches.push({
      addrHex: m[1].toLowerCase(),
      value: Number.parseInt(m[2], 16) & 0xffff,
    });
  }
  if (matches.length === 0) return null;

  if (expectedBank20 !== undefined && expectedOffset !== undefined) {
    const bank16Hex = (expectedBank20 & 0xffff).toString(16).toLowerCase();
    const bank20Hex = expectedBank20.toString(16).toLowerCase();
    const offRaw = expectedOffset.toString(16).toLowerCase();
    const offPad = offRaw.padStart(2, '0');
    const candidates = new Set<string>([
      bank16Hex + offRaw,
      bank16Hex + offPad,
      bank20Hex + offRaw,
      bank20Hex + offPad,
    ]);
    for (let i = matches.length - 1; i >= 0; i -= 1) {
      if (candidates.has(matches[i].addrHex)) {
        return matches[i].value;
      }
    }
  }

  return matches[matches.length - 1].value;
}
