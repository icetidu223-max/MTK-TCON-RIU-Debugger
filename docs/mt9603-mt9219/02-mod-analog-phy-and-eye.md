# MT9603 / MT9016 / MT9633 & MT9219 — MOD Analog PHY & Eye-Diagram

Complete register definitions for high-speed differential analog output drivers (`MODA1 0x12423`, `MODA4 0x12426`) controlling eye height, eye width, pre-emphasis, pre-emphasis enhance, USIT voltage/impedance trims, CML common-mode voltage (`VCM`), CMFB, RINT, and hardware calibration. Includes MT9219+ 14-lane (`CH13..CH00`) polarity and pre-emphasis enable extensions.

## Bank `0x12423` — MODA1 (242 fields)

> **Hardware Domain**: Primary analog PHY: TX bias current, per-lane `icon` swing (`CH00..CH15`), pre-emphasis enable (`0x04`) and 6-bit boost (`0x20..0x27`), pre-emphasis enhance (`0x1F`, `0x42..0x43`), USIT `vreg`/`rcon` trims, P/N polarity, skew, and calibration.
> **Dump Command**: `echo Dump,0x12423 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[7:0]` | `en_clk_bank` | 8b | [0x0,0xFF] | Enable CLK of Bank [0]=CH3~0 [1]=CH7~4 [2]=CH11~8 [3]=CH15~12 | 2K/4K |
| `0x00[11:8]` | `gcr_en_skew` | 4b | [0,15] | Skew select of bank E in source1 [0]PA [1]PB | 2K/4K |
| `0x00[12]` | `en_mini_skew` | 1b | [0,1] | mini-LVDS skew enable | 2K/4K |
| `0x00[13]` | `gcr_en_cml` | 1b | [0,1] | Enable EPI CML mode | 2K/4K |
| `0x00[15:14]` | `gcr_vcm_sel` | 2b | [0x0,0x3] | differential output common mode voltage adjust 0x0 : 1.2V 0x1 : 0.9V 0x2: 0.8V 0x3 : 0.6V | 2K/4K |
| `0x01[0]` | `pd_mod` | 1b | [0,1] | power down mod atop | 2K/4K |
| `0x01[8]` | `gcr_en_reg` | 1b | [0,1] | Enable MOD regulator, default 1, DFT gated 1 | 2K/4K |
| `0x01[15:8]` | `gcr_en_reg` | 8b | [0,1] | Enable MOD regulator, default 1, DFT gated 1 | 2K/4K |
| `0x02[11:0]` | `gcr_ds_pol_ch_11_00` | 12b | [0x0,0xFFF] | Differential output polarity swap, ch19~ch00 | 2K/4K |
| `0x02[13:0]` | `gcr_ds_pol_ch_13_00` | 14b | [0x0,0x3FFF] | Differential output polarity swap, ch13~ch00 | **MT9219+** |
| `0x04[11:0]` | `gcr_pe_en_ch_11_00` | 12b | [0x0,0xFFF] | Differential output pre-emphasis enable, ch11~ch00 | 2K/4K |
| `0x04[13:0]` | `gcr_pe_en_ch_13_00` | 14b | [0x0,0x3FFF] | Differential output pre-emphasis enable, ch13~ch00 | **MT9219+** |
| `0x06[15:0]` | `gcr_en_rint_ch_15_00` | 16b | [0x0,0xFFFF] | enable double termination function, ch19~ch00 | 2K/4K |
| `0x08[15:0]` | `gcr_en_vby1_ch_15_00` | 16b | [0x0,0xFFFF] | Enable Voltage mode driver for Vby1/USIT, ch19~ch00 | 2K/4K |
| `0x0A[15:0]` | `gcr_ttl_lpm_en_ch_15_00` | 16b | [0x0,0xFFFF] | Enable low-power mode in TTL mode, ch19~ch00 | 2K/4K |
| `0x0C[15:0]` | `gcr_en_xswing_ch_15_00` | 16b | [0x0,0xFFFF] | Enable extreme output swing mode, ch19~ch00 | 2K/4K |
| `0x0E[7:0]` | `gcr_bank_clk_src_sel` | 8b | [0x0,0xFF] | source clk select [0]=CH7~0 [1]=CH15~8 [2]=NA [3]=NA | 2K/4K |
| `0x10[1:0]` | `ck1x_dig_phsel` | 2b | [0,3] | phase select for digital tree | 2K/4K |
| `0x10[3:2]` | `ck1x_ana_phsel` | 2b | [0,3] | phase select for analog tree | 2K/4K |
| `0x10[5:4]` | `ck1x_dig_phsel_path2` | 2b | [0,3] | phase select for digital tree for path2 | 2K/4K |
| `0x10[7:6]` | `ck1x_ana_phsel_path2` | 2b | [0,3] | phase select for analog tree for path2 | 2K/4K |
| `0x11[6:0]` | `gcr_bias_con` | 7b | [0x0,0x7F] | Control swing of bias current | 2K/4K |
| `0x12[0]` | `gcr_cken` | 1b | [0,1] | Part A,B,C differential clock enable This pin is used for CH0~CH13 | 2K/4K |
| `0x12[1]` | `gcr_cken_path2` | 1b | [0,1] | enable clock of path2 | 2K/4K |
| `0x13[3:0]` | `gcr_reg_level_gp1` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x13[7:4]` | `gcr_reg_level_gp2` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x13[11:8]` | `gcr_reg_level_gp3` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x13[15:12]` | `gcr_reg_level_gp4` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x14[3:0]` | `gcr_reg_level_gp5` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x14[7:4]` | `gcr_reg_level_gp6` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x14[11:8]` | `gcr_reg_level_gp7` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x14[15:12]` | `gcr_reg_level_gp8` | 4b | [0,15] | internal regulator level | 2K/4K |
| `0x15[15:0]` | `skewclk_src_sel` | 16b | [0x0,0xFFFF] | mini-LVDS skew clock source selection, 0:skewA 1:skewB | 2K/4K |
| `entry25: 0x16[13:8]; cmd1: 0x16[4:4]; rd: 0x17[3:0]; wr: 0x16[3:0]; wtg: 0x16[15:15]` | `CH12N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x16[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x16[3:0]TCON pin select tcon_pin_sel: 0x16[13:8] MOD pad output tcon_pin_wr: 0x16[15] write trig 0x17 [4:0] :read status for PAD mux select | 2K/4K |
| `entry24: 0x16[13:8]; cmd1: 0x16[4:4]; rd: 0x17[3:0]; wr: 0x16[3:0]; wtg: 0x16[15:15]` | `CH12P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x16[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x16[3:0]TCON pin select tcon_pin_sel: 0x16[13:8] MOD pad output tcon_pin_wr: 0x16[15] write trig 0x17 [4:0] :read status for PAD mux select | 2K/4K |
| `entry27: 0x16[13:8]; cmd1: 0x16[4:4]; rd: 0x17[3:0]; wr: 0x16[3:0]; wtg: 0x16[15:15]` | `CH13N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x16[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x16[3:0]TCON pin select tcon_pin_sel: 0x16[13:8] MOD pad output tcon_pin_wr: 0x16[15] write trig 0x17 [4:0] :read status for PAD mux select | 2K/4K |
| `entry26: 0x16[13:8]; cmd1: 0x16[4:4]; rd: 0x17[3:0]; wr: 0x16[3:0]; wtg: 0x16[15:15]` | `CH13P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x16[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x16[3:0]TCON pin select tcon_pin_sel: 0x16[13:8] MOD pad output tcon_pin_wr: 0x16[15] write trig 0x17 [4:0] :read status for PAD mux select | 2K/4K |
| `0x16[5]` | `tcon_pin_mux_set_ext` | 1b | [0,1] | TCON ctrl signal share MOD pad output, configure pad source mux select extend bit[4] | 2K/4K |
| `0x17[5]` | `tcon_pin_enable_status` | 1b | [0,1] | read status for PAD as TCON mode? | 2K/4K |
| `0x17[15]` | `tcon_sfc_cnc_path` | 1b | 0: GPOn; 1: SFC/CNC | TX_16P pin out select; 0: GPOn 1:SFC/CNC | 2K/4K |
| `0x18[1:0]` | `CH0_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 0 2'b00: TTL mode/Standby mode 2'b01: LVDS data output mode 2'b10: skew clock output mode 2'b11: Test clock output mode | 2K/4K |
| `0x18[3:2]` | `CH1_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 1 | 2K/4K |
| `0x18[5:4]` | `CH2_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 2 | 2K/4K |
| `0x18[7:6]` | `CH3_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 3 | 2K/4K |
| `0x18[9:8]` | `CH4_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 4 | 2K/4K |
| `0x18[11:10]` | `CH5_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 5 | 2K/4K |
| `0x18[13:12]` | `CH6_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 6 | 2K/4K |
| `0x18[15:14]` | `CH7_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 7 | 2K/4K |
| `0x19[1:0]` | `CH8_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 8 | 2K/4K |
| `0x19[3:2]` | `CH9_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 9 | 2K/4K |
| `0x19[5:4]` | `CH10_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 10 | 2K/4K |
| `0x19[7:6]` | `CH11_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 11 | 2K/4K |
| `0x19[9:8]` | `CH12_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 12 | 2K/4K |
| `0x19[11:10]` | `CH13_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 13 | 2K/4K |
| `0x19[13:12]` | `CH14_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 14 | 2K/4K |
| `0x19[15:14]` | `CH15_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK; 3: Test CLK | Output mode configuration for channel 15 | 2K/4K |
| `0x1C[1:0]` | `CH0_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 0 | 2K/4K |
| `0x1C[3:2]` | `CH1_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 1 | 2K/4K |
| `0x1C[5:4]` | `CH2_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 2 | 2K/4K |
| `0x1C[7:6]` | `CH3_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 3 | 2K/4K |
| `0x1C[9:8]` | `CH4_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 4 | 2K/4K |
| `0x1C[11:10]` | `CH5_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 5 | 2K/4K |
| `0x1C[13:12]` | `CH6_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 6 | 2K/4K |
| `0x1C[15:14]` | `CH7_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 7 | 2K/4K |
| `0x1D[1:0]` | `CH8_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 8 | 2K/4K |
| `0x1D[3:2]` | `CH9_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 9 | 2K/4K |
| `0x1D[5:4]` | `CH10_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 10 | 2K/4K |
| `0x1D[7:6]` | `CH11_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 11 | 2K/4K |
| `0x1D[9:8]` | `CH12_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 12 | 2K/4K |
| `0x1D[11:10]` | `CH13_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 13 | 2K/4K |
| `0x1D[13:12]` | `CH14_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 14 | 2K/4K |
| `0x1D[15:14]` | `CH15_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 15 | 2K/4K |
| `0x1F[15:0]` | `en_pe_enhance_ch` | 16b | [0x0,0xFFFF] | en_pe_enhance_ch | 2K/4K |
| `0x20[5:0]` | `gcr_pe_adj_ch0` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch0 [0 min, 63 max] | 2K/4K |
| `0x20[13:8]` | `gcr_pe_adj_ch1` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch1 [0 min, 63 max] | 2K/4K |
| `0x21[5:0]` | `gcr_pe_adj_ch2` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch2 [0 min, 63 max] | 2K/4K |
| `0x21[13:8]` | `gcr_pe_adj_ch3` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch3 [0 min, 63 max] | 2K/4K |
| `0x22[5:0]` | `gcr_pe_adj_ch4` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch4 [0 min, 63 max] | 2K/4K |
| `0x22[13:8]` | `gcr_pe_adj_ch5` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch5 [0 min, 63 max] | 2K/4K |
| `0x23[5:0]` | `gcr_pe_adj_ch6` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch6 [0 min, 63 max] | 2K/4K |
| `0x23[13:8]` | `gcr_pe_adj_ch7` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch7 [0 min, 63 max] | 2K/4K |
| `0x24[5:0]` | `gcr_pe_adj_ch8` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch8 [0 min, 63 max] | 2K/4K |
| `0x24[13:8]` | `gcr_pe_adj_ch9` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch9 [0 min, 63 max] | 2K/4K |
| `0x25[5:0]` | `gcr_pe_adj_ch10` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch10 [0 min, 63 max] | 2K/4K |
| `0x25[13:8]` | `gcr_pe_adj_ch11` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch11 [0 min, 63 max] | 2K/4K |
| `0x26[5:0]` | `gcr_pe_adj_ch12` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch12 [0 min, 63 max] | 2K/4K |
| `0x26[13:8]` | `gcr_pe_adj_ch13` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch13 [0 min, 63 max] | 2K/4K |
| `0x27[5:0]` | `gcr_pe_adj_ch14` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch14 [0 min, 63 max] | 2K/4K |
| `0x27[13:8]` | `gcr_pe_adj_ch15` | 6b | [0,63] | Differential output data/clock pre-emphasis level adjust of ch15 [0 min, 63 max] | 2K/4K |
| `0x2A[5:0]` | `skew_ch_status` | 6b | [0,63] | skew value read by channel | 2K/4K |
| `ch0: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch0_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch1: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch1_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch10: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch10_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch11: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch11_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch12: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch12_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch13: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch13_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch2: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch2_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch3: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch3_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch4: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch4_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch5: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch5_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch6: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch6_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch7: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch7_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch8: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch8_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `ch9: 0x2b[13:8]; rd: 0x2a[3:0]; wr: 0x2b[3:0]; wtg: 0x2b[14:14]` | `skew_ch9_fine tuning` | 4b | 0: delay 16UI; 1: delay 15UI; 2: delay 14UI; 3: delay 13UI; 4: delay 12UI; 5: delay 11UI; 6: delay 10UI; 7: delay 9UI; 8: delay 8UI; 9: delay 7UI; 10: delay 6UI; 11: delay 5UI; 12: delay 4UI; 13: delay 3UI; 14: delay 2UI; 15: delay 1UI | skew_en=1 before fine tuning | 2K/4K |
| `0x2B[5:0]` | `skew_wr_value` | 6b | [0,63] | skew write value | 2K/4K |
| `0x2B[13:8]` | `skew_ch_sel` | 6b | [0,63] | skew channel select | 2K/4K |
| `0x2B[14]` | `skew_wr` | 1b | [0,1] | skew value write toggle | 2K/4K |
| `0x2B[15]` | `skew_en` | 1b | [0,1] | skew function enable | 2K/4K |
| `0x2C[7:0]` | `CH00_icon_Swing_adj` | 8b | [0,255] | Control swing of ch0[0 min, 255 max] | 2K/4K |
| `0x2C[7:0] + 0x36[0]` | `CH00_icon_Swing_adj` | 9b | [0,400] | Control swing of ch0 | 2K/4K |
| `0x2C[15:8]` | `CH01_icon_Swing_adj` | 8b | [0,255] | Control swing of ch1[0 min, 255 max] | 2K/4K |
| `0x2C[15:8] + 0x36[1]` | `CH01_icon_Swing_adj` | 9b | [0,400] | Control swing of ch1 | 2K/4K |
| `0x2D[7:0]` | `CH02_icon_Swing_adj` | 8b | [0,255] | Control swing of ch2[0 min, 255 max] | 2K/4K |
| `0x2D[7:0] + 0x36[2]` | `CH02_icon_Swing_adj` | 9b | [0,400] | Control swing of ch2 | 2K/4K |
| `0x2D[15:8]` | `CH03_icon_Swing_adj` | 8b | [0,255] | Control swing of ch3[0 min, 255 max] | 2K/4K |
| `0x2D[15:8] + 0x36[3]` | `CH03_icon_Swing_adj` | 9b | [0,400] | Control swing of ch3 | 2K/4K |
| `0x2E[7:0]` | `CH04_icon_Swing_adj` | 8b | [0,255] | Control swing of ch4[0 min, 255 max] | 2K/4K |
| `0x2E[7:0] + 0x36[4]` | `CH04_icon_Swing_adj` | 9b | [0,400] | Control swing of ch4 | 2K/4K |
| `0x2E[15:8]` | `CH05_icon_Swing_adj` | 8b | [0,255] | Control swing of ch5[0 min, 255 max] | 2K/4K |
| `0x2E[15:8] + 0x36[5]` | `CH05_icon_Swing_adj` | 9b | [0,400] | Control swing of ch5 | 2K/4K |
| `0x2F[7:0]` | `CH06_icon_Swing_adj` | 8b | [0,255] | Control swing of ch6[0 min, 255 max] | 2K/4K |
| `0x2F[7:0] + 0x36[6]` | `CH06_icon_Swing_adj` | 9b | [0,400] | Control swing of ch6 | 2K/4K |
| `0x2F[15:8]` | `CH07_icon_Swing_adj` | 8b | [0,255] | Control swing of ch7[0 min, 255 max] | 2K/4K |
| `0x2F[15:8] + 0x36[7]` | `CH07_icon_Swing_adj` | 9b | [0,400] | Control swing of ch7 | 2K/4K |
| `0x30[7:0]` | `CH08_icon_Swing_adj` | 8b | [0,255] | Control swing of ch8[0 min, 255 max] | 2K/4K |
| `0x30[7:0] + 0x36[8]` | `CH08_icon_Swing_adj` | 9b | [0,400] | Control swing of ch8 | 2K/4K |
| `0x30[15:8]` | `CH09_icon_Swing_adj` | 8b | [0,255] | Control swing of ch9[0 min, 255 max] | 2K/4K |
| `0x30[15:8] + 0x36[9]` | `CH09_icon_Swing_adj` | 9b | [0,400] | Control swing of ch9 | 2K/4K |
| `0x31[7:0]` | `CH10_icon_Swing_adj` | 8b | [0,255] | Control swing of ch10[0 min, 255 max] | 2K/4K |
| `0x31[7:0] + 0x36[10]` | `CH10_icon_Swing_adj` | 9b | [0,400] | Control swing of ch10 | 2K/4K |
| `0x31[15:8]` | `CH11_icon_Swing_adj` | 8b | [0,255] | Control swing of ch11[0 min, 255 max] | 2K/4K |
| `0x31[15:8] + 0x36[11]` | `CH11_icon_Swing_adj` | 9b | [0,400] | Control swing of ch11 | 2K/4K |
| `0x32[7:0]` | `CH12_icon_Swing_adj` | 8b | [0,255] | Control swing of ch12[0 min, 255 max] | 2K/4K |
| `0x32[7:0] + 0x36[12]` | `CH12_icon_Swing_adj` | 9b | [0,400] | Control swing of ch12 | 2K/4K |
| `0x32[15:8]` | `CH13_icon_Swing_adj` | 8b | [0,255] | Control swing of ch13[0 min, 255 max] | 2K/4K |
| `0x32[15:8] + 0x36[13]` | `CH13_icon_Swing_adj` | 9b | [0,400] | Control swing of ch13 | 2K/4K |
| `0x33[7:0]` | `CH14_icon_Swing_adj` | 8b | [0,255] | Control swing of ch14[0 min, 255 max] | 2K/4K |
| `0x33[7:0] + 0x36[14]` | `CH14_icon_Swing_adj` | 9b | [0,400] | Control swing of ch14 | 2K/4K |
| `0x33[15:8]` | `CH15_icon_Swing_adj` | 8b | [0,255] | Control swing of ch15[0 min, 255 max] | 2K/4K |
| `0x33[15:8] + 0x36[15]` | `CH15_icon_Swing_adj` | 9b | [0,400] | Control swing of ch15 | 2K/4K |
| `0x38[5:0]` | `gcr rcon_ch0` | 6b | [0x0,0x3F] | Control swing of ch0 | 2K/4K |
| `0x38[13:8]` | `gcr rcon_ch1` | 6b | [0x0,0x3F] | Control swing of ch1 | 2K/4K |
| `0x39[5:0]` | `gcr rcon_ch2` | 6b | [0x0,0x3F] | Control swing of ch2 | 2K/4K |
| `0x39[13:8]` | `gcr rcon_ch3` | 6b | [0x0,0x3F] | Control swing of ch3 | 2K/4K |
| `0x3A[5:0]` | `gcr rcon_ch4` | 6b | [0x0,0x3F] | Control swing of ch4 | 2K/4K |
| `0x3A[13:8]` | `gcr rcon_ch5` | 6b | [0x0,0x3F] | Control swing of ch5 | 2K/4K |
| `0x3B[5:0]` | `gcr rcon_ch6` | 6b | [0x0,0x3F] | Control swing of ch6 | 2K/4K |
| `0x3B[13:8]` | `gcr rcon_ch7` | 6b | [0x0,0x3F] | Control swing of ch7 | 2K/4K |
| `0x3C[5:0]` | `gcr rcon_ch8` | 6b | [0x0,0x3F] | Control swing of ch8 | 2K/4K |
| `0x3C[13:8]` | `gcr rcon_ch9` | 6b | [0x0,0x3F] | Control swing of ch9 | 2K/4K |
| `0x3D[5:0]` | `gcr rcon_ch10` | 6b | [0x0,0x3F] | Control swing of ch10 | 2K/4K |
| `0x3D[13:8]` | `gcr rcon_ch11` | 6b | [0x0,0x3F] | Control swing of ch11 | 2K/4K |
| `0x3E[5:0]` | `gcr rcon_ch12` | 6b | [0x0,0x3F] | Control swing of ch12 | 2K/4K |
| `0x3E[13:8]` | `gcr rcon_ch13` | 6b | [0x0,0x3F] | Control swing of ch13 | 2K/4K |
| `0x3F[5:0]` | `gcr rcon_ch14` | 6b | [0x0,0x3F] | Control swing of ch14 | 2K/4K |
| `0x3F[13:8]` | `gcr rcon_ch15` | 6b | [0x0,0x3F] | Control swing of ch15 | 2K/4K |
| `0x42[1:0]` | `pe_enhance_sel_ch00` | 2b | [0,3] | pe_enhance_sel_ch00 | 2K/4K |
| `0x42[3:2]` | `pe_enhance_sel_ch01` | 2b | [0,3] | pe_enhance_sel_ch01 | 2K/4K |
| `0x42[5:4]` | `pe_enhance_sel_ch02` | 2b | [0,3] | pe_enhance_sel_ch02 | 2K/4K |
| `0x42[7:6]` | `pe_enhance_sel_ch03` | 2b | [0,3] | pe_enhance_sel_ch03 | 2K/4K |
| `0x42[9:8]` | `pe_enhance_sel_ch04` | 2b | [0,3] | pe_enhance_sel_ch04 | 2K/4K |
| `0x42[11:10]` | `pe_enhance_sel_ch05` | 2b | [0,3] | pe_enhance_sel_ch05 | 2K/4K |
| `0x42[13:12]` | `pe_enhance_sel_ch06` | 2b | [0,3] | pe_enhance_sel_ch06 | 2K/4K |
| `0x42[15:14]` | `pe_enhance_sel_ch07` | 2b | [0,3] | pe_enhance_sel_ch07 | 2K/4K |
| `0x43[1:0]` | `pe_enhance_sel_ch08` | 2b | [0,3] | pe_enhance_sel_ch08 | 2K/4K |
| `0x43[3:2]` | `pe_enhance_sel_ch09` | 2b | [0,3] | pe_enhance_sel_ch09 | 2K/4K |
| `0x43[5:4]` | `pe_enhance_sel_ch10` | 2b | [0,3] | pe_enhance_sel_ch10 | 2K/4K |
| `0x43[7:6]` | `pe_enhance_sel_ch11` | 2b | [0,3] | pe_enhance_sel_ch11 | 2K/4K |
| `0x43[9:8]` | `pe_enhance_sel_ch12` | 2b | [0,3] | pe_enhance_sel_ch12 | 2K/4K |
| `0x43[11:10]` | `pe_enhance_sel_ch13` | 2b | [0,3] | pe_enhance_sel_ch13 | 2K/4K |
| `0x43[13:12]` | `pe_enhance_sel_ch14` | 2b | [0,3] | pe_enhance_sel_ch14 | 2K/4K |
| `0x43[15:14]` | `pe_enhance_sel_ch15` | 2b | [0,3] | pe_enhance_sel_ch15 | 2K/4K |
| `0x50[3:0]` | `CH00_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch0 | 2K/4K |
| `0x50[7:4]` | `CH01_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch1 | 2K/4K |
| `0x50[11:8]` | `CH02_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch2 | 2K/4K |
| `0x50[15:12]` | `CH03_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch3 | 2K/4K |
| `0x51[3:0]` | `CH04_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch4 | 2K/4K |
| `0x51[7:4]` | `CH05_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch5 | 2K/4K |
| `0x51[11:8]` | `CH06_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch6 | 2K/4K |
| `0x51[15:12]` | `CH07_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch7 | 2K/4K |
| `0x52[3:0]` | `CH08_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch8 | 2K/4K |
| `0x52[7:4]` | `CH09_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch9 | 2K/4K |
| `0x52[11:8]` | `CH10_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch10 | 2K/4K |
| `0x52[15:12]` | `CH11_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch11 | 2K/4K |
| `0x53[3:0]` | `CH12_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch12 | 2K/4K |
| `0x53[7:4]` | `CH13_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch13 | 2K/4K |
| `0x53[11:8]` | `CH14_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch14 | 2K/4K |
| `0x53[15:12]` | `CH15_vreg_Swing_adj` | 4b | [0,15] | Control swing of ch15 | 2K/4K |
| `0x58[14:0]` | `hw_rint_th` | 15b | [0x0,0x7FFF] | Speed > 1.5Gbps, auto ON rint 12M : h400 ; 24M : h200 | 2K/4K |
| `0x58[15]` | `hw_rint_en` | 1b | [0,1] | Enable auto RINT on/off. | 2K/4K |
| `0x59[15:0]` | `hw_rint_cnt_value` | 16b | [0x0,0xFFFF] | Select calibration source pair | 2K/4K |
| `0x60[15:0] + 0x61[15:0]` | `gpo_oez_31_00` | 32b | [0x0,0xFFFFFFFF] | general purpose pad direction for pair0~15 0: output 1: input | 2K/4K |
| `0x63[15:0] + 0x64[15:0]` | `gpo_data_31_00` | 32b | [0x0,0xFFFFFFFF] | General purpose output data, pad31~pad00 | 2K/4K |
| `0x66[15:0] + 0x67[15:0]` | `gpi_data_31_00` | 32b | [0x0,0xFFFFFFFF] | General purpose input data, pad31~pad00 | 2K/4K |
| `0x69[15:0] + 0x6A[15:0]` | `ext_en_31_00` | 32b | [0x0,0xFFFFFFFF] | External gpio enable, ch31~ch00 | 2K/4K |
| `0x69[15]` | `sw_rst` | 1b | [0,1] | software reset | 2K/4K |
| `0x6C[15:0] + 0x6D[15:0]` | `gpo_en_31_00` | 32b | [0x0,0xFFFFFFFF] | Select RIU_GPO or EXT_DATA | 2K/4K |
| `0x70[12]` | `test_V1_prbs_en` | 1b | [0,1] | test prbs enable | 2K/4K |
| `0x71[13:0]` | `V1_prbs_bit_error_cnt` | 14b | [0x0,0x3FFF] | PRBS BIT Error cnt when reg_prbs_compare_en = 1, CH00 ~ CH07 | 2K/4K |
| `0x71[14]` | `V1_prbs_bit_error_cnt_clr` | 1b | [0,1] | clear reg_prbs_bit_error_cnt | 2K/4K |
| `0x71[15]` | `V1_prbs_compare_en` | 1b | [0,1] | PRBS compare enable | 2K/4K |
| `0x73[13:0]` | `osd_prbs_bit_error_cnt` | 14b | [0x0,0x3FFF] | PRBS BIT Error cnt when reg_prbs_compare_en = 1, CH08 ~ CH13 | 2K/4K |
| `0x74[5:0]` | `skew` | 6b | [0x0,0x3F] | Skew control of TTL output [1:0] Red, [3:2]Green, [5:4]Blue | 2K/4K |
| `0x74[6]` | `ttl_clk_inv` | 1b | [0,1] | TTL clock inv | 2K/4K |
| `0x74[11:8]` | `eclkdlysel` | 4b | [0,15] | de delay for TTL output | 2K/4K |
| `0x74[15:12]` | `clkdlysel` | 4b | [0,15] | clock delay for TTL output | 2K/4K |
| `0x78[3:0]` | `gcr_cal_level` | 4b | [0,15] | Select calibration target voltage; 0:250mV 1:200mV 2:300mV 3:350mV 4:375mV 5:400mV 6:425mV 7:450mV | 2K/4K |
| `0x78[9:4]` | `gcr_cal_src` | 6b | [0,63] | Select calibration source pair | 2K/4K |
| `0x78[14]` | `c_cal_out` | 1b | [0,1] | calibration result output 1: higher than target 0: lower than target | 2K/4K |
| `0x78[15]` | `gcr_cal_en` | 1b | [0,1] | Enable calibration function | 2K/4K |
| `0x79[7:0]` | `icon_result` | 8b | [0,255] | calibration icon result | 2K/4K |
| `0x79[13]` | `cal_fail` | 1b | [0,1] | calibration fail flag | 2K/4K |
| `0x79[14]` | `cal_finish` | 1b | [0,1] | calibration finish flag | 2K/4K |
| `0x79[15]` | `hw_cal_en` | 1b | [0,1] | Start to do hardware calibration | 2K/4K |
| `0x7A[0]` | `keep_bias_con_cal_value` | 1b | [0,1] | keep bias control calibration value for FT | 2K/4K |
| `0x7A[1]` | `bias_con_hw_cal_on` | 1b | [0,1] | Start to do bias control hardware calibration | 2K/4K |
| `0x7A[2]` | `hw_cal_on` | 1b | [0,1] | Start to do hardware calibration | 2K/4K |
| `0x7A[3]` | `new_hw_cal_path` | 1b | [0,1] | Select New calibration circuit | 2K/4K |
| `0x7A[11:8]` | `cal_tog_time` | 4b | [0,15] | How many toggle time need between 0/1 to indicate a stable result | 2K/4K |
| `0x7A[14:12]` | `5us_cnt` | 3b | [0,7] | How many toggle time need between 0/1 to indicate a stable result | 2K/4K |
| `0x7A[15]` | `keep_cal_value` | 1b | [0,1] | keep calibration value for FT | 2K/4K |
| `0x7B[1:0]` | `test_data_sel_0` | 2b | [0,3] | analog 16bit in data sel for test 2'b00 : function data 2'b01: random data 2'b10: force data1 2'b11: force data2 | 2K/4K |
| `0x7B[3:2]` | `test_data_sel_1` | 2b | [0,3] | — | 2K/4K |
| `0x7B[5:4]` | `test_data_sel_2` | 2b | [0,3] | — | 2K/4K |
| `0x7B[7:6]` | `test_data_sel_3` | 2b | [0,3] | — | 2K/4K |
| `0x7B[9:8]` | `test_data_sel_4` | 2b | [0,3] | — | 2K/4K |
| `0x7B[11:10]` | `test_data_sel_5` | 2b | [0,3] | — | 2K/4K |
| `0x7B[13:12]` | `test_data_sel_6` | 2b | [0,3] | — | 2K/4K |
| `0x7B[15:14]` | `test_data_sel_7` | 2b | [0,3] | — | 2K/4K |
| `0x7C[1:0]` | `test_data_sel_8` | 2b | [0,3] | — | 2K/4K |
| `0x7C[3:2]` | `test_data_sel_9` | 2b | [0,3] | — | 2K/4K |
| `0x7C[5:4]` | `test_data_sel_10` | 2b | [0,3] | — | 2K/4K |
| `0x7C[7:6]` | `test_data_sel_11` | 2b | [0,3] | — | 2K/4K |
| `0x7C[9:8]` | `test_data_sel_12` | 2b | [0,3] | — | 2K/4K |
| `0x7C[11:10]` | `test_data_sel_13` | 2b | [0,3] | — | 2K/4K |
| `0x7C[13:12]` | `test_data_sel_14` | 2b | [0,3] | — | 2K/4K |
| `0x7C[15:14]` | `test_data_sel_15` | 2b | [0,3] | — | 2K/4K |
| `0x7D[8]` | `data_inv_by_clk_0` | 1b | [0,1] | test data inv by clk | 2K/4K |
| `0x7D[9]` | `test_prbs_en` | 1b | [0,1] | enable prbs7 test function | 2K/4K |
| `0x7D[10]` | `test_prbs_pat_en` | 1b | [0,1] | enable prbs7 pat start | 2K/4K |
| `0x7E[15:0]` | `force_data1_15_00` | 16b | [0x0,0xFFFF] | test data1 | 2K/4K |
| `0x7F[15:0]` | `force_data2_15_00` | 16b | [0x0,0xFFFF] | test data2 | 2K/4K |
## Bank `0x12426` — MODA4 (24 fields)

> **Hardware Domain**: Secondary analog PHY: CML common-mode feedback enable (`0x10`), per-lane CML `VCM` select (`0x11..0x14`), internal termination (`RINT`) readback (`0x58`), and analog test controls.
> **Dump Command**: `echo Dump,0x12426 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x0E[1]` | `test_mod[1]` | 1b | [0x0,0x1] | MOD test register | 2K/4K |
| `0x0E[2]` | `test_mod[2]` | 1b | [0x0,0x1] | MOD test register | 2K/4K |
| `0x10[15:0]` | `gcr_en_cml_cmfb_chx` | 16b | [0x0,0xFFFF] | cml_cmfb enable of channel x | 2K/4K |
| `0x11[1:0]` | `gcr_vcm_sel_cml_ch00` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch00 | 2K/4K |
| `0x11[5:4]` | `gcr_vcm_sel_cml_ch01` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch01 | 2K/4K |
| `0x11[9:8]` | `gcr_vcm_sel_cml_ch02` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch02 | 2K/4K |
| `0x11[13:12]` | `gcr_vcm_sel_cml_ch03` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch03 | 2K/4K |
| `0x12[1:0]` | `gcr_vcm_sel_cml_ch04` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch04 | 2K/4K |
| `0x12[4]` | `CH12PtoGPO_EN` | 1b | [0,1] | Set GPOIO_OENZ_PADA_OUT_CH set 0 -> GPO | 2K/4K |
| `0x12[5:4]` | `gcr_vcm_sel_cml_ch05` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch05 | 2K/4K |
| `0x12[5]` | `CH13PtoGPO_EN` | 1b | [0,1] | Set GPOIO_OENZ_PADA_OUT_CH | 2K/4K |
| `0x12[9:8]` | `gcr_vcm_sel_cml_ch06` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch06 | 2K/4K |
| `0x12[13:12]` | `gcr_vcm_sel_cml_ch07` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch07 | 2K/4K |
| `0x13[1:0]` | `gcr_vcm_sel_cml_ch08` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch08 | 2K/4K |
| `0x13[5:4]` | `gcr_vcm_sel_cml_ch09` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch09 | 2K/4K |
| `0x13[9:8]` | `gcr_vcm_sel_cml_ch10` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch10 | 2K/4K |
| `0x13[13:12]` | `gcr_vcm_sel_cml_ch11` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch11 | 2K/4K |
| `0x14[1:0]` | `gcr_vcm_sel_cml_ch12` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch12 | 2K/4K |
| `0x14[5:4]` | `gcr_vcm_sel_cml_ch13` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch13 | 2K/4K |
| `0x14[8]` | `CH12NtoGPO_EN` | 1b | [0,1] | Set GPOIO_OENZ_PADA_OUT_CH | 2K/4K |
| `0x14[9:8]` | `gcr_vcm_sel_cml_ch14` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch14 | 2K/4K |
| `0x14[9]` | `CH13NtoGPO_EN` | 1b | [0,1] | Set GPOIO_OENZ_PADA_OUT_CH | 2K/4K |
| `0x14[13:12]` | `gcr_vcm_sel_cml_ch15` | 2b | [0x0,0x3] | gcr_vcm_sel_cml_ch15 | 2K/4K |
| `0x58[15:0]` | `gcr_en_rint_rd` | 16b | [0x0,0xFFFF] | real EN RINT to MOD analog for read | 2K/4K |
