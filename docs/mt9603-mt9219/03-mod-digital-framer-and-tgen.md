# MT9603 / MT9016 / MT9633 & MT9219 — MOD Digital Framer & Internal Timing Generator

Complete register definitions for the digital MOD output datapath (`MODD1 0x12422`) and internal timing/pattern generator (`MODV11 0x12427`). Notice `MODD1 0x02[1:0]` (`sram_usage`) selects between `FHD_TCON` (2K) and `UHD_TCON` (4K) using the exact same hardware block.

## Bank `0x12422` — MODD1 (113 fields)

> **Hardware Domain**: Digital MOD core: internal TGEN enable, line SRAM allocation (`FHD_TCON` / `UHD_TCON` / `MFT`), channel free-swap, pixel rework, P/N swap, data delay, indirect coarse word skew, PRBS, and serializer controls.
> **Dump Command**: `echo Dump,0x12422 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[0]` | `sw_rst` | 1b | [0,1] | software reset | 2K/4K |
| `0x00[11:8]` | `info2pwm_sel` | 4b | [0,15] | sel of the observed level to PWM for debug 0 : MOD input 1 : After MFT 2 : Before Vby1_V 3 : Before Vby1_O | 2K/4K |
| `0x00[12]` | `pwm_src_sel` | 1b | [0,1] | PWM input vsync/hsync select 0: MOD input 1: MFT output | 2K/4K |
| `0x00[15]` | `v2_sel` | 1b | [0,1] | video2 select 0:video2 1:video1 | 2K/4K |
| `0x01[2:0]` | `debug_out_sel` | 3b | [0,7] | select debug output from MFT/MOD/TC (debug sel) | 2K/4K |
| `0x01[6:4]` | `mod_debug_out_sel` | 3b | [0,3] | select debug output of MOD_TOP (mod debug sel) | 2K/4K |
| `0x01[8]` | `inv_3d_flag_osd` | 1b | [0,1] | inverse 3D flag of OSD | 2K/4K |
| `0x07[7:0]` | `ttl_clk_bitmap` | 8b | [0,1] | ttl clk bit map | 2K/4K |
| `0x07[10:8]` | `ttl_clk_wrap` | 3b | [0,1] | ttl clk bit wrap | 2K/4K |
| `0x07[15]` | `ckpol` | 1b | [0,1] | ttl clk pol | 2K/4K |
| `0x08[2:0]` | `channel_sel` | 3b | [0,7] | CRC testing channel selection | 2K/4K |
| `0x08[3]` | `crc_en` | 1b | [0,1] | CRC testing enable | 2K/4K |
| `0x08[4]` | `crc_clr` | 1b | [0,1] | CRC testing clear | 2K/4K |
| `0x08[7]` | `crc_error` | 1b | [0,1] | CRC testing error | 2K/4K |
| `0x09[15:0]` | `crc_out` | 16b | [0x0,0xFFFF] | CRC testing result | 2K/4K |
| `0x10[5:0]` | `free_ch0_swap` | 6b | [0,63] | channel 0 free swap | 2K/4K |
| `0x10[13:8]` | `free_ch1_swap` | 6b | [0,63] | channel 1 free swap | 2K/4K |
| `0x11[5:0]` | `free_ch2_swap` | 6b | [0,63] | channel 2 free swap | 2K/4K |
| `0x11[13:8]` | `free_ch3_swap` | 6b | [0,63] | channel 3 free swap | 2K/4K |
| `0x12[5:0]` | `free_ch4_swap` | 6b | [0,63] | channel 4 free swap | 2K/4K |
| `0x12[13:8]` | `free_ch5_swap` | 6b | [0,63] | channel 5 free swap | 2K/4K |
| `0x13[5:0]` | `free_ch6_swap` | 6b | [0,63] | channel 6 free swap | 2K/4K |
| `0x13[13:8]` | `free_ch7_swap` | 6b | [0,63] | channel 7 free swap | 2K/4K |
| `0x14[5:0]` | `free_ch8_swap` | 6b | [0,63] | channel 8 free swap | 2K/4K |
| `0x14[13:8]` | `free_ch9_swap` | 6b | [0,63] | channel 9 free swap | 2K/4K |
| `0x15[5:0]` | `free_ch10_swap` | 6b | [0,63] | channel 10 free swap | 2K/4K |
| `0x15[13:8]` | `free_ch11_swap` | 6b | [0,63] | channel 11 free swap | 2K/4K |
| `0x16[5:0]` | `free_ch12_swap` | 6b | [0,63] | channel 12 free swap | 2K/4K |
| `0x16[13:8]` | `free_ch13_swap` | 6b | [0,63] | channel 13 free swap | 2K/4K |
| `0x17[5:0]` | `free_ch14_swap` | 6b | [0,63] | channel 14 free swap | 2K/4K |
| `0x17[13:8]` | `free_ch15_swap` | 6b | [0,63] | channel 15 free swap | 2K/4K |
| `0x30[3:0]` | `datax_sel` | 4b | 0: LVDS; 1: 32V8O; 2: 16V16V8O; 3: 64V; 4: 8V4O; 5: EPI; 6: CMPI; 7: ISP; 8: USI-T; 9: CHPI; 10: Mini | digital serializer source mux | 2K/4K |
| `0x38[0]` | `lvds_testermd` | 1b | [0,1] | LVDS_TESTERMD | 2K/4K |
| `0x38[1]` | `fpga_od_lvds` | 1b | [0,1] | 0 : LVDS normal mode 1 : FPGA TEST : tcon_wdata process by line-od --> LVDS | 2K/4K |
| `0x38[3:2]` | `ti_bitmode` | 2b | [0,3] | TI bitmode; 0x: 10-bit 10: 8-bit 11: 6-bit | 2K/4K |
| `0x38[4]` | `pdp_mask_en` | 1b | [0,1] | PDP_MASK_EN DE channel A | 2K/4K |
| `0x38[5]` | `pdp_mask_set` | 1b | [0,1] | PDP_MASK_SET DE channel A | 2K/4K |
| `0x38[6]` | `pdp_ch3_en` | 1b | [0,1] | PDP_CH3_EN channel A | 2K/4K |
| `0x38[7]` | `pdp_ch3_set` | 1b | [0,1] | PDP_CH3_SET channel A | 2K/4K |
| `0x38[8]` | `pdp_ch4_en` | 1b | [0,1] | PDP_CH4_EN channel A | 2K/4K |
| `0x38[9]` | `pdp_ch4_set` | 1b | [0,1] | PDP_CH4_SET for channel A | 2K/4K |
| `0x38[10]` | `pa_swap` | 1b | [0,1] | pair swap for each channel | 2K/4K |
| `0x38[11]` | `ch_polarity` | 1b | [0,1] | channel polarity p/n swap for LVDS pair | 2K/4K |
| `0x38[12]` | `lvds_plasma` | 1b | [0,1] | LVDS_PLASMA for Channel A | 2K/4K |
| `0x38[13]` | `pdp_10bit` | 1b | [0,1] | PDP_10BIT for pair swap with reg_ch_swap | 2K/4K |
| `0x38[14]` | `lvds_ti` | 1b | [0,1] | LVDS_TI 0: JEIDA mode 1: VESA mode with reg_ti_bitmode | 2K/4K |
| `0x38[15]` | `rsclk_testmd` | 1b | [0,1] | RSCLK_TESTMD | 2K/4K |
| `0x39[7:0]` | `tester_pix` | 8b | [0,255] | analog testpix output | 2K/4K |
| `0x39[11:8]` | `test_ch` | 4b | [0,1] | test channel | 2K/4K |
| `0x39[12]` | `3d_ch4_en_b` | 1b | [0,1] | enable 3d flag on LVDS channel B pair 4 | 2K/4K |
| `0x39[13]` | `3d_ch3_en_b` | 1b | [0,1] | enable 3d flag on LVDS channel B pair 3 | 2K/4K |
| `0x39[14]` | `3d_ch4_en_a` | 1b | [0,1] | enable 3d flag on LVDS channel A pair 4 | 2K/4K |
| `0x39[15]` | `3d_ch3_en_a` | 1b | [0,1] | enable 3d flag on LVDS channel A pair 3 | 2K/4K |
| `0x50[0]` | `seri_enable_v1` | 1b | [0,1] | enable serializer function video1 | 2K/4K |
| `0x50[1]` | `seri_enable_v2` | 1b | [0,1] | enable serializer function video2 | 2K/4K |
| `0x50[2]` | `seri_enable_osd` | 1b | [0,1] | enable serializer function osd | 2K/4K |
| `0x50[4]` | `seri_auto_fix_v1` | 1b | [0,1] | enable video1 serializer auto fix read/write point mis-balance | 2K/4K |
| `0x50[5]` | `seri_auto_fix_v2` | 1b | [0,1] | enable video2 serializer auto fix read/write point mis-balance | 2K/4K |
| `0x50[6]` | `seri_auto_fix_osd` | 1b | [0,1] | enable osd serializer auto fix read/write point mis-balance | 2K/4K |
| `0x50[8]` | `v1_fix_cnt_clr` | 1b | [0,1] | video1 fix counter clear | 2K/4K |
| `0x50[9]` | `v2_fix_cnt_clr` | 1b | [0,1] | video2 fix counter clear | 2K/4K |
| `0x50[10]` | `osd_fix_cnt_clr` | 1b | [0,1] | osd fix counter clear | 2K/4K |
| `0x50[12]` | `dbg_status_sel` | 1b | [0,1] | select debug status, read status from reg_dbg_status[15:0] 0: auto fix cnt 1: point diff value | 2K/4K |
| `0x51[0]` | `seri_v2_mode` | 1b | [0,1] | for Video2, switch channel 16~31 as Video2 path | 2K/4K |
| `0x51[1]` | `seri_osd_mode` | 1b | [0,1] | for OSD, switch channel 32~29 as OSD path | 2K/4K |
| `0x51[15]` | `seri_test_en` | 1b | [0,1] | serializer test enable | 2K/4K |
| `0x52[15:0] + 0x53[15:0]` | `seri_test_data` | 32b | [0x0,0xFFFFFFFF] | test pixel extension for 16bit serializer | 2K/4K |
| `0x54[3:0]` | `v1_sw_rptr_fix_lo_th` | 4b | [0,15] | Video1 sw mode to decision read pointer low boundary | 2K/4K |
| `0x54[7:4]` | `v1_sw_rptr_fix_hi_th` | 4b | [0,15] | Video1 sw mode to decision read pointer hi boundary | 2K/4K |
| `0x54[11:8]` | `v1_sw_rptr_fix_ini` | 4b | [0,15] | Video1 sw mode to decision read point initial value | 2K/4K |
| `0x54[13:12]` | `v1_sw_wptr_check` | 2b | [0,3] | Video1 sw mode to decision write point check point | 2K/4K |
| `ch0: 0x54[14:14]; rd: 0x54[14:14]; wr: 0x54[14:14]; wtg: 0x54[14:14]` | `v1_sw_force_fix_trig` | 1b | [0,1] | Video1 force fix trig 0->1->0 | 2K/4K |
| `0x54[15]` | `v1_sw_rptr_fix_en` | 1b | [0,1] | Video1 pointer fix by sw mode enable | 2K/4K |
| `0x55[3:0]` | `v2_sw_rptr_fix_lo_th` | 4b | [0,15] | Video2 sw mode to decision read pointer low boundary | 2K/4K |
| `0x55[7:4]` | `v2_sw_rptr_fix_hi_th` | 4b | [0,15] | Video2 sw mode to decision read pointer hi boundary | 2K/4K |
| `0x55[11:8]` | `v2_sw_rptr_fix_ini` | 4b | [0,15] | Video2 sw mode to decision read point initial value | 2K/4K |
| `0x55[13:12]` | `v2_sw_wptr_check` | 2b | [0,3] | Video2 sw mode to decision write point check point | 2K/4K |
| `ch0: 0x55[14:14]; rd: 0x55[14:14]; wr: 0x55[14:14]; wtg: 0x55[14:14]` | `v2_sw_force_fix_trig` | 1b | [0,1] | Video2 force fix trig 0->1->0 | 2K/4K |
| `0x55[15]` | `v2_sw_rptr_fix_en` | 1b | [0,1] | Video2 pointer fix by sw mode enable | 2K/4K |
| `0x56[3:0]` | `osd_sw_rptr_fix_lo_th` | 4b | [0,15] | OSD sw mode to decision read pointer low boundary | 2K/4K |
| `0x56[7:4]` | `osd_sw_rptr_fix_hi_th` | 4b | [0,15] | OSD sw mode to decision read pointer hi boundary | 2K/4K |
| `0x56[11:8]` | `osd_sw_rptr_fix_ini` | 4b | [0,15] | OSD sw mode to decision read point initial value | 2K/4K |
| `0x56[13:12]` | `osd_sw_wptr_check` | 2b | [0,3] | OSD sw mode to decision write point check point | 2K/4K |
| `0x56[14]` | `osd_sw_force_fix_trig` | 1b | [0,1] | OSD force fix trig 0->1->0 | 2K/4K |
| `0x56[15]` | `osd_sw_rptr_fix_en` | 1b | [0,1] | OSD pointer fix by sw mode enable | 2K/4K |
| `0x57[3:0]` | `seri_format_v1` | 4b | 0: LVDS; 1: Vx1-40bit; 2: Vx1-30bit; 3: Vx1-50bit; 4: miniLVDS; 5: CMPI-10bit; 6: EPI-10bit(case1); 7: EPI-8bit; 8: EPI-10bit(case2); 9: CMPI-8bit; 10: USI-T; 11: ISP; 12: CHPI | Video1 serializer format | 2K/4K |
| `0x57[7:4]` | `seri_format_v2` | 4b | [0,15] | Video2 serializer format ( only for M6 chip) | 2K/4K |
| `0x57[11:8]` | `seri_format_OSD` | 4b | [0,15] | OSD serializer format | 2K/4K |
| `0x58[15:0]` | `dbg_v1_status` | 16b | [0x0,0xFFFF] | debug status reort | 2K/4K |
| `0x59[15:0]` | `dbg_v2_status` | 16b | [0x0,0xFFFF] | debug status reort | 2K/4K |
| `0x5A[15:0]` | `dbg_osd_status` | 16b | [0x0,0xFFFF] | debug status reort | 2K/4K |
| `0x68[1:0]` | `sram_usage` | 2b | 0: FHD_TCON; 1: UHD_TCON; 2: MFT | select sram usage sel 0: FHD_TCON 1: UHD_TCON 2: MFT | 2K/4K |
| `0x68[4]` | `pad_lock_by_line` | 1b | 0: Old mode (directly) (default); 1: New mode (sample by hsync) | 0 : PAD_LOCK directly 1 : Lock sample by Hsync | 2K/4K |
| `0x68[8]` | `ext_pad_oen` | 1b | [0,1] | PAD OEN control for SFC/LOCK...etc | 2K/4K |
| `0x68[9]` | `sfc_cnc_sel` | 1b | [0,1] | MOD_CH12P output sel (0 : SFC ; 1 : CNC) | 2K/4K |
| `0x70[15]` | `word_skew_reload` | 1b | [0,1] | when all skew setting finish, need trig reload bit to restart, 0->1->0 Set "0" => "1" => "0"; Trigger setting change | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x71[2:0]; wr:  0x71[2:0]; wtg: 0x70[15:15]` | `word_skew_ch00_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x71[6:4]; wr: 0x71[6:4]; wtg: 0x70[15:15]` | `word_skew_ch01_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x71[10:8]; wr:  0x71[10:8]; wtg: 0x70[15:15]` | `word_skew_ch02_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x71[14:12]; wr:  0x71[14:12]; wtg: 0x70[15:15]` | `word_skew_ch03_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x72[2:0]; wr:  0x72[2:0]; wtg: 0x70[15:15]` | `word_skew_ch04_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x72[6:4]; wr:  0x72[6:4]; wtg: 0x70[15:15]` | `word_skew_ch05_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x72[10:8]; wr:  0x72[10:8]; wtg: 0x70[15:15]` | `word_skew_ch06_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x72[14:12]; wr:  0x72[14:12]; wtg: 0x70[15:15]` | `word_skew_ch07_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x73[2:0]; wr: 0x73[2:0]; wtg: 0x70[15:15]` | `word_skew_ch08_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x73[6:4]; wr:0x73[6:4]; wtg: 0x70[15:15]` | `word_skew_ch09_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x73[10:8]; wr:  0x73[10:8]; wtg: 0x70[15:15]` | `word_skew_ch10_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x73[14:12]; wr: 0x73[14:12]; wtg: 0x70[15:15]` | `word_skew_ch11_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd:  0x74[2:0]; wr:  0x74[2:0]; wtg: 0x70[15:15]` | `word_skew_ch12_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x74[6:4]; wr: 0x74[6:4]; wtg: 0x70[15:15]` | `word_skew_ch13_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x74[10:8]; wr: 0x74[10:8]; wtg: 0x70[15:15]` | `word_skew_ch14_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `ch0: 0x70[15:15]; rd: 0x74[14:12]; wr: 0x74[14:12]; wtg: 0x70[15:15]` | `word_skew_ch15_coarse tuning` | 3b | 0: No delay; 1: Delay 16UI; 2: Delay 32UI; 3: Delay 48UI; 4: Delay 64UI; 5: NA; 6: NA; 7: NA | Coarse 16-bit (16 UI) unit word skew adjustment Max = 4T valid range 0..4 (16-bit UI units); values >= 5 apply no delay | 2K/4K |
| `0x7F[15:0]` | `mod_d_dummy0` | 16b | [0x0,0xFFFF] | dummy register for disp_misc_d | 2K/4K |
## Bank `0x12427` — MODV11 (138 fields)

> **Hardware Domain**: MOD internal video timing generator (`HTT 0x70`, `HSYNC 0x71`, `HDE 0x72/73`, `VTT 0x74`, `VSYNC 0x75`, `VDE 0x76/77`), VxDE mode, MFT swap, and built-in test / VCOM patterns.
> **Dump Command**: `echo Dump,0x12427 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[3:0]` | `mft_mode` | 4b | [0,15] | mode of pixel sequence 0:bypass 1:8p_1blk 2:8p_2blk or 4p_1blk 3:8p_4blk or 4p_2blk 4:8p_8blk or 4p_4blk 5:8p_16blk or 4p_8blk 6:5p_1blk 7:5p_5blk 8:5p_10blk 9:4p_4blk for de2to1 10:2p_1blk | 2K/4K |
| `0x01[9:8]` | `div_pix_mode` | 2b | [0,3] | mode of div sequence 0:bypass 1:8p_to_4p or 4p_to_2p 2:8p_to_2p or 4p_to_1p 3:8p_to_1p 4K:0 ,2K:1 | 2K/4K |
| `0x01[15]` | `mft_h_mirror` | 1b | [0,1] | h mirror | 2K/4K |
| `0x02[12]` | `mft_vb_mask_lb_rd` | 1b | [0,1] | mask v blanking line buffer read | 2K/4K |
| `0x02[13]` | `mft_vb_mask_lb_wr` | 1b | [0,1] | mask v blanking line buffer write | 2K/4K |
| `0x02[14]` | `mft_keep_vb_de_out` | 1b | [0,1] | keep Vblanking de out | 2K/4K |
| `0x02[15]` | `de2to1_enable_1` | 1b | [0,1] | merge 2 line into 1 line | 2K/4K |
| `0x03[0]` | `mft_vld_cnt_rst_by_sync` | 1b | [0,1] | time slot counter reset by Vsync_pos or Hsync_pos | 2K/4K |
| `0x03[1]` | `mft_vld_cnt_rst_sync_sel` | 1b | [0,1] | time slot counter reset sync select: 0:Vsync_pos 1:Hsync_pos | 2K/4K |
| `0x03[13:8]` | `mft_vld_wrap_fix_htt` | 6b | [0,63] | valid wrap counter for fix htt to times of lanes; default=24-1 to meet all TS(3/4/6/12) & 30to20(x2) | 2K/4K |
| `0x03[14]` | `mft_ctrl_ts_fix_disable` | 1b | [0,1] | disable Vsync/Hsync/VFDE signal align by Time Slot vld | 2K/4K |
| `0x03[15]` | `mft_rd_trig_fix_htt_disable` | 1b | [0,1] | disable read trigger fix htt ot times of lanes | 2K/4K |
| `0x0E[0]` | `mft_ctrl_regen_mode` | 1b | [0,1] | MFT sync signal regen by Time Slot, 0: New Mode; 1:Old mode | 2K/4K |
| `0x0E[1]` | `mft_read_trig_sel` | 1b | [0,1] | select read side trig by 0:DE_TS_pos; 1:BP_TS_pos | 2K/4K |
| `0x0E[2]` | `mft_vde_no_pipe1h` | 1b | [0,1] | TS re-gen VDE, no pipe delay 1H | 2K/4K |
| `0x0E[3]` | `mft_vs_no_pipe1h` | 1b | [0,1] | TS re-gen Vsync, no pipe delay 1H | 2K/4K |
| `0x0E[15:12]` | `mft_read_trig_tune` | 4b | [0,15] | keep 0 in normal mode,and change mft_read_hde_st to decision read trig position | 2K/4K |
| `0x0F[15:0]` | `mft_read_hde_st` | 16b | [0x0,0xFFFF] | set read trig position (unit:TS), when ctrl_regen_mode=New mode & mft_read_trig_sel=1 | 2K/4K |
| `0x10[13:0]` | `hsize` | 14b | [0,16383] | H-pixel size, default is 5120p, when 4p_oe in hsize need *2; example:when 4p oe in,and hde=3840; hsize = 3840*2 = 7680; | 2K/4K |
| `0x11[13:0]` | `div_len` | 14b | [0,16383] | define each division pixel size if 8p_1blk: div_len = reg_hsize if 8p_2blk or 4p_1blk: div_len = reg_hsize/2 if 8p_4blk or 4p_2blk: div_len = reg_hsize/4 if 8p_8blk or 4p_4blk: div_len = reg_hsize/8 if 8p_16blk or 4p_8blk: div_len = reg_hsize/16 if 5/10-blk: div_len = reg_hsize/5/4 | 2K/4K |
| `0x12[13:0]` | `base0_addr` | 14b | [0,2047] | if 8p_1blk read start addr0 = 0; if 8p_2blk or 4p_1blk: read start addr0 = 0; if 8p_4blk or 4p_2blk: read start addr0 = (reg_hsize/2)*0; if 8p_8blk or 4p_4blk: read start addr0 = (reg_hsize/4)*0; if 8p_16blk or 4p_8blk: read start addr0 = (reg_hsize/8)*0; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x13[13:0]` | `base1_addr` | 14b | [0,2047] | if 8p_1blk read start addr1 = NA; if 8p_2blk or 4p_1blk: read start addr1 = NA; if 8p_4blk or 4p_2blk: read start addr1 = (reg_hsize/2)*1; if 8p_8blk or 4p_4blk: read start addr1 = (reg_hsize/4)*1; if 8p_16blk or 4p_8blk: read start addr1 = (reg_hsize/8)*1; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x14[13:0]` | `base2_addr` | 14b | [0,2047] | if 8p_1blk read start addr2 = NA; if 8p_2blk or 4p_1blk: read start addr2 = NA; if 8p_4blk or 4p_2blk: read start addr2 = NA; if 8p_8blk or 4p_4blk: read start addr2 = (reg_hsize/4)*2; if 8p_16blk or 4p_8blk: read start addr2 = (reg_hsize/8)*2; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x15[13:0]` | `base3_addr` | 14b | [0,2047] | if 8p_1blk read start addr3 = NA; if 8p_2blk or 4p_1blk: read start addr3 = NA; if 8p_4blk or 4p_2blk: read start addr3 = NA; if 8p_8blk or 4p_4blk: read start addr3 = (reg_hsize/4)*3; if 8p_16blk or 4p_8blk: read start addr3 = (reg_hsize/8)*3; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x16[13:0]` | `base4_addr` | 14b | [0,2047] | if 8p_1blk read start addr4 = NA; if 8p_2blk or 4p_1blk: read start addr4 = NA; if 8p_4blk or 4p_2blk: read start addr4 = NA; if 8p_8blk or 4p_4blk: read start addr4 = NA; if 8p_16blk or 4p_8blk: read start addr4 = (reg_hsize/8)*4; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x17[13:0]` | `base5_addr` | 14b | [0,2047] | if 8p_1blk read start addr5 = NA; if 8p_2blk or 4p_1blk: read start addr5 = NA; if 8p_4blk or 4p_2blk: read start addr5 = NA; if 8p_8blk or 4p_4blk: read start addr5 = NA; if 8p_16blk or 4p_8blk: read start addr5 = (reg_hsize/8)*5; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x18[13:0]` | `base6_addr` | 14b | [0,2047] | if 8p_1blk read start addr6 = NA; if 8p_2blk or 4p_1blk: read start addr6 = NA; if 8p_4blk or 4p_2blk: read start addr6 = NA; if 8p_8blk or 4p_4blk: read start addr6 = NA; if 8p_16blk or 4p_8blk: read start addr6 = (reg_hsize/8)*6; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x19[13:0]` | `base7_addr` | 14b | [0,2047] | if 8p_1blk read start addr7 = NA; if 8p_2blk or 4p_1blk: read start addr7 = NA; if 8p_4blk or 4p_2blk: read start addr7 = NA; if 8p_8blk or 4p_4blk: read start addr7 = NA; if 8p_16blk or 4p_8blk: read start addr7 = (reg_hsize/8)*7; 5/10-blk read start addr1 = (reg_hsize/4/5)*1; | 2K/4K |
| `0x30[0]` | `2d2g_pix_enable` | 1b | [0,1] | enable 2d2g mode | 2K/4K |
| `0x30[1]` | `2d2g_2line_mode` | 1b | [0,1] | enable 2d2g 2line type mode: 0:type1 1:type2 | 2K/4K |
| `0x30[2]` | `2d2g_2line_mode_ini` | 1b | [0,1] | setting 2line type2 mode ini cell structure select. | 2K/4K |
| `0x31[3:0]` | `2d2g_pix_swap00_mode1` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x31[7:4]` | `2d2g_pix_swap01_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x31[11:8]` | `2d2g_pix_swap02_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x31[15:12]` | `2d2g_pix_swap03_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x32[3:0]` | `2d2g_pix_swap04_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x32[7:4]` | `2d2g_pix_swap05_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x32[11:8]` | `2d2g_pix_swap06_mode1` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x32[15:12]` | `2d2g_pix_swap07_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x33[3:0]` | `2d2g_pix_swap08_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x33[7:4]` | `2d2g_pix_swap09_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x33[11:8]` | `2d2g_pix_swap10_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x33[15:12]` | `2d2g_pix_swap11_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x34[3:0]` | `2d2g_pix_swap12_mode1` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x34[7:4]` | `2d2g_pix_swap13_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x34[11:8]` | `2d2g_pix_swap14_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x34[15:12]` | `2d2g_pix_swap15_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x35[3:0]` | `2d2g_pix_swap16_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x35[7:4]` | `2d2g_pix_swap17_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x35[11:8]` | `2d2g_pix_swap18_mode1` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x35[15:12]` | `2d2g_pix_swap19_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x36[3:0]` | `2d2g_pix_swap20_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x36[7:4]` | `2d2g_pix_swap21_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x36[11:8]` | `2d2g_pix_swap22_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x36[15:12]` | `2d2g_pix_swap23_mode1` | 4b | [0,15] | — | 2K/4K |
| `0x37[3:0]` | `2d2g_pix_swap00_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x37[7:4]` | `2d2g_pix_swap01_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x37[11:8]` | `2d2g_pix_swap02_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x37[15:12]` | `2d2g_pix_swap03_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x38[3:0]` | `2d2g_pix_swap04_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x38[7:4]` | `2d2g_pix_swap05_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x38[11:8]` | `2d2g_pix_swap06_mode2` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x38[15:12]` | `2d2g_pix_swap07_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x39[3:0]` | `2d2g_pix_swap08_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x39[7:4]` | `2d2g_pix_swap09_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x39[11:8]` | `2d2g_pix_swap10_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x39[15:12]` | `2d2g_pix_swap11_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3A[3:0]` | `2d2g_pix_swap12_mode2` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x3A[7:4]` | `2d2g_pix_swap13_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3A[11:8]` | `2d2g_pix_swap14_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3A[15:12]` | `2d2g_pix_swap15_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3B[3:0]` | `2d2g_pix_swap16_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3B[7:4]` | `2d2g_pix_swap17_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3B[11:8]` | `2d2g_pix_swap18_mode2` | 4b | [0,15] | sub-pixel free swap select, 0:R1 1:G1 2: B1 3:R2 4:G2 5:B2 | 2K/4K |
| `0x3B[15:12]` | `2d2g_pix_swap19_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3C[3:0]` | `2d2g_pix_swap20_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3C[7:4]` | `2d2g_pix_swap21_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3C[11:8]` | `2d2g_pix_swap22_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x3C[15:12]` | `2d2g_pix_swap23_mode2` | 4b | [0,15] | — | 2K/4K |
| `0x45[0]` | `vs_invert` | 1b | [0,1] | output Vsync invert | 2K/4K |
| `0x45[1]` | `hs_invert` | 1b | [0,1] | Hsync invert | 2K/4K |
| `0x45[2]` | `de_invert` | 1b | [0,1] | output DE invert | 2K/4K |
| `0x50[0]` | `mod_1pto2p_en` | 1b | [0,1] | 1p to 2p enable | 2K/4K |
| `0x50[1]` | `mod_2pto4p_en` | 1b | [0,1] | 2p to 4p enable | 2K/4K |
| `0x50[2]` | `mod_4pto8p_en` | 1b | [0,1] | 4p to 8p enable | 2K/4K |
| `0x51[1:0]` | `sel_or` | 2b | [0,3] | odd red sel | 2K/4K |
| `0x51[3:2]` | `sel_og` | 2b | [0,3] | odd green sel | 2K/4K |
| `0x51[5:4]` | `sel_ob` | 2b | [0,3] | odd blue sel | 2K/4K |
| `0x51[9:8]` | `sel_er` | 2b | [0,3] | even red sel | 2K/4K |
| `0x51[11:10]` | `sel_eg` | 2b | [0,3] | even green sel | 2K/4K |
| `0x51[13:12]` | `sel_eb` | 2b | [0,3] | even blue sel | 2K/4K |
| `0x60[1:0]` | `Test_engine` | 2b | [0,3] | 00:1P 01:2P 10:4P | 2K/4K |
| `0x60[8]` | `V_line_en` | 1b | 0: V Line disable; 1: V Line enable | test v line mode | 2K/4K |
| `0x60[9]` | `test_v_inv` | 1b | [0,1] | test v line mode for V_RIM | 2K/4K |
| `0x60[10]` | `H_line_en` | 1b | 0: H Line disable; 1: H Line enable | test h line mode | 2K/4K |
| `0x60[11]` | `test_h_inv` | 1b | [0,1] | test h line mode for H_RIM | 2K/4K |
| `0x60[12]` | `test_gray_b_en` | 1b | 0: Disable; 1: Enable | test gray_B enable 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x60[13]` | `test_gray_g_en` | 1b | 0: Disable; 1: Enable | test gray_G enable 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x60[14]` | `test_gray_r_en` | 1b | 0: Disable; 1: Enable | test gray_R enable 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x60[15]` | `TEST_PAT_EN` | 1b | [0,1] | test pattern enable | 2K/4K |
| `0x61[15:0]` | `H_line_st` | 16b | [0,8191] | test h line start | 2K/4K |
| `0x62[15:0]` | `H_line_end` | 16b | [0,8191] | test h line end | 2K/4K |
| `0x63[15:0]` | `V_line_st` | 16b | [0,4095] | test v line start | 2K/4K |
| `0x64[15:0]` | `V_line_end` | 16b | [0,4095] | test v line end | 2K/4K |
| `0x65[7:0]` | `test_color_a` | 8b | [0,255] | alpha pattern color depth | 2K/4K |
| `0x66[11:0]` | `test_color_r` | 12b | [0x0,0xfff] | red pattern color depth | 2K/4K |
| `0x67[11:0]` | `test_color_g` | 12b | [0x0,0xfff] | green pattern color depth | 2K/4K |
| `0x68[11:0]` | `test_color_b` | 12b | [0x0,0xfff] | blue pattern color depth | 2K/4K |
| `0x69[11:0]` | `test2_color_a` | 12b | [0x0,0xfff] | alpha pattern color depth | 2K/4K |
| `0x6A[11:0]` | `test2_color_r` | 12b | [0x0,0xfff] | Red pattern color depth | 2K/4K |
| `0x6B[11:0]` | `test2_color_g` | 12b | [0x0,0xfff] | Green pattern color depth | 2K/4K |
| `0x6C[11:0]` | `test2_color_b` | 12b | [0x0,0xfff] | Blue pattern color depth | 2K/4K |
| `0x6D[14:0]` | `test_color_chg_level` | 15b | [0x0,0x7fff] | test color change level | 2K/4K |
| `0x6D[15]` | `test_color_chg_en` | 1b | 0: Disable; 1: Enable | test color change enable 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x70[15:0]` | `HTT` | 16b | [0x0,0xFFFF] | default: Htt=4400 | 2K/4K |
| `0x71[15:0]` | `HSYNC_Width` | 16b | [0x0,0xFFFF] | hsync_width, default keep hi 32 clock cycle | 2K/4K |
| `0x72[15:0]` | `HDE_ST` | 16b | [0x0,0xFFFF] | setting Hde start pixel=192 | 2K/4K |
| `0x73[15:0]` | `HDE_Width` | 16b | [0x0,0xFFFF] | default: Hde=3840 | 2K/4K |
| `0x74[15:0]` | `VTT` | 16b | [0x0,0xFFFF] | default: Vtt=2250 | 2K/4K |
| `0x75[15:0]` | `VSYNC_Width` | 16b | [0x0,0xFFFF] | vsync_width, default keep hi 32 clock cycle | 2K/4K |
| `0x76[15:0]` | `VDE_ST` | 16b | [0x0,0xFFFF] | setting Vde start line=32 ; reused for reg_tgen_vxde_en | 2K/4K |
| `0x77[15:0]` | `VDE_Width` | 16b | [0x0,0xFFFF] | default: Vde=2160 ; reused for reg_tgen_vxde_en | 2K/4K |
| `0x78[0]` | `MOD_TGEN_EN` | 1b | 0: Disable MOD TEGN; 1: Enable MOD TEGN | enable mod tgen | 2K/4K |
| `0x78[1]` | `tgen_set_ready` | 1b | [0,1] | When SW need setting new value, deassert this bit to avoid mis-alignment RIU setting, and assert again for setting ready | 2K/4K |
| `0x78[3:2]` | `tgen_engine` | 2b | [0,3] | setting tgen pixel mode for nP engine, 0:1P 1:2P 2:4P engine | 2K/4K |
| `0x78[8:4]` | `tgen_replace_sel` | 5b | [0x0,0x1F] | replace signal by MOD_TGEN, 1 is replace. [4:0] = [LR, HDE, Hsync, VDE, Vsync] | 2K/4K |
| `0x78[12]` | `tgen_db_en` | 1b | [0,1] | MOD_TGEN setting double buffer by Vsync rising | 2K/4K |
| `0x78[13]` | `tgen_vxde_en` | 1b | [0,1] | Generate VxDE, logic-OR with input VDE; for dummy line insert | 2K/4K |
| `0x78[14]` | `tgen_no_cont_hde` | 1b | [0,1] | 0: Continue HDE generate 1: (VDE & HDE) signal output | 2K/4K |
| `0x7B[0]` | `Waterfall enable` | 1b | [0,1] | [0] Waterfall enable | 2K/4K |
| `0x7B[1]` | `AUO PDF enable for 4K1K HSR` | 1b | [0,1] | [1] AUO PDF enable for 4K1K HSR | 2K/4K |
| `0x7B[2]` | `BOE 28S_4Frame_POL enable` | 1b | [0,1] | [2] BOE 28S_4Frame_POL enable | 2K/4K |
| `0x7B[3]` | `GOA_LC_toggle_ enable` | 1b | [0,1] | [3] GOA_LC_toggle_ enable | 2K/4K |
| `0x7B[4]` | `HKC pattern_det enable for inversion change` | 1b | [0,1] | [4] HKC pattern_det enable for inversion change | 2K/4K |
| `0x7B[5]` | `BOE PDF enable for 4K1K HSR` | 1b | [0,1] | [5] BOE PDF enable for 4K1K HSR | 2K/4K |
| `0x7B[6]` | `BOE auto SOE enable` | 1b | [0,1] | [6] BOE auto SOE enable | 2K/4K |
| `0x7B[7]` | `CSOT PDF enable for 4K1K HSR` | 1b | [0,1] | [7] CSOT PDF enable for 4K1K HSR | 2K/4K |
| `0x7B[15:8]` | `reserve` | 8b | [0,0xFF] | [15:8] reserve | 2K/4K |
