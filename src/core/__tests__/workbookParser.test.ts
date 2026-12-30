import assert from 'node:assert/strict';
import test from 'node:test';
import * as XLSX from 'xlsx';
import { createBuiltinPresetWorkbook, createDemoWorkbook } from '../demoWorkbook';
import { buildRegisterWriteCommands, formatRiuWriteCommand } from '../riuCodec';
import { parseRangeSpec, parseTconWorkbookBuffer } from '../workbookParser';
import { buildPatchedFileName, patchXlsxZip } from '../xlsxPatch';

test('parseRangeSpec handles numeric brackets, hex ranges, and multiline combobox options', () => {
  const decRange = parseRangeSpec('[0, 8191]', 13);
  assert.equal(decRange.min, 0);
  assert.equal(decRange.max, 8191);
  assert.equal(decRange.options.length, 0);

  const hexRange = parseRangeSpec('[0x0,0xFFFFF]', 20);
  assert.equal(hexRange.min, 0);
  assert.equal(hexRange.max, 0xfffff);
  assert.equal(hexRange.rangeIsHex, true);

  const combo = parseRangeSpec('0: NOP\n1: Toggle\n2: Pull Low\n3: Pull High', 2);
  assert.equal(combo.options.length, 4);
  assert.equal(combo.options[2].value, 2);
  assert.equal(combo.options[2].label, 'Pull Low');
});

test('createDemoWorkbook parses all sheets, groups, multi-word registers, and lossless xlsx round-trip', () => {
  const wb = createDemoWorkbook();
  assert.equal(wb.sheets.length, 7);
  assert.deepEqual(
    wb.sheets.map((s) => s.name),
    ['MOD', 'Panel', 'GPIO', 'GENERAL', 'SC', 'Power_Sequence', 'Patch'],
  );

  // Verify built-in eye-diagram MOD groups (OUTPUT_SWING, PRE_EMPHASIS, PE_ENHANCE, VCM_CTRL)
  const mod = wb.sheets.find((s) => s.name === 'MOD')!;
  const swing = mod.groups.find((g) => g.name === 'OUTPUT_SWING')!;
  const pe = mod.groups.find((g) => g.name === 'PRE_EMPHASIS')!;
  const peEnh = mod.groups.find((g) => g.name === 'PE_ENHANCE')!;
  assert.equal(swing.items.length, 17);
  assert.equal(pe.items.length, 17);
  assert.equal(peEnh.items.length, 17);

  // Verify built-in Panel SSC group (SSC Enable, Fmodulation, Percentage + raw LPLL regs)
  const panel = wb.sheets.find((s) => s.name === 'Panel')!;
  const fmod = panel.items.find((i) => i.name === 'Fmodulation')!;
  const pct = panel.items.find((i) => i.name === 'Percentage')!;
  assert.equal(fmod.sscRole, 'fmodulation');
  assert.equal(fmod.addressable, true);
  assert.equal(pct.sscRole, 'percentage');
  assert.equal(pct.addressable, true);

  const pwr = wb.sheets.find((s) => s.name === 'Power_Sequence')!;
  assert.equal(pwr.groups.length, 2);
  assert.equal(pwr.groups[0].name, 'Power_Sequence_On');
  assert.equal(pwr.groups[1].name, 'Power_Sequence_Off');
  assert.equal(pwr.items[1].delayMs, 20);

  const patch = wb.sheets.find((s) => s.name === 'Patch')!;
  assert.equal(patch.items.length, 2);
  assert.equal(patch.items[0].attribute, '');
  assert.equal(patch.items[1].attribute, 'commented');

  const gpio = wb.sheets.find((s) => s.name === 'GPIO')!;
  const lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;
  assert.ok(lcnt);
  assert.equal(lcnt.excelValue, 100);
  assert.equal(lcnt.segments[0].riuBank20, 0x12446);
  assert.equal(lcnt.segments[0].offset, 0x05);
  assert.equal(lcnt.gpoCommit?.gpoIndex, 0);

  const pwm = wb.sheets.find((s) => s.name === 'SC')!.items.find((i) => i.name === 'pwm0_offset')!;
  assert.ok(pwm);
  assert.equal(pwm.totalBits, 24);
  assert.equal(pwm.segments.length, 2);
  assert.equal(pwm.segments[0].riuBank20, 0x1243b);

  const od = wb.sheets.find((s) => s.name === 'SC')!.items.find((i) => i.name === 'spatialod_seg_gw01_frac')!;
  assert.ok(od);
  assert.equal(od.segments[0].riuBank20, 0x3a3a8);
  assert.equal(od.displayFormat, 'hex');

  // Lossless patch round-trip
  assert.ok(wb.sourceBuffer);
  const patchedBytes = patchXlsxZip(wb.sourceBuffer, [
    {
      sheet: 'GPIO',
      cell: lcnt.valueCell,
      oldValue: 100,
      newValue: 105,
    },
  ]);
  const reloaded = parseTconWorkbookBuffer('reloaded.xlsx', Uint8Array.from(patchedBytes).buffer);
  const lcntAfter = reloaded.itemsById.get(lcnt.id)!;
  assert.equal(lcntAfter.excelValue, 105);

  const outName = buildPatchedFileName('panel_tcon.patched.20260101_120000.xls', 'xls', new Date(2026, 4, 2, 9, 8, 7));
  assert.equal(outName, 'panel_tcon.patched.20260502_090807.xls');
});

test('MT9603 built-in preset includes 32-bit P2P_CMD0/1 (20-bit RIU) and MT9216 preset uses 16-bit raw banks (0x111E/0x1031/0x3038/0x3039)', () => {
  const mt9603 = createBuiltinPresetWorkbook('mt9603');
  assert.equal(mt9603.riuBankMode, '20bit');
  const gen = mt9603.sheets.find((s) => s.name === 'GENERAL')!;
  const ch0Cmd0 = gen.items.find((i) => i.name === 'CH0_CMD0')!;
  const chbCmd1 = gen.items.find((i) => i.name === 'CHB_CMD1')!;
  assert.equal(ch0Cmd0.totalBits, 32);
  assert.equal(ch0Cmd0.segments[0].riuBank20, 0x1244c);
  assert.equal(chbCmd1.segments[0].riuBank20, 0x1244d);
  const cmd0Writes = buildRegisterWriteCommands(ch0Cmd0, 0x12345678);
  assert.equal(cmd0Writes.length, 2);
  assert.equal(
    formatRiuWriteCommand(cmd0Writes[0]),
    'echo WordW,0x1244c,0x00,0x5678,0xFFFF > /proc/utopia_mdb/riuinfo',
  );
  assert.equal(
    formatRiuWriteCommand(cmd0Writes[1]),
    'echo WordW,0x1244c,0x01,0x1234,0xFFFF > /proc/utopia_mdb/riuinfo',
  );

  const mt9216 = createBuiltinPresetWorkbook('mt9216');
  assert.equal(mt9216.riuBankMode, '16bit');
  const mod = mt9216.sheets.find((s) => s.name === 'MOD')!;
  const ch0Swing = mod.items.find((i) => i.name === 'CH0_Swingadjust')!;
  assert.equal(ch0Swing.segments[0].riuBank20, 0x111e);
  assert.equal(ch0Swing.segments[0].offset, 0x08);
  assert.equal(
    formatRiuWriteCommand(buildRegisterWriteCommands(ch0Swing, 180)[0]),
    'echo WordW,0x111e,0x08,0x00B4,0x00FF > /proc/utopia_mdb/riuinfo',
  );

  const peEn = mod.items.find((i) => i.name === 'Pre_emphasis_EN')!;
  assert.equal(peEn.totalBits, 14);
  assert.equal(peEn.segments[0].riuBank20, 0x111e);

  const panel = mt9216.sheets.find((s) => s.name === 'Panel')!;
  const sscEn = panel.items.find((i) => i.name === 'SSC Enable')!;
  assert.equal(sscEn.segments[0].riuBank20, 0x1031);
  const fmod = panel.items.find((i) => i.name === 'Fmodulation')!;
  assert.equal(fmod.sscRole, 'fmodulation');
  assert.equal(fmod.segments[0].riuBank20, 0x1031);

  const gpio = mt9216.sheets.find((s) => s.name === 'GPIO')!;
  const gpo0Lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;
  assert.deepEqual(gpo0Lcnt.gpoCommit, {
    gpoIndex: 0,
    riuBank20: 0x3038,
    offset: 0x59,
    bit: 0,
  });
  const gpo0Cmds = buildRegisterWriteCommands(gpo0Lcnt, 123, { autoGpoCommit: true });
  assert.equal(
    formatRiuWriteCommand(gpo0Cmds[0]),
    'echo WordW1,0x3038,0x59,0,0 > /proc/utopia_mdb/riuinfo',
  );
  assert.equal(
    formatRiuWriteCommand(gpo0Cmds[1]),
    'echo WordW,0x3039,0x05,0x007B,0x1FFF > /proc/utopia_mdb/riuinfo',
  );
  assert.equal(
    formatRiuWriteCommand(gpo0Cmds[2]),
    'echo WordW1,0x3038,0x59,1,0 > /proc/utopia_mdb/riuinfo',
  );
  const gpo8En = gpio.items.find((i) => i.name === 'gpo8_en')!;
  assert.deepEqual(gpo8En.gpoCommit, {
    gpoIndex: 8,
    riuBank20: 0x3038,
    offset: 0x59,
    bit: 8,
  });
});

test('MT9219 (MT5873) built-in preset & workbook auto-detection (SoC + BK1730 / Project Name)', () => {
  const mt9219 = createBuiltinPresetWorkbook('mt9219');
  assert.equal(mt9219.riuProtocol, 'mt9219-sysfs-devmem');
  assert.equal(mt9219.riuBankMode, '16bit');

  const mod = mt9219.sheets.find((s) => s.name === 'MOD')!;
  const peEn14 = mod.items.find((i) => i.name === 'gcr_pe_en_ch_13_00')!;
  assert.ok(peEn14);
  assert.equal(peEn14.totalBits, 14);
  assert.equal(peEn14.segments[0].riuBank20, 0x2423);

  const panel = mt9219.sheets.find((s) => s.name === 'Panel')!;
  const finePh1 = panel.items.find((i) => i.name === 'LPLL1_fine_phsel1')!;
  assert.ok(finePh1);
  assert.equal(finePh1.segments[0].riuBank20, 0x2430);
  assert.equal(finePh1.segments[0].offset, 0x34);

  const sc = mt9219.sheets.find((s) => s.name === 'SC')!;
  const frc = sc.items.find((i) => i.name === 'dither_frc_on')!;
  assert.ok(frc);
  assert.equal(frc.segments[0].riuBank20, 0xa324);
  assert.equal(frc.segments[0].offset, 0x3f);

  const gpio = mt9219.sheets.find((s) => s.name === 'GPIO')!;
  const gpo0Lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;
  assert.deepEqual(gpo0Lcnt.gpoCommit, {
    gpoIndex: 0,
    riuBank20: 0x2444,
    offset: 0x59,
    bit: 0,
  });
  const gpo16En = gpio.items.find((i) => i.name === 'gpo16_en')!;
  assert.deepEqual(gpo16En.gpoCommit, {
    gpoIndex: 16,
    riuBank20: 0x2445,
    offset: 0x59,
    bit: 0,
  });

  // Generic-named MT9219 workbook with Chip Family="SoC", Device ID="0x0111", and BK1730=0x1730 auto-detects as MT9219!
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([
      ['Format Version', '2.0'],
      ['Project Name', 'Generic_FHD'],
      ['Chip Family', 'SoC'],
      ['Chip Device ID Address', '0x0108CC'],
      ['Chip Device ID No.', '0x0111'],
      ['Bank Name', 'Bank Number'],
      ['MODA1', '0x2423'],
      ['LPLL', '0x2430'],
      ['TCBK6', '0x2446'],
      ['SCA0', '0xA3A0'],
      ['BK1730', '0x1730'],
    ]),
    'Main',
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([
      ['*Begin*'],
      ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value', 'UI Type', 'Range', 'Description'],
      ['TIMING', 'PanelHTotal', '', '', '', 'SCA0', '', '0x13[15:0]', 2199, 'Editbox', '[0,65535]', 'HTotal-1'],
    ]),
    'SC',
  );
  const rawBytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer | Uint8Array;
  const u8 = Uint8Array.from(rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes));
  const autoMt9219 = parseTconWorkbookBuffer('panel_generic.xlsx', u8.buffer);
  assert.equal(autoMt9219.riuProtocol, 'mt9219-sysfs-devmem');
  assert.equal(autoMt9219.riuBankMode, '16bit');
  assert.equal(autoMt9219.sheets[0].items[0].segments[0].riuBank20, 0xa3a0);
});
