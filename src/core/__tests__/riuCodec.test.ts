import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_BANK_PREFIX_RULES,
  buildBatchWriteCommands,
  buildRegisterWriteCommands,
  computeMt9219PhysAddr,
  formatRiuDumpCommand,
  formatRiuScript,
  formatRiuStatusCommand,
  formatRiuWordReadCommand,
  formatRiuWriteCommand,
  inferGpoCommitTarget,
  mapBank16ToRiu20,
  parseBankDumpOutput,
  parseClkdbgReadOutput,
  parseClkdbgWriteOutputs,
  parseDevmemReadOutput,
  parsePanelRegDumpOutput,
  parseRegisterAddress,
  parseWordReadOutput,
  unpackRegisterFromDump,
} from '../riuCodec';
import {
  buildSscWriteCommands,
  computeSscSpan,
  computeSscStep,
  decodeFmodFromHardware,
  decodePercentageFromHardware,
} from '../sscFormula';
import type { BankEntry, RegisterItem } from '../types';

function makeBankMap(): Map<string, BankEntry> {
  const entries: Array<[string, number]> = [
    ['TCBK0', 0x2440],
    ['TCBK1', 0x2441],
    ['TCBK4', 0x2444],
    ['TCBK5', 0x2445],
    ['TCBK6', 0x2446],
    ['TCBK7', 0x2447],
    ['TCBK8', 0x2448],
    ['MODD1', 0x2422],
    ['SC77', 0xa377],
    ['SCA8', 0xa3a8],
    ['TOP', 0x1720],
  ];
  const map = new Map<string, BankEntry>();
  for (const [name, bank16] of entries) {
    const riuBank20 = mapBank16ToRiu20(bank16, name, DEFAULT_BANK_PREFIX_RULES);
    map.set(name, { name, bank16, riuBank20 });
  }
  return map;
}

test('mapBank16ToRiu20 maps core TCON/MOD/TOP to 0x1xxxx and SC/OD to 0x3xxxx', () => {
  assert.equal(mapBank16ToRiu20(0x2446, 'TCBK6'), 0x12446);
  assert.equal(mapBank16ToRiu20(0x2444, 'TCBK4'), 0x12444);
  assert.equal(mapBank16ToRiu20(0x2422, 'MODD1'), 0x12422);
  assert.equal(mapBank16ToRiu20(0x1720, 'TOP'), 0x11720);
  assert.equal(mapBank16ToRiu20(0xa377, 'SC77'), 0x3a377);
  assert.equal(mapBank16ToRiu20(0xa3a8, 'SCA8'), 0x3a3a8);
  assert.equal(mapBank16ToRiu20(0xa4fa, 'BKA4FA'), 0x3a4fa);
  // Already 20-bit stays unchanged
  assert.equal(mapBank16ToRiu20(0x12446, 'TCBK6'), 0x12446);
  // Explicit per-bank override takes precedence
  assert.equal(mapBank16ToRiu20(0x2446, 'TCBK6', DEFAULT_BANK_PREFIX_RULES, { TCBK6: 0x22446 }), 0x22446);
});

test('parseRegisterAddress handles whitespace in brackets and multi-line LSB->MSB bitfields', () => {
  const bankMap = makeBankMap();

  // Whitespace inside brackets ("0x5[9:0 ]")
  const single = parseRegisterAddress('TCBK0', '0x5[9:0 ]', bankMap);
  assert.equal(single.addressable, true);
  assert.equal(single.totalBits, 10);
  assert.equal(single.segments.length, 1);
  assert.equal(single.segments[0].offset, 0x05);
  assert.equal(single.segments[0].mask16, 0x03ff);

  // 24-bit inline hex bank ("0x243b") LSB->MSB
  const pwm = parseRegisterAddress('0x243b\n0x243b', '0x08[15:0]\n0x09[7:0]', bankMap);
  assert.equal(pwm.addressable, true);
  assert.equal(pwm.totalBits, 24);
  assert.equal(pwm.segments[0].riuBank20, 0x1243b);
  assert.equal(pwm.segments[0].valueShift, 0);
  assert.equal(pwm.segments[1].offset, 0x09);
  assert.equal(pwm.segments[1].mask16, 0x00ff);
  assert.equal(pwm.segments[1].valueShift, 16);

  // 5-bit split GPO_Combin_SEL: 0x00[11:8] (bits 0..3) + 0x01[13:13] (bit 4)
  const comb = parseRegisterAddress('TCBK6\nTCBK6', '0x00[11:8]\n0x01[13:13]', bankMap);
  assert.equal(comb.totalBits, 5);
  assert.equal(comb.segments[0].mask16, 0x0f00);
  assert.equal(comb.segments[0].valueShift, 0);
  assert.equal(comb.segments[1].mask16, 0x2000);
  assert.equal(comb.segments[1].valueShift, 4);

  // 32-bit single-line address ("0x0F[31:0]") auto-splits across 0x0F[15:0] and 0x10[15:0]
  const wide32 = parseRegisterAddress('MODD1', '0x0F[31:0]', bankMap);
  assert.equal(wide32.addressable, true);
  assert.equal(wide32.totalBits, 32);
  assert.equal(wide32.segments.length, 2);
  assert.equal(wide32.segments[0].offset, 0x0f);
  assert.equal(wide32.segments[0].valueShift, 0);
  assert.equal(wide32.segments[1].offset, 0x10);
  assert.equal(wide32.segments[1].valueShift, 16);
});

test('inferGpoCommitTarget maps TCBK6/7/8 offsets to GPO0..23 commit bits on 0x12444/0x12445[0x59]', () => {
  const bankMap = makeBankMap();
  const gpo0 = parseRegisterAddress('TCBK6', '0x05[12:0]', bankMap);
  const gpo5 = parseRegisterAddress('TCBK6', '0x55[12:0]', bankMap);
  const gpo10 = parseRegisterAddress('TCBK7', '0x25[12:0]', bankMap);
  const gpo18 = parseRegisterAddress('TCBK8', '0x25[12:0]', bankMap);

  assert.deepEqual(inferGpoCommitTarget('GPO0', gpo0.segments), {
    gpoIndex: 0,
    riuBank20: 0x12444,
    offset: 0x59,
    bit: 0,
  });
  assert.deepEqual(inferGpoCommitTarget('GPO5', gpo5.segments), {
    gpoIndex: 5,
    riuBank20: 0x12444,
    offset: 0x59,
    bit: 5,
  });
  assert.deepEqual(inferGpoCommitTarget('GPO10', gpo10.segments), {
    gpoIndex: 10,
    riuBank20: 0x12444,
    offset: 0x59,
    bit: 10,
  });
  assert.deepEqual(inferGpoCommitTarget('GPO18', gpo18.segments), {
    gpoIndex: 18,
    riuBank20: 0x12445,
    offset: 0x59,
    bit: 2,
  });
});

test('buildRegisterWriteCommands generates atomic GPO shadow latch around WordW and coalesces same-word fields', () => {
  const bankMap = makeBankMap();
  const parsed = parseRegisterAddress('TCBK6', '0x05[12:0]', bankMap);
  const item: RegisterItem = {
    id: 'GPIO!K8',
    sheet: 'GPIO',
    rowIndex: 8,
    group: 'GPO0',
    name: 'gpo0_entry0_cmd1_LCNT',
    attribute: '',
    interfaces: [],
    bankRaw: 'TCBK6',
    subBankRaw: '',
    addressRaw: '0x05[12:0]',
    valueCell: 'K8',
    valueColHeader: 'Value.2d',
    originalRawValue: 100,
    displayFormat: 'dec',
    excelValue: 100,
    currentValue: 105,
    boardValue: null,
    uiType: 'scrollbar_editbox',
    uiTypeRaw: 'Scrollbar+Editbox',
    min: 0,
    max: 8191,
    totalBits: 13,
    options: [],
    rangeRaw: '[0,8191]',
    description: '',
    segments: parsed.segments,
    gpoCommit: inferGpoCommitTarget('GPO0', parsed.segments),
    addressable: true,
  };

  const cmds = buildRegisterWriteCommands(item, 105, { autoGpoCommit: true });
  assert.equal(cmds.length, 3);
  assert.equal(
    formatRiuWriteCommand(cmds[0]),
    'echo WordW1,0x12444,0x59,0,0 > /proc/utopia_mdb/riuinfo',
  );
  assert.equal(
    formatRiuWriteCommand(cmds[1]),
    'echo WordW,0x12446,0x05,0x0069,0x1FFF > /proc/utopia_mdb/riuinfo',
  );
  assert.equal(
    formatRiuWriteCommand(cmds[2]),
    'echo WordW1,0x12444,0x59,1,0 > /proc/utopia_mdb/riuinfo',
  );

  // Coalescing multi-segment fields on the same word (e.g. DataMapping1 on TCBK1 0x16[7:4],[11:8],[15:12])
  const dm = parseRegisterAddress('TCBK1\nTCBK1\nTCBK1', '0x16[7:4]\n0x16[11:8]\n0x16[15:12]', bankMap);
  const dmItem: RegisterItem = {
    ...item,
    id: 'GENERAL!I20',
    sheet: 'GENERAL',
    group: 'P2P',
    name: 'DataMapping1',
    segments: dm.segments,
    gpoCommit: undefined,
    totalBits: dm.totalBits,
  };
  const dmCmds = buildRegisterWriteCommands(dmItem, 0xabc, { autoGpoCommit: true });
  assert.equal(dmCmds.length, 1);
  assert.equal(
    formatRiuWriteCommand(dmCmds[0]),
    'echo WordW,0x12441,0x16,0xABC0,0xFFF0 > /proc/utopia_mdb/riuinfo',
  );

  // Batch write deduplicates GPO shadow hold/latch AND coalesces same-word fields across items
  const entryEn = parseRegisterAddress('TCBK6', '0x05[15:15]', bankMap);
  const entryEnItem: RegisterItem = {
    ...item,
    id: 'GPIO!K9',
    rowIndex: 9,
    name: 'gpo0_entry0_en',
    segments: entryEn.segments,
    gpoCommit: inferGpoCommitTarget('GPO0', entryEn.segments),
    totalBits: entryEn.totalBits,
  };
  const batch = buildBatchWriteCommands(
    [
      { item, value: 101 },
      { item: entryEnItem, value: 1 },
      { item, value: 105 },
    ],
    { autoGpoCommit: true },
  );
  assert.equal(batch.filter((c) => c.kind === 'WordW1').length, 2);
  const wordWrites = batch.filter((c) => c.kind === 'WordW');
  assert.equal(wordWrites.length, 1);
  assert.equal(wordWrites[0].kind === 'WordW' ? wordWrites[0].mask : 0, 0x9fff);
  assert.equal(wordWrites[0].kind === 'WordW' ? wordWrites[0].value : 0, 0x8069);
});

test('parseBankDumpOutput and parseWordReadOutput match MT9016/MT9603 dmesg formats', () => {
  const sampleDmesg = `
[  100.000100]
[  100.000120] Bank: 0x2446
[  100.000120] Bit8/16
[  100.000120]  h00/00 8000 0000 0000 0100 c000 0069 00c8 8000
[  100.000140]  h10/08 0068 00f0 0000 0000 0000 0000 0000 0000
[  100.000160]  h20/10 8000 0000 0000 0100 c000 000a 00c8 8000
[  100.000180]  h30/18 0010 0100 0000 0000 0000 0000 0000 0000
[  100.000200]  h40/20 0000 0000 0000 0000 0000 0000 0000 0000
[  100.000220]  h50/28 0000 0000 0000 0000 0000 0000 0000 0000
[  100.000240]  h60/30 8000 0000 0000 0100 8000 0020 0001 c000
[  100.000260]  h70/38 0020 0001 0000 0000 0000 0000 0000 0000
[  100.000280]  h80/40 8000 0000 0000 0100 8000 0008 00c8 c000
[  100.000300]  h90/48 0008 00d0 0000 0000 0000 0000 0000 0000
[  100.000320]  ha0/50 9400 0000 0000 0100 c000 0005 00f0 8000
[  100.000340]  hb0/58 0005 00c8 0000 0000 0000 0000 0000 0000
[  100.000360]  hc0/60 1400 800a 0003 0100 8000 0000 00f0 c000
[  100.000380]  hd0/68 0000 00c8 0000 0000 0000 0000 0000 0000
[  100.000400]  he0/70 8000 0000 0000 0100 c000 0040 0001 8000
[  100.000420]  hf0/78 0123 0001 0000 0000 0000 0000 0000 0000
`;

  const parsed = parseBankDumpOutput(sampleDmesg, 0x12446);
  assert.ok(parsed);
  assert.equal(parsed.bank16, 0x2446);
  assert.equal(parsed.rowsParsed, 16);
  assert.equal(parsed.words[0x00], 0x8000);
  assert.equal(parsed.words[0x05], 0x0069);
  assert.equal(parsed.words[0x06], 0x00c8);
  assert.equal(parsed.words[0x50], 0x9400);
  assert.equal(parsed.words[0x78], 0x0123);

  // Unpack multi-bit register from dump
  const bankMap = makeBankMap();
  const combAddr = parseRegisterAddress('TCBK6\nTCBK6', '0x60[11:8]\n0x61[13:13]', bankMap);
  const combItem: RegisterItem = {
    id: 'GPIO!K99',
    sheet: 'GPIO',
    rowIndex: 99,
    group: 'GPO6',
    name: 'GPO_Combin_SEL',
    attribute: '',
    interfaces: [],
    bankRaw: 'TCBK6\nTCBK6',
    subBankRaw: '',
    addressRaw: '0x60[11:8]\n0x61[13:13]',
    valueCell: 'K99',
    valueColHeader: 'Value.2d',
    originalRawValue: 4,
    displayFormat: 'dec',
    excelValue: 4,
    currentValue: 4,
    boardValue: null,
    uiType: 'scrollbar_editbox',
    uiTypeRaw: 'Scrollbar+Editbox',
    min: 0,
    max: 23,
    totalBits: 5,
    options: [],
    rangeRaw: '[0,23]',
    description: '',
    segments: combAddr.segments,
    addressable: true,
  };
  const dumps = new Map<number, Uint16Array>([[0x12446, parsed.words]]);
  // 0x60 = 0x1400 -> [11:8] = 4; 0x61 = 0x800a -> bit13 = 0 => value = 4!
  assert.equal(unpackRegisterFromDump(combItem, dumps), 4);

  // WordR with unpadded single-digit offset ("Reg 0x24465") and two-digit offset ("Reg 0x244450")
  const wordRLog = `
[   32.832998] Reg 0x24465 (16BitOffset) = 0x0064
[   41.317871] Reg 0x244450 (16BitOffset) = 0x8008
[   51.971100] Reg 0x244459 (16BitOffset) = 0x0000
`;
  assert.equal(parseWordReadOutput(wordRLog, 0x12446, 0x05), 0x0064);
  assert.equal(parseWordReadOutput(wordRLog, 0x12444, 0x50), 0x8008);
  assert.equal(parseWordReadOutput(wordRLog, 0x12444, 0x59), 0x0000);
});

test('LPLL SSC formula forward/reverse round-trip computes exact 0x18 (SPAN) and 0x17 (STEP) commands', () => {
  const lpllSet = 0xba2eab; // 4K60 ~594 MHz DCLK
  const span = computeSscSpan(lpllSet, 40);
  const step = computeSscStep(lpllSet, 1, span);
  assert.equal(span, 3712);
  assert.equal(step, 33);

  const fmodBack = decodeFmodFromHardware(lpllSet, span);
  const pctBack = decodePercentageFromHardware(lpllSet, span, step);
  assert.ok(fmodBack !== null && Math.abs(fmodBack - 40) < 0.2);
  assert.ok(pctBack !== null && Math.abs(pctBack - 1.0) < 0.05);

  const fmodOut = buildSscWriteCommands({
    role: 'fmodulation',
    lpllBank20: 0x12430,
    lpllSet,
    fmodKhz: 30,
    percentage: 1.5,
  });
  assert.equal(fmodOut.cmds.length, 2);
  assert.equal(fmodOut.cmds[0].offset, 0x18);
  assert.equal(fmodOut.cmds[1].offset, 0x17);

  const pctOut = buildSscWriteCommands({
    role: 'percentage',
    lpllBank20: 0x12430,
    lpllSet,
    fmodKhz: 30,
    percentage: 2.0,
  });
  assert.equal(pctOut.cmds.length, 1);
  assert.equal(pctOut.cmds[0].offset, 0x17);

  // Verify 16-bit bank family LPLL SSC reverse calculation (~148.4 MHz)
  const mt9216Fmod = decodeFmodFromHardware(0x2e916a9, 0x78c);
  const mt9216Pct = decodePercentageFromHardware(0x2e916a9, 0x78c, 0x1f9);
  assert.ok(mt9216Fmod !== null && Math.abs(mt9216Fmod - 19.2) < 0.2);
  assert.ok(mt9216Pct !== null && Math.abs(mt9216Pct - 2.0) < 0.05);
});

test('MT9219 (MT5873) physical address mapping, sysfs panel_reg_dump parser, /proc/clkdbg & devmem commands', () => {
  // Verify exact DTB-matched physical RIU addresses (riu-base = 0x1C000000)
  assert.equal(computeMt9219PhysAddr(0x1720, 0x00), 0x1c2e4000); // TOP / pinctrl
  assert.equal(computeMt9219PhysAddr(0x1730, 0x00), 0x1c2e6000); // BK1730 / gpio
  assert.equal(computeMt9219PhysAddr(0x2422, 0x00), 0x1c484400); // MODD1
  assert.equal(computeMt9219PhysAddr(0x2430, 0x0f), 0x1c48603c); // LPLL_SET LO
  assert.equal(computeMt9219PhysAddr(0x2440, 0x00), 0x1c488000); // TCBK0
  assert.equal(computeMt9219PhysAddr(0x2446, 0x05), 0x1c488c14); // TCBK6[0x05]
  assert.equal(computeMt9219PhysAddr(0xa324, 0x3f), 0x1d4648fc); // SC24[0x3F] dither_frc_on
  assert.equal(computeMt9219PhysAddr(0xa3a0, 0x13), 0x1d47404c); // SCA0[0x13] PanelHTotal
  assert.equal(computeMt9219PhysAddr(0xa4bf, 0x00), 0x1d497e00); // dip0 base
  // 20-bit bank IDs strip high nibble automatically
  assert.equal(computeMt9219PhysAddr(0x12446, 0x05), 0x1c488c14);
  assert.equal(computeMt9219PhysAddr(0x3a3a0, 0x13), 0x1d47404c);

  // Default MT9219 backend is /proc/clkdbg (clk_dbg.ko) — works on GKI kernels with CONFIG_DEVMEM=n
  const mtOpts = { protocol: 'mt9219-sysfs-devmem' as const };
  const mtDevmemOpts = {
    protocol: 'mt9219-sysfs-devmem' as const,
    mt9219: { writeBackend: 'devmem' as const },
  };
  assert.equal(
    formatRiuDumpCommand(0x2446, mtOpts),
    'echo 0x2446 > /sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump; cat /sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump',
  );
  assert.equal(
    formatRiuWordReadCommand(0x2446, 0x05, mtOpts),
    'echo "reg_read 0x1C488C14" > /proc/clkdbg && cat /proc/clkdbg',
  );
  assert.equal(formatRiuWordReadCommand(0x2446, 0x05, mtDevmemOpts), 'devmem 0x1C488C14 4');
  assert.equal(
    formatRiuWordReadCommand(0x2446, 0x05, {
      protocol: 'mt9219-sysfs-devmem',
      mt9219: { writeBackend: 'devmem', devmemBin: 'busybox devmem', devmemWidthMode: 'bits' },
    }),
    'busybox devmem 0x1C488C14 32',
  );
  assert.match(formatRiuStatusCommand(mtOpts), /tcon_status.*panel_mod_status.*tg_param/);

  // clkdbg full-word write (mask 0xFFFF)
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0xa3a0, offset: 0x13, value: 0x0897, mask: 0xffff },
      mtOpts,
    ),
    'echo "reg_write 0x1D47404C 0x0897" > /proc/clkdbg && cat /proc/clkdbg',
  );
  // clkdbg atomic all-0 / all-1 masked writes use reg_clr / reg_set
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0xa324, offset: 0x3f, value: 0x0000, mask: 0x0001 },
      mtOpts,
    ),
    'echo "reg_clr 0x1D4648FC 0x0001" > /proc/clkdbg && cat /proc/clkdbg',
  );
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0x2448, offset: 0x00, value: 0x7000, mask: 0x7000 },
      mtOpts,
    ),
    'echo "reg_set 0x1C489000 0x7000" > /proc/clkdbg && cat /proc/clkdbg',
  );
  // clkdbg mixed-bit masked write uses glitch-free reg_read -> reg_write guarded by 0x check
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0x2446, offset: 0x05, value: 0x0069, mask: 0x1fff },
      mtOpts,
    ),
    'echo "reg_read 0x1C488C14" > /proc/clkdbg && v=$(cat /proc/clkdbg) && v=${v##* } && [ "${v#0x}" != "$v" ] && echo "reg_write 0x1C488C14 $(printf \'0x%04X\' $(( ($v & 0xE000) | 0x0069 )))" > /proc/clkdbg && cat /proc/clkdbg',
  );
  // clkdbg single-bit WordW1 clear/set use kernel-atomic reg_clr / reg_set
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW1', bank20: 0x2444, offset: 0x59, value: 0, bit: 6 },
      mtOpts,
    ),
    'echo "reg_clr 0x1C488964 0x0040" > /proc/clkdbg && cat /proc/clkdbg',
  );
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW1', bank20: 0x2444, offset: 0x59, value: 1, bit: 6 },
      mtOpts,
    ),
    'echo "reg_set 0x1C488964 0x0040" > /proc/clkdbg && cat /proc/clkdbg',
  );

  // Optional devmem backend still emits guarded RMW commands
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0xa3a0, offset: 0x13, value: 0x0897, mask: 0xffff },
      mtDevmemOpts,
    ),
    'devmem 0x1D47404C 4 0x0897',
  );
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW', bank20: 0x2446, offset: 0x05, value: 0x0069, mask: 0x1fff },
      mtDevmemOpts,
    ),
    "v=$(devmem 0x1C488C14 4) && devmem 0x1C488C14 4 $(printf '0x%04X' $(( ($v & 0xE000) | 0x0069 )))",
  );
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW1', bank20: 0x2444, offset: 0x59, value: 0, bit: 0 },
      mtDevmemOpts,
    ),
    "v=$(devmem 0x1C488964 4) && devmem 0x1C488964 4 $(printf '0x%04X' $(( $v & 0xFFFE )))",
  );
  assert.equal(
    formatRiuWriteCommand(
      { kind: 'WordW1', bank20: 0x2444, offset: 0x59, value: 1, bit: 0 },
      mtDevmemOpts,
    ),
    "v=$(devmem 0x1C488964 4) && devmem 0x1C488964 4 $(printf '0x%04X' $(( ($v & 0xFFFF) | 0x0001 )))",
  );

  // Script export header reflects MT9219 clkdbg auto-insmod guard
  const script = formatRiuScript(
    [{ kind: 'WordW', bank20: 0x2446, offset: 0x05, value: 0x0069, mask: 0x1fff }],
    'MT9219 Test',
    mtOpts,
  );
  assert.match(script, /MT9219 \/ MT5873/);
  assert.match(script, /0x1C000000/);
  assert.match(script, /insmod \/vendor\/lib\/modules\/clk_dbg\.ko/);

  // parseClkdbgReadOutput & parseClkdbgWriteOutputs
  assert.equal(parseClkdbgReadOutput('readl(0xfa488c14): 0x00000069\r\n'), 0x0069);
  assert.equal(parseClkdbgReadOutput('parsing error\r\n'), null);
  assert.deepEqual(
    parseClkdbgWriteOutputs(
      'writel(0xfa488964, 0x00000040): 0x0000ffbf\r\nwritel(0xfa488d80, 0x00002000): 0x00002000\r\n',
    ),
    [0xffbf, 0x2000],
  );

  // Exact mediatek-drm-tv.ko panel_reg_dump_show output format
  const sampleSysfsDump = `

[BANK_REG]:0x2446

 [00]  8000  0000  0000  0100  C000  0069  00C8  8000
 [08]  0068  00F0  0000  0000  0000  0000  0000  0000
 [10]  8000  0000  0000  0100  C000  000A  00C8  8000
 [18]  0010  0100  0000  0000  0000  0000  0000  0000
 [20]  0000  0000  0000  0000  0000  0000  0000  0000
 [28]  0000  0000  0000  0000  0000  0000  0000  0000
 [30]  8000  0000  0000  0100  8000  0020  0001  C000
 [38]  0020  0001  0000  0000  0000  0000  0000  0000
 [40]  8000  0000  0000  0100  8000  0008  00C8  C000
 [48]  0008  00D0  0000  0000  0000  0000  0000  0000
 [50]  9400  0000  0000  0100  C000  0005  00F0  8000
 [58]  0005  00C8  0000  0000  0000  0000  0000  0000
 [60]  1400  800A  0003  0100  8000  0000  00F0  C000
 [68]  0000  00C8  0000  0000  0000  0000  0000  0000
 [70]  8000  0000  0000  0100  C000  0040  0001  8000
 [78]  0123  0001  0000  0000  0000  0000  0000  0000
`;
  const sysfsParsed = parsePanelRegDumpOutput(sampleSysfsDump, 0x2446);
  assert.ok(sysfsParsed);
  assert.equal(sysfsParsed.bank16, 0x2446);
  assert.equal(sysfsParsed.rowsParsed, 16);
  assert.equal(sysfsParsed.words[0x00], 0x8000);
  assert.equal(sysfsParsed.words[0x05], 0x0069);
  assert.equal(sysfsParsed.words[0x78], 0x0123);

  // parseBankDumpOutput automatically falls back to panel_reg_dump format
  const viaUnified = parseBankDumpOutput(sampleSysfsDump, 0x2446);
  assert.ok(viaUnified);
  assert.equal(viaUnified.words[0x05], 0x0069);

  // parseDevmemReadOutput parses Toybox 32-bit hex output & ignores echoed commands
  assert.equal(parseDevmemReadOutput('devmem 0x1C488C14 4\r\n0x00000069\r\n'), 0x0069);
  assert.equal(parseDevmemReadOutput('0x0000ABCD\n'), 0xabcd);
  assert.equal(parseDevmemReadOutput('devmem: /dev/mem: Permission denied\n'), null);

  // MT9219 16-bit bankMode GPO commit targets raw 0x2444 / 0x2445
  const bankMap16 = new Map<string, BankEntry>([
    ['TCBK4', { name: 'TCBK4', bank16: 0x2444, riuBank20: 0x2444 }],
    ['TCBK5', { name: 'TCBK5', bank16: 0x2445, riuBank20: 0x2445 }],
    ['TCBK6', { name: 'TCBK6', bank16: 0x2446, riuBank20: 0x2446 }],
    ['TCBK8', { name: 'TCBK8', bank16: 0x2448, riuBank20: 0x2448 }],
  ]);
  const gpo0Segs = parseRegisterAddress('TCBK6', '0x05[12:0]', bankMap16, DEFAULT_BANK_PREFIX_RULES, {}, '16bit').segments;
  const gpo16Segs = parseRegisterAddress('TCBK8', '0x00[15:15]', bankMap16, DEFAULT_BANK_PREFIX_RULES, {}, '16bit').segments;
  assert.deepEqual(
    inferGpoCommitTarget('GPO0', gpo0Segs, DEFAULT_BANK_PREFIX_RULES, {}, '16bit'),
    { gpoIndex: 0, riuBank20: 0x2444, offset: 0x59, bit: 0 },
  );
  assert.deepEqual(
    inferGpoCommitTarget('GPO16', gpo16Segs, DEFAULT_BANK_PREFIX_RULES, {}, '16bit'),
    { gpoIndex: 16, riuBank20: 0x2445, offset: 0x59, bit: 0 },
  );
});
