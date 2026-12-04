# MT9216 / MT9011 — TCON Core & 16-Channel GOA / GPO Waveform Engine

Complete register definitions for the internal TCON timing core (`TCBK0`/`TCBK1`) and the 16-channel GOA/level-shifter waveform generator (`TCBK8`/`TCBK9`/`TCBKA`) including atomic VSync double-buffer latching on `0x3038[0x59]`.

## Bank `0x3030` — TCBK0 (7 fields)

> **Hardware Domain**: TCON core enable, data-path routing, and panel pixel architecture selection.
> **Dump Command**: `echo Dump,0x3030 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x03[10:0]` | `lb_wr_addr_ini` | 11b | [0,2047] | LineBuffer write address, initial |
| `0x3C[10:0]` | `sp_jump_pos` | 11b | [0,2047] | TCON 4K linebuffer write special jump position. |
| `0x3C[12]` | `sp_jump_flag` | 1b | [0,1] | TCON 4K linebuffer write special jump flag selection. |
| `0x3C[15]` | `sp_jump_en` | 1b | [0,1] | TCON 4K linebuffer write special jump function. 1'b0 : Disable 1'b1 : Enable |
| `0x3D[10:0]` | `sp_jump_dest_addr` | 11b | [0,2047] | TCON 4K linebuffer write special jump destinaion address. |
| `0x3D[12]` | `sp_jump_dest_flag` | 1b | [0,1] | TCON 4K linebuffer write special jump destinaion flag |
| `0x78[1]` | `Change SpatialOD path` | 1b | [0,1] | change to the path through SpatialOD |
## Bank `0x3031` — TCBK1 (137 fields)

> **Hardware Domain**: TCON raster totals (`HTotal`/`VTotal`), P2P protocol framing, polarity inversion, and timing counters.
> **Dump Command**: `echo Dump,0x3031 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x01[12:0]` | `vmdest` | 13b | [0,8191] | regenerate VMDEST start point |
| `0x02[12:0]` | `hmdest` | 13b | [0,8191] | regenerate 1st HMDEST start point. |
| `0x03[12:0]` | `hmdest2` | 13b | [0,8191] | regenerate 2st HMDEST start point. Its setting value should follow the below rule. DRD case: HMDEST2 - HMDEST == htotal/2. TRD case: HMDEST2 - HMDEST == htotal/3. Others: HMDEST2 == HMDEST. |
| `0x04[12:0]` | `hmdest3` | 13b | [0,8191] | regenerate 3st HMDEST start point. Its setting value should follow the below rule. TRD case: HMDEST3 - HMDEST2 == htotal/3. Others: HMDEST3 == HMDEST. |
| `0x05[12:0]` | `hmdeact` | 13b | [0,8191] | regenerate HMDE DE width. DRD case: HMDEACT == (Horizontal_display_resolution)/2. TRD case: HMDEACT == (Horizontal_display_resolution)/3. Others: HMDEACT == (Horizontal_display_resolution). |
| `0x06[7:0]` | `hspre` | 8b | [0,255] | Horizontal sync offset before HMDEST by pixel unit. |
| `0x07[1:0]` | `lb_byte_swap` | 2b | [0,3] | LB read byte ml swap. (Byte5~Byte0 swap) Bit[0]: for line buffer 0 (L-channel). Bit[1]: for line buffer 1 (R-channel). |
| `0x07[3:2]` | `lb_bank_swap` | 2b | [0,3] | LB read bank swap. (High-bank (Bit[35:18]) and Low-bank (Bit[17:0]) swap) Bit[0]: for line buffer 0 (L-channel). Bit[1]: for line buffer 1 (R-channel). |
| `0x07[5]` | `wr_a1` | 1b | [0,1] | LB write cycle add 1 when write finish |
| `0x07[7:6]` | `rd_inv` | 2b | [0,3] | LB read address reverse enable. |
| `0x07[11:8]` | `otype_sel` | 4b | [0,15] | Output data type select [0] : Normal - no-LB [1] : 1G output LB [2] : 2G output LB (DRD) [3] : 3G output LB (TRD) |
| `0x07[14:12]` | `byte_shift` | 3b | [0,7] | LB output data byte shift number |
| `0x07[15] + 0x6F[15] + 0x6F[14] + 0x6F[13]` | `cout_type` | 4b | [0,15] | Output single/dual mode select. 1: single mode. 0: dual mode. |
| `0x08[10:0]` | `bank_len` | 11b | [0,2047] | LB read bank offset |
| `0x09[10:0]` | `raddr_offset` | 11b | [0,2047] | LB read line address offset |
| `0x0A[8:0]` | `lb_pair_swap_f` | 9b | [0,511] | First bank LB read byte even/odd swap. Bit[0]: for Byte1 and Byte0 swap. Bit[1]: for Byte3 and Byte2 swap. Bit[2]: for Byte5 and Byte4 swap. Bit[8:3]: Reserved. |
| `0x0B[8:0]` | `lb_pair_swap_s` | 9b | [0,511] | Second bank LB read byte even/odd swap. Bit[0]: for Byte1 and Byte0 swap. Bit[1]: for Byte3 and Byte2 swap. Bit[2]: for Byte5 and Byte4 swap. Bit[8:3]: Reserved. |
| `0x0C[7:0]` | `lb_gray_level` | 8b | [0,255] | Force line buffer output value in vertical blanking. Only active with LB_GRAY_EN=1. |
| `0x0C[15]` | `lb_gray_en` | 1b | [0,1] | Enable line buffer control force value which is determined by register LB_GRAY_LEVEL in vertical blanking. |
| `0x0D[4:0]` | `lb_rd_dly` | 5b | [0,31] | LB read delay to match reg_de_delay |
| `0x0D[5]` | `hs_mask_inv` | 1b | [0,1] | invert hsync mask |
| `0x0D[6]` | `hs_mask_en` | 1b | [0,1] | enable hsync mask 1 in 2 |
| `0x0D[7]` | `mini_type_sel` | 1b | [0,1] | ready frame counter for display. |
| `0x0D[8]` | `channel_max_3` | 1b | [0,1] | LB read delay to match reg_de_delay |
| `0x0D[9]` | `lr_swap` | 1b | [0,1] | left/right swap //no used |
| `0x0D[10]` | `byte_shift_force` | 1b | [0,1] | Force both byte shift in LB write for First and Second bank. Byte shift number is determined by register BYTE_SHIFT. |
| `0x0D[11]` | `lb_de_blank_en` | 1b | [0,1] | Enable line buffer de toggle in vblanking |
| `0x0D[15:12]` | `lb_sram_ctrl` | 4b | [0,15] | line buffer sram control //no used |
| `0x0E[11:0]` | `fifo_de_len` | 12b | [0,4095] | fifo data valid length |
| `0x0E[15:12]` | `rdy_fcnt` | 4b | [0,15] | ready frame counter for display. |
| `0x0F[3:0]` | `mini_dm_sel` | 4b | [0,15] | mini-LVDS reset pulse insert delay select |
| `0x0F[5]` | `rst_on_dest` | 1b | [0,1] | mini-LVDS reset pulse insert delay select. The delay unit is Mini-FIFO clock. Only active with MINI_DM_EN=1. |
| `0x0F[6]` | `cont_de_sel` | 1b | [0,1] | 1: select continue de as hmde |
| `0x0F[7]` | `odata_sth_sel` | 1b | [0,1] | Select STH signal for Mini-LVDS reset pulse of ODATA. 0: GPO8. 1: GPO6. |
| `0x0F[10:8]` | `channel_max` | 3b | [0,7] | Channel number of miniLVDS |
| `0x0F[11]` | `no_signal_en` | 1b | [0,1] | enable no-signal sram mask |
| `0x0F[12]` | `mini_dm_en` | 1b | [0,1] | 1: Enable mini-LVDS reset pulse insert delay, use STH to control reset pulse |
| `0x0F[13]` | `tp_rst_en` | 1b | [0,1] | 1: Using signal TP(SOE) rising edge to reset mini-fifo DE |
| `0x0F[14]` | `bit_flag` | 1b | 1: 8bit mode; 0: 6bit mode | Mini-LVDS bit flag. 1:8bit mode 0:6bit mode |
| `0x0F[15]` | `minilvds_en` | 1b | [0,1] | 1: Mini-LVDS enable. |
| `0x10[11:0]` | `tmini_rst_on` | 12b | [0,4095] | LSB bit of timing tp1(SOE) to reset on |
| `0x11[0]` | `hcnt_reset_sel` | 1b | [0,1] | TCON h counter reset by 1:vop2_hs 0:tcon_tgen_hs |
| `0x11[1]` | `vcnt_reset_sel` | 1b | [0,1] | TCON v counter reset by 1:vop2_vs 0:tcon_tgen_vs |
| `0x11[2]` | `en_fcnt` | 1b | [0,1] | enable frame counter |
| `0x11[3]` | `drev` | 1b | [0,1] | RSDS output data inverse |
| `0x11[4]` | `ivmd_en` | 1b | [0,1] | blanking data set enable. |
| `0x11[5]` | `ivmd` | 1b | [0,1] | blanking data set value. Only active with IVMD_EN=1. |
| `0x11[6]` | `swap_channel_l` | 1b | [0,1] | miniLVDS L channel swap. (CH5~CH0 --> CH0~CH5) |
| `0x11[7]` | `swap_channel_r` | 1b | [0,1] | miniLVDS R channel swap. (CH5~CH0 --> CH0~CH5) |
| `0x11[8]` | `rsds_gck_swap_f` | 1b | [0,1] | swap rsds g and clk for L-channel. |
| `0x11[9]` | `rsds_gck_swap_s` | 1b | [0,1] | swap rsds g and clk for R-channel. |
| `0x11[10]` | `pair_swap` | 1b | [0,1] | FIFO Output pair bit swap |
| `0x11[11]` | `bank_swap` | 1b | [0,1] | FIFO Output LR bank swap |
| `0x11[12]` | `swap_ml_f` | 1b | [0,1] | FIFO Output ML swap for L-channel. |
| `0x11[13]` | `swap_ml_s` | 1b | [0,1] | FIFO Output ML swap for R-channel. |
| `0x11[14]` | `6bit_l` | 1b | [0,1] | Align 6bit ML swap |
| `0x11[15]` | `6bit_r` | 1b | [0,1] | Align 6bit ML swap |
| `0x12[2:0]` | `lvd3_chassignl` | 3b | [0,7] | miniLVDS L channel3 data select. 0: Channel 3. 1: Channel 1. 2: Channel 2. 3: Channel 0. 4: Channel 4. Others: Channel 5. |
| `0x12[6:4]` | `lvd2_chassignl` | 3b | [0,7] | miniLVDS L channel2 data select. 0: Channel 2. 1: Channel 1. 2: Channel 0. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x12[10:8]` | `lvd1_chassignl` | 3b | [0,7] | miniLVDS L channel1 data select. 0: Channel 1. 1: Channel 0. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x12[14:12]` | `lvd0_chassignl` | 3b | [0,7] | miniLVDS L channel0 data select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x13[6:4]` | `ckdata_assignl` | 3b | [0,7] | miniLVDS L clock/data channel select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x13[10:8]` | `lvd5_chassignl` | 3b | [0,7] | miniLVDS L channel5 data select. 0: Channel 5. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 0. |
| `0x13[14:12]` | `lvd4_chassignl` | 3b | [0,7] | miniLVDS L channel4 data select. 0: Channel 4. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 0. Others: Channel 5. |
| `0x14[2:0]` | `lvd3_chassignr` | 3b | [0,7] | miniLVDS R channel3 data select. 0: Channel 3. 1: Channel 1. 2: Channel 2. 3: Channel 0. 4: Channel 4. Others: Channel 5. |
| `0x14[6:4]` | `lvd2_chassignr` | 3b | [0,7] | miniLVDS R channel2 data select. 0: Channel 2. 1: Channel 1. 2: Channel 0. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x14[10:8]` | `lvd1_chassignr` | 3b | [0,7] | miniLVDS R channel1 data select. 0: Channel 1. 1: Channel 0. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x14[14:12]` | `lvd0_chassignr` | 3b | [0,7] | miniLVDS R channel0 data select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x15[6:4]` | `ckdata_assignr` | 3b | [0,7] | miniLVDS R clock/data channel select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. |
| `0x15[10:8]` | `lvd5_chassignr` | 3b | [0,7] | miniLVDS R channel5 data select. 0: Channel 5. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 0. |
| `0x15[14:12]` | `lvd4_chassignr` | 3b | [0,7] | miniLVDS R channel4 data select. 0: Channel 4. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 0. Others: Channel 5. |
| `0x16[7:4] + 0x16[11:8] + 0x16[15:12]` | `DataMapping1` | 12b | [0,4095] | Source data mapping B channel select for pixel1. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. |
| `0x17[11:8] + 0x17[15:12] + 0x16[3:0]` | `DataMapping2` | 12b | [0,4095] | Source data mapping B channel select for pixel2. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. |
| `0x18[3:0] + 0x18[7:4] + 0x18[11:8]` | `DataMapping4` | 12b | [0,4095] | Source data mapping B channel select for pixel4. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. |
| `0x18[15:12] + 0x17[3:0] + 0x17[7:4]` | `DataMapping3` | 12b | [0,4095] | Source data mapping B channel select for pixel3. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. |
| `0x19[7:4] + 0x19[11:8] + 0x19[15:12]` | `DataMapping5` | 12b | [0,4095] | Source data mapping B channel select for pixel5. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. |
| `0x1A[11:8] + 0x1A[15:12] + 0x19[3:0]` | `DataMapping6` | 12b | [0,4095] | Source data mapping B channel select for pixel6. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. |
| `0x1B[3:0] + 0x1B[7:4] + 0x1B[11:8]` | `DataMapping8` | 12b | [0,4095] | Source data mapping B channel select for pixel8. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. |
| `0x1B[15:12] + 0x1A[3:0] + 0x1A[7:4]` | `DataMapping7` | 12b | [0,4095] | Source data mapping B channel select for pixel7. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. |
| `0x1C[6:0]` | `mini_1_bitmap` | 7b | [0,127] | Port1 channel test mode bitmap for mini lvds |
| `0x1C[13:7]` | `mini_2_bitmap` | 7b | [0,127] | Port2 channel test mode bitmap for mini lvds |
| `0x1C[14]` | `dsel_swap` | 1b | [0,1] | data select swapping |
| `0x1C[15]` | `dsel_dmy` | 1b | [0,1] | Data mapping input fifo dummy data insert enable |
| `0x1D[7:0]` | `dsel_pix` | 8b | [0,255] | G1G2 data frame select control, 8 frame 0:A 1:B |
| `0x1D[15:8]` | `dsel_dmy_level` | 8b | [0,255] | Data mapping input fifo dummy data insert value |
| `0x1E[7:0]` | `dummy_line_va` | 8b | [0,255] | dummy line value |
| `0x1E[9:8]` | `dummy_line_tail` | 2b | [0,3] | dummy line number at tail |
| `0x1E[11:10]` | `dummy_line_head` | 2b | [0,3] | dummy line number at head |
| `0x1E[12]` | `ow_dual_val` | 1b | [0,1] | over write dualmode value |
| `0x1E[13]` | `ow_dual_en` | 1b | [0,1] | over write dualmode enable |
| `0x1E[14]` | `all_blk_dummy` | 1b | [0,1] | v blank all dummy enable. Please set CONT_DE_SEL=1 before enable this function. |
| `0x1E[15]` | `dummy_line_en` | 1b | [0,1] | enable dummy line |
| `0x1F[12:0]` | `vmdeend` | 13b | [0,8191] | delay for timing adjust in v-reset. (unit: Hsync) |
| `0x1F[14:13]` | `mini_test_data` | 2b | [0,3] | Test mode data for mini lvds |
| `0x1F[15]` | `mini_test_en` | 1b | [0,1] | Test data mode enable |
| `0x20[12:0]` | `vcnt_delay` | 13b | [0,8191] | delay for timing adjust in h-reset. (unit: odclk) |
| `0x20[13]` | `mini_prbs7_2bit_en` | 1b | [0,1] | Prbs7 test mode enable for mini lvds |
| `0x21[12:0]` | `hcnt_delay` | 13b | [0,8191] | delay for timing adjust in h-reset |
| `0x22[12:0]` | `vtotal_odd` | 13b | [0,8191] | vtotal value of odd field |
| `0x23[12:0]` | `vtotal_even` | 13b | [0,8191] | vtotal value of even field |
| `0x24[12:0]` | `htotal_odd` | 13b | [0,8191] | htotal value of odd field |
| `0x25[12:0]` | `htotal_even` | 13b | [0,8191] | htotal value of even field |
| `0x26[12:0]` | `htt` | 13b | [0,8191] | htotal value setting for h blank value auto set |
| `0x26[13]` | `en_hblk` | 1b | [0,1] | enable hblk to delay GPO |
| `0x26[14]` | `use_htt_hblk` | 1b | [0,1] | use htt to set h blank value |
| `0x26[15]` | `use_auto_htt` | 1b | [0,1] | use auto htt to set h blank value |
| `0x27[3:0]` | `lb_bist_fail` | 4b | [0,15] | line buffer bist fail flag |
| `0x27[4]` | `sram_usage` | 1b | 0: TCON; 1: MFT | line buffer usage 0:TCON 1:MFT |
| `0x27[15:8]` | `lb_rd_dummy` | 8b | [0,255] | lb read dummy |
| `0x28[11:0]` | `2nd_hst` | 12b | [0,4095] | 2nd hst position |
| `0x28[14:12]` | `bit_ptr_set` | 3b | [0,7] | set fifo read bit pointer |
| `0x29[11:0]` | `insert_dummy_pt` | 12b | [0,4095] | single pixel insert point |
| `0x29[13:12]` | `en_dummy_mux` | 2b | [0,3] | enable dummy pixel number |
| `0x29[15]` | `en_dummy_insert` | 1b | [0,1] | enable dummy pixel insert |
| `0x2A[11:0]` | `2hact_hst` | 12b | [0,4095] | 2nd hact position |
| `0x45[15:0]` | `odata_dummy0` | 16b | [0x0,0xFFFF] | dummy registers |
| `0x46[15:0]` | `odata_dummy1` | 16b | [0x0,0xFFFF] | dummy registers |
| `0x47[7:0]` | `dummy_code3` | 8b | [0,255] | dummy code3 |
| `0x47[15:8]` | `dummy_code2` | 8b | [0,255] | dummy code2 |
| `0x48[15:8]` | `dummy_code5` | 8b | [0,255] | dummy code5 |
| `0x69[10:0]` | `bank_len2` | 11b | [0,2047] | LB read bank offset2 |
| `0x6A[10:0]` | `bank_len3` | 11b | [0,2047] | LB read bank offset3 |
| `0x6B[10:0]` | `bank_len4` | 11b | [0,2047] | LB read bank offset4 |
| `0x6C[10:0]` | `bank_len5` | 11b | [0,2047] | LB read bank offset5 |
| `0x6D[10:0]` | `bank_len6` | 11b | [0,2047] | LB read bank offset6 |
| `0x6E[10:0]` | `bank_len7` | 11b | [0,2047] | LB read bank offset7 |
| `0x70[7:0]` | `mini_rst_en` | 8b | [0,255] | enable minilvds reset enable on pairs |
| `0x71[11:0]` | `mlt_on` | 12b | [0,4095] | mlt on timing |
| `0x71[15:12]` | `mlt_off` | 4b | [0,15] | mlt length |
| `0x72[13:12]` | `cs_en` | 2b | [0,3] | enable cs on data pair 3 or 4 bit0: on pair3 bit1: on pair4 |
| `0x72[14]` | `pol_en` | 1b | [0,1] | enable pol on data pair 2 |
| `0x72[15]` | `mlt_en` | 1b | [0,1] | enable mlt on data pair 1 |
| `0x78[15:0]` | `reg_pol_inv` | 16b | [0x0,0xFFFF] | — |
| `0x79[15:0]` | `reg_pol2_inv` | 16b | [0x0,0xFFFF] | — |
| `0x7D[1]` | `trd_2ch_modify_en` | 1b | [0,1] | TRD 2ch modify enable |
| `0x7E[15:0]` | `dummy0` | 16b | [0x0,0xFFFF] | dummy register0 |
| `0x7F[15:0]` | `dummy1` | 16b | [0x0,0xFFFF] | dummy register1 |
## Bank `0x3038` — TCBK8 (55 fields)

> **Hardware Domain**: Global GPO clock/sync selection, output enables, failsafe no-signal gating, per-channel pixel region masks (`0x20..0x3F`), VSync double-buffer enable (`0x56`), and per-channel atomic VSync latch (`0x59`).
> **Dump Command**: `echo Dump,0x3038 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x20[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x21[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x22[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x23[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x24[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x25[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x26[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x27[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x28[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x29[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x2A[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x2B[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x2C[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x2D[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x2E[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x2F[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x30[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x31[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x32[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x33[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x34[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x35[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x36[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x37[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x38[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x39[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x3A[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x3B[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x3C[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x3D[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x3E[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point |
| `0x3F[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point |
| `0x50[0]` | `gpo_ps_fcnt_rst` | 1b | [0,1] | Global frame cnt reset for Power Sequence Control |
| `ch0: 0x50[1:1]; rd: 0x50[1:1]; wr: 0x50[1:1]; wtg: 0x50[1:1]` | `gpo_sw_para_update` | 1b | [0,1] | During SW setting GPO parameter, need set Low this bit to disable New parameter update |
| `0x50[1]` | `gpo_sw_para_update_0` | 1b | [0,1] | During SW setting GPO parameter, need set Low this bit to disable New parameter update |
| `0x50[2]` | `gpo_repeat_fcnt_clr` | 1b | [0,1] | GPOn Frame_repeat cnt clear by sw setting 0->1->0; function mask by reg_gpo_repeat_fcnt_clr_mask |
| `0x50[3]` | `gpo_reference_sync_sel` | 1b | 0: 4K.TCON V/Hsync output; 1: MFT V/Hsync output | 0: 4K.TCON V/Hsync output 1:MFT V/Hsync output |
| `0x50[4]` | `gpo_zone_clk_sel` | 1b | 0: odclk; 1: Xtal clk | GPOn zone delay function clock select, 0:odclk 1:Xtal clk |
| `0x50[8:5]` | `gpo_bitmap` | 4b | [0x0,0xF] | GPO output channel select for SFC function |
| `0x51[15:0]` | `gpo_clk_sel` | 16b | [0x0,0xFFFF] | GPOn clock select, 0:odclk 1:Xtal clk |
| `0x52[15:0]` | `gpo_no_signal_gated_sel` | 16b | [0x0,0xFFFF] | no signal gated by 0:line 1:frame |
| `0x53[15:0]` | `gpo_no_signal_gated_val` | 16b | [0x0,0xFFFF] | no signal gated value |
| `0x54[15:0]` | `gpo_oen` | 16b | [0x0,0xFFFF] | GPOn OEN |
| `0x55[15:0]` | `gpo_bypass_en` | 16b | [0x0,0xFFFF] | Bypass mode, 0: GPO out 1: External signal bypass out |
| `0x56[15:0]` | `gpo_vdb_en` | 16b | [0x0,0xFFFF] | GPOn double buffer by Vsync Enable, |
| `0x57[15:0]` | `gpo_repeat_fcnt_clr_mask` | 16b | [0x0,0xFFFF] | 0: fcnt clr by reg_gpo_repeat_fcnt_clr 1:bypass reg_gpo_repeat_fcnt_clr |
| `0x58[15:0]` | `gpo_no_signal_auto_gated` | 16b | [0x0,0xFFFF] | Auto gated GPO output when no_signal case; 1:auto gated EN 0:ignore no_signal |
| `0x59[15:0]` | `gpo_sw_para_update_each` | 16b | [0x0,0xFFFF] | During SW setting GPOn parameter, need set Low this bit to disable New parameter update hint: each bit control each-GPOn |
| `0x5A[15:0]` | `gpo_sec_toggle_en (ex: BOE 28s toggle use case)` | 16b | [0x0,0xFFFF] | bitmap for each GPOn, to replace GPOn_SEL by sec flag toggle (ex: BOE 28s toggle use case) |
| `0x5B[15:0]` | `gpo_sec_toggle_th` | 16b | [0x0,0xFFFF] | toggle flag change event by threshold value (unit: Vsync) |
| `0x5C[0]` | `gpo_vdb_en_sec_toggle` | 1b | [0,1] | reg_gpo_sec_toggle_stop double buffer by Vsync Enable |
| `0x5C[1]` | `gpo_sec_toggle_stop` | 1b | [0,1] | toggle flag change double buffer by Vsync Enable |
| `0x5F[13:0]` | `gpo_cnt_read_rdata` | 14b | [0,16383] | read cnt status, |
| `0x5F[15:14]` | `gpo_cnt_read_sel` | 2b | [0,3] | read status select; [1] = 0: odclk, 1: Xtal clk [0] = 0: report pixel cnt, 1: repeat line cnt |
| `0x60[15:0]` | `gpo_ch_cken_bitmap` | 16b | [0x0,0xFFFF] | — |
## Bank `0x3039` — TCBK9 (192 fields)

> **Hardware Domain**: Per-channel GOA/GPO waveform timing tables for **GPO0–GPO7** (`0x10` words per channel: enable, power-seq, `FCNT`, `LCNT`, `PCNT`).
> **Dump Command**: `echo Dump,0x3039 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x00[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x00[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x00[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x00[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x01[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x01[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x01[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x02[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x03[11:8]` | `GPO0_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x03[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x03[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x03[14]` | `gpo0_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x04[15:0]` | `gpo0_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x05[12:0]` | `gpo0_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x06[13:0]` | `gpo0_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x07[15:0]` | `gpo0_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x08[12:0]` | `gpo0_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x09[13:0]` | `gpo0_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x0A[15:0]` | `gpo0_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x0B[12:0]` | `gpo0_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x0C[13:0]` | `gpo0_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x0D[15:0]` | `gpo0_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x0E[12:0]` | `gpo0_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x0F[13:0]` | `gpo0_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x10[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x10[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x10[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x10[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x11[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x11[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x11[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x12[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x13[11:8]` | `GPO1_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x13[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x13[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x13[14]` | `gpo1_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x14[15:0]` | `gpo1_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x15[12:0]` | `gpo1_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x16[13:0]` | `gpo1_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x17[15:0]` | `gpo1_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x18[12:0]` | `gpo1_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x19[13:0]` | `gpo1_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x1A[15:0]` | `gpo1_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x1B[12:0]` | `gpo1_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x1C[13:0]` | `gpo1_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x1D[15:0]` | `gpo1_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x1E[12:0]` | `gpo1_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x1F[13:0]` | `gpo1_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x20[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x20[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x20[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x20[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x21[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x21[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x21[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x22[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x23[11:8]` | `GPO2_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x23[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x23[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x23[14]` | `gpo2_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x24[15:0]` | `gpo2_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x25[12:0]` | `gpo2_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x26[13:0]` | `gpo2_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x27[15:0]` | `gpo2_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x28[12:0]` | `gpo2_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x29[13:0]` | `gpo2_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x2A[15:0]` | `gpo2_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x2B[12:0]` | `gpo2_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x2C[13:0]` | `gpo2_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x2D[15:0]` | `gpo2_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x2E[12:0]` | `gpo2_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x2F[13:0]` | `gpo2_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x30[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x30[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x30[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x30[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x31[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x31[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x31[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x32[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x33[11:8]` | `GPO3_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x33[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x33[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x33[14]` | `gpo3_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x34[15:0]` | `gpo3_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x35[12:0]` | `gpo3_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x36[13:0]` | `gpo3_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x37[15:0]` | `gpo3_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x38[12:0]` | `gpo3_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x39[13:0]` | `gpo3_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x3A[15:0]` | `gpo3_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x3B[12:0]` | `gpo3_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x3C[13:0]` | `gpo3_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x3D[15:0]` | `gpo3_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x3E[12:0]` | `gpo3_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x3F[13:0]` | `gpo3_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x40[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x40[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x40[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x40[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x41[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x41[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x41[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x42[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x43[11:8]` | `GPO4_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x43[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x43[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x43[14]` | `gpo4_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x44[15:0]` | `gpo4_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x45[12:0]` | `gpo4_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x46[13:0]` | `gpo4_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x47[15:0]` | `gpo4_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x48[12:0]` | `gpo4_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x49[13:0]` | `gpo4_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x4A[15:0]` | `gpo4_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x4B[12:0]` | `gpo4_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x4C[13:0]` | `gpo4_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x4D[15:0]` | `gpo4_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x4E[12:0]` | `gpo4_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x4F[13:0]` | `gpo4_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x50[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x50[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x50[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x50[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x51[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x51[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x51[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x52[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x53[11:8]` | `GPO5_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x53[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x53[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x53[14]` | `gpo5_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x54[15:0]` | `gpo5_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x55[12:0]` | `gpo5_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x56[13:0]` | `gpo5_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x57[15:0]` | `gpo5_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x58[12:0]` | `gpo5_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x59[13:0]` | `gpo5_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x5A[15:0]` | `gpo5_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x5B[12:0]` | `gpo5_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x5C[13:0]` | `gpo5_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x5D[15:0]` | `gpo5_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x5E[12:0]` | `gpo5_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x5F[13:0]` | `gpo5_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x60[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x60[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x60[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x60[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x61[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x61[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x61[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x62[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x63[11:8]` | `GPO6_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x63[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x63[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x63[14]` | `gpo6_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x64[15:0]` | `gpo6_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x65[12:0]` | `gpo6_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x66[13:0]` | `gpo6_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x67[15:0]` | `gpo6_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x68[12:0]` | `gpo6_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x69[13:0]` | `gpo6_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x6A[15:0]` | `gpo6_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x6B[12:0]` | `gpo6_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x6C[13:0]` | `gpo6_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x6D[15:0]` | `gpo6_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x6E[12:0]` | `gpo6_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x6F[13:0]` | `gpo6_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x70[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x70[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x70[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x70[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x71[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x71[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x71[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x72[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x73[11:8]` | `GPO7_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x73[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x73[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x73[14]` | `gpo7_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x74[15:0]` | `gpo7_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x75[12:0]` | `gpo7_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x76[13:0]` | `gpo7_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x77[15:0]` | `gpo7_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x78[12:0]` | `gpo7_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x79[13:0]` | `gpo7_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x7A[15:0]` | `gpo7_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x7B[12:0]` | `gpo7_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x7C[13:0]` | `gpo7_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x7D[15:0]` | `gpo7_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x7E[12:0]` | `gpo7_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x7F[13:0]` | `gpo7_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
## Bank `0x303A` — TCBKA (192 fields)

> **Hardware Domain**: Per-channel GOA/GPO waveform timing tables for **GPO8–GPO15** (`0x10` words per channel: enable, power-seq, `FCNT`, `LCNT`, `PCNT`).
> **Dump Command**: `echo Dump,0x303a > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x00[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x00[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x00[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x00[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x01[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x01[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x01[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x02[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x03[11:8]` | `GPO8_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x03[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x03[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x03[14]` | `gpo8_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x04[15:0]` | `gpo8_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x05[12:0]` | `gpo8_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x06[13:0]` | `gpo8_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x07[15:0]` | `gpo8_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x08[12:0]` | `gpo8_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x09[13:0]` | `gpo8_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x0A[15:0]` | `gpo8_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x0B[12:0]` | `gpo8_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x0C[13:0]` | `gpo8_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x0D[15:0]` | `gpo8_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x0E[12:0]` | `gpo8_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x0F[13:0]` | `gpo8_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x10[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x10[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x10[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x10[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x11[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x11[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x11[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x12[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x13[11:8]` | `GPO9_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x13[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x13[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x13[14]` | `gpo9_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x14[15:0]` | `gpo9_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x15[12:0]` | `gpo9_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x16[13:0]` | `gpo9_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x17[15:0]` | `gpo9_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x18[12:0]` | `gpo9_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x19[13:0]` | `gpo9_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x1A[15:0]` | `gpo9_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x1B[12:0]` | `gpo9_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x1C[13:0]` | `gpo9_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x1D[15:0]` | `gpo9_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x1E[12:0]` | `gpo9_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x1F[13:0]` | `gpo9_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x20[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x20[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x20[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x20[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x21[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x21[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x21[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x22[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x23[11:8]` | `GPOA_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x23[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x23[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x23[14]` | `gpoa_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x24[15:0]` | `gpoa_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x25[12:0]` | `gpoa_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x26[13:0]` | `gpoa_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x27[15:0]` | `gpoa_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x28[12:0]` | `gpoa_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x29[13:0]` | `gpoa_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x2A[15:0]` | `gpoa_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x2B[12:0]` | `gpoa_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x2C[13:0]` | `gpoa_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x2D[15:0]` | `gpoa_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x2E[12:0]` | `gpoa_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x2F[13:0]` | `gpoa_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x30[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x30[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x30[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x30[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x31[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x31[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x31[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x32[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x33[11:8]` | `GPOB_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x33[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x33[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x33[14]` | `gpob_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x34[15:0]` | `gpob_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x35[12:0]` | `gpob_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x36[13:0]` | `gpob_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x37[15:0]` | `gpob_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x38[12:0]` | `gpob_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x39[13:0]` | `gpob_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x3A[15:0]` | `gpob_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x3B[12:0]` | `gpob_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x3C[13:0]` | `gpob_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x3D[15:0]` | `gpob_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x3E[12:0]` | `gpob_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x3F[13:0]` | `gpob_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x40[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x40[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x40[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x40[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x41[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x41[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x41[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x42[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x43[11:8]` | `GPOC_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x43[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x43[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x43[14]` | `gpoc_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x44[15:0]` | `gpoc_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x45[12:0]` | `gpoc_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x46[13:0]` | `gpoc_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x47[15:0]` | `gpoc_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x48[12:0]` | `gpoc_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x49[13:0]` | `gpoc_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x4A[15:0]` | `gpoc_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x4B[12:0]` | `gpoc_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x4C[13:0]` | `gpoc_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x4D[15:0]` | `gpoc_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x4E[12:0]` | `gpoc_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x4F[13:0]` | `gpoc_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x50[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x50[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x50[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x50[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x51[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x51[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x51[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x52[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x53[11:8]` | `GPOD_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x53[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x53[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x53[14]` | `gpod_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x54[15:0]` | `gpod_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x55[12:0]` | `gpod_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x56[13:0]` | `gpod_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x57[15:0]` | `gpod_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x58[12:0]` | `gpod_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x59[13:0]` | `gpod_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x5A[15:0]` | `gpod_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x5B[12:0]` | `gpod_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x5C[13:0]` | `gpod_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x5D[15:0]` | `gpod_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x5E[12:0]` | `gpod_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x5F[13:0]` | `gpod_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x60[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x60[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x60[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x60[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x61[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x61[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x61[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x62[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x63[11:8]` | `GPOE_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x63[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x63[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x63[14]` | `gpoe_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x64[15:0]` | `gpoe_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x65[12:0]` | `gpoe_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x66[13:0]` | `gpoe_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x67[15:0]` | `gpoe_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x68[12:0]` | `gpoe_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x69[13:0]` | `gpoe_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x6A[15:0]` | `gpoe_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x6B[12:0]` | `gpoe_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x6C[13:0]` | `gpoe_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x6D[15:0]` | `gpoe_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x6E[12:0]` | `gpoe_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x6F[13:0]` | `gpoe_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x70[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode |
| `0x70[11:8]` | `GPO_Combin_SEL` | 4b | [0,15] | Free select GPOx to execute logic function |
| `0x70[14:12]` | `Combin_Type_SEL` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA |
| `0x70[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame |
| `0x71[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point |
| `0x71[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value |
| `0x71[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable |
| `0x72[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point |
| `0x73[11:8]` | `GPOF_PS` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control |
| `0x73[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event |
| `0x73[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 |
| `0x73[14]` | `gpof_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse |
| `0x74[15:0]` | `gpof_entry0_cmd0_FCNT_______0` | 16b | [0x0,0xFFFF] | [15]Entry_EN [14]Triger_Value [7:0] Frame_cnt |
| `0x75[12:0]` | `gpof_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt |
| `0x76[13:0]` | `gpof_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt |
| `0x77[15:0]` | `gpof_entry1_cmd0_FCNT_______1` | 16b | [0x0,0xFFFF] | — |
| `0x78[12:0]` | `gpof_entry1_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x79[13:0]` | `gpof_entry1_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x7A[15:0]` | `gpof_entry2_cmd0_FCNT_______2` | 16b | [0x0,0xFFFF] | — |
| `0x7B[12:0]` | `gpof_entry2_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x7C[13:0]` | `gpof_entry2_cmd2_PCNT` | 14b | [0,16383] | — |
| `0x7D[15:0]` | `gpof_entry3_cmd0_FCNT_______3` | 16b | [0x0,0xFFFF] | — |
| `0x7E[12:0]` | `gpof_entry3_cmd1_LCNT` | 13b | [0,8191] | — |
| `0x7F[13:0]` | `gpof_entry3_cmd2_PCNT` | 14b | [0,16383] | — |
