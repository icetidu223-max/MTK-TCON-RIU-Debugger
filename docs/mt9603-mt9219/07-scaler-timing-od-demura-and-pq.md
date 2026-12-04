# MT9603 / MT9016 / MT9633 & MT9219 — Scaler Output Timing, OverDrive, Demura & PQ

Complete register definitions for the `0x3A3xx` / `0x3A4xx` display-output timing and panel compensation pipeline: master raster timing (`SCA0`), EVA/VAC/PGA (`SC24`), Frame OverDrive (`SC36`), PCID/Demura/LineOD-LP (`SC77`), LineOD (`SC7F`), SpatialOD (`SCA8`), and OD/PGA data-path routing (`BKA4F7`/`BKA4FA`).

## Bank `0x3A3A0` — SCA0 (14 fields)

> **Hardware Domain**: Master scaler panel output raster timing (`HTotal-1`, `VTotal-1`, H/V sync start/end, active `HFDE`/`VFDE` windows).
> **Dump Command**: `echo Dump,0x3a3a0 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x13[15:0]` | `PanelHTotal` | 16b | [0,0xFFFF] | Max/Min H/V total margin +/-100 | 2K/4K |
| `0x14[15:0]` | `Hsync start` | 16b | [0,0xFFFF] | Read-only / fixed by panel timing | 2K/4K |
| `0x15[15:0]` | `Hsync end` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x16[15:0]` | `Hde head dummy` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x16[15:0]` | `HFDEstart` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x17[15:0]` | `Hde tail dummy` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x17[15:0]` | `HFDEend` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x23[15:0]` | `PanelVTotal` | 16b | [0,0xFFFF] | follow panel spec | 2K/4K |
| `0x24[15:0]` | `Vsync start` | 16b | [0,0xFFFF] | reg 0xA3A024 = (VsyncStart & 0xFFFF) / ((VsyncStart & 0x800) << 1)) | 2K/4K |
| `0x25[15:0]` | `Vsync end` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x26[15:0]` | `Vde head dummy` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x26[15:0]` | `VFDEstart` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x27[15:0]` | `Vde tail dummy` | 16b | [0,0xFFFF] | — | 2K/4K |
| `0x27[15:0]` | `VFDEend` | 16b | [0,0xFFFF] | — | 2K/4K |
## Bank `0x3A324` — SC24 (131 fields)

> **Hardware Domain**: EVA / VAC viewing-angle compensation (curve fitting, luminance/chroma balance), PGA (`0x6D[12]`), and panel gamma pipeline.
> **Dump Command**: `echo Dump,0x3a324 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[7:0]` | `eva_rlut0_lvl_coef16` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x01[15:8]` | `eva_rlut1_lvl_coef16` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x02[7:0]` | `eva_glut0_lvl_coef16` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x02[15:8]` | `eva_glut1_lvl_coef16` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x03[7:0]` | `eva_blut0_lvl_coef16` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x03[15:8]` | `eva_blut1_lvl_coef16` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x04[7:0]` | `eva_blut1_lvl_coef14` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x04[15:8]` | `eva_blut1_lvl_coef15` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x05[12:0]` | `eva_lbc_height` | 13b | [0x0,0x1FFF] | Height of image | 2K/4K |
| `0x06[4:0]` | `adeva_edge_lowerbound` | 5b | [0x0,0x1F] | Edge weight lowerbound (5) | 2K/4K |
| `0x06[12:8]` | `adeva_edge_upperbound` | 5b | [0x0,0x1F] | Edge weight upperbound (5) | 2K/4K |
| `0x06[13]` | `adeva_edge_lpf_en` | 1b | [0x0,0x1] | Edge low pass filter enable | 2K/4K |
| `0x06[14]` | `adeva_edge_dilate_en` | 1b | [0x0,0x1] | Edge dilation enable | 2K/4K |
| `0x06[15]` | `adeva_edge_en` | 1b | [0x0,0x1] | Enable Adptive EVA edge weight calculate | 2K/4K |
| `0x07[7:0]` | `adeva_edge_offset` | 8b | [0x0,0xFF] | Edge protection offset (8) | 2K/4K |
| `0x07[13:8]` | `adeva_edge_gain` | 6b | [0x0,0x3F] | Edge protection gain (4.2) | 2K/4K |
| `0x07[15]` | `adeva_bypass` | 1b | [0x0,0x1] | Enable Adptive EVA Bypass Path | 2K/4K |
| `0x08[11:0]` | `eva_polarity_lut0` | 12b | [0x0,0xFFF] | EVA Polarity LUT0. 1sub pixel=AAA,2sub pixel=CCC | 2K/4K |
| `0x09[11:0]` | `eva_polarity_lut1` | 12b | [0x0,0xFFF] | EVA Polarity LUT1. 1sub pixel=555,2sub pixel=333 | 2K/4K |
| `0x0A[11:0]` | `eva_polarity_lut2` | 12b | [0x0,0xFFF] | EVA Polarity LUT2. 1sub pixel=AAA,2sub pixel=CCC | 2K/4K |
| `0x0B[11:0]` | `eva_polarity_lut3` | 12b | [0x0,0xFFF] | EVA Polarity LUT3. 1sub pixel=555,2sub pixel=333 | 2K/4K |
| `0x0F[0]` | `eva_curve_fit_en` | 1b | [0x0,0x1] | EVA curve mapping enable (eva main switch) | 2K/4K |
| `0x0F[1]` | `eva_curve_fit_dither_en` | 1b | [0x0,0x1] | EVA curve mapping dither enable | 2K/4K |
| `0x0F[2]` | `eva_curve_fit_max_en` | 1b | [0x0,0x1] | set max eva curve fit max entry value by 256 | 2K/4K |
| `0x0F[3]` | `vac_bf_panel_gamma_en` | 1b | 0: panel gamma -> VAC; 1: VAC -> panel gamma | select position of VAC 0 : panel gamma -> VAC 1 : VAC -> panel gamma | 2K/4K |
| `0x0F[4]` | `eva_out_rbswap_en` | 1b | [0x0,0x1] | EVA output R/B swap | 2K/4K |
| `0x0F[5]` | `eva_in_rbswap_en` | 1b | [0x0,0x1] | EVA input R/B swap | 2K/4K |
| `0x0F[6]` | `eva_advac_bld_dither_en` | 1b | [0x0,0x1] | EVA blending dither enable | 2K/4K |
| `0x0F[7]` | `eva_advac_bld_en` | 1b | [0x0,0x1] | EVA adaptive blending enable | 2K/4K |
| `0x0F[9:8]` | `vac_swap_2p/1p_pos` | 2b | 0: select path VAC inner PGA; 1: select path VAC before Demura; 2: select path VAC after HSU | 0 :select path VAC inner PGA 1 :select path VAC before Demura 2 :select path VAC after HSU | 2K/4K |
| `0x10[7:0]` | `eva_rlut0_lvl_coef00` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x10[15:8]` | `eva_rlut0_lvl_coef01` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x11[7:0]` | `eva_rlut0_lvl_coef02` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x11[15:8]` | `eva_rlut0_lvl_coef03` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x12[7:0]` | `eva_rlut0_lvl_coef04` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x12[15:8]` | `eva_rlut0_lvl_coef05` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x13[7:0]` | `eva_rlut0_lvl_coef06` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x13[15:8]` | `eva_rlut0_lvl_coef07` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x14[7:0]` | `eva_rlut0_lvl_coef08` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x14[15:8]` | `eva_rlut0_lvl_coef09` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x15[7:0]` | `eva_rlut0_lvl_coef10` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x15[15:8]` | `eva_rlut0_lvl_coef11` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x16[7:0]` | `eva_rlut0_lvl_coef12` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x16[15:8]` | `eva_rlut0_lvl_coef13` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x17[7:0]` | `eva_rlut0_lvl_coef14` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x17[15:8]` | `eva_rlut0_lvl_coef15` | 8b | [0x0,0xFF] | EVA Red Channel LUT0 table | 2K/4K |
| `0x18[7:0]` | `eva_rlut1_lvl_coef00` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x18[15:8]` | `eva_rlut1_lvl_coef01` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x19[7:0]` | `eva_rlut1_lvl_coef02` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x19[15:8]` | `eva_rlut1_lvl_coef03` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1A[7:0]` | `eva_rlut1_lvl_coef04` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1A[15:8]` | `eva_rlut1_lvl_coef05` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1B[7:0]` | `eva_rlut1_lvl_coef06` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1B[15:8]` | `eva_rlut1_lvl_coef07` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1C[7:0]` | `eva_rlut1_lvl_coef08` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1C[15:8]` | `eva_rlut1_lvl_coef09` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1D[7:0]` | `eva_rlut1_lvl_coef10` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1D[15:8]` | `eva_rlut1_lvl_coef11` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1E[7:0]` | `eva_rlut1_lvl_coef12` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1E[15:8]` | `eva_rlut1_lvl_coef13` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1F[7:0]` | `eva_rlut1_lvl_coef14` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x1F[15:8]` | `eva_rlut1_lvl_coef15` | 8b | [0x0,0xFF] | EVA Red Channel LUT1 table | 2K/4K |
| `0x20[7:0]` | `eva_glut0_lvl_coef00` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x20[15:8]` | `eva_glut0_lvl_coef01` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x21[7:0]` | `eva_glut0_lvl_coef02` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x21[15:8]` | `eva_glut0_lvl_coef03` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x22[7:0]` | `eva_glut0_lvl_coef04` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x22[15:8]` | `eva_glut0_lvl_coef05` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x23[7:0]` | `eva_glut0_lvl_coef06` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x23[15:8]` | `eva_glut0_lvl_coef07` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x24[7:0]` | `eva_glut0_lvl_coef08` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x24[15:8]` | `eva_glut0_lvl_coef09` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x25[7:0]` | `eva_glut0_lvl_coef10` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x25[15:8]` | `eva_glut0_lvl_coef11` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x26[7:0]` | `eva_glut0_lvl_coef12` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x26[15:8]` | `eva_glut0_lvl_coef13` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x27[7:0]` | `eva_glut0_lvl_coef14` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x27[15:8]` | `eva_glut0_lvl_coef15` | 8b | [0x0,0xFF] | EVA Green Channel LUT0 table | 2K/4K |
| `0x28[7:0]` | `eva_glut1_lvl_coef00` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x28[15:8]` | `eva_glut1_lvl_coef01` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x29[7:0]` | `eva_glut1_lvl_coef02` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x29[15:8]` | `eva_glut1_lvl_coef03` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2A[7:0]` | `eva_glut1_lvl_coef04` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2A[15:8]` | `eva_glut1_lvl_coef05` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2B[7:0]` | `eva_glut1_lvl_coef06` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2B[15:8]` | `eva_glut1_lvl_coef07` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2C[7:0]` | `eva_glut1_lvl_coef08` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2C[15:8]` | `eva_glut1_lvl_coef09` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2D[7:0]` | `eva_glut1_lvl_coef10` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2D[15:8]` | `eva_glut1_lvl_coef11` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2E[7:0]` | `eva_glut1_lvl_coef12` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2E[15:8]` | `eva_glut1_lvl_coef13` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2F[7:0]` | `eva_glut1_lvl_coef14` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x2F[15:8]` | `eva_glut1_lvl_coef15` | 8b | [0x0,0xFF] | EVA Green Channel LUT1 table | 2K/4K |
| `0x30[7:0]` | `eva_blut0_lvl_coef00` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x30[15:8]` | `eva_blut0_lvl_coef01` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x31[7:0]` | `eva_blut0_lvl_coef02` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x31[15:8]` | `eva_blut0_lvl_coef03` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x32[7:0]` | `eva_blut0_lvl_coef04` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x32[15:8]` | `eva_blut0_lvl_coef05` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x33[7:0]` | `eva_blut0_lvl_coef06` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x33[15:8]` | `eva_blut0_lvl_coef07` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x34[7:0]` | `eva_blut0_lvl_coef08` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x34[15:8]` | `eva_blut0_lvl_coef09` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x35[7:0]` | `eva_blut0_lvl_coef10` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x35[15:8]` | `eva_blut0_lvl_coef11` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x36[7:0]` | `eva_blut0_lvl_coef12` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x36[15:8]` | `eva_blut0_lvl_coef13` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x37[7:0]` | `eva_blut0_lvl_coef14` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x37[15:8]` | `eva_blut0_lvl_coef15` | 8b | [0x0,0xFF] | EVA Blue Channel LUT0 table | 2K/4K |
| `0x38[7:0]` | `eva_blut1_lvl_coef00` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x38[15:8]` | `eva_blut1_lvl_coef01` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x39[7:0]` | `eva_blut1_lvl_coef02` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x39[15:8]` | `eva_blut1_lvl_coef03` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3A[7:0]` | `eva_blut1_lvl_coef04` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3A[15:8]` | `eva_blut1_lvl_coef05` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3B[7:0]` | `eva_blut1_lvl_coef06` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3B[15:8]` | `eva_blut1_lvl_coef07` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3C[7:0]` | `eva_blut1_lvl_coef08` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3C[15:8]` | `eva_blut1_lvl_coef09` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3D[7:0]` | `eva_blut1_lvl_coef10` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3D[15:8]` | `eva_blut1_lvl_coef11` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3E[7:0]` | `eva_blut1_lvl_coef12` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3E[15:8]` | `eva_blut1_lvl_coef13` | 8b | [0x0,0xFF] | EVA Blue Channel LUT1 table | 2K/4K |
| `0x3F[0]` | `frc_on` | 1b | [0,1] | PAFRC enable | 2K/4K |
| `0x3F[2]` | `dith_bits` | 1b | 0: 2-bits; 1: 4-bits | dithering bits 0: 2-bits 1: 4-bits | 2K/4K |
| `0x3F[3]` | `noise_dith_disable` | 1b | 0: Enable (random); 1: Disable (normal) | PAFRC mixed with noise dither disable 0: Enable (random) 1: Disable (normal) | 2K/4K |
| `0x3F[4]` | `pafrc_tail_cut` | 1b | 0: lsb use ori lsb; 1: lsb use 0tailcut enable | pafrc tail cut funtion 0 : lsb use ori lsb 1 : lsb use 0tailcut enable | 2K/4K |
| `0x4B[6]` | `pafrc_switch_to_mod_en` | 1b | 0: LineOD->PAFRC-> MOD; 1: MOD->LineOD->PAFRC | 0 : LineOD->PAFRC-> MOD 1 : MOD->LineOD->PAFRC | 2K/4K |
| `0x6C[15]` | `gamma_bypass` | 1b | [0x0,0x1] | gamma bypass enable 0: normal mode(pipe not change) 1: bypass (pipe change) | 2K/4K |
| `0x6D[9]` | `gamma_dither_en` | 1b | [0,1] | gamma dither enable | 2K/4K |
## Bank `0x3A336` — SC36 (9 fields)

> **Hardware Domain**: Frame OverDrive (OD) enable, global weight, activation threshold, and strength slope.
> **Dump Command**: `echo Dump,0x3a336 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x10[0]` | `OD_EN` | 1b | [0,1] | OD Enable | 2K/4K |
| `0x10[3:1]` | `OD_Mode` | 3b | [0,7] | OD Mode | 2K/4K |
| `0x11[7:0]` | `OD_Weight` | 8b | [0,255] | OD strength | 2K/4K |
| `0x12[7:0]` | `OD_act_thrd` | 8b | [0,255] | OD active threshold 1st OD G channel threshold | 2K/4K |
| `0x3A[13:8]` | `OD_strength_slop` | 6b | [0,63] | 1st OD strength gradually slop | 2K/4K |
| `0x3A[15]` | `OD_strength_slop_bypass` | 1b | [0,1] | 1st OD strength gradually slop bypass | 2K/4K |
| `0x61[0]` | `OD_act_thrd_en` | 1b | [0,1] | R G B threshold independent enable | 2K/4K |
| `0x62[7:0]` | `OD_r_act_thrd` | 8b | [0,255] | 1st OD R channel threshold | 2K/4K |
| `0x62[15:8]` | `OD_b_act_thrd` | 8b | [0,255] | 1st OD B channel threshold | 2K/4K |
## Bank `0x3A377` — SC77 (13 fields)

> **Hardware Domain**: PCID bypass & panel sub-pixel topology select, Demura enable (`0x2F`), and LineOD & Low-Power control (`0x50`).
> **Dump Command**: `echo Dump,0x3a377 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x0F[0]` | `PCID_EN` | 1b | [0,1] | PCID_EN | 2K/4K |
| `0x0F[1]` | `pcid_dither_en` | 1b | [0,1] | PCID dither enable | 2K/4K |
| `0x0F[6]` | `pcid_bypass` | 1b | 0: normal (pipe not change); 1: bypass (pipe change) | PCID bypass 0: normal mode(pipe not change) 1: bypass (pipe change) | 2K/4K |
| `0x50[0]` | `pcid_pixelod_en` | 1b | [0,1] | PCID pixel od function enable | 2K/4K |
| `0x50[1]` | `pcid_pixelod_rb_swap_en` | 1b | [0,1] | PCID pixel od input/output R/B swap | 2K/4K |
| `0x50[3]` | `pcid_pixelod_mod_en` | 1b | 0: for before MOD; 1: for in MOD | PCID pixel od position selection 0 for before MOD 1 for in MOD | 2K/4K |
| `0x50[4]` | `pcid_pixelod_xtr_en` | 1b | [0,1] | PCID pixel od xtr function enable | 2K/4K |
| `0x50[8:5]` | `pcid_pixelod_panel_type_sel` | 4b | 0: DRD; 1: V2LTD; 2: V1LTD; 3: V1DRD(BOE spec); 4: V0LTD(1D1G); 5: DRD_inv (1D2G); 6: BOE B17 (1D2G); 7: BOE 50inch_60Hz DRD (1D2G); 8: TRD in MOD (1D3G); 9: TRD in XC (INX 1N); 10: TRD in XC (INX 3N) | pcid_pixelod_panel_type_sel : 0: DRD 1: V2LTD 2: V1LTD 3: V1DRD(BOE spec) 4: V0LTD(1D1G) 5: DRD_inv (1D2G) 6: BOE B17 (1D2G) 7: BOE 50inch_60Hz DRD (1D2G) 8. TRD in MOD (1D3G) 9. TRD in XC (INX 1N) 10. TRD in XC (INX 3N) | 2K/4K |
| `0x55[9:0]` | `reg_pcid_pixelod_xtr_thrd_0` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold 0 | 2K/4K |
| `0x56[9:0]` | `reg_pcid_pixelod_xtr_thrd_1` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold 1 | 2K/4K |
| `0x57[9:0]` | `reg_pcid_pixelod_xtr_thrd_white` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold white | 2K/4K |
| `0x58[9:0]` | `reg_pcid_pixelod_xtr_thrd_black` | 10b | [0x0,0x3FF] | PCID pixel od XTR threshold black | 2K/4K |
| `0x5F[15:12]` | `SpatialOD_dummy_line_num` | 4b | [0x0,0xF] | SpatialOD line dummy number | 2K/4K |
## Bank `0x3A37F` — SC7F (64 fields)

> **Hardware Domain**: Line OverDrive (LineOD) core engine enable, thresholds, gains, and weighting registers.
> **Dump Command**: `echo Dump,0x3a37f > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x50[7:0]` | `pat_det_black_level` | 8b | [0,255] | pattern detection black level | 2K/4K |
| `0x50[15:8]` | `pat_det_white_level` | 8b | [0,255] | pattern detection white level | 2K/4K |
| `0x51[11:0]` | `pat_det_pixel_count_thrd` | 12b | [0,0xFFF] | pattern detection pixel threshold | 2K/4K |
| `0x52[11:0]` | `pat_det_line_count_thrd1` | 12b | [0,0xFFF] | pattern detection line threshold1 | 2K/4K |
| `0x53[11:0]` | `pat_det_line_count_thrd2` | 12b | [0,0xFFF] | pattern detection line threshold2 | 2K/4K |
| `0x54[7:0]` | `pat_det_med_low_level_cyan` | 8b | [0,255] | pattern detection cyan pattern medium low level | 2K/4K |
| `0x54[15:8]` | `pat_det_med_high_level_cyan` | 8b | [0,255] | pattern detection cyan pattern medium low level | 2K/4K |
| `0x55[7:0]` | `pat_det_black_level_cyan` | 8b | [0,255] | pattern detection cyan pattern black level | 2K/4K |
| `0x56[11:0]` | `pat_det_pixel_count_thrd_cyan` | 12b | [0,0xFFF] | pattern detection cyan pattern pixel threshold | 2K/4K |
| `0x57[11:0]` | `pat_det_line_count_thrd1_cyan` | 12b | [0,0xFFF] | pattern detection cyan pattern line threshold1 | 2K/4K |
| `0x58[11:0]` | `pat_det_line_count_thrd2_cyan` | 12b | [0,0xFFF] | pattern detection cyan pattern line threshold2 | 2K/4K |
| `0x59[0]` | `pat_det_pat_mode` | 1b | [0,1] | pattern detection mode 1 for accumulated continuous pattern 0 for max continuous pattern | 2K/4K |
| `0x59[1]` | `pat_det_pixel_define_by_diff_en` | 1b | [0,1] | pattern sub pixel define mode 1 for Diff method 0 for Threshold method (Original) | 2K/4K |
| `0x5A[7:0]` | `reg_pat_det_type_out_l` | 8b | [0,255] | pattern detect enable for Column [7] for V-2Sub Stripe 2S2C or 2C2S for even [6] for V-Stripe 0S0C or 0C0S [5] for 5W5B or 5B5W [4] for 4W4B or 4B4W [3] for 3W3B or 3B3W [2] for 1S1C or 1C1S [1] for 1P1Q or 1Q1P [0] for 0P0Q or 0Q0P | 2K/4K |
| `0x5A[15:8]` | `reg_pat_det_type_out_cyan_l` | 8b | [0,255] | pattern detect enable (cyan) for Column [7] for V-2Sub Stripe 2S2C or 2C2S for odd [6] for 2P2Q or 2Q2P [5] [4] [3] [2] for Yellow Pixel 1P1Q or 1Q1P [1] for Magenta Pixel 1P1Q or 1Q1P [0] for Cyan Pixel 1P1Q or 1Q1P | 2K/4K |
| `0x5B[7:0]` | `pat_det_type_out_r` | 8b | [0,255] | pattern detect enable for Column [7] for V-2Sub Stripe 2S2C or 2C2S for even [6] for V-Stripe 0S0C or 0C0S [5] for 5W5B or 5B5W [4] for 4W4B or 4B4W [3] for 3W3B or 3B3W [2] for 1S1C or 1C1S [1] for 1P1Q or 1Q1P [0] for 0P0Q or 0Q0P | 2K/4K |
| `0x5B[15:8]` | `pat_det_type_out_cyan_r` | 8b | [0,255] | pattern detect enable (cyan) for Column [7] for V-2Sub Stripe 2S2C or 2C2S for odd [6] for 2P2Q or 2Q2P [5] [4] [3] [2] for Yellow Pixel 1P1Q or 1Q1P [1] for Magenta Pixel 1P1Q or 1Q1P [0] for Cyan Pixel 1P1Q or 1Q1P | 2K/4K |
| `0x5C[7:0]` | `pat_det_diff` | 8b | [0,255] | pattern detection pixel diff value | 2K/4K |
| `0x5C[15:8]` | `pat_det_diff_sub` | 8b | [0,255] | pattern detection sub pixel diff value | 2K/4K |
| `0x5D[0]` | `pat_det_only_one_line_type` | 1b | [0,1] | only one line type detect | 2K/4K |
| `0x5F[7:0]` | `voffset` | 8b | [0x0,0xFF] | SpatialOD Active Region offset value from DE raising | 2K/4K |
| `0x60[0]` | `SpatialOD_en` | 1b | [0,1] | SpatialOD function enable | 2K/4K |
| `0x60[5]` | `lut_entry_max_en` | 1b | [0,1] | SpatialOD LUT value define 0: 255*4 1: 1023 | 2K/4K |
| `0x60[6]` | `SpatialOD_pre_dummy_bypass` | 1b | [0,1] | SpatialOD current data bypass as pre data is dummy (MOD) | 2K/4K |
| `0x60[7]` | `SpatialOD_diagonal_tri_intp` | 1b | [0x0,0x1] | SpatialOD diagonal protection enable | 2K/4K |
| `0x60[15:8]` | `hoffset` | 8b | [0x0,0xFF] | SpatialOD Active Region offset value from DE raising | 2K/4K |
| `0x61[7:0]` | `SpatialOD_pre_empty_value` | 8b | [0x0,0xFF] | SpatialOD previous value definition | 2K/4K |
| `0x61[15:8]` | `lut_lvl01` | 8b | [0,0xFF] | SpatialOD level1 definition of 19x19 lut | 2K/4K |
| `0x62[7:0]` | `lut_lvl02` | 8b | [0,0xFF] | SpatialOD level2 definition of 19x19 lut | 2K/4K |
| `0x62[15:8]` | `lut_lvl03` | 8b | [0,0xFF] | SpatialOD level3 definition of 19x19 lut | 2K/4K |
| `0x63[7:0]` | `lut_lvl04` | 8b | [0,0xFF] | SpatialOD level4 definition of 19x19 lut | 2K/4K |
| `0x63[15:8]` | `lut_lvl05` | 8b | [0,0xFF] | SpatialOD level5 definition of 19x19 lut | 2K/4K |
| `0x64[7:0]` | `lut_lvl06` | 8b | [0,0xFF] | SpatialOD level6 definition of 19x19 lut | 2K/4K |
| `0x64[15:8]` | `lut_lvl07` | 8b | [0,0xFF] | SpatialOD level7 definition of 19x19 lut | 2K/4K |
| `0x65[7:0]` | `lut_lvl08` | 8b | [0,0xFF] | SpatialOD level8 definition of 19x19 lut | 2K/4K |
| `0x65[15:8]` | `lut_lvl09` | 8b | [0,0xFF] | SpatialOD level9 definition of 19x19 lut | 2K/4K |
| `0x66[7:0]` | `lut_lvl10` | 8b | [0,0xFF] | SpatialOD level10 definition of 19x19 lut | 2K/4K |
| `0x66[15:8]` | `lut_lvl11` | 8b | [0,0xFF] | SpatialOD level11 definition of 19x19 lut | 2K/4K |
| `0x67[7:0]` | `lut_lvl12` | 8b | [0,0xFF] | SpatialOD level12 definition of 19x19 lut | 2K/4K |
| `0x67[15:8]` | `lut_lvl13` | 8b | [0,0xFF] | SpatialOD level13 definition of 19x19 lut | 2K/4K |
| `0x68[7:0]` | `lut_lvl14` | 8b | [0,0xFF] | SpatialOD level14 definition of 19x19 lut | 2K/4K |
| `0x68[15:8]` | `lut_lvl15` | 8b | [0,0xFF] | SpatialOD level15 definition of 19x19 lut | 2K/4K |
| `0x69[7:0]` | `lut_lvl16` | 8b | [0,0xFF] | SpatialOD level16 definition of 19x19 lut | 2K/4K |
| `0x69[15:8]` | `lut_lvl17` | 8b | [0,0xFF] | SpatialOD level17 definition of 19x19 lut | 2K/4K |
| `0x6E[11:0]` | `lut_coef00` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level1 - 0)*4 | 2K/4K |
| `0x6F[11:0]` | `lut_coef01` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level2 - level1)*4 | 2K/4K |
| `0x70[11:0]` | `lut_coef02` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level3 - level2)*4 | 2K/4K |
| `0x71[11:0]` | `lut_coef03` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level4 - level3)*4 | 2K/4K |
| `0x72[11:0]` | `lut_coef04` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level5 - level4)*4 | 2K/4K |
| `0x73[11:0]` | `lut_coef05` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level6 - level5)*4 | 2K/4K |
| `0x74[11:0]` | `lut_coef06` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level7 - level6)*4 | 2K/4K |
| `0x75[11:0]` | `lut_coef07` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level8 - level7)*4 | 2K/4K |
| `0x76[11:0]` | `lut_coef08` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level9 - level8)*4 | 2K/4K |
| `0x77[11:0]` | `lut_coef09` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level10 - level9)*4 | 2K/4K |
| `0x78[11:0]` | `lut_coef10` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level11 - level10)*4 | 2K/4K |
| `0x79[11:0]` | `lut_coef11` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level12 - level11)*4 | 2K/4K |
| `0x7A[11:0]` | `lut_coef12` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level13 - level12)*4 | 2K/4K |
| `0x7B[11:0]` | `lut_coef13` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level14 - level13)*4 | 2K/4K |
| `0x7C[11:0]` | `lut_coef14` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level15 - level14)*4 | 2K/4K |
| `0x7D[11:0]` | `lut_coef15` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level16 - level15)*4 | 2K/4K |
| `0x7E[11:0]` | `lut_coef16` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(level17 - level16)*4 | 2K/4K |
| `0x7E[15:14]` | `SpatialOD_pre_value_mode` | 2b | 0: Bypass (Pixel); 1: SpatialOD by register (Pixel); 2: SpatialOD by nestest value (Pixel) | SpatialOD pre value mode 0: Bypass (Pixel) 1: SpatialOD by register (Pixel) 2: SpatialOD by nestest value (Pixel) | 2K/4K |
| `0x7F[11:0]` | `lut_coef17` | 12b | [0x0,0xFFF] | SpatialOD coef. Of 1/(255 - level17)*4 | 2K/4K |
| `0x7F[15:14]` | `SpatialOD_fstline_mode` | 2b | 0: Bypass (Pixel/MOD); 1: SpatialOD by register (Pixel/MOD); 2: SpatialOD by dummy (MOD) | SpatialOD first line mode 0 : Bypass (Pixel/MOD) 1: SpatialOD by register (Pixel/MOD) 2: SpatialOD by dummy (MOD) | 2K/4K |
## Bank `0x3A3A8` — SCA8 (55 fields)

> **Hardware Domain**: Spatial OverDrive (SpatialOD) gain enable, DE source selection, and 20-bit segment gain fractions.
> **Dump Command**: `echo Dump,0x3a3a8 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[0]` | `SpatialOD_gain_en` | 1b | [0x0,0x1] | SpatialOD gain enable | 2K/4K |
| `0x01[1]` | `SpatialOD_gain_dither_en` | 1b | [0x0,0x1] | SpatialOD gain dither enable 1 : dithering 0 : rounding | 2K/4K |
| `0x01[6:5]` | `SpatialOD_gain_output_mode` | 2b | [0x0,0x2] | SpatialOD gain output bits select 00 : 10bits 01 : 8bits 10 : 6bits 11 : 10bits | 2K/4K |
| `0x09[0]` | `spatialod_switch_gain_en` | 1b | [0,1] | switch gain enable | 2K/4K |
| `0x09[1]` | `spatialod_switch_gain_de_sel` | 1b | 0: for internal; 1: for external (MOD) | When switch_gain_de_sel=1, uses external MOD DE (H/L) to select H_gain/L_gain; switch gain DE select 0 : for internal 1 : for external | 2K/4K |
| `0x09[2]` | `spatialod_switch_gain_dither_en` | 1b | 0: for rounding; 1: for dithering | switch gain dither enable 0 : for rounding 1 : for dithering | 2K/4K |
| `0x0A[12:0]` | `spatialod_switch_gain_l` | 13b | [0,8191] | switch gain of L period : format:3.10 | 2K/4K |
| `0x0B[12:0]` | `spatialod_switch_gain_h` | 13b | [0,8191] | switch gain of H period : format:3.10 | 2K/4K |
| `0x0C[12:0]` | `spatialod_switch_gain_l_period` | 13b | [0,8191] | L period unit : line | 2K/4K |
| `0x0D[12:0]` | `spatialod_switch_gain_h_period` | 13b | [0,8191] | H period unit : line | 2K/4K |
| `0x10[11:0]` | `SpatialOD_seg_gw01` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x11[11:0]` | `SpatialOD_seg_gw02` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x12[11:0]` | `SpatialOD_seg_gw03` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x13[11:0]` | `SpatialOD_seg_gw04` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x14[11:0]` | `SpatialOD_seg_gw05` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x15[11:0]` | `SpatialOD_seg_gw06` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x16[11:0]` | `SpatialOD_seg_gw07` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x17[11:0]` | `SpatialOD_seg_gw08` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x18[11:0]` | `SpatialOD_seg_gw09` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x19[11:0]` | `SpatialOD_seg_gw10` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x1A[11:0]` | `SpatialOD_seg_gw11` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x1B[11:0]` | `SpatialOD_seg_gw12` | 12b | [0,4095] | SpatialOD Gain Horizontal size | 2K/4K |
| `0x20[15:0] + 0x21[3:0]` | `SpatialOD_seg_gw01_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x22[15:0] + 0x23[3:0]` | `SpatialOD_seg_gw02_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x24[15:0] + 0x25[3:0]` | `SpatialOD_seg_gw03_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x26[15:0] + 0x27[3:0]` | `SpatialOD_seg_gw04_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x28[15:0] + 0x29[3:0]` | `SpatialOD_seg_gw05_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x2A[15:0] + 0x2B[3:0]` | `SpatialOD_seg_gw06_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x2C[15:0] + 0x2D[3:0]` | `SpatialOD_seg_gw07_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x2E[15:0] + 0x2F[3:0]` | `SpatialOD_seg_gw08_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x30[15:0] + 0x31[3:0]` | `SpatialOD_seg_gw09_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x32[15:0] + 0x33[3:0]` | `SpatialOD_seg_gw10_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x34[15:0] + 0x35[3:0]` | `SpatialOD_seg_gw11_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x36[15:0] + 0x37[3:0]` | `SpatialOD_seg_gw12_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Horizontal size | 2K/4K |
| `0x40[11:0]` | `SpatialOD_seg_gh01` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x41[11:0]` | `SpatialOD_seg_gh02` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x42[11:0]` | `SpatialOD_seg_gh03` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x43[11:0]` | `SpatialOD_seg_gh04` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x44[11:0]` | `SpatialOD_seg_gh05` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x45[11:0]` | `SpatialOD_seg_gh06` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x46[11:0]` | `SpatialOD_seg_gh07` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x47[11:0]` | `SpatialOD_seg_gh08` | 12b | [0,4095] | SpatialOD Gain Vertical size | 2K/4K |
| `0x50[15:0] + 0x51[3:0]` | `SpatialOD_seg_gh01_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x52[15:0] + 0x53[3:0]` | `SpatialOD_seg_gh02_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x54[15:0] + 0x55[3:0]` | `SpatialOD_seg_gh03_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x56[15:0] + 0x57[3:0]` | `SpatialOD_seg_gh04_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x58[15:0] + 0x59[3:0]` | `SpatialOD_seg_gh05_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x5A[15:0] + 0x5B[3:0]` | `SpatialOD_seg_gh06_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x5C[15:0] + 0x5D[3:0]` | `SpatialOD_seg_gh07_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x5E[15:0] + 0x5F[3:0]` | `SpatialOD_seg_gh08_frac` | 20b | [0x0,0xFFFFF] | 1 / SpatialOD Gain Verticall size | 2K/4K |
| `0x63[9:0]` | `SpatialOD_pre_value_r` | 10b | [0x0,0x3FF] | SpatialOD previous r value definition (Pixel) | 2K/4K |
| `0x64[9:0]` | `SpatialOD_pre_value_g` | 10b | [0x0,0x3FF] | SpatialOD previous g value definition (Pixel) | 2K/4K |
| `0x65[9:0]` | `SpatialOD_pre_value_b` | 10b | [0x0,0x3FF] | SpatialOD previous b value definition (Pixel) | 2K/4K |
| `0x66[2:0]` | `SpatialOD_dummy_value_sel_l` | 3b | [0,7] | Line OD Left dummy value selection (Pixel) 0 : R0 1 : G0 2 : B0 3 : R1 4 : G1 5 : B1 (default) | 2K/4K |
| `0x66[6:4]` | `SpatialOD_dummy_value_sel_r` | 3b | [0,7] | Line OD Right dummy value selection (Pixel) 0 : R0 1 : G0 (default) 2 : B0 3 : R1 4 : G1 5 : B1 | 2K/4K |
## Bank `0x3A4F7` — BKA4F7 (1 fields)

> **Hardware Domain**: OD / PGA compositor pipeline data-path router (`dmc_od_pga_path_sel`).
> **Dump Command**: `echo Dump,0x3a4f7 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x60[14:12]` | `dmc_od_pga_path_sel` | 3b | 0: DEMURA > OD > PANEL GAMMA; 1: DEMURA > PANEL GAMMA > OD; 2: OD > DEMURA > PANEL GAMMA; 3: OD > PANEL GAMMA > DEMURA; 4: PANEL GAMMA > DEMURA > OD; 5: PANEL GAMMA > OD > DEMURA | sctcon demura od pga path selection 0: DEMURA > OD > PANEL GAMMA 1: DEMURA > PANEL GAMMA > OD 2: OD > DEMURA > PANEL GAMMA 3: OD > PANEL GAMMA > DEMURA 4: PANEL GAMMA > DEMURA > OD 5: PANEL GAMMA > OD > DEMURA 6~7: Reserved | 2K/4K |
## Bank `0x3A4FA` — BKA4FA (1 fields)

> **Hardware Domain**: Auxiliary scaler output path / compensation control.
> **Dump Command**: `echo Dump,0x3a4fa > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x40[2:0]` | `scdisp_path_sel` | 3b | 0: PQ GAMMA > OSDB > LD > PADJ; 1: PQ GAMMA > LD > OSDB > PADJ; 2: OSDB > PQ GAMMA > LD > PADJ; 3: OSDB > LD > PQ GAMMA > PADJ; 4: LD > PQ GAMMA > OSDB > PADJ; 5: LD > OSDB > PQ GAMMA > PADJ | scdisp block path selection 0: PQ GAMMA > OSDB > LD > PADJ 1: PQ GAMMA > LD > OSDB > PADJ 2: OSDB > PQ GAMMA > LD > PADJ 3: OSDB > LD > PQ GAMMA > PADJ 4: LD > PQ GAMMA > OSDB > PADJ 5: LD > OSDB > PQ GAMMA > PADJ 6~15: Reserved | 2K/4K |
