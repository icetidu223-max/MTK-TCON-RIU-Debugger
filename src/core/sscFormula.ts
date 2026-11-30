import type { BankDumpMap, RegisterItem, RiuWriteCommand } from './types';

export const LPLL_BANK16 = 0x2430;
export const LPLL_OFFSET_SET_LO = 0x0f;
export const LPLL_OFFSET_SET_HI = 0x10;
export const LPLL_OFFSET_STEP = 0x17;
export const LPLL_OFFSET_SPAN = 0x18;
export const LPLL_SSC_MASK = 0x3fff;

// Hardware clock numerator from Panel SSC formula: 864 * 524288 * 16 = 7,247,757,312
export const LPLL_SSC_NUMERATOR = 864 * 524288 * 16;

export type SscFormulaRole = 'fmodulation' | 'percentage';

export function detectSscFormulaRole(item: Pick<RegisterItem, 'name' | 'formula' | 'bankRaw' | 'addressRaw'>): SscFormulaRole | undefined {
  const n = item.name.trim().toLowerCase();
  const f = (item.formula ?? '').toLowerCase();
  const hasLpll = item.bankRaw.toUpperCase().includes('LPLL');
  if (!hasLpll) return undefined;

  if (n === 'fmodulation' || (f.includes('rid9999') && item.addressRaw.includes('0x18'))) {
    return 'fmodulation';
  }
  if (n === 'percentage' || (f.includes('rid9999') && f.includes('id82') && item.addressRaw.includes('0x17'))) {
    return 'percentage';
  }
  return undefined;
}

export function computeSscSpan(lpllSet: number, fmodKhz: number): number {
  if (!Number.isFinite(lpllSet) || lpllSet <= 0 || !Number.isFinite(fmodKhz) || fmodKhz <= 0) {
    return 0;
  }
  const raw = ((LPLL_SSC_NUMERATOR / lpllSet) * 1000) / (fmodKhz * 4);
  return Math.max(1, Math.min(LPLL_SSC_MASK, Math.round(raw)));
}

export function computeSscStep(lpllSet: number, percentage: number, sscSpan: number): number {
  if (
    !Number.isFinite(lpllSet) ||
    lpllSet <= 0 ||
    !Number.isFinite(percentage) ||
    percentage <= 0 ||
    !Number.isFinite(sscSpan) ||
    sscSpan <= 0
  ) {
    return 0;
  }
  const raw = ((lpllSet * percentage) / 100) / sscSpan;
  return Math.max(0, Math.min(LPLL_SSC_MASK, Math.round(raw)));
}

export function decodeFmodFromHardware(lpllSet: number, sscSpan: number): number | null {
  if (!Number.isFinite(lpllSet) || lpllSet <= 0 || !Number.isFinite(sscSpan) || sscSpan <= 0) {
    return null;
  }
  const fmod = ((LPLL_SSC_NUMERATOR / lpllSet) * 1000) / (sscSpan * 4);
  if (!Number.isFinite(fmod) || fmod <= 0) return null;
  return Math.round(fmod * 10) / 10;
}

export function decodePercentageFromHardware(
  lpllSet: number,
  sscSpan: number,
  sscStep: number,
): number | null {
  if (!Number.isFinite(lpllSet) || lpllSet <= 0 || !Number.isFinite(sscSpan) || sscSpan <= 0) {
    return null;
  }
  const pct = (sscStep * sscSpan * 100) / lpllSet;
  if (!Number.isFinite(pct) || pct < 0) return null;
  return Math.round(pct * 100) / 100;
}

export function readLpllSetFromDumps(dumps: BankDumpMap, lpllBank20: number): number | null {
  const words = dumps.get(lpllBank20);
  if (!words) return null;
  const lo = words[LPLL_OFFSET_SET_LO] ?? 0;
  const hi = words[LPLL_OFFSET_SET_HI] ?? 0;
  const val = ((hi << 16) | lo) >>> 0;
  return val > 0 ? val : null;
}

export function buildSscWriteCommands(params: {
  role: SscFormulaRole;
  lpllBank20: number;
  lpllSet: number;
  fmodKhz: number;
  percentage: number;
  stepMask?: number;
}): { cmds: RiuWriteCommand[]; span: number; step: number } {
  const stepMask = params.stepMask ?? LPLL_SSC_MASK;
  const span = computeSscSpan(params.lpllSet, params.fmodKhz);
  const rawStep = computeSscStep(params.lpllSet, params.percentage, span);
  const step = Math.max(0, Math.min(stepMask, rawStep));
  const cmds: RiuWriteCommand[] = [];

  if (params.role === 'fmodulation') {
    cmds.push({
      kind: 'WordW',
      bank20: params.lpllBank20,
      offset: LPLL_OFFSET_SPAN,
      value: span,
      mask: LPLL_SSC_MASK,
      comment: `SSC_SPAN (Fmod=${params.fmodKhz}kHz, LPLL_SET=0x${params.lpllSet.toString(16).toUpperCase()})`,
    });
  }
  cmds.push({
    kind: 'WordW',
    bank20: params.lpllBank20,
    offset: LPLL_OFFSET_STEP,
    value: step,
    mask: stepMask,
    comment: `SSC_STEP (Pct=${params.percentage}%, SPAN=${span})`,
  });

  return { cmds, span, step };
}
