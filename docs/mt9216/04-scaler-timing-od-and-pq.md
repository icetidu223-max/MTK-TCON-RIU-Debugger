# MT9216 / MT9011 — Display Output Timing, OverDrive, SpatialOD & PQ

Complete register definitions for master scaler display output timing (`SC10`), Frame OverDrive (`SC16`), EVA/VAC/PGA (`SC24`), and enhanced SpatialOD / PCID compensation blocks (`SC75`, `SC77`, `SC78`).

## Bank `0x1310` — SC10 (13 fields)

> **Hardware Domain**: Scaler master display output timing generator (`HTotal`, `VTotal`, H/V sync pulse and active DE windows).
> **Dump Command**: `echo Dump,0x1310 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x01[7:0]` | `Hsync end` | 8b | [0,0xFF] | — |
| `0x02[10:0] + 0x02[12]` | `Vsync start` | 12b | [0,0x0FFF] | reg 0x131002 = (VsyncStart & 0x7FF) / ((VsyncStart & 0x800) << 1)) |
| `0x03[12:0]` | `Vsync end` | 13b | [0,0x1FFF] | — |
| `0x04[13:0]` | `Hde head dummy` | 14b | [0,0x3FFF] | — |
| `0x04[13:0]` | `HFDEstart` | 14b | [0,0x3FFF] | — |
| `0x05[13:0]` | `Hde tail dummy` | 14b | [0,0x3FFF] | — |
| `0x05[13:0]` | `HFDEend` | 14b | [0,0x3FFF] | — |
| `0x06[12:0]` | `Vde head dummy` | 13b | [0,0x1FFF] | — |
| `0x06[12:0]` | `VFDEstart` | 13b | [0,0x1FFF] | — |
| `0x07[12:0]` | `Vde tail dummy` | 13b | [0,0x1FFF] | — |
| `0x07[12:0]` | `VFDEend` | 13b | [0,0x1FFF] | — |
| `0x0C[13:0]` | `PanelHTotal` | 14b | [0,0x3FFF] | Max/Min H/V total margin +/-100 |
| `0x0D[12:0]` | `PanelVTotal` | 13b | [0,0x1FFF] | — |
## Bank `0x1316` — SC16 (4 fields)

> **Hardware Domain**: Frame OverDrive (OD) control registers and lookup-table interface.
> **Dump Command**: `echo Dump,0x1316 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x12[7:0]` | `od_act_thrd` | 8b | [0,255] | od active threshold |
| `0x3A[5:0]` | `od_strength_slop` | 6b | [0,63] | 1st od & 2nd od strength gradually slop |
| `0x3A[13:8]` | `od_strength_slop` | 6b | [0,63] | 1st od & 2nd od strength gradually slop |
| `0x43[15:14] + 0x11[11:8] + 0x25[12] + 0x41[15]` | `od_user_weight` | 8b | [0,255] | user define for od strength |
## Bank `0x1324` — SC24 (1 fields)

> **Hardware Domain**: EVA / VAC viewing-angle compensation, PGA (Panel Gamma Adjustment), and gamma post-processing.
> **Dump Command**: `echo Dump,0x1324 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x60[15:14]` | `od_pga_path_sel` | 2b | [0,3] | 1: ACC --> OD 2: OD--> ACC |
## Bank `0x1375` — SC75 (48 fields)

> **Hardware Domain**: Spatial OverDrive (SpatialOD) segment gain and adaptive weighting parameters.
> **Dump Command**: `echo Dump,0x1375 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x01[0]` | `SpatialOD_gain_en` | 1b | [0x0,0x1] | SpatialOD gain enable |
| `0x01[1]` | `SpatialOD_gain_dither_en` | 1b | [0x0,0x1] | SpatialOD gain dither enable 1 : dithering 0 : rounding |
| `0x01[6:5]` | `SpatialOD_gain_output_mode` | 2b | [0x0,0x2] | SpatialOD gain output bits select 00 : 10bits 01 : 8bits 10 : 6bits 11 : 10bits |
| `0x10[11:0]` | `SpatialOD_seg_gw01` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x11[11:0]` | `SpatialOD_seg_gw02` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x12[11:0]` | `SpatialOD_seg_gw03` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x13[11:0]` | `SpatialOD_seg_gw04` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x14[11:0]` | `SpatialOD_seg_gw05` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x15[11:0]` | `SpatialOD_seg_gw06` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x16[11:0]` | `SpatialOD_seg_gw07` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x17[11:0]` | `SpatialOD_seg_gw08` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x18[11:0]` | `SpatialOD_seg_gw09` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x19[11:0]` | `SpatialOD_seg_gw10` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x1A[11:0]` | `SpatialOD_seg_gw11` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x1B[11:0]` | `SpatialOD_seg_gw12` | 12b | [0,4095] | SpatialOD Gain Horizontal size |
| `0x20[15:0] + 0x21[3:0]` | `SpatialOD_seg_gw01_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x22[15:0] + 0x23[3:0]` | `SpatialOD_seg_gw02_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x24[15:0] + 0x25[3:0]` | `SpatialOD_seg_gw03_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x26[15:0] + 0x27[3:0]` | `SpatialOD_seg_gw04_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x28[15:0] + 0x29[3:0]` | `SpatialOD_seg_gw05_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x2A[15:0] + 0x2B[3:0]` | `SpatialOD_seg_gw06_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x2C[15:0] + 0x2D[3:0]` | `SpatialOD_seg_gw07_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x2E[15:0] + 0x2F[3:0]` | `SpatialOD_seg_gw08_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x30[15:0] + 0x31[3:0]` | `SpatialOD_seg_gw09_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x32[15:0] + 0x33[3:0]` | `SpatialOD_seg_gw10_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x34[15:0] + 0x35[3:0]` | `SpatialOD_seg_gw11_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x36[15:0] + 0x37[3:0]` | `SpatialOD_seg_gw12_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size |
| `0x40[11:0]` | `SpatialOD_seg_gh01` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x41[11:0]` | `SpatialOD_seg_gh02` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x42[11:0]` | `SpatialOD_seg_gh03` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x43[11:0]` | `SpatialOD_seg_gh04` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x44[11:0]` | `SpatialOD_seg_gh05` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x45[11:0]` | `SpatialOD_seg_gh06` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x46[11:0]` | `SpatialOD_seg_gh07` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x47[11:0]` | `SpatialOD_seg_gh08` | 12b | [0,4095] | SpatialOD Gain Vertical size |
| `0x50[15:0] + 0x51[3:0]` | `SpatialOD_seg_gh01_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x52[15:0] + 0x53[3:0]` | `SpatialOD_seg_gh02_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x54[15:0] + 0x55[3:0]` | `SpatialOD_seg_gh03_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x56[15:0] + 0x57[3:0]` | `SpatialOD_seg_gh04_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x58[15:0] + 0x59[3:0]` | `SpatialOD_seg_gh05_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x5A[15:0] + 0x5B[3:0]` | `SpatialOD_seg_gh06_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x5C[15:0] + 0x5D[3:0]` | `SpatialOD_seg_gh07_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x5E[15:0] + 0x5F[3:0]` | `SpatialOD_seg_gh08_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size |
| `0x63[9:0]` | `SpatialOD_pre_value_r` | 10b | [0x0,0x3FF] | SpatialOD previous r value definition (Pixel) |
| `0x64[9:0]` | `SpatialOD_pre_value_g` | 10b | [0x0,0x3FF] | SpatialOD previous g value definition (Pixel) |
| `0x65[9:0]` | `SpatialOD_pre_value_b` | 10b | [0x0,0x3FF] | SpatialOD previous b value definition (Pixel) |
| `0x66[2:0]` | `SpatialOD_dummy_value_sel_l` | 3b | [0,7] | Line OD Left dummy value selection (Pixel) 0 : R0 1 : G0 2 : B0 3 : R1 4 : G1 5 : B1 (default) |
| `0x66[6:4]` | `SpatialOD_dummy_value_sel_r` | 3b | [0,7] | Line OD Right dummy value selection (Pixel) 0 : R0 1 : G0 (default) 2 : B0 3 : R1 4 : G1 5 : B1 |
## Bank `0x1377` — SC77 (12 fields)

> **Hardware Domain**: PCID (Pixel Compensation / Integrated Data) and LineOD low-power control.
> **Dump Command**: `echo Dump,0x1377 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x0F[0]` | `PCID_EN` | 1b | [0,1] | PCID_EN |
| `0x0F[1]` | `pcid_dither_en` | 1b | [0,1] | PCID dither enable |
| `0x0F[6]` | `PCID_Bypass` | 1b | [0,1] | pcid_bypass |
| `0x50[0]` | `pcid_pixelod_en` | 1b | [0,1] | PCID pixel od function enable |
| `0x50[1]` | `pcid_pixelod_rb_swap_en` | 1b | [0,1] | PCID pixel od input/output R/B swap |
| `0x50[4]` | `pcid_pixelod_xtr_en` | 1b | [0,1] | PCID pixel od xtr function enable |
| `0x50[8:5]` | `pcid_pixelod_panel_type_sel` | 4b | 0: DRD (PXL); 1: V2LTD (PXL); 2: V1LTD (PXL); 3: V1DRD(BOE B10 / PXL); 4: NA; 5: NA; 6: BOE B17 (1D2G /PXL); 7: BOE 50inch_60Hz DRD (1D2G /PXL); 8: NA; 9: TRD (INX 1N /PXL); 10: TRD (INX 3N /PXL) | pcid_pixelod_panel_type_sel : 0: DRD (PXL) 1: V2LTD (PXL) 2: V1LTD (PXL) 3: V1DRD(BOE B10 / PXL) 4: NA 5: NA 6: BOE B17 (1D2G /PXL) 7: BOE 50inch_60Hz DRD (1D2G /PXL) 8: NA 9: TRD (INX 1N /PXL) 10: TRD (INX 3N /PXL) |
| `0x55[9:0]` | `reg_pcid_pixelod_xtr_thrd_0` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold 0 |
| `0x56[9:0]` | `reg_pcid_pixelod_xtr_thrd_1` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold 1 |
| `0x57[9:0]` | `reg_pcid_pixelod_xtr_thrd_white` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold white |
| `0x58[9:0]` | `reg_pcid_pixelod_xtr_thrd_black` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold black |
| `0x5F[15:12]` | `SpatialOD_dummy_line_num` | 4b | [0x0,0xF] | SpatialOD line dummy number |
## Bank `0x1378` — SC78 (44 fields)

> **Hardware Domain**: Spatial OverDrive (SpatialOD) core thresholds, boundary coordinates, and interpolation control.
> **Dump Command**: `echo Dump,0x1378 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x5F[7:0]` | `voffset` | 8b | [0x0,0xFF] | SpatialOD Active Region offset value from DE raising |
| `0x60[0]` | `SpatialOD_en` | 1b | [0,1] | SpatialOD function enable |
| `0x60[5]` | `lut_entry_max_en` | 1b | [0,1] | SpatialOD LUT value define 0: 255*4 1: 1023 |
| `0x60[6]` | `SpatialOD_pre_dummy_bypass` | 1b | [0,1] | SpatialOD current data bypass as pre data is dummy (MOD) |
| `0x60[7]` | `SpatialOD_diagonal_tri_intp` | 1b | [0x0,0x1] | SpatialOD diagonal protection enable |
| `0x60[15:8]` | `hoffset` | 8b | [0x0,0xFF] | SpatialOD Active Region offset value from DE raising |
| `0x61[7:0]` | `SpatialOD_pre_empty_value` | 8b | [0x0,0xFF] | SpatialOD previous value definition |
| `0x61[15:8]` | `lut_lvl01` | 8b | [0,0xFF] | SpatialOD level1 definition of 19x19 lut |
| `0x62[7:0]` | `lut_lvl02` | 8b | [0,0xFF] | SpatialOD level2 definition of 19x19 lut |
| `0x62[15:8]` | `lut_lvl03` | 8b | [0,0xFF] | SpatialOD level3 definition of 19x19 lut |
| `0x63[7:0]` | `lut_lvl04` | 8b | [0,0xFF] | SpatialOD level4 definition of 19x19 lut |
| `0x63[15:8]` | `lut_lvl05` | 8b | [0,0xFF] | SpatialOD level5 definition of 19x19 lut |
| `0x64[7:0]` | `lut_lvl06` | 8b | [0,0xFF] | SpatialOD level6 definition of 19x19 lut |
| `0x64[15:8]` | `lut_lvl07` | 8b | [0,0xFF] | SpatialOD level7 definition of 19x19 lut |
| `0x65[7:0]` | `lut_lvl08` | 8b | [0,0xFF] | SpatialOD level8 definition of 19x19 lut |
| `0x65[15:8]` | `lut_lvl09` | 8b | [0,0xFF] | SpatialOD level9 definition of 19x19 lut |
| `0x66[7:0]` | `lut_lvl10` | 8b | [0,0xFF] | SpatialOD level10 definition of 19x19 lut |
| `0x66[15:8]` | `lut_lvl11` | 8b | [0,0xFF] | SpatialOD level11 definition of 19x19 lut |
| `0x67[7:0]` | `lut_lvl12` | 8b | [0,0xFF] | SpatialOD level12 definition of 19x19 lut |
| `0x67[15:8]` | `lut_lvl13` | 8b | [0,0xFF] | SpatialOD level13 definition of 19x19 lut |
| `0x68[7:0]` | `lut_lvl14` | 8b | [0,0xFF] | SpatialOD level14 definition of 19x19 lut |
| `0x68[15:8]` | `lut_lvl15` | 8b | [0,0xFF] | SpatialOD level15 definition of 19x19 lut |
| `0x69[7:0]` | `lut_lvl16` | 8b | [0,0xFF] | SpatialOD level16 definition of 19x19 lut |
| `0x69[15:8]` | `lut_lvl17` | 8b | [0,0xFF] | SpatialOD level17 definition of 19x19 lut |
| `0x6E[11:0]` | `lut_coef00` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level1 - 0)*4 |
| `0x6F[11:0]` | `lut_coef01` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level2 - level1)*4 |
| `0x70[11:0]` | `lut_coef02` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level3 - level2)*4 |
| `0x71[11:0]` | `lut_coef03` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level4 - level3)*4 |
| `0x72[11:0]` | `lut_coef04` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level5 - level4)*4 |
| `0x73[11:0]` | `lut_coef05` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level6 - level5)*4 |
| `0x74[11:0]` | `lut_coef06` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level7 - level6)*4 |
| `0x75[11:0]` | `lut_coef07` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level8 - level7)*4 |
| `0x76[11:0]` | `lut_coef08` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level9 - level8)*4 |
| `0x77[11:0]` | `lut_coef09` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level10 - level9)*4 |
| `0x78[11:0]` | `lut_coef10` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level11 - level10)*4 |
| `0x79[11:0]` | `lut_coef11` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level12 - level11)*4 |
| `0x7A[11:0]` | `lut_coef12` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level13 - level12)*4 |
| `0x7B[11:0]` | `lut_coef13` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level14 - level13)*4 |
| `0x7C[11:0]` | `lut_coef14` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level15 - level14)*4 |
| `0x7D[11:0]` | `lut_coef15` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level16 - level15)*4 |
| `0x7E[11:0]` | `lut_coef16` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level17 - level16)*4 |
| `0x7E[15:14]` | `SpatialOD_pre_value_mode` | 2b | 0: Bypass (Pixel); 1: SpatialOD by register (Pixel); 2: SpatialOD by nestest value (Pixel) | SpatialOD pre value mode 0: Bypass (Pixel) 1: SpatialOD by register (Pixel) 2: SpatialOD by nestest value (Pixel) |
| `0x7F[11:0]` | `lut_coef17` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(255 - level17)*4 |
| `0x7F[15:14]` | `SpatialOD_fstline_mode` | 2b | 0: Bypass (Pixel/MOD); 1: SpatialOD by register (Pixel/MOD); 2: SpatialOD by dummy (MOD) | SpatialOD first line mode 0 : Bypass (Pixel/MOD) 1: SpatialOD by register (Pixel/MOD) 2: SpatialOD by dummy (MOD) |
