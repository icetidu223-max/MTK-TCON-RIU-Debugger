import * as XLSX from 'xlsx';
import { parseTconWorkbookBuffer } from './workbookParser';
import type { ParsedTconWorkbook } from './types';

export type BuiltinSocPresetId = 'mt9603' | 'mt9219' | 'mt9216';

export const BUILTIN_SOC_PRESETS: Array<{ id: BuiltinSocPresetId; label: string }> = [
  { id: 'mt9603', label: 'MT9603 / MT9016 (20-bit)' },
  { id: 'mt9219', label: 'MT9219 / MT5873 (sysfs)' },
  { id: 'mt9216', label: 'MT9216 / MT9011 (16-bit)' },
];

export function createBuiltinPresetWorkbook(presetId: BuiltinSocPresetId = 'mt9603'): ParsedTconWorkbook {
  if (presetId === 'mt9219') return createMt9219PresetWorkbook();
  if (presetId === 'mt9216') return createMt9216PresetWorkbook();
  return createMt9603PresetWorkbook();
}

export function createDemoWorkbook(): ParsedTconWorkbook {
  return createMt9603PresetWorkbook();
}

/**
 * Built-in MT9603 / MT9016 / MT9633 Eye-Diagram, SSC, P2P_CMD0/1 & TCON preset
 * (100% generic chip register map with neutral default values).
 */
function createMt9603PresetWorkbook(): ParsedTconWorkbook {
  const wb = XLSX.utils.book_new();

  const mainRows = [
    [],
    ['Format Version', '2'],
    ['Tool Version', '2.4'],
    ['Chip Family', 'MT9603 / MT9016 / MT9633'],
    ['Chip Device ID Address', '0x0108CC'],
    ['Chip Device ID No.', '0x0111'],
    [],
    ['Bank Name', 'Bank Number'],
    ['DISP_MISC', '0x2421'],
    ['MODD1', '0x2422'],
    ['MODA1', '0x2423'],
    ['MODA4', '0x2426'],
    ['MODV11', '0x2427'],
    ['LPLL', '0x2430'],
    ['TCBK0', '0x2440'],
    ['TCBK1', '0x2441'],
    ['TCBK2', '0x2442'],
    ['TCBK3', '0x2443'],
    ['TCBK4', '0x2444'],
    ['TCBK5', '0x2445'],
    ['TCBK6', '0x2446'],
    ['TCBK7', '0x2447'],
    ['TCBK8', '0x2448'],
    ['TCBK9', '0x2449'],
    ['TCBKA', '0x244A'],
    ['TCBKB', '0x244B'],
    ['TCBKC', '0x244C'],
    ['TCBKD', '0x244D'],
    ['0x243b', '0x243b'],
    ['SC24', '0xA324'],
    ['SC77', '0xA377'],
    ['SCA0', '0xA3A0'],
    ['SCA8', '0xA3A8'],
    ['TOP', '0x1720'],
    [],
    ['Panel Interface', 'ALL'],
    ['TCON.BIN', '2D'],
    ['MOD.Value\nPanel.Value\nGENERAL.Value.2d\nGPIO.Value.2d\nSC.Value'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mainRows), 'Main');

  // ---------- MOD: Full Eye-Diagram Tuning ----------
  const modRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value', 'UI Type', 'Range', 'Description'],
    ['OUTPUT_SWING', 'gcr_bias_con', '', '', '', 'MODA1', '', '0x11[6:0]', '', '', '0x40', 'Scrollbar+Editbox', '[0x0,0x7F]', 'Control swing of bias current'],
  ];
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x2c + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[7:0]' : '[15:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'OUTPUT_SWING',
      `CH${chTag}_icon_Swing_adj`,
      '',
      '',
      '',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      128,
      'Scrollbar+Editbox',
      '[0,255]',
      `Control output swing of CH${chTag} [0 min, 255 max]`,
    ]);
  }

  modRows.push([
    'PRE_EMPHASIS',
    'gcr_pe_en_ch_11_00',
    '',
    '',
    '',
    'MODA1',
    '',
    '0x04[11:0]',
    '',
    '',
    '0xFFF',
    'Checkbox',
    '[0x0,0xFFF]',
    'Differential output pre-emphasis enable bitmask, CH11..CH00',
  ]);
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x20 + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[5:0]' : '[13:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'PRE_EMPHASIS',
      `gcr_pe_adj_ch${ch}`,
      '',
      '',
      '',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      16,
      'Scrollbar+Editbox',
      '[0,63]',
      `Differential output pre-emphasis level adjust of CH${ch} [0 min, 63 max]`,
    ]);
  }

  modRows.push([
    'PE_ENHANCE',
    'en_pe_enhance_ch',
    '',
    '',
    '',
    'MODA1',
    '',
    '0x1F[15:0]',
    '',
    '',
    '0x0000',
    'Checkbox',
    '[0x0,0xFFFF]',
    'Pre-emphasis enhance enable bitmask, CH15..CH00',
  ]);
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x42 + Math.floor(ch / 8);
    const lsb = (ch % 8) * 2;
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'PE_ENHANCE',
      `pe_enhance_sel_ch${chTag}`,
      '',
      '',
      '',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}[${lsb + 1}:${lsb}]`,
      `CH${chTag}`,
      '',
      0,
      'Scrollbar+Editbox',
      '[0,3]',
      `Pre-emphasis enhance strength of CH${chTag} [0..3]`,
    ]);
  }

  modRows.push([
    'VCM_CTRL',
    'gcr_en_cml_cmfb_chx',
    '',
    '',
    '',
    'MODA4',
    '',
    '0x10[15:0]',
    '',
    '',
    '0x0000',
    'Checkbox',
    '[0x0,0xFFFF]',
    'CML common-mode feedback enable bitmask, CH15..CH00',
  ]);
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x11 + Math.floor(ch / 4);
    const lsb = (ch % 4) * 4;
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'VCM_CTRL',
      `gcr_vcm_sel_cml_ch${chTag}`,
      '',
      '',
      '',
      'MODA4',
      '',
      `0x${off.toString(16).toUpperCase()}[${lsb + 1}:${lsb}]`,
      `CH${chTag}`,
      '',
      0,
      'Scrollbar+Editbox',
      '[0,3]',
      `CML common-mode voltage select of CH${chTag} [0..3]`,
    ]);
  }

  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x50 + Math.floor(ch / 4);
    const lsb = (ch % 4) * 4;
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'OUTPUT_SWING_USIT',
      `CH${chTag}_vreg_Swing_adj`,
      '',
      '',
      'USIT',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}[${lsb + 3}:${lsb}]`,
      `CH${chTag}`,
      '',
      8,
      'Scrollbar+Editbox',
      '[0,15]',
      `USIT vreg output swing of CH${chTag} [0..15]`,
    ]);
  }
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x38 + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[5:0]' : '[13:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'OUTPUT_SWING_USIT',
      `gcr_rcon_ch${ch}`,
      '',
      '',
      'USIT',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      '0x20',
      'Scrollbar+Editbox',
      '[0x0,0x3F]',
      `USIT rcon swing trim of CH${ch} [0x0..0x3F]`,
    ]);
  }

  modRows.push(
    ['MOD_CTRL', 'MOD_TGEN_EN', '', '', '', 'MODD1', '', '0x00[0:0]', '', '', 1, 'Combobox', '0: Disable MOD TGEN\n1: Enable MOD TGEN', 'MOD internal timing generator enable'],
    ['MOD_CTRL', 'sram_usage', '', '', '', 'MODD1', '', '0x02[1:0]', '', '', 1, 'Combobox', '0: FHD_TCON\n1: UHD_TCON\n2: MFT', 'MOD line SRAM allocation mode'],
    ['MOD_SKEW', 'word_skew_ch01_coarse', '', '', '', 'MODD1\nMODD1\nMODD1\nMODD1', '', 'ch0: 0x70[15:15]\nrd: 0x71[6:4]\nwr: 0x71[6:4]\nwtg: 0x70[15:15]', '', '', 0, 'Combobox', '0: No delay\n1: Delay 16UI\n2: Delay 32UI\n3: Delay 48UI', 'Indirect-addressed word skew coarse tuning'],
  );
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(modRows), 'MOD');

  // ---------- Panel: Full LPLL SSC Controls ----------
  const panelRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'ID', 'Name', 'Attribute', 'Value', 'Formula', 'UI Type', 'Bank', 'Sub-Bank', 'Address', 'Range', 'Description'],
    ['SSC', 80, 'SSC Enable', '', 1, '', 'Combobox', 'LPLL', '', '0x0D[11]', '0x00:disable\n0x01:enable', 'LPLL Spread Spectrum Clock Enable (0x12430[0x0D].bit11)'],
    [
      'SSC',
      81,
      'Fmodulation',
      '',
      40,
      '( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 )\nRID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Scrollbar+Editbox',
      'LPLL\nLPLL',
      '',
      'formula0: 0x18[13:0]\nformula1: 0x17[13:0]',
      '[10,100]',
      'SSC Modulation Frequency (kHz) — automatically computes and writes SSC_SPAN (0x18) and SSC_STEP (0x17) using live LPLL_SET',
    ],
    [
      'SSC',
      82,
      'Percentage',
      '',
      1,
      'RID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Editbox',
      'LPLL',
      '',
      '0x17[13:0]',
      '[0,10]',
      'SSC Spread Percentage (%) — supports decimals (e.g. 0.5 / 1.5), auto-computes and writes SSC_STEP (0x17) using LPLL_SET',
    ],
    ['SSC_RAW', 9999, 'LPLL_SET', '', '0xBA2EAB', '', 'Editbox', 'LPLL', '', '0x0F[31:0]', '[0,0xFFFFFFFF]', 'LPLL 32-bit frequency divisor (RID9999)'],
    ['SSC_RAW', '', 'LPLL_SSC_SPAN (raw)', '', 3712, '', 'Scrollbar+Editbox', 'LPLL', '', '0x18[13:0]', '[0,0x3FFF]', 'Raw LPLL 0x18[13:0] SSC Span counter register'],
    ['SSC_RAW', '', 'LPLL_SSC_STEP (raw)', '', 33, '', 'Scrollbar+Editbox', 'LPLL', '', '0x17[13:0]', '[0,0x3FFF]', 'Raw LPLL 0x17[13:0] SSC Step increment register'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(panelRows), 'Panel');

  // ---------- GPIO: GPO0/1/8/16 Quick Timing ----------
  const gpioRows = [
    ['*Begin*', '', 'hidden\nignore\nr_private\nr_public', '', '', '', '', '16 bits\nLSB\nMSB', '', '', '', 'Checkbox\nCombobox\nEditbox\nScrollbar+Editbox'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['GPO_CTRL', 'gpo_vdb_en_0_15', '', '', '', 'TCBK4', '', '0x56[15:0]', '', '', '0xFFFF', 'Checkbox', '[0x0,0xFFFF]', 'GPO0..15 VSync double-buffer enable bitmask'],
    ['GPO_CTRL', 'gpo_sw_para_update_each_0_15', '', '', '', 'TCBK4', '', '0x59[15:0]', '', '', '0x0000', 'Checkbox', '[0x0,0xFFFF]', 'GPO0..15 per-channel parameter update latch'],
    ['GPO0', 'gpo0_en', '', '', '', 'TCBK6', '', '0x00[15:15]', 'PAD_TCON0', 'STV', 1, 'Checkbox', '[0,1]', 'Enable GPO0 waveform generator'],
    ['GPO0', 'gpo0_combin_sel', '', '', '', 'TCBK6\nTCBK6', '', '0x00[11:8]\n0x01[13:13]', 'PAD_TCON0', 'STV', 0, 'Scrollbar+Editbox', '[0,23]', '5-bit multi-word GPO combiner channel select'],
    ['GPO0', 'gpo0_entry0_cmd1_act', '', '', '', 'TCBK6', '', '0x04[15:14]', 'PAD_TCON0', 'STV', 3, 'Combobox', '0: NOP\n1: Toggle\n2: Pull Low\n3: Pull High', 'Entry 0 Command 1 output edge action'],
    ['GPO0', 'gpo0_entry0_cmd1_LCNT', '', '', '', 'TCBK6', '', '0x05[12:0]', 'PAD_TCON0', 'STV', 100, 'Scrollbar+Editbox', '[0,8191]', 'Entry 0 Command 1 vertical line counter (LCNT)'],
    ['GPO0', 'gpo0_entry0_cmd1_PCNT', '', '', '', 'TCBK6', '', '0x06[12:0]', 'PAD_TCON0', 'STV', 200, 'Scrollbar+Editbox', '[0,8191]', 'Entry 0 Command 1 horizontal pixel counter (PCNT)'],
    ['GPO0', 'gpo0_entry0_cmd2_act', '', '', '', 'TCBK6', '', '0x07[15:14]', 'PAD_TCON0', 'STV', 2, 'Combobox', '0: NOP\n1: Toggle\n2: Pull Low\n3: Pull High', 'Entry 0 Command 2 output edge action'],
    ['GPO0', 'gpo0_entry0_cmd2_LCNT', '', '', '', 'TCBK6', '', '0x08[12:0]', 'PAD_TCON0', 'STV', 104, 'Scrollbar+Editbox', '[0,8191]', 'Entry 0 Command 2 vertical line counter (LCNT)'],
    ['GPO0', 'gpo0_entry0_cmd2_PCNT', '', '', '', 'TCBK6', '', '0x09[12:0]', 'PAD_TCON0', 'STV', 240, 'Scrollbar+Editbox', '[0,8191]', 'Entry 0 Command 2 horizontal pixel counter (PCNT)'],
    ['GPO1', 'gpo1_en', '', '', '', 'TCBK6', '', '0x10[15:15]', 'PAD_TCON1', 'CKV1', 1, 'Checkbox', '[0,1]', 'Enable GPO1 waveform generator'],
    ['GPO1', 'gpo1_entry0_cmd1_LCNT', '', '', '', 'TCBK6', '', '0x15[12:0]', 'PAD_TCON1', 'CKV1', 10, 'Scrollbar+Editbox', '[0,8191]', 'GPO1 Command 1 line counter'],
    ['GPO1', 'gpo1_entry0_cmd1_PCNT', '', '', '', 'TCBK6', '', '0x16[12:0]', 'PAD_TCON1', 'CKV1', 200, 'Scrollbar+Editbox', '[0,8191]', 'GPO1 Command 1 pixel counter'],
    ['GPO8', 'gpo8_en', '', '', '', 'TCBK7', '', '0x00[15:15]', 'PAD_TCON8', 'LC1', 1, 'Checkbox', '[0,1]', 'Enable GPO8 waveform generator (TCBK7)'],
    ['GPO16', 'gpo16_en', '', '', '', 'TCBK8', '', '0x00[15:15]', 'PAD_TCON16', 'RST', 1, 'Checkbox', '[0,1]', 'Enable GPO16 waveform generator (TCBK8 -> TCBK5 0x59 bit 0)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(gpioRows), 'GPIO');

  // ---------- GENERAL: Includes Full P2P_CMD0 & P2P_CMD1 (CH0..CHB 32-bit) ----------
  const generalRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['4K2K', '4K2K_tcon', '', '', '', 'TCBK0', '', '0x00[0:0]', 1, 'Combobox', '0: Disable\n1: Enable', 'Enable 4K2K TCON data path'],
    ['4K2K', 'Structure_type', '', '', '', 'TCBK0', '', '0x01[2:0]', 0, 'Combobox', '0: Normal (Stripe)\n1: LTD (Shift pixel)\n2: LTD (Z loop)\n3: DRD (Normal)', 'Sub-pixel panel array mapping'],
    ['4K2K', 'h_total_cnt', '', '', '', 'TCBK0', '', '0x10[13:0]', 2200, 'Scrollbar+Editbox', '[0,16383]', 'Horizontal total pixel count (2P/4P domain)'],
    ['4K2K', 'v_total_cnt', '', '', '', 'TCBK0', '', '0x11[12:0]', 2250, 'Scrollbar+Editbox', '[0,8191]', 'Vertical total line count'],
    ['4K2K', 'internal_dbg_flag', 'hidden', '', '', 'TCBK0', '', '0x7F[7:0]', '0x00', 'Editbox', '[0x0,0xFF]', 'Hidden internal debug register (visible when Show Hidden enabled)'],
    ['P2P_CTRL', 'cout_type', '', '', '', 'TCBK1\nTCBK1\nTCBK1\nTCBK1', '', '0x07[15:15]\n0x6F[15:15]\n0x6F[14:14]\n0x6F[13:13]', 14, 'Scrollbar+Editbox', '[0,15]', 'Multi-bit split P2P protocol type'],
    ['P2P_CTRL', 'cmd_vdb_en', '', '', '', 'TCBK1', '', '0x7D[10:10]', 1, 'Checkbox', '[0,1]', 'Enable CMD double buffer by VSync (CEDS)'],
    ['P2P_CTRL', 'cmd_sw_para_update', '', '', '', 'TCBK1', '', '0x7D[9:9]', 0, 'Checkbox', '[0,1]', 'Trigger CMD parameter update (0->1)'],
  ];

  // Full P2P_CMD0 (CH0..CHB: TCBKC 0x00..0x71, TCBKD 0x00..0x31)
  const chHexLabels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B'];
  for (let ch = 0; ch < 12; ch += 1) {
    const bank = ch < 8 ? 'TCBKC' : 'TCBKD';
    const base = (ch % 8) * 0x10;
    const offLo = `0x${base.toString(16).padStart(2, '0').toUpperCase()}[15:0]`;
    const offHi = `0x${(base + 1).toString(16).padStart(2, '0').toUpperCase()}[15:0]`;
    generalRows.push([
      'P2P_CMD0',
      `CH${chHexLabels[ch]}_CMD0`,
      '',
      '',
      '',
      `${bank}\n${bank}`,
      '',
      `${offLo}\n${offHi}`,
      '0x00001000',
      'Checkbox',
      '[0x0,0xFFFFFFFF]',
      '32-bit P2P CMD0 packet word (LSB word + MSB word)',
    ]);
  }
  // Full P2P_CMD1 (CH0..CHB: TCBKC 0x02..0x73, TCBKD 0x02..0x33)
  for (let ch = 0; ch < 12; ch += 1) {
    const bank = ch < 8 ? 'TCBKC' : 'TCBKD';
    const base = (ch % 8) * 0x10 + 2;
    const offLo = `0x${base.toString(16).padStart(2, '0').toUpperCase()}[15:0]`;
    const offHi = `0x${(base + 1).toString(16).padStart(2, '0').toUpperCase()}[15:0]`;
    generalRows.push([
      'P2P_CMD1',
      `CH${chHexLabels[ch]}_CMD1`,
      '',
      '',
      '',
      `${bank}\n${bank}`,
      '',
      `${offLo}\n${offHi}`,
      '0x00000000',
      'Checkbox',
      '[0x0,0xFFFFFFFF]',
      '32-bit P2P CMD1 control word (LSB word + MSB word)',
    ]);
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(generalRows), 'GENERAL');

  const scRows = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value', 'UI Type', 'Range', 'Description'],
    ['PWM', 'pwm0_offset', '', '', '', '0x243b\n0x243b', '', '0x08[15:0]\n0x09[7:0]', 1200, 'Scrollbar+Editbox', '[0,16777215]', '24-bit PWM0 phase offset across two consecutive words'],
    ['OD', 'pcid_bypass', '', '', '', 'SC77', '', '0x10[0:0]', 0, 'Combobox', '0: Normal (pipe unchanged)\n1: Bypass (pipe changed)', 'Scaler bank 0x3A377 Overdrive bypass switch'],
    ['OD', 'spatialod_seg_gw01_frac', '', '', '', 'SCA8\nSCA8', '', '0x20[15:0]\n0x21[3:0]', '0x0800', 'Editbox', '[0x0,0xFFFFF]', '20-bit SpatialOD segment gain fraction (Bank 0x3A3A8)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(scRows), 'SC');

  const pwrRows = [
    [],
    ['Power_Sequence_On', '', '', '16 bits\nLSB\nMSB', 'ms', '', ''],
    ['Bank', 'Sub-Bank', 'Address', 'Value', 'Delay time', 'Priority', 'Description'],
    ['MODA1', '', '0x18[15:0]', '0x5555', 0, 1, 'MOD CH7_CH0 P2P Output config'],
    ['TCBK4', '', '0x50[1:1]', 1, 20, 2, 'gpo_sw_para_update=1'],
    ['TCBK4', '', '0x50[1:1]', 0, 0, 3, 'gpo_sw_para_update=0'],
    ['Power_Sequence_Off', '', '', '16 bits\nLSB\nMSB', 'ms', '', ''],
    ['Bank', 'Sub-Bank', 'Address', 'Value', 'Delay time', 'Priority', 'Description'],
    ['MODA1', '', '0x18[15:0]', '0x0000', 0, 1, 'Disable MOD P2P output'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(pwrRows), 'Power_Sequence');

  const patchRows = [
    ['*Begin*', 'front\nback'],
    ['SheetName', 'Position', 'Group', 'Name', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value', 'Description'],
    ['GENERAL', 'front', 'other', 'clken_bitmap', 'CMPI', 'DISP_MISC', '', '0x50[15:0]', '0x00FF', 'Clock gate bitmap for CMPI mode'],
    ['//GENERAL', 'front', 'other', 'clken_bitmap_unused', 'USIT', 'DISP_MISC', '', '0x50[15:0]', '0x000F', 'Commented patch entry'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(patchRows), 'Patch');

  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer | Uint8Array;
  const u8 = Uint8Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const parsed = parseTconWorkbookBuffer('preset-mt9603-eye-tcon.xlsx', u8.buffer);
  return { ...parsed, sourceExt: 'xlsx' };
}

/**
 * Built-in MT9219 (MT5873, Linux 5.x GKI) Eye-Diagram, SSC, TCON & Scaler preset.
 * Uses MT9219's unified 0x24xx/0xA3xx/0x1730 register map over sysfs `panel_reg_dump` + `devmem`
 * (100% generic chip register map with neutral default values).
 */
function createMt9219PresetWorkbook(): ParsedTconWorkbook {
  const wb = XLSX.utils.book_new();

  const mainRows = [
    [],
    ['Format Version', '2.0'],
    ['Tool Version', '2.4'],
    ['Project Name', 'MT9219_Generic_2K'],
    ['Chip Family', 'MT9219 / MT5873'],
    ['Chip Device ID Address', '0x0108CC'],
    ['Chip Device ID No.', '0x0111'],
    [],
    ['Bank Name', 'Bank Number'],
    ['DISP_MISC', '0x2421'],
    ['MODD1', '0x2422'],
    ['MODA1', '0x2423'],
    ['MODA4', '0x2426'],
    ['MODV11', '0x2427'],
    ['LPLL', '0x2430'],
    ['TCBK0', '0x2440'],
    ['TCBK1', '0x2441'],
    ['TCBK2', '0x2442'],
    ['TCBK3', '0x2443'],
    ['TCBK4', '0x2444'],
    ['TCBK5', '0x2445'],
    ['TCBK6', '0x2446'],
    ['TCBK7', '0x2447'],
    ['TCBK8', '0x2448'],
    ['TCBK9', '0x2449'],
    ['TCBKA', '0x244A'],
    ['TCBKB', '0x244B'],
    ['TCBKC', '0x244C'],
    ['TCBKD', '0x244D'],
    ['0x243b', '0x243b'],
    ['SC24', '0xA324'],
    ['SC36', '0xA336'],
    ['SC77', '0xA377'],
    ['SC7F', '0xA37F'],
    ['SCA0', '0xA3A0'],
    ['SCA8', '0xA3A8'],
    ['BKA4F7', '0xA4F7'],
    ['BKA4FA', '0xA4FA'],
    ['TOP', '0x1720'],
    ['BK1030', '0x1030'],
    ['BK1034', '0x1034'],
    ['BK1730', '0x1730'],
    [],
    ['Panel Interface', 'ALL'],
    ['TCON.BIN', '2D'],
    ['MOD.Value\nPanel.Value\nGENERAL.Value.2d\nGPIO.Value.2d\nSC.Value'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mainRows), 'Main');

  // ---------- MT9219 MOD: Eye-Diagram + MT9219+ 14-lane extensions (MODA1=0x2423, MODD1=0x2422, MODV11=0x2427) ----------
  const modRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value', 'UI Type', 'Range', 'Description'],
    ['OUTPUT_SWING', 'gcr_bias_con', '', '', '', 'MODA1', '', '0x11[6:0]', '', '', '0x40', 'Scrollbar+Editbox', '[0x0,0x7F]', 'Control swing of bias current (MODA1 0x2423[0x11])'],
  ];
  for (let ch = 0; ch < 14; ch += 1) {
    const off = 0x2c + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[7:0]' : '[15:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'OUTPUT_SWING',
      `CH${chTag}_icon_Swing_adj`,
      '',
      '',
      '',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      128,
      'Scrollbar+Editbox',
      '[0,255]',
      `Control output swing of CH${chTag} [0 min, 255 max]`,
    ]);
  }

  // MT9219+ 14-lane pre-emphasis enable (0x04[13:0]) & per-lane adjust
  modRows.push([
    'PRE_EMPHASIS',
    'gcr_pe_en_ch_13_00',
    '',
    '',
    '',
    'MODA1',
    '',
    '0x04[13:0]',
    '',
    '',
    '0x3FFF',
    'Checkbox',
    '[0x0,0x3FFF]',
    'MT9219+ 14-lane differential output pre-emphasis enable bitmask, CH13..CH00',
  ]);
  for (let ch = 0; ch < 14; ch += 1) {
    const off = 0x20 + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[5:0]' : '[13:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'PRE_EMPHASIS',
      `gcr_pe_adj_ch${ch}`,
      '',
      '',
      '',
      'MODA1',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      16,
      'Scrollbar+Editbox',
      '[0,63]',
      `Pre-emphasis level adjust of CH${chTag} [0..63]`,
    ]);
  }

  modRows.push(
    ['VCM_CTRL', 'gcr_vcm_sel', '', '', '', 'MODA1', '', '0x00[15:14]', '', '', 0, 'Combobox', '0: 1.2V\n1: 0.9V\n2: 0.8V\n3: 0.6V', 'Differential output common-mode voltage'],
    ['VCM_CTRL', 'gcr_en_cml', '', '', '', 'MODA1', '', '0x00[13:13]', '', '', 0, 'Checkbox', '[0,1]', 'Enable EPI CML mode'],
    ['VCM_CTRL', 'en_mini_skew', '', '', '', 'MODA1', '', '0x00[12:12]', '', '', 0, 'Checkbox', '[0,1]', 'mini-LVDS skew enable'],
    ['VCM_CTRL', 'gcr_ds_pol_ch_13_00', '', '', '', 'MODA1', '', '0x02[13:0]', '', '', '0x0000', 'Checkbox', '[0x0,0x3FFF]', 'MT9219+ 14-lane differential output polarity swap, CH13..CH00'],
    ['MOD_FRAMER', 'sram_mode', '', '', '', 'MODD1', '', '0x02[1:0]', '', '', 0, 'Combobox', '0: FHD_TCON\n1: UHD_TCON\n2: MFT', 'MODD1 Line SRAM allocation mode'],
    ['MOD_FRAMER', 'mod_output_cfg_ch7_0', '', '', '', 'MODA1', '', '0x18[15:0]', '', '', '0x5555', 'Editbox', '[0x0,0xFFFF]', 'MOD CH7..CH0 output mode config (2b/ch: 0=TTL, 1=Diff, 2=SkewCLK)'],
  );
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(modRows), 'MOD');

  // ---------- MT9219 Panel: LPLL SSC + MT9219+ Fine-Phase & Skew-Clock Phase (LPLL=0x2430) ----------
  const panelRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'ID', 'Name', 'Attribute', 'Value', 'Formula', 'UI Type', 'Bank', 'Sub-Bank', 'Address', 'Range', 'Description'],
    ['SSC', 80, 'SSC Enable', '', 1, '', 'Combobox', 'LPLL', '', '0x0D[11]', '0x00:disable\n0x01:enable', 'MT9219 LPLL Spread Spectrum Clock Enable (0x2430[0x0D].bit11)'],
    [
      'SSC',
      81,
      'Fmodulation',
      '',
      40,
      '( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 )\nRID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Scrollbar+Editbox',
      'LPLL\nLPLL',
      '',
      'formula0: 0x18[13:0]\nformula1: 0x17[13:0]',
      '[10,100]',
      'SSC Modulation Frequency (kHz) — computes LPLL 0x2430[0x18] & [0x17] from live LPLL_SET',
    ],
    [
      'SSC',
      82,
      'Percentage',
      '',
      1,
      'RID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Editbox',
      'LPLL',
      '',
      '0x17[13:0]',
      '[0,10]',
      'SSC Spread Percentage (%) — supports decimals (e.g. 0.5 / 1.5), writes LPLL 0x2430[0x17]',
    ],
    ['SSC_RAW', 9999, 'LPLL_SET', '', '0x02E8BA2E', '', 'Editbox', 'LPLL', '', '0x0F[31:0]', '[0,0xFFFFFFFF]', 'MT9219 32-bit LPLL frequency divisor (2K60 ~148.5MHz generic default)'],
    ['SSC_RAW', '', 'LPLL_SSC_SPAN (raw)', '', 928, '', 'Scrollbar+Editbox', 'LPLL', '', '0x18[13:0]', '[0,0x3FFF]', 'Raw LPLL 0x2430[0x18] SSC Span counter'],
    ['SSC_RAW', '', 'LPLL_SSC_STEP (raw)', '', 526, '', 'Scrollbar+Editbox', 'LPLL', '', '0x17[13:0]', '[0,0x3FFF]', 'Raw LPLL 0x2430[0x17] SSC Step increment'],
    ['LPLL_PHASE', '', 'LPLL1_fine_phsel1', '', 0, '', 'Scrollbar+Editbox', 'LPLL', '', '0x34[5:0]', '[0,63]', 'MT9219+ LPLL1 fine phase select 1 (0x2430[0x34][5:0])'],
    ['LPLL_PHASE', '', 'LPLL1_fine_phsel2', '', 0, '', 'Scrollbar+Editbox', 'LPLL', '', '0x34[13:8]', '[0,63]', 'MT9219+ LPLL1 fine phase select 2 (0x2430[0x34][13:8])'],
    ['LPLL_PHASE', '', 'LPLL1 skew_clk1_phase_sel', '', 0, '', 'Scrollbar+Editbox', 'LPLL', '', '0x67[3:0]', '[0,15]', 'MT9219+ LPLL1 skew clock 1 phase select (0x2430[0x67][3:0])'],
    ['LPLL_PHASE', '', 'LPLL1 skew_clk2_phase_sel', '', 0, '', 'Scrollbar+Editbox', 'LPLL', '', '0x67[7:4]', '[0,15]', 'MT9219+ LPLL1 skew clock 2 phase select (0x2430[0x67][7:4])'],
    ['CLOCK_TREE', '', 'lpll_post_div', '', 2, '', 'Combobox', 'BK1030', '', '0x66[9:8]', '0: div1 (4K120)\n1: div2 (4K60)\n2: div4 (2K60)', 'BK1030 LPLL post-divider (0x1030[0x66][9:8])'],
    ['CLOCK_TREE', '', 'odclk_root_en', '', 1, '', 'Checkbox', 'DISP_MISC', '', '0x40[0:0]', '[0,1]', 'DISP_MISC ODCLK root clock enable (0x2421[0x40].bit0)'],
    ['CLOCK_TREE', '', 'clken_bitmap', '', '0x5010', '', 'Editbox', 'DISP_MISC', '', '0x50[15:0]', '[0x0,0xFFFF]', 'DISP_MISC protocol clock gates (bit4=Mini, bit12=2K.TCON, bit14=Central)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(panelRows), 'Panel');

  // ---------- MT9219 GPIO (TCBK4/5=0x2444/5 ctrl, TCBK6/7/8=0x2446/7/8 GPO0..23) ----------
  const gpioRows = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['GPO_CTRL', 'gpo_vdb_en', '', '', '', 'TCBK4', '', '0x56[15:0]', '', '', '0xFFFF', 'Checkbox', '[0x0,0xFFFF]', 'MT9219 GPO0..15 VSync double-buffer enable (0x2444[0x56])'],
    ['GPO_CTRL', 'gpo_sw_para_update_each', '', '', '', 'TCBK4', '', '0x59[15:0]', '', '', '0x0000', 'Checkbox', '[0x0,0xFFFF]', 'MT9219 GPO0..15 per-channel shadow latch (0x2444[0x59])'],
    ['GPO0', 'gpo0_en', '', '', '', 'TCBK6', '', '0x00[15:15]', 'PAD_TCON0', 'GPO0', 1, 'Checkbox', '[0,1]', 'Enable GPO0 (TCBK6 0x2446 -> auto latch 0x2444[0x59].bit0)'],
    ['GPO0', 'gpo0_entry0_cmd1_LCNT', '', '', '', 'TCBK6', '', '0x05[12:0]', 'PAD_TCON0', 'GPO0', 100, 'Scrollbar+Editbox', '[0,8191]', 'GPO0 Entry0 CMD1 LCNT (Line Counter)'],
    ['GPO0', 'gpo0_entry0_cmd2_PCNT', '', '', '', 'TCBK6', '', '0x06[13:0]', 'PAD_TCON0', 'GPO0', 200, 'Scrollbar+Editbox', '[0,16383]', 'GPO0 Entry0 CMD2 PCNT (Pixel Counter)'],
    ['GPO1', 'gpo1_en', '', '', '', 'TCBK6', '', '0x10[15:15]', 'PAD_TCON1', 'GPO1', 1, 'Checkbox', '[0,1]', 'Enable GPO1 (TCBK6 0x2446 -> auto latch 0x2444[0x59].bit1)'],
    ['GPO1', 'gpo1_entry0_cmd1_LCNT', '', '', '', 'TCBK6', '', '0x15[12:0]', 'PAD_TCON1', 'GPO1', 120, 'Scrollbar+Editbox', '[0,8191]', 'GPO1 Entry0 CMD1 LCNT'],
    ['GPO16', 'gpo16_en', '', '', '', 'TCBK8', '', '0x00[15:15]', 'PAD_TCON16', 'GPO16', 0, 'Checkbox', '[0,1]', 'Enable GPO16 (TCBK8 0x2448 -> auto latch 0x2445[0x59].bit0)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(gpioRows), 'GPIO');

  // ---------- MT9219 GENERAL (TCON Core & P2P) ----------
  const generalRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['TCON_CTRL', 'tcon_en', '', '', '', 'TCBK0', '', '0x00[0:0]', 1, 'Checkbox', '[0,1]', 'MT9219 TCON core enable (TCBK0 0x2440[0x00].bit0)'],
    ['TCON_CTRL', 'p2p_cmd_latch', '', '', '', 'TCBK1', '', '0x7D[9:9]', 1, 'Checkbox', '[0,1]', 'P2P CMD0/CMD1 VSync double-buffer latch (TCBK1 0x2441[0x7D].bit9)'],
    ['P2P_CMD0', 'CH0_CMD0', '', '', '', 'TCBKC\nTCBKC', '', '0x00[15:0]\n0x01[15:0]', '0x00001000', 'Checkbox', '[0x0,0xFFFFFFFF]', '32-bit P2P CMD0 word (TCBKC 0x244C[0x00..0x01])'],
    ['P2P_CMD1', 'CH0_CMD1', '', '', '', 'TCBKC\nTCBKC', '', '0x02[15:0]\n0x03[15:0]', '0x00000000', 'Checkbox', '[0x0,0xFFFFFFFF]', '32-bit P2P CMD1 word (TCBKC 0x244C[0x02..0x03])'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(generalRows), 'GENERAL');

  // ---------- MT9219 SC: VOP2 Raster Timing, Dither/PAFRC, SpatialOD & PWM ----------
  const scRows = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value', 'UI Type', 'Range', 'Description'],
    ['VOP2_TIMING', 'PanelHTotal', '', '', '', 'SCA0', '', '0x13[15:0]', 2199, 'Scrollbar+Editbox', '[0,65535]', 'Master output HTotal - 1 (SCA0 0xA3A0[0x13])'],
    ['VOP2_TIMING', 'PanelVTotal', '', '', '', 'SCA0', '', '0x23[15:0]', 1124, 'Scrollbar+Editbox', '[0,65535]', 'Master output VTotal - 1 (SCA0 0xA3A0[0x23])'],
    ['DITHER_PQ', 'dither_frc_on', '', '', '', 'SC24', '', '0x3F[0:0]', 1, 'Checkbox', '[0,1]', 'Panel output FRC temporal dithering enable (SC24 0xA324[0x3F].bit0)'],
    ['DITHER_PQ', 'eva_curve_fit_en', '', '', '', 'SC24', '', '0x0F[0:0]', 0, 'Checkbox', '[0,1]', 'EVA / VAC curve mapping main switch (SC24 0xA324[0x0F].bit0)'],
    ['OD', 'pcid_bypass', '', '', '', 'SC77', '', '0x10[0:0]', 0, 'Combobox', '0: Normal (pipe unchanged)\n1: Bypass (pipe changed)', 'Scaler bank 0xA377 Overdrive bypass switch'],
    ['OD', 'spatialod_seg_gw01_frac', '', '', '', 'SCA8\nSCA8', '', '0x20[15:0]\n0x21[3:0]', '0x0800', 'Editbox', '[0x0,0xFFFFF]', '20-bit SpatialOD segment gain fraction (Bank 0xA3A8)'],
    ['PWM', 'pwm0_offset', '', '', '', '0x243b\n0x243b', '', '0x08[15:0]\n0x09[7:0]', 1200, 'Scrollbar+Editbox', '[0,16777215]', '24-bit PWM0 phase offset (Bank 0x243B)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(scRows), 'SC');

  const pwrRows = [
    [],
    ['Power_Sequence_On', '', '', '16 bits\nLSB\nMSB', 'ms', '', ''],
    ['Bank', 'Sub-Bank', 'Address', 'Value', 'Delay time', 'Priority', 'Description'],
    ['MODA1', '', '0x18[15:0]', '0x5555', 0, 1, 'MOD CH7_CH0 differential output config'],
    ['TCBK4', '', '0x50[1:1]', 1, 20, 2, 'gpo_sw_para_update=1'],
    ['TCBK4', '', '0x50[1:1]', 0, 0, 3, 'gpo_sw_para_update=0'],
    ['Power_Sequence_Off', '', '', '16 bits\nLSB\nMSB', 'ms', '', ''],
    ['Bank', 'Sub-Bank', 'Address', 'Value', 'Delay time', 'Priority', 'Description'],
    ['MODA1', '', '0x18[15:0]', '0x0000', 0, 1, 'Disable MOD output'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(pwrRows), 'Power_Sequence');

  const patchRows = [
    ['*Begin*', 'front\nback'],
    ['SheetName', 'Position', 'Group', 'Name', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value', 'Description'],
    ['GENERAL', 'front', 'other', 'clken_bitmap', 'mini-LVDS', 'DISP_MISC', '', '0x50[15:0]', '0x5010', 'Clock gate bitmap for 2K mini-LVDS TCON'],
    ['//GENERAL', 'front', 'other', 'clken_bitmap_unused', 'EPI', 'DISP_MISC', '', '0x50[15:0]', '0x008F', 'Commented patch entry'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(patchRows), 'Patch');

  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer | Uint8Array;
  const u8 = Uint8Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const parsed = parseTconWorkbookBuffer('preset-mt9219-eye-tcon.xlsx', u8.buffer);
  return { ...parsed, sourceExt: 'xlsx' };
}

/**
 * Built-in MT9216 / MT9011 Eye-Diagram, SSC & TCON preset
 * (100% generic chip register map: MODA=0x111E, MODD=0x1032, LPLL=0x1031, TCBK8/9/A=0x3038/39/3A).
 */
function createMt9216PresetWorkbook(): ParsedTconWorkbook {
  const wb = XLSX.utils.book_new();

  const mainRows = [
    [],
    ['Format Version', '2'],
    ['Tool Version', '2.4'],
    ['Chip Family', 'MT9216 / MT9011'],
    ['Chip Device ID Address', '0x1ECC'],
    ['Chip Device ID No.', '0xFB'],
    [],
    ['Bank Name', 'Bank Number'],
    ['MODD', '0x1032'],
    ['MODA', '0x111E'],
    ['LPLL', '0x1031'],
    ['TCBK0', '0x3030'],
    ['TCBK1', '0x3031'],
    ['TCBK8', '0x3038'],
    ['TCBK9', '0x3039'],
    ['TCBKA', '0x303A'],
    ['TCBKF', '0x303F'],
    ['CHIPTOP', '0x3229'],
    ['RGBW', '0x302F'],
    ['SC10', '0x1310'],
    ['SC16', '0x1316'],
    ['SC24', '0x1324'],
    ['SC75', '0x1375'],
    ['SC77', '0x1377'],
    ['SC78', '0x1378'],
    ['CLKGEN', '0x100B'],
    ['CLKGEN1', '0x100A'],
    ['CLKGEN2', '0x1523'],
    [],
    ['Panel Interface', 'ALL'],
    ['TCON.BIN', '2D'],
    ['MOD.Value\nPanel.Value\nGPIO.Value.2d\nGENERAL.Value.2d'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mainRows), 'Main');

  // ---------- MT9216 MOD: Full Eye-Diagram Tuning (MODA = 0x111E -> 0x1111E) ----------
  const modRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value', 'UI Type', 'Range', 'Description'],
    ['OUTPUT_SWING', 'gcr_bias_con', '', '', '', 'MODA', '', '0x37[6:0]', '', '', 64, 'Scrollbar+Editbox', '[0,127]', 'Control swing of bias current (MODA 0x37[6:0])'],
    ['OUTPUT_SWING', 'gcr_en_xswing_ch_13_0', '', '', '', 'MODA', '', '0x33[13:0]', '', '', '0x0000', 'Checkbox', '[0x0,0x3FFF]', 'Extreme output swing mode enable bitmask, CH0..CH13'],
  ];
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x08 + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[7:0]' : '[15:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'OUTPUT_SWING',
      `CH${ch}_Swingadjust`,
      '',
      '',
      '',
      'MODA',
      '',
      `0x${off.toString(16).padStart(2, '0').toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      128,
      'Scrollbar+Editbox',
      '[0,255]',
      `Control output swing of CH${ch} [0 min, 255 max] (MODA 0x111E)`,
    ]);
  }

  // PRE_EMPHASIS (MODA 0x30[13:0] + 0x18..0x1F)
  modRows.push([
    'PRE_EMPHASIS',
    'Pre_emphasis_EN',
    '',
    '',
    '',
    'MODA',
    '',
    '0x30[13:0]',
    '',
    '',
    '0x3FFF',
    'Checkbox',
    '[0x0,0x3FFF]',
    'Differential output pre-emphasis enable bitmask, CH13..CH00',
  ]);
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x18 + Math.floor(ch / 2);
    const bits = ch % 2 === 0 ? '[4:0]' : '[12:8]';
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'PRE_EMPHASIS',
      `gcr_pe_adj_ch${ch}`,
      '',
      '',
      '',
      'MODA',
      '',
      `0x${off.toString(16).toUpperCase()}${bits}`,
      `CH${chTag}`,
      '',
      12,
      'Scrollbar+Editbox',
      '[0,31]',
      `Differential output pre-emphasis level adjust of CH${ch} [0 min, 31 max]`,
    ]);
  }

  // VCM_CML & SKEW
  modRows.push(
    ['VCM_CML', 'gcr_en_cml', '', '', '', 'MODA', '', '0x39[7:7]', '', '', 0, 'Checkbox', '[0,1]', 'Enable CML output mode'],
    ['VCM_CML', 'gcr_vcm', '', '', '', 'MODA', '', '0x39[6:5]', '', '', 0, 'Combobox', '0: 1.2V\n1: 0.9V\n2: 1.0V\n3: 1.1V', 'Differential output common-mode voltage adjust'],
    ['VCM_CML', 'bias_con_hw_cal_on', '', '', '', 'MODA', '', '0x70[13:13]', '', '', 0, 'Checkbox', '[0,1]', 'BIAS_CON hardware calibration enable'],
    ['VCM_CML', 'keep_bias_con_cal_value', '', '', '', 'MODA', '', '0x70[12:12]', '', '', 0, 'Checkbox', '[0,1]', 'Keep BIAS_CON calibration value'],
  );
  for (let ch = 0; ch < 16; ch += 1) {
    const off = 0x02 + Math.floor(ch / 8);
    const lsb = (ch % 8) * 2;
    const chTag = String(ch).padStart(2, '0');
    modRows.push([
      'SKEW',
      `CH${ch}_Skewadjust`,
      '',
      '',
      '',
      'MODA',
      '',
      `0x${off.toString(16).padStart(2, '0').toUpperCase()}[${lsb + 1}:${lsb}]`,
      `CH${chTag}`,
      '',
      0,
      'Scrollbar+Editbox',
      '[0,3]',
      `Fine tune skew for CH${ch} [0..3]`,
    ]);
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(modRows), 'MOD');

  // ---------- MT9216 Panel: LPLL SSC (LPLL = 0x1031 -> 0x11031) ----------
  const panelRows: unknown[][] = [
    ['*Begin*'],
    ['Group', 'ID', 'Name', 'Attribute', 'Value', 'Formula', 'UI Type', 'Bank', 'Sub-Bank', 'Address', 'Range', 'Description'],
    ['SSC', 80, 'SSC Enable', '', 1, '', 'Combobox', 'LPLL', '', '0x0D[11]', '0x00:disable\n0x01:enable', 'MT9216 LPLL Spread Spectrum Clock Enable (0x1031[0x0D].bit11)'],
    [
      'SSC',
      81,
      'Fmodulation',
      '',
      40,
      '( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 )\nRID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Scrollbar+Editbox',
      'LPLL\nLPLL',
      '',
      'formula0: 0x18[13:0]\nformula1: 0x17[15:0]',
      '[10,100]',
      'SSC Modulation Frequency (kHz) — automatically computes and writes 0x18 & 0x17 using live MT9216 LPLL_SET (0x1031[0x0F..0x10])',
    ],
    [
      'SSC',
      82,
      'Percentage',
      '',
      1,
      'RID9999 * ID82 / 100 / ( ( 864 * 524288 * 16 / RID9999 ) * 1000 / ( ID81 * 4 ) )',
      'Editbox',
      'LPLL',
      '',
      '0x17[15:0]',
      '[0,10]',
      'SSC Spread Percentage (%) — supports decimals (e.g. 0.5 / 1.5), automatically writes LPLL 0x1031[0x17]',
    ],
    ['SSC_RAW', 9999, 'LPLL_SET', '', '0x2E916A9', '', 'Editbox', 'LPLL', '', '0x0F[31:0]', '[0,0xFFFFFFFF]', 'MT9216 LPLL 32-bit frequency divisor (0x1031[0x0F..0x10])'],
    ['SSC_RAW', '', 'LPLL_SSC_SPAN (raw)', '', 1932, '', 'Scrollbar+Editbox', 'LPLL', '', '0x18[13:0]', '[0,0x3FFF]', 'Raw LPLL 0x1031[0x18] SSC Span counter'],
    ['SSC_RAW', '', 'LPLL_SSC_STEP (raw)', '', 505, '', 'Scrollbar+Editbox', 'LPLL', '', '0x17[15:0]', '[0,0xFFFF]', 'Raw LPLL 0x1031[0x17] SSC Step increment'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(panelRows), 'Panel');

  // ---------- MT9216 GPIO (TCBK8=0x3038 ctrl, TCBK9=0x3039 GPO0..7, TCBKA=0x303A GPO8..15) ----------
  const gpioRows = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Pad Name', 'Pin Label', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['GPO_CTRL', 'gpo_vdb_en', '', '', '', 'TCBK8', '', '0x56[15:0]', '', '', '0xFFFF', 'Checkbox', '[0x0,0xFFFF]', 'MT9216 GPO0..15 VSync double-buffer enable (0x3038[0x56])'],
    ['GPO_CTRL', 'gpo_sw_para_update_each', '', '', '', 'TCBK8', '', '0x59[15:0]', '', '', '0x0000', 'Checkbox', '[0x0,0xFFFF]', 'MT9216 GPO0..15 per-channel parameter update latch (0x3038[0x59])'],
    ['GPO0', 'gpo0_en', '', '', '', 'TCBK9', '', '0x00[15:15]', 'PAD_TCON0', 'GPO0', 1, 'Checkbox', '[0,1]', 'Enable GPO0 (TCBK9 0x3039 -> auto latch 0x3038[0x59].bit0)'],
    ['GPO0', 'gpo0_entry0_cmd1_LCNT', '', '', '', 'TCBK9', '', '0x05[12:0]', 'PAD_TCON0', 'GPO0', 10, 'Scrollbar+Editbox', '[0,8191]', 'GPO0 Entry0 CMD1 LCNT'],
    ['GPO0', 'gpo0_entry0_cmd2_PCNT', '', '', '', 'TCBK9', '', '0x06[13:0]', 'PAD_TCON0', 'GPO0', 100, 'Scrollbar+Editbox', '[0,16383]', 'GPO0 Entry0 CMD2 PCNT'],
    ['GPO1', 'gpo1_en', '', '', '', 'TCBK9', '', '0x10[15:15]', 'PAD_TCON1', 'GPO1', 1, 'Checkbox', '[0,1]', 'Enable GPO1 (TCBK9 0x3039 -> auto latch 0x3038[0x59].bit1)'],
    ['GPO1', 'gpo1_entry0_cmd1_LCNT', '', '', '', 'TCBK9', '', '0x15[12:0]', 'PAD_TCON1', 'GPO1', 12, 'Scrollbar+Editbox', '[0,8191]', 'GPO1 Entry0 CMD1 LCNT'],
    ['GPO8', 'gpo8_en', '', '', '', 'TCBKA', '', '0x00[15:15]', 'PAD_TCON8', 'GPO8', 1, 'Checkbox', '[0,1]', 'Enable GPO8 (TCBKA 0x303A -> auto latch 0x3038[0x59].bit8)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(gpioRows), 'GPIO');

  const generalRows = [
    ['*Begin*'],
    ['Group', 'Name', 'Attribute', 'Tag', 'Interface', 'Bank', 'Sub-Bank', 'Address', 'Value.2d', 'UI Type', 'Range', 'Description'],
    ['TCON_CTRL', 'tcon_en', '', '', '', 'TCBK0', '', '0x00[0:0]', 1, 'Checkbox', '[0,1]', 'MT9216 TCON core enable (TCBK0 0x3030)'],
    ['TCON_CTRL', 'tcbk1_ctrl', '', '', '', 'TCBK1', '', '0x00[15:0]', '0x0000', 'Editbox', '[0x0,0xFFFF]', 'MT9216 TCBK1 control register (0x3031)'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(generalRows), 'GENERAL');

  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer | Uint8Array;
  const u8 = Uint8Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const parsed = parseTconWorkbookBuffer('preset-mt9216-eye-tcon.xlsx', u8.buffer);
  return { ...parsed, sourceExt: 'xlsx' };
}
