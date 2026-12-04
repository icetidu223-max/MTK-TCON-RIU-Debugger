# MT9216 / MT9011 — MOD Analog PHY (Eye-Diagram) & Digital Framer

Complete register definitions for the high-speed differential analog PHY (`MODA 0x111E`: swing, pre-emphasis, VCM, CML, skew, bias calibration) and digital MOD output framer (`MODD 0x1032`: lane swap, P/N swap, serialization, H-mirror, internal test patterns).

## Bank `0x111E` — MODA (214 fields)

> **Hardware Domain**: High-speed differential output analog PHY: global TX bias current, per-lane swing (`CH0..CH15`), extreme swing, pre-emphasis enable/strength, CML mode, VCM voltage, fine/indirect skew, and hardware bias calibration.
> **Dump Command**: `echo Dump,0x111e > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x00[1:0]` | `CH0_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 0 2'b00: TTL mode/Standby mode 2'b01: LVDS data output mode 2'b10: skew clock output mode 2'b11: Test clock output mode |
| `0x00[3:2]` | `CH1_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 1 |
| `0x00[5:4]` | `CH2_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 2 |
| `0x00[7:6]` | `CH3_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 3 |
| `0x00[9:8]` | `CH4_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 4 |
| `0x00[11:10]` | `CH5_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 5 |
| `0x00[13:12]` | `CH6_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 6 |
| `0x00[15:14]` | `CH7_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 7 |
| `0x01[1:0]` | `CH8_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 8 |
| `0x01[3:2]` | `CH9_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 9 |
| `0x01[5:4]` | `CH10_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 10 |
| `0x01[7:6]` | `CH11_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 11 |
| `0x01[9:8]` | `CH12_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 12 |
| `0x01[11:10]` | `CH13_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 13 |
| `0x01[13:12]` | `CH14_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 14 |
| `0x01[15:14]` | `CH15_OutputCONF` | 2b | 0: TTL; 1: Differiential; 2: Skew CLK | Output mode configuration for channel 15 |
| `0x02[1:0]` | `CH0_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 0 |
| `0x02[3:2]` | `CH1_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 1 |
| `0x02[5:4]` | `CH2_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 2 |
| `0x02[7:6]` | `CH3_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 3 |
| `0x02[9:8]` | `CH4_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 4 |
| `0x02[11:10]` | `CH5_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 5 |
| `0x02[13:12]` | `CH6_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 6 |
| `0x02[15:14]` | `CH7_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 7 |
| `0x03[1:0]` | `CH8_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 8 |
| `0x03[3:2]` | `CH9_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 9 |
| `0x03[5:4]` | `CH10_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 10 |
| `0x03[7:6]` | `CH11_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 11 |
| `0x03[9:8]` | `CH12_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 12 |
| `0x03[11:10]` | `CH13_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 13 |
| `0x03[13:12]` | `CH14_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 14 |
| `0x03[15:14]` | `CH15_Skewadjust` | 2b | [0,3] | Fine tune skew for channel 15 |
| `0x08[7:0]` | `CH0_Swingadjust` | 8b | [0,255] | Control swing of ch0 |
| `0x08[15:8]` | `CH1_Swingadjust` | 8b | [0,255] | Control swing of ch1 |
| `0x09[7:0]` | `CH2_Swingadjust` | 8b | [0,255] | Control swing of ch2 |
| `0x09[15:8]` | `CH3_Swingadjust` | 8b | [0,255] | Control swing of ch3 |
| `0x0A[7:0]` | `CH4_Swingadjust` | 8b | [0,255] | Control swing of ch4 |
| `0x0A[15:8]` | `CH5_Swingadjust` | 8b | [0,255] | Control swing of ch5 |
| `0x0B[7:0]` | `CH6_Swingadjust` | 8b | [0,255] | Control swing of ch6 |
| `0x0B[15:8]` | `CH7_Swingadjust` | 8b | [0,255] | Control swing of ch7 |
| `0x0C[7:0]` | `CH8_Swingadjust` | 8b | [0,255] | Control swing of ch8 |
| `0x0C[15:8]` | `CH9_Swingadjust` | 8b | [0,255] | Control swing of ch9 |
| `0x0D[7:0]` | `CH10_Swingadjust` | 8b | [0,255] | Control swing of ch10 |
| `0x0D[15:8]` | `CH11_Swingadjust` | 8b | [0,255] | Control swing of ch11 |
| `0x0E[7:0]` | `CH12_Swingadjust` | 8b | [0,255] | Control swing of ch12 |
| `0x0E[15:8]` | `CH13_Swingadjust` | 8b | [0,255] | Control swing of ch13 |
| `0x0F[7:0]` | `CH14_Swingadjust` | 8b | [0,255] | Control swing of ch14 |
| `0x0F[15:8]` | `CH15_Swingadjust` | 8b | [0,255] | Control swing of ch15 |
| `0x18[4:0]` | `gcr_pe_adj_ch0` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch0 |
| `0x18[12:8]` | `gcr_pe_adj_ch1` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch1 |
| `0x19[4:0]` | `gcr_pe_adj_ch2` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch2 |
| `0x19[12:8]` | `gcr_pe_adj_ch3` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch3 |
| `0x1A[4:0]` | `gcr_pe_adj_ch4` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch4 |
| `0x1A[12:8]` | `gcr_pe_adj_ch5` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch5 |
| `0x1B[4:0]` | `gcr_pe_adj_ch6` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch6 |
| `0x1B[12:8]` | `gcr_pe_adj_ch7` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch7 |
| `0x1C[4:0]` | `gcr_pe_adj_ch8` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch8 |
| `0x1C[12:8]` | `gcr_pe_adj_ch9` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch9 |
| `0x1D[4:0]` | `gcr_pe_adj_ch10` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch10 |
| `0x1D[12:8]` | `gcr_pe_adj_ch11` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch11 |
| `0x1E[4:0]` | `gcr_pe_adj_ch12` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch12 |
| `0x1E[12:8]` | `gcr_pe_adj_ch13` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch13 |
| `0x1F[4:0]` | `gcr_pe_adj_ch14` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch14 |
| `0x1F[12:8]` | `gcr_pe_adj_ch15` | 5b | [0,31] | Differential output data/clock pre-emphasis level adjust of ch15 |
| `0x30[13:0]` | `Pre_emphasis_EN` | 14b | [0x0,0x3FFF] | Differential output pre-emphasis enable for channel [15:0] |
| `0x31[13:0]` | `gcr_ds_pol_ch` | 14b | [0x0,0x3FFF] | Differential output polarity swap for channel [15:0] |
| `0x32[13:0]` | `gcr_en_rint_ch` | 14b | [0x0,0x3FFF] | Internal resistor enable |
| `0x33[13:0]` | `gcr_en_xswing_ch_13_0` | 14b | [0x0,0x3FFF] | Enable extreme output swing mode in LVDS ch0~13 |
| `0x34[13:0]` | `gcr_ttl_lpm_en_13_0` | 14b | [0x0,0x3FFF] | Enable low-power mode in TTL mode of ch0~13 1'b0: CLK chaneel 1'b1: DATA chaneel |
| `0x35[13:0]` | `gcr_clk_src_sel` | 14b | [0x0,0x3FFF] | clock source selection |
| `0x36[13:0]` | `gcr_test_ch` | 14b | [0x0,0x3FFF] | MOD Driver test mode |
| `0x37[6:0]` | `gcr_bias_con` | 7b | [0,127] | Control swing of bias con |
| `0x37[14:8]` | `en_lvds_ch` | 7b | [0x0,0x7F] | Enable LVDS mode/ 0: MIPI mode |
| `0x38[0]` | `gcr_cken` | 1b | [0,1] | Part A,B,C differential clock enable This pin is used for CH0~CH13 |
| `0x38[1]` | `en_ck_pa` | 1b | [0,1] | Part A differential clock enable This pin is used for CH0~CH3 |
| `0x38[2]` | `en_ck_pb` | 1b | [0,1] | Part B differential clock enable This pin is used for CH4~CH6 |
| `0x38[3]` | `en_ck_pc` | 1b | [0,1] | Part C differential clock enable This pin is used for CH7~CH11 |
| `0x38[4]` | `en_ck_pd` | 1b | [0,1] | Part C differential clock enable This pin is used for CH12~CH13 |
| `0x38[8]` | `en_skewclk_pb` | 1b | [0,1] | Part B skew clock enable This pin is used for CH |
| `0x38[9]` | `en_skewclk_pa` | 1b | [0,1] | Part A skew clock enable This pin is used for CH |
| `0x38[14]` | `gcr_cken_path2` | 1b | [0,1] | enable clock of path2 |
| `0x38[15]` | `en_skewclk_path2` | 1b | [0,1] | enable skew clock of path2 |
| `0x39[6:5]` | `gcr_vcm` | 2b | [0,3] | differential output common mode voltage adjust 2'b00 : 1.2V 2'b01 : 0.9V 2'b10 : 0.8V 2'b11 : 0.6V |
| `0x39[7]` | `gcr_en_cml` | 1b | [0,1] | Enable EPI CML mode |
| `0x39[9:8]` | `ck1x_4dig_phsel_path2` | 2b | [0,3] | test phase |
| `0x39[11:10]` | `ck1x_ana_phsel_path2` | 2b | [0,3] | test phase |
| `0x39[13:12]` | `ck1x_4dig_phsel` | 2b | [0,3] | test phase |
| `0x39[15:14]` | `ck1x_ana_phsel` | 2b | [0,3] | test phase |
| `0x3A[0]` | `pd_ib_mod` | 1b | [0,1] | power down mod bias current source |
| `0x3A[1]` | `gcr_en_mini_skew` | 1b | [0,1] | enable mini skew |
| `0x3A[7:4]` | `gcr_reg_level` | 4b | [0,15] | internal regulator level |
| `0x3A[8]` | `gcr_en_reg` | 1b | [0,1] | enable internal regulator |
| `0x3A[9]` | `gcr_reg_ref_sel` | 1b | [0,1] | internal regulator reference 0:AVDD_MOD 1:DVDD |
| `0x3A[15:12]` | `gcr_bank_clk_sel` | 4b | [0,15] | bank selection for skew clock |
| `0x3B[15:0]` | `test_mod` | 16b | [0x0,0xFFFF] | MOD test register |
| `0x3C[13:0]` | `gcr_en_vby1_ch` | 14b | [0x0,0x3FFF] | enable vby1 GCR by channels |
| `0x40[15:4] + 0x41[11:0]` | `ext_data_en` | 24b | [0x0,0xFFFFFF] | External test bus enable mode for pair0~13 |
| `0x42[15:4] + 0x43[11:0]` | `gpo_oez` | 24b | [0x0,0xFFFFFF] | general purpose pad direction for pair0~13 0: output 1: input |
| `0x44[15:4] + 0x45[11:0]` | `gpo_datain` | 24b | [0x0,0xFFFFFF] | general purpose datain for pair0~13 |
| `0x46[15:4] + 0x47[11:0]` | `mod_gpi` | 24b | [0x0,0xFFFFFF] | general purpose input for pair0~13 |
| `0x48[15:4] + 0x49[15:0]` | `gpo_sel` | 28b | [0x0,0xFFFFFFF] | general purpose output for pair0~13 |
| `0x50[13:0]` | `tcon_out_mux` | 14b | [0,16383] | enable tcon gpo output mux |
| `entry21: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH10N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry20: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH10P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry23: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH11N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry22: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH11P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry25: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH12N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry24: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH12P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry27: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH13N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry26: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH13P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry5: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH2N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry4: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH2P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry7: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH3N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry6: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH3P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry9: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH4N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry8: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH4P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry11: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH5N_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `entry10: 0x51[13:8]; cmd1: 0x51[4:4]; rd: 0x52[3:0]; wr: 0x51[3:0]; wtg: 0x51[15:15]` | `CH5P_Sel` | 4b | 0: TCON0; 1: TCON1; 2: TCON2; 3: TCON3; 4: TCON4; 5: TCON5; 6: TCON6; 7: TCON7; 8: TCON8; 9: TCON9; 10: TCON10; 11: TCON11; 12: TCON12; 13: TCON13; 14: TCON14; 15: TCON15 | tcon_pin_enable_set: 0x51[4] TCON ctrl signal share MOD pad output, configure pad as TCON control signal tcon_pin_mux_set: 0x51[3:0]TCON pin select tcon_pin_sel: 0x51[13:8] MOD pad output tcon_pin_wr: 0x51[15] write trig 0x52 [3:0] :read status for PAD mux select |
| `0x51[4]` | `tcon_pin_enable_set` | 1b | [0,1] | TCON ctrl signal share MOD pad output, configure pad as TCON control signal |
| `0x52[4]` | `tcon_pin_enable_status` | 1b | [0,1] | read status for PAD as TCON mode? |
| `0x53[0]` | `tcon_sfc_cnc_path` | 1b | 0: GPOn; 1: SFC/CNC | TX_12P pin out select; 0: GPOn 1:SFC/CNC |
| `0x58[3:0]` | `ckg_tx_mod` | 4b | [0,15] | tx mod clkgen register [0]: gate [1]:inv [3:2] :sel |
| `0x58[7:4]` | `ckg_tx_mod_osd` | 4b | [0,15] | tx mod osd clkgen register [0]: gate [1]:inv [3:2] :sel |
| `0x58[11:8]` | `ckg_dot_mini_pre2_osd` | 4b | [0,15] | clock gen register of clk_dot_mini_pre_osd bit[0]: gating bit[1]: invert bit[3:2] = 00:normal, 01:osd |
| `0x58[15:12]` | `ckg_dot_mini_pre2` | 4b | [0,15] | clock gen register of clk_dot_mini_pre bit[0]: gating bit[1]: invert bit[3:2] = 00, enable |
| `0x59[3:0]` | `ckg_dot_mini_osd` | 4b | [0,15] | clock gen register of clk_dot_mini_osd bit[0]: gating bit[1]: invert bit[3:2] = 00:normal, 01:osd |
| `0x59[7:4]` | `ckg_dot_mini_pre_osd` | 4b | [0,15] | clock gen register of clk_dot_mini_pre_osd bit[0]: gating bit[1]: invert bit[3:2] = 00:normal, 01:osd |
| `0x59[11:8]` | `ckg_dot_mini` | 4b | [0,15] | clock gen register of clk_dot_mini bit[0]: gating bit[1]: invert bit[3:2] = 00, enable |
| `0x59[15:12]` | `ckg_dot_mini_pre` | 4b | [0,15] | clock gen register of clk_dot_mini_pre bit[0]: gating bit[1]: invert bit[3:2] = 00, enable |
| `0x60[1:0]` | `test_data_sel_0` | 2b | [0,3] | sel mod test data for pair 0 0: original data 1: random data 2: force data set 1 3: force data set 2 |
| `0x60[3:2]` | `test_data_sel_1` | 2b | [0,3] | sel mod test data for pair1 |
| `0x60[5:4]` | `test_data_sel_2` | 2b | [0,3] | sel mod test data for pair2 |
| `0x60[7:6]` | `test_data_sel_3` | 2b | [0,3] | sel mod test data for pair3 |
| `0x60[9:8]` | `test_data_sel_4` | 2b | [0,3] | sel mod test data for pair4 |
| `0x60[11:10]` | `test_data_sel_5` | 2b | [0,3] | sel mod test data for pair5 |
| `0x60[13:12]` | `test_data_sel_6` | 2b | [0,3] | sel mod test data for pair6 |
| `0x60[15:14]` | `test_data_sel_7` | 2b | [0,3] | sel mod test data for pair7 |
| `0x61[1:0]` | `test_data_sel_8` | 2b | [0,3] | sel mod test data for pair8 |
| `0x61[3:2]` | `test_data_sel_9` | 2b | [0,3] | sel mod test data for pair9 |
| `0x61[5:4]` | `test_data_sel_10` | 2b | [0,3] | sel mod test data for pair10 |
| `0x61[7:6]` | `test_data_sel_11` | 2b | [0,3] | sel mod test data for pair11 |
| `0x61[9:8]` | `test_data_sel_12` | 2b | [0,3] | sel mod test data for pair12 |
| `0x61[11:10]` | `test_data_sel_13` | 2b | [0,3] | sel mod test data for pair13 |
| `0x61[13:12]` | `test_data_sel_14` | 2b | [0,3] | sel mod test data for pair14 |
| `0x61[15:14]` | `test_data_sel_15` | 2b | [0,3] | sel mod test data for pair15 |
| `0x62[0]` | `data_inv_by_clk_0` | 1b | [0,1] | data inverse each clock toggle for pair0 |
| `0x62[1]` | `data_inv_by_clk_1` | 1b | [0,1] | data inverse each clock toggle for pair1 |
| `0x62[2]` | `data_inv_by_clk_2` | 1b | [0,1] | data inverse each clock toggle for pair2 |
| `0x62[3]` | `data_inv_by_clk_3` | 1b | [0,1] | data inverse each clock toggle for pair3 |
| `0x62[4]` | `data_inv_by_clk_4` | 1b | [0,1] | data inverse each clock toggle for pair4 |
| `0x62[5]` | `data_inv_by_clk_5` | 1b | [0,1] | data inverse each clock toggle for pair5 |
| `0x62[6]` | `data_inv_by_clk_6` | 1b | [0,1] | data inverse each clock toggle for pair6 |
| `0x62[7]` | `data_inv_by_clk_7` | 1b | [0,1] | data inverse each clock toggle for pair7 |
| `0x62[8]` | `data_inv_by_clk_8` | 1b | [0,1] | data inverse each clock toggle for pair8 |
| `0x62[9]` | `data_inv_by_clk_9` | 1b | [0,1] | data inverse each clock toggle for pair9 |
| `0x62[10]` | `data_inv_by_clk_10` | 1b | [0,1] | data inverse each clock toggle for pair10 |
| `0x62[11]` | `data_inv_by_clk_11` | 1b | [0,1] | data inverse each clock toggle for pair11 |
| `0x62[12]` | `data_inv_by_clk_12` | 1b | [0,1] | data inverse each clock toggle for pair12 |
| `0x62[13]` | `data_inv_by_clk_13` | 1b | [0,1] | data inverse each clock toggle for pair13 |
| `0x62[14]` | `data_inv_by_clk_14` | 1b | [0,1] | data inverse each clock toggle for pair14 |
| `0x62[15]` | `data_inv_by_clk_15` | 1b | [0,1] | data inverse each clock toggle for pair15 |
| `0x63[15:0]` | `tester_pix_1` | 16b | [0x0,0xFFFF] | analog testpix output |
| `0x64[1:0]` | `debug_out_sel` | 2b | [0,3] | select debug output |
| `0x64[14]` | `test_prbs_en` | 1b | [0,1] | test prbs enable |
| `0x64[15]` | `test_prbs_pat_en` | 1b | [0,1] | test prbs pattern enable |
| `0x65[13:0]` | `prbs_bit_error_cnt` | 14b | [0x0,0x3FFF] | PRBS BIT Error cnt when reg_prbs_compare_en = 1, CH00 ~ CH07 |
| `0x65[14]` | `prbs_bit_error_cnt_clr` | 1b | [0,1] | clear reg_prbs_bit_error_cnt |
| `0x65[15]` | `prbs_compare_en` | 1b | [0,1] | PRBS compare enable |
| `0x66[13:0]` | `prbs_bit_error_cnt_osd` | 14b | [0x0,0x3FFF] | PRBS BIT Error cnt when reg_prbs_compare_en = 1, CH08 ~ CH13 |
| `0x67[5:0]` | `skew_ch_sel` | 6b | [0,63] | skew channel select |
| `0x67[6]` | `skew_wr` | 1b | [0,1] | skew value write toggle |
| `0x67[7]` | `skew_en` | 1b | [0,1] | skew function enable |
| `0x67[11:8]` | `skew_wr_value` | 4b | [0,15] | skew write value |
| `0x67[15:12]` | `skew_ch_status` | 4b | [0,15] | skew value read by channel |
| `0x68[0]` | `vs_oez` | 1b | [0,1] | TTL-VS_OEZ |
| `0x68[1]` | `hs_oez` | 1b | [0,1] | TTL-HS_OEZ |
| `0x68[2]` | `de_oez` | 1b | [0,1] | TTL-DE_OEZ |
| `0x68[3]` | `ck_oez` | 1b | [0,1] | TTL-CK_OEZ |
| `0x68[4]` | `lvds_lb_oez` | 1b | [0,1] | LVDS_LB_OEZ |
| `0x68[5]` | `lvds_la_oez` | 1b | [0,1] | LVDS_LA_OEZ |
| `0x68[6]` | `ttl_8bit_new` | 1b | [0,1] | to support 8bit TTL output panel of new package |
| `0x68[7]` | `ttl_6bit_new` | 1b | [0,1] | to support 6bit TTL output panel of new package |
| `0x68[11:8]` | `clkdlysel` | 4b | [0,15] | clock delay for TTL output |
| `0x68[15:12]` | `eclkdlysel` | 4b | [0,15] | de delay for TTL output |
| `0x69[9:0]` | `skew_other` | 10b | [0,1023] | ttl skew for others [1:0]: ODD Green [3:2]: ODD Blue [5:4]: EVEN Red [7:6]: EVEN Green [9:8]: EVEN Blue |
| `0x69[11:10]` | `skew` | 2b | [0,3] | ODD Red TTL data skew |
| `0x69[12]` | `ttl_clk_inv` | 1b | [0,1] | TTL clock inv |
| `0x69[15]` | `sw_rst` | 1b | [0,1] | software reset |
| `0x70[2:0]` | `gcr_cal_level` | 3b | [0,7] | Select calibration target voltage 00: 250mV, 01:350mV, 10: 300mV, 11: 200mV |
| `0x70[6:3]` | `gcr_cal_src` | 4b | [0,15] | Select calibration source pair |
| `0x70[7]` | `gcr_cal_en` | 1b | [0,1] | Enable calibration function |
| `0x70[12]` | `keep_bias_con_cal_value` | 1b | [0,1] | Keep BIAS con hardware calibration value |
| `0x70[13]` | `bias_con_hw_cal_on` | 1b | [0,1] | BIAS con hardware calibration on |
| `0x70[14]` | `cal_one_channel` | 1b | [0,1] | Calibrate only one channel |
| `0x71[15:0]` | `1ms_cnt` | 16b | [0x0,0xFFFF] | when 12MHz xtal clock, count 12000 times is 1ms |
| `0x72[7:0]` | `hw_cal_wait` | 8b | [0,255] | How many ms to wait tostart to do caliibration after reg_hw_cal_en set 1 |
| `0x72[11:8]` | `cal_tog_time` | 4b | [0,15] | How many toggle time need between 0/1 to indicate a stable result |
| `0x72[14]` | `hw_cal_on` | 1b | [0,1] | Original hardware calibration on |
| `0x72[15]` | `keep_cal_value` | 1b | [0,1] | keep calibration value for FT |
| `0x73[7:0]` | `icon_result` | 8b | [0,255] | calibration icon result |
| `0x73[13]` | `cal_fail` | 1b | [0,1] | calibration fail flag |
| `0x73[14]` | `cal_finish` | 1b | [0,1] | calibration finish flag |
| `0x73[15]` | `hw_cal_en` | 1b | [0,1] | Start to do hardware calibration |
| `0x74[8]` | `c_cal_out` | 1b | [0,1] | calibration result output 1: higher than target 0: lower than target |
| `0x76[14:0]` | `hw_rint_th` | 15b | [0,32767] | Speed > 1.5Gbps, auto ON rint 12M : h400 ; 24M : h200 |
| `0x76[15]` | `hw_rint_en` | 1b | [0,1] | Enable auto RINT on/off. |
| `0x77[15:0]` | `hw_rint_cnt_value` | 16b | [0x0,0xFFFF] | Select calibration source pair |
| `0x78[15:0]` | `mod_a_dummy0` | 16b | [0x0,0xFFFF] | dummy register |
| `0x79[15:0]` | `mod_a_dummy1` | 16b | [0x0,0xFFFF] | dummy register |
| `0x7A[1:0]` | `lockn_mux` | 2b | [0,3] | lockn mux 0:vedio 1: osd |
| `0x7A[3:2]` | `htpdn_mux` | 2b | [0,3] | htpdn mux 0:vedio 1: osd |
| `0x7A[4]` | `vby1_ctrl_sel_video` | 1b | [0,1] | video path lockn/htdpn in select 0: from MOD gpi 1: from TOP gpi |
| `0x7A[5]` | `vby1_ctrl_sel_OSD` | 1b | [0,1] | OSD path lockn/htdpn in select 0: from MOD gpi 1: from TOP gpi |
| `0x7F[15:0]` | `clken_bitmap` | 16b | [0x0,0xFFFF] | Clock gated for power save, "1" is clk ON, "0" is clk OFF, default all gated. [0]: TTL [15]: Debug model; PRBS/HW CAL |
## Bank `0x1032` — MODD (275 fields)

> **Hardware Domain**: Digital MOD output formatter, lane free-swap matrix, P/N polarity swap, pixel odd/even ordering, horizontal mirror, serializer control, MOD TGEN / VxDE mode, and internal test patterns.
> **Dump Command**: `echo Dump,0x1032 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x01[1:0]` | `debug_out_sel` | 2b | [0,3] | select debug output from MFT/MOD/TC |
| `0x01[3:2]` | `mod_debug_out_sel` | 2b | [0,3] | select debug output of MOD_TOP |
| `0x01[11:4]` | `pat_a` | 8b | [0,255] | A pattern color depth |
| `0x01[12]` | `pat_rgbw_en` | 1b | [0,1] | RGBW pattern enable |
| `0x01[13]` | `pat_osd_en` | 1b | [0,1] | test pattern enable |
| `0x01[14]` | `cross_box` | 1b | [0,1] | reserved |
| `0x01[15]` | `TEST_PAT_EN_frame` | 1b | [0,1] | test pattern enable |
| `0x02[9:0]` | `pat_r` | 10b | [0,1023] | red pattern color depth |
| `0x03[9:0]` | `pat_g` | 10b | [0,1023] | green pattern color depth |
| `0x04[9:0]` | `pat_b` | 10b | [0,1023] | blue pattern color depth |
| `0x05[3:0]` | `r_fall` | 4b | [0,15] | red pattern generator waveform fall position |
| `0x05[7:4]` | `r_rise` | 4b | [0,15] | red pattern generator waveform rise position |
| `0x05[11:8]` | `r_prd` | 4b | [0,15] | red pattern generator waveform period |
| `0x05[14]` | `r_shift` | 1b | [0,1] | red shift pattern |
| `0x05[15]` | `r_pol` | 1b | [0,1] | red pattern en signal polarity |
| `0x06[3:0]` | `g_fall` | 4b | [0,15] | green pattern generator waveform fall position |
| `0x06[7:4]` | `g_rise` | 4b | [0,15] | green pattern generator waveform rise position |
| `0x06[11:8]` | `g_prd` | 4b | [0,15] | green pattern generator waveform period |
| `0x06[14]` | `g_shift` | 1b | [0,1] | green shift pattern |
| `0x06[15]` | `g_pol` | 1b | [0,1] | green pattern en signal polarity |
| `0x07[3:0]` | `b_fall` | 4b | [0,15] | blue pattern generator waveform fall position |
| `0x07[7:4]` | `b_rise` | 4b | [0,15] | blue pattern generator waveform rise position |
| `0x07[11:8]` | `b_prd` | 4b | [0,15] | blue pattern generator waveform period |
| `0x07[14]` | `b_shift` | 1b | [0,1] | blue shift pattern |
| `0x07[15]` | `b_pol` | 1b | [0,1] | blue pattern en signal polarity |
| `0x08[3:0]` | `free_ch0_swap` | 4b | [0,15] | channel 0 free swap |
| `0x08[7:4]` | `free_ch1_swap` | 4b | [0,15] | channel 1 free swap |
| `0x08[11:8]` | `free_ch2_swap` | 4b | [0,15] | channel 2 free swap |
| `0x08[15:12]` | `free_ch3_swap` | 4b | [0,15] | channel 3 free swap |
| `0x09[3:0]` | `free_ch4_swap` | 4b | [0,15] | channel 4 free swap |
| `0x09[7:4]` | `free_ch5_swap` | 4b | [0,15] | channel 5 free swap |
| `0x09[11:8]` | `free_ch6_swap` | 4b | [0,15] | channel 6 free swap |
| `0x09[15:12]` | `free_ch7_swap` | 4b | [0,15] | channel 7 free swap |
| `0x0A[3:0]` | `free_ch8_swap` | 4b | [0,15] | channel 8 free swap |
| `0x0A[7:4]` | `free_ch9_swap` | 4b | [0,15] | channel 9 free swap |
| `0x0A[11:8]` | `free_ch10_swap` | 4b | [0,15] | channel 10 free swap |
| `0x0A[15:12]` | `free_ch11_swap` | 4b | [0,15] | channel 11 free swap |
| `0x0B[3:0]` | `free_ch12_swap` | 4b | [0,15] | channel 12 free swap |
| `0x0B[7:4]` | `free_ch13_swap` | 4b | [0,15] | channel 13 free swap |
| `0x0B[11:8]` | `free_ch14_swap` | 4b | [0,15] | channel 14 free swap |
| `0x0B[15:12]` | `free_ch15_swap` | 4b | [0,15] | channel 15 free swap |
| `0x0C[5:0]` | `2lc_pix_swap` | 6b | [0,63] | swap 2lc pixel position |
| `0x0C[15]` | `2lc_pix_enable` | 1b | [0,1] | enable 2lc mode pix swap |
| `0x0D[3:0]` | `info2pwm_sel` | 4b | [0,15] | sel of the observed level to PWM for debug 0 : MOD input 1 : After MFT 2 : Before Vby1_V 3 : Before Vby1_O |
| `0x0D[4]` | `pwm_src_sel` | 1b | [0,1] | PWM input vsync/hsync select 0: MOD input 1: MFT output |
| `0x0D[7]` | `sram_sd_en` | 1b | [0,1] | sram sd en |
| `0x0D[8]` | `ext_pad_oen` | 1b | [0,1] | PAD OEN control for SFC/LOCK...etc |
| `0x0D[9]` | `sfc_cnc_sel` | 1b | [0,1] | MOD_CH12P output sel (0 : SFC ; 1 : CNC) |
| `0x0E[0]` | `mod_1pto2p_bypass` | 1b | [0,1] | bypass mod 1p to 2p |
| `0x0E[14]` | `de2to1_enable_2` | 1b | [0,1] | de2to1 for 3D PDP mode |
| `0x0E[15]` | `mft_lb_en` | 1b | [0,1] | enable mft LB for LR output |
| `0x0F[9:0]` | `pat_w` | 10b | [0,1023] | white pattern color depth |
| `0x0F[11:0]` | `auto_n_vsync` | 12b | [0,4095] | the color bar in H direction move every N vsync when reg_test_h_line_mode=1 original : h_st ~ h_end After : the h_st~h_end color bar will right shift every N vsync |
| `0x0F[12]` | `auto_en` | 1b | [0,1] | Enable of auto move |
| `0x10[9:0]` | `pat2_w___green in rgbw` | 10b | [0,1023] | white pattern color depth |
| `0x10[12:0]` | `auto_test_max` | 13b | [0,8191] | The end_point of auto_move, suggest to fill Htt - 1 default : 3840 - 1 |
| `0x1B[6]` | `mft_keep_vb_de_out` | 1b | [0,1] | En for keeping the continue de_out in Vblanking in MFT |
| `0x1B[7]` | `mft_vb_mask_lb_wr` | 1b | [0,1] | mask v blanking line buffer write |
| `0x20[2:0]` | `mft_mode` | 3b | [0,7] | [2:0] = 0 => reg_mft_bypass_mode [2:0] = 1 => reg_2p_to_1p_mode [2:0] = 2 => reg_div2_mode [2:0] = 3 => reg_div4_mode [2:0] = 4 => reg_div8_mode |
| `0x20[3]` | `mft_2p_to_1p_mode` | 1b | [0,1] | enable_2p_to_1p_mode |
| `0x20[14]` | `mft_h_mirror` | 1b | [0,1] | de2to1 for 3D PDP mode |
| `0x20[15]` | `de2to1_enable_1` | 1b | [0,1] | de2to1 for 3D PDP mode |
| `0x21[11:0]` | `dly_value` | 12b | [0,4095] | set Hsync, Vsync delay for output |
| `0x21[13:12]` | `vfde_dly_mux` | 2b | [0,3] | vfde dly mux [1:0] = 0; => dly 0 hsync [1:0] = 0; => dly 1 hsync [1:0] = 0; => dly 2 hsync [1:0] = 0; => dly 3 hsync |
| `0x22[12:0]` | `hsize` | 13b | [0,8191] | set horizontal line size, ex: FHD: reg_hsize = 1920 not 1919 |
| `0x23[10:0]` | `base1_addr` | 11b | [0,2047] | set read base addr 4BLK = hsize/4 8BLK = hsize/8 |
| `0x24[10:0]` | `base2_addr` | 11b | [0,2047] | set read base addr 8BLK = hsize*(2/8) |
| `0x25[10:0]` | `base3_addr` | 11b | [0,2047] | set read base addr 8BLK = hsize*(3/8) |
| `0x26[12:0]` | `div_len` | 13b | [0,8191] | divider length 2BLK = hsize/2 4BLK = hsize/4 8BLK = hsize/8 |
| `0x27[0]` | `mft_vld_cnt_rst_by_sync` | 1b | [0,1] | time slot counter reset by Vsync_pos or Hsync_pos |
| `0x27[1]` | `mft_vld_cnt_rst_sync_sel` | 1b | [0,1] | time slot counter reset sync select: 0:Vsync_pos 1:Hsync_pos |
| `0x27[13:8]` | `mft_vld_wrap_fix_htt` | 6b | [0,63] | valid wrap counter for fix htt to times of lanes; default=24-1 to meet all TS(3/4/6/12) & 30to20(x2) |
| `0x27[14]` | `mft_ctrl_ts_fix_disable` | 1b | [0,1] | disable Vsync/Hsync/VFDE signal align by Time Slot vld |
| `0x27[15]` | `mft_rd_trig_fix_htt_disable` | 1b | [0,1] | disable read trigger fix htt ot times of lanes |
| `0x28[6:0]` | `ctrl_width_value` | 7b | [0,127] | set Hsync, Vsync width for output |
| `0x29[14:0]` | `ctrl_delay_value` | 15b | [0,32767] | set Hsync, Vsync delay for output |
| `0x29[15]` | `ctrl_delay_en` | 1b | [0,1] | set Hsync, Vsync delay enable for output |
| `0x2A[14:0]` | `rd_de_delay_value` | 15b | [0,32767] | set Read de delay for output; default=64 to meet all TS (3/4/6/12/24) |
| `0x2A[15]` | `rd_de_delay_en` | 1b | [0,1] | set Read de delay enable for output |
| `0x2B[0]` | `mft_ctrl_regen_mode` | 1b | [0,1] | MFT sync signal regen by Time Slot, 0: New Mode; 1:Old mode |
| `0x2B[1]` | `mft_read_trig_sel` | 1b | [0,1] | select read side trig by 0:DE_TS_pos; 1:BP_TS_pos |
| `0x2B[2]` | `mft_vde_no_pipe1h` | 1b | [0,1] | TS re-gen VDE, no pipe delay 1H |
| `0x2B[3]` | `mft_vs_no_pipe1h` | 1b | [0,1] | TS re-gen Vsync, no pipe delay 1H |
| `0x2B[15:12]` | `mft_read_trig_tune` | 4b | [0,15] | keep 0 in normal mode,and change mft_read_hde_st to decision read trig position |
| `0x2C[15:0]` | `mft_read_hde_st` | 16b | [0x0,0xFFFF] | set read trig position (unit:TS), when ctrl_regen_mode=New mode & mft_read_trig_sel=1 |
| `0x2D[15:0]` | `dummy_register` | 16b | [0x0,0xFFFF] | dummy register |
| `0x2F[15:0]` | `clken_bitmap` | 16b | [0x0,0xFFFF] | Clock gated for power save, "1" is clk ON, "0" is clk OFF, default all gated. [0]: LVDS [1]: Vby1 Video [2]: TCON Path; Gated all tcon path [3]: 4K.TCON [4]: Mini [5]: CMPI [6]: CHPI [7]: EPI [8]: iSP [9]: USI-T [10]: 30bto20b; need on for TCON 10bit [11]: Vby1 OSD [12]: 2K.TCON [13]: 4K Mini [14]: TCON central setting [15]: Debug model; Detect/MOD_TGEN |
| `0x30[1:0]` | `sel_or` | 2b | [0,3] | odd red sel |
| `0x30[3:2]` | `sel_og` | 2b | [0,3] | odd green sel |
| `0x30[5:4]` | `sel_ob` | 2b | [0,3] | odd blue sel |
| `0x30[7:6]` | `sel_er` | 2b | [0,3] | even red sel |
| `0x30[9:8]` | `sel_eg` | 2b | [0,3] | even green sel |
| `0x30[11:10]` | `sel_eb` | 2b | [0,3] | even blue sel |
| `0x30[12]` | `argb_vby` | 1b | [0,1] | argb8888 vby1 case |
| `0x30[13]` | `argb_lvds` | 1b | [0,1] | argb8888 lvds case |
| `0x30[14]` | `sel_ext_bit` | 1b | [0,1] | sel extend bit 0: osd_de 1: three_d_flag |
| `0x31[1:0]` | `interlace_res_bit_mux` | 2b | [0,3] | interlace mode field signal insert into vby1 reserve bit [0]: interlace field signal insert to Vby1 RES[24] [1]: interlace field signal insert to Vby1 RES[25] |
| `0x32[0]` | `mod_clk_gate_en` | 1b | [0,1] | gate mod clk enable |
| `0x32[1]` | `mini_clk_gate_en` | 1b | [0,1] | gate mini fifo clk enable |
| `0x32[2]` | `clk_fifo_osd_gate_disable` | 1b | [0,1] | disable clock gating of clk_fifo_osd |
| `0x32[3]` | `clk_vby1_osd_gate_disable` | 1b | [0,1] | disable clock gating of clk_vby1_osd |
| `0x32[4]` | `clk_osd2mod_gate_disable` | 1b | [0,1] | disable clock gating of clk_osd2mod |
| `0x32[5]` | `clk_vby1_gate_disable` | 1b | [0,1] | disable clock gating of clk to vby1 |
| `0x32[6]` | `clk_mod_sr_wclk_gate_disable` | 1b | [0,1] | disable clock gating of clk_mod_sr_wclk |
| `0x32[7]` | `clk_odclk_gate_disable` | 1b | [0,1] | disable clock gating of clk_odclk |
| `0x32[8]` | `epi_wclk_ov1` | 1b | [0,1] | select seri_data_rdy to control wclk clk enable for EPI case |
| `0x32[15]` | `digi_seri_test_en` | 1b | [0,1] | test enable of digi seri |
| `0x33[14] + 0x34[12] + 0x34[13] + 0x33[13]` | `data_format` | 4b | 0: LVDS; 1: miniLVDS; 2: CMPI-10bit; 3: EPI-10bit(case1); 4: EPI-8bit; 5: EPI-10bit(case2); 6: Vx1; 7: CMPI-8bit; 8: USIT; 9: ISP; 10: CHPI | {reg_data_format4,reg_data_format3,reg_data_format2,reg_data format} |
| `0x34[5:4]` | `mini_order_sel` | 2b | [0,3] | MINIxxx order four Mode select |
| `0x34[7:6]` | `mini_order_mode` | 2b | [0,3] | 2'd0 : Bypass 2'd1 : MINI238 order 2'd2 : MINI168 order 2'd3 : MINI138 order |
| `0x34[15:14] + 0x34[11]` | `datax_sel` | 3b | 0: LVDS; 1: miniLVDS; 2: EPI; 3: Vby1; 4: CMPI; 5: USI-T; 6: ISP; 7: CHPI | digital serializer source mux, { reg_datax_sel_3, reg_datax_sel[1:0] } |
| `0x3E[13:0]` | `miniclk_sel` | 14b | [0,16383] | select pair number as minilvds clk |
| `0x3E[15:14]` | `miniclk_phase` | 2b | [0,3] | minilvds clock phase sel : 01 or 10 |
| `0x40[0]` | `clkb` | 1b | [0,1] | CLKB |
| `0x40[1]` | `rsclk_testmd` | 1b | [0,1] | RSCLK_TESTMD |
| `0x40[2]` | `lvds_ti` | 1b | [0,1] | LVDS_TI 0: JEIDA mode 1: VESA mode with reg_ti_bitmode |
| `0x40[3]` | `pdp_10bit` | 1b | [0,1] | PDP_10BIT for pair swap with reg_ch_swap |
| `0x40[4]` | `lvds_plasma_a` | 1b | [0,1] | LVDS_PLASMA for Channel A |
| `0x40[5]` | `ch_polarity` | 1b | [0,1] | channel polarity p/n swap for LVDS pair |
| `0x40[6]` | `ch_swap` | 1b | [0,1] | for pair swapping with reg_pdp_10bit |
| `0x40[7]` | `lvds_osd_a` | 1b | [0,1] | lvds osd enble for Channel A |
| `0x40[8]` | `fpga_od_lvds` | 1b | [0,1] | 0 : LVDS normal mode 1 : FPGA TEST : tcon_wdata process by line-od --> LVDS |
| `0x41[7:0]` | `tester_pix_2` | 8b | [0,255] | analog testpix output |
| `0x41[8]` | `osdde_by_pix` | 1b | [0,1] | sel osdde pixel mode |
| `0x41[10]` | `pdp_ch4_set_a` | 1b | [0,1] | PDP_CH4_SET for channel A |
| `0x41[11]` | `pdp_ch4_en_a` | 1b | [0,1] | PDP_CH4_EN channel A |
| `0x41[12]` | `pdp_ch3_set_a` | 1b | [0,1] | PDP_CH3_SET channel A |
| `0x41[13]` | `pdp_ch3_en_a` | 1b | [0,1] | PDP_CH3_EN channel A |
| `0x41[14]` | `pdp_mask_set_a` | 1b | [0,1] | PDP_MASK_SET DE channel A |
| `0x41[15]` | `pdp_mask_en_a` | 1b | [0,1] | PDP_MASK_EN DE channel A |
| `0x42[1:0]` | `pair_swap_mor` | 2b | [0,3] | more pair swap mode |
| `0x42[2]` | `en_vs_on_osd` | 1b | [0,1] | vsync on osd enable |
| `0x42[3]` | `en_osd_lvds` | 1b | [0,1] | emable osd lvds path |
| `0x42[5:4]` | `pdp_10bit_mor` | 2b | [0,3] | more pair swap mode |
| `0x42[7:6]` | `shift_lvds_pair` | 2b | [0,3] | shift lvds arrangement for different substrate |
| `0x42[8]` | `en_more_pair_swap` | 1b | [0,1] | enable more pair swap |
| `0x42[9]` | `en_test_lvds` | 1b | [0,1] | enable test path to lvds output |
| `0x42[10]` | `lvds_plasma_b` | 1b | [0,1] | LVDS_PLASMA for Channel B |
| `0x42[11]` | `lvds_osd_b` | 1b | [0,1] | lvds osd enble for Channel B |
| `0x42[12]` | `sw_rst` | 1b | [0,1] | software reset |
| `0x42[13]` | `osd_on_de_a` | 1b | [0,1] | PDP osd de on DE channel A |
| `0x42[14]` | `osd_on_de_b` | 1b | [0,1] | PDP osd de on DE channel B |
| `0x42[15]` | `osd_de_inv` | 1b | [0,1] | invert OSD DE |
| `0x43[0]` | `clk_pair_swap` | 1b | [0,1] | more lvds clock pair swap |
| `0x43[7:1]` | `lvds_clock_phase` | 7b | [0,127] | clock phase could be set by register |
| `0x43[10]` | `pdp_ch4_set_b` | 1b | [0,1] | PDP_CH4_SET for channel B |
| `0x43[11]` | `pdp_ch4_en_b` | 1b | [0,1] | PDP_CH4_EN channel B |
| `0x43[12]` | `pdp_ch3_set_b` | 1b | [0,1] | PDP_CH3_SET channel B |
| `0x43[13]` | `pdp_ch3_en_b` | 1b | [0,1] | PDP_CH3_EN channel B |
| `0x43[14]` | `pdp_mask_set_b` | 1b | [0,1] | PDP_MASK_SET DE channel B |
| `0x43[15]` | `pdp_mask_en_b` | 1b | [0,1] | PDP_MASK_EN DE channel B |
| `0x44[11]` | `lck_phase_sel` | 1b | [0,1] | phase select of TTL clkx2, 1:phase ahead 90 degree |
| `0x44[15:14]` | `data_test_sel` | 2b | [0,3] | Data select from test module |
| `0x45[0]` | `vby1_hs_inv` | 1b | [0,1] | Hsync polarity invert in VBY1 |
| `0x45[1]` | `vby1_vs_inv` | 1b | [0,1] | Vsync polarity invert in VBY1 |
| `0x45[2]` | `vby1_osd_hs_inv` | 1b | [0,1] | Hsync polarity invert in VBY1 OSD |
| `0x45[3]` | `vby1_osd_vs_inv` | 1b | [0,1] | Vsync polarity invert in VBY1 OSD |
| `0x45[5]` | `ft_lvds_mode` | 1b | [0,1] | FT mode LVDS test for 28ch |
| `0x45[6]` | `lvds_testermd` | 1b | [0,1] | LVDS_TESTERMD |
| `0x45[7]` | `bound_rsds` | 1b | [0,1] | RSDS mode |
| `0x45[8]` | `bound_mini` | 1b | [0,1] | miniLVDS mode |
| `0x45[9]` | `bounding` | 1b | [0,1] | bonding |
| `0x45[15]` | `frc_1px2_in` | 1b | [0,1] | enable frc 1px2 input |
| `0x48[0]` | `lr_interleave_lvds_en` | 1b | [0,1] | enable LR output |
| `0x48[1]` | `en_3d_checkboard` | 1b | [0,1] | enable checkboard mode |
| `0x48[2]` | `inv_checkboard_line_cnt` | 1b | [0,1] | invert line select for L/R pixel in checkbaord mode |
| `0x48[9]` | `rs_testermd` | 1b | [0,1] | tester mode for rsds |
| `0x49[0]` | `interlace_out` | 1b | [0,1] | interlace output |
| `0x49[1]` | `front_back` | 1b | [0,1] | FRONT_BACK |
| `0x49[7:6]` | `mlx_method` | 2b | [0,3] | output format selection for TTL output; 10: 8-bit 01: 6-bit Other: 10-bit |
| `0x49[8]` | `revl` | 1b | [0,1] | reverse output pix |
| `0x49[9]` | `wdg` | 1b | [0,1] | blanking time data become all 1 |
| `0x49[10]` | `obn` | 1b | [0,1] | reserved |
| `0x49[12]` | `omlx` | 1b | [0,1] | odd LSB and MSB swapping |
| `0x49[14]` | `emlx` | 1b | [0,1] | even LSB and MSB swapping |
| `0x49[15]` | `gate_de` | 1b | [0,1] | output de gating |
| `0x4A[0]` | `abswitch` | 1b | [0,1] | odd -even LVDS channel switch |
| `0x4A[1]` | `dualmode` | 1b | [0,1] | dual LVDS channel selection |
| `0x4A[2]` | `de_invert` | 1b | [0,1] | output DE invert |
| `0x4A[3]` | `vs_invert` | 1b | [0,1] | output Vsync invert |
| `0x4A[4]` | `clk_invert` | 1b | [0,1] | output clock invert |
| `0x4A[5]` | `clkb_tc_reg` | 1b | [0,1] | GPOA clock gating |
| `0x4A[6]` | `ttl_lvds` | 1b | [0,1] | TTL dual clock output |
| `0x4A[7]` | `svm_half_step` | 1b | [0,1] | SVM half step |
| `0x4A[8]` | `pua` | 1b | [0,1] | VSYNC and CLOCK for TTL gating |
| `0x4A[9]` | `ecp` | 1b | [0,1] | TC clock invert 1 |
| `0x4A[10]` | `ocp` | 1b | [0,1] | TC clock invert 2 |
| `0x4A[11]` | `hs_remo` | 1b | [0,1] | GPO or original Hsync selection |
| `0x4A[12]` | `hs_invert` | 1b | [0,1] | Hsync invert |
| `0x4A[13]` | `interlace_hs_gate` | 1b | [0,1] | interlace Hsync gate |
| `0x4A[14]` | `inter_hs` | 1b | [0,1] | interlace Hsync |
| `0x4A[15]` | `autovs_early` | 1b | [0,1] | auto Vsync early DE |
| `0x4B[1:0]` | `ti_bitmode` | 2b | [0,3] | TI bitmode; 0x: 10-bit 10: 8-bit 11: 6-bit |
| `0x4B[2]` | `mask_ttl_dual` | 1b | [0,1] | mask dual channel de output |
| `0x4B[3]` | `osdde_lr_swap` | 1b | [0,1] | osd de lr swap |
| `0x4C[2:0]` | `channel_sel` | 3b | [0,7] | CRC testing channel selection |
| `0x4C[3]` | `crc_en` | 1b | [0,1] | CRC testing enable |
| `0x4C[4]` | `crc_clr` | 1b | [0,1] | CRC testing clear |
| `0x4C[7]` | `crc_error` | 1b | [0,1] | CRC testing error |
| `0x4F[12:0]` | `H_line_ST` | 13b | [0,8191] | test h line start |
| `0x4F[14]` | `test_h_inv` | 1b | [0,1] | test h line mode for H_RIM |
| `0x4F[15]` | `H_line_EN` | 1b | 0: H Line disable; 1: H Line enable | test h line mode |
| `0x50[12:0]` | `H_line_END` | 13b | [0,8191] | test h line end |
| `0x51[11:0]` | `V_line_ST` | 12b | [0,4095] | test v line start |
| `0x51[14]` | `test_v_inv` | 1b | [0,1] | test v line mode for V_RIM |
| `0x51[15]` | `V_line_EN` | 1b | 0: V Line disable; 1: V Line enable | test v line mode |
| `0x52[11:0]` | `V_line_END` | 12b | [0,4095] | test v line end |
| `0x52[12]` | `test_gray_r_en` | 1b | 0: Disable; 1: Enable | test gray_R enable 1'b0 : Disable 1'b1 : Enable |
| `0x52[14:12]` | `test_color_chg_ln` | 3b | 0: v_line_cnt[11]; 1: v_line_cnt[10]; 2: v_line_cnt[9]; 3: v_line_cnt[8]; 4: v_line_cnt[7]; 5: v_line_cnt[6]; 6: v_line_cnt[5]; 7: v_line_cnt[4] | test color change line 3'b000 : v_line_cnt[11] 3'b001 : v_line_cnt[10] 3'b010 : v_line_cnt[9] 3'b011 : v_line_cnt[8] 3'b100 : v_line_cnt[7] 3'b101 : v_line_cnt[6] 3'b110 : v_line_cnt[5] 3'b111 : v_line_cnt[4] |
| `0x52[13]` | `test_gray_g_en` | 1b | 0: Disable; 1: Enable | test gray_G enable 1'b0 : Disable 1'b1 : Enable |
| `0x52[14]` | `test_gray_b_en` | 1b | 0: Disable; 1: Enable | test gray_B enable 1'b0 : Disable 1'b1 : Enable |
| `0x52[15]` | `test_color_chg_en` | 1b | 0: Disable; 1: Enable | test color change enable 1'b0 : Disable 1'b1 : Enable |
| `0x53[14]` | `vfde_mask` | 1b | [0,1] | mask vfde AND de |
| `0x53[15]` | `vbi_en` | 1b | [0,1] | vbi information on lvds enable |
| `0x54[15:0]` | `crc_out` | 16b | [0x0,0xFFFF] | CRC testing result |
| `0x55[11:0]` | `reg_prbs7_bitmap` | 12b | [0,4095] | PRBS7/LVDS_OUT select reg_prbs7_bitmap[0]=1 : PRBS7 out ; 0 : LVDS0_OUT |
| `0x59[15:0]` | `seri_ch_cken_bitmap` | 16b | [0,65535] | Serializer channel clock enable |
| `0x5A[10]` | `en_3d_flag_osd_vx1` | 1b | [0,1] | enable 3D flag of OSD to Vx1 |
| `0x5A[11]` | `inv_3d_flag_osd` | 1b | [0,1] | inverse 3D flag of OSD |
| `0x5A[12]` | `3d_ch4_en_b` | 1b | [0,1] | enable 3d flag on LVDS channel B pair 4 |
| `0x5A[13]` | `3d_ch3_en_b` | 1b | [0,1] | enable 3d flag on LVDS channel B pair 3 |
| `0x5A[14]` | `3d_ch4_en_a` | 1b | [0,1] | enable 3d flag on LVDS channel A pair 4 |
| `0x5A[15]` | `3d_ch3_en_a` | 1b | [0,1] | enable 3d flag on LVDS channel A pair 3 |
| `0x5B[0]` | `seri_enable` | 1b | [0,1] | enable serializer function |
| `0x5B[1]` | `seri_auto_fix` | 1b | [0,1] | enable serializer auto fix read/write point mis-balance |
| `0x5B[2]` | `seri_auto_fix_osd` | 1b | [0,1] | enable osd serializer auto fix read/write point mis-balance |
| `0x5B[3]` | `fix_cnt_clr` | 1b | [0,1] | — |
| `0x5B[4]` | `dbg_status_sel` | 1b | [0,1] | select debug status, read status from reg_dbg_status[15:0] 0: auto fix cnt 1: point diff value |
| `0x5B[5]` | `dbg_status_switch` | 1b | [0,1] | switch debug information(reg_dbg_status_sel/reg_dbg_status) between Video/OSD path 0: Video 1: OSD |
| `0x5B[6]` | `seri_buf16_en` | 1b | [0,1] | select serializer FIFO buffer number |
| `0x5B[7]` | `seri_osd_mod` | 1b | [0,1] | for OSD, switch channel 8~13 as OSD path |
| `0x5B[15:8]` | `tester_pix_ext` | 8b | [0,255] | test pixel extension for 16bit serializer |
| `0x5C[3:0]` | `sw_rptr_fix_lo_th` | 4b | [0,15] | sw mode to decision read pointer low boundary |
| `0x5C[7:4]` | `sw_rptr_fix_hi_th` | 4b | [0,15] | sw mode to decision read pointer hi boundary |
| `0x5C[11:8]` | `sw_rptr_fix_ini` | 4b | [0,15] | sw mode to decision read point initial value |
| `0x5C[13:12]` | `sw_wptr_check` | 2b | [0,3] | sw mode to decision write point check point |
| `ch0: 0x5C[14:14]; rd: 0x5C[14:14]; wr: 0x5C[14:14]; wtg: 0x5C[14:14]` | `sw_force_fix_trig` | 1b | [0,1] | force fix trig 0->1->0 |
| `0x5C[15]` | `sw_rptr_fix_en` | 1b | [0,1] | pointer fix by sw mode enable |
| `0x5D[15:0]` | `dbg_status` | 16b | [0x0,0xFFFF] | debug status reort |
| `0x5E[3:0]` | `sw_rptr_fix_lo_th_osd` | 4b | [0,15] | sw mode to decision read pointer low boundary |
| `0x5E[7:4]` | `sw_rptr_fix_hi_th_osd` | 4b | [0,15] | sw mode to decision read pointer hi boundary |
| `0x5E[11:8]` | `sw_rptr_fix_ini_osd` | 4b | [0,15] | sw mode to decision read point initial value |
| `0x5E[13:12]` | `sw_wptr_check_osd` | 2b | [0,3] | sw mode to decision write point check point |
| `0x5E[14]` | `sw_force_fix_trig_osd` | 1b | [0,1] | force fix trig 0->1->0 |
| `0x5E[15]` | `sw_rptr_fix_en_osd` | 1b | [0,1] | pointer fix by sw mode enable |
| `0x5F[15:0]` | `mod_d_dummy0` | 16b | [0x0,0xFFFF] | dummy register for disp_misc_d |
| `0x70[15:0]` | `HTT` | 16b | [0x0,0xFFFF] | default: Htt=4400 |
| `0x71[15:0]` | `HSYNC_Width` | 16b | [0x0,0xFFFF] | hsync_width, default keep hi 32 clock cycle |
| `0x72[15:0]` | `HDE_ST` | 16b | [0x0,0xFFFF] | setting Hde start pixel=192 |
| `0x73[15:0]` | `HDE_Width` | 16b | [0x0,0xFFFF] | default: Hde=3840 |
| `0x74[15:0]` | `VTT` | 16b | [0x0,0xFFFF] | default: Vtt=2250 |
| `0x75[15:0]` | `VSYNC_Width` | 16b | [0x0,0xFFFF] | vsync_width, default keep hi 32 clock cycle |
| `0x76[15:0]` | `VDE_ST` | 16b | [0x0,0xFFFF] | setting Vde start line=32 ; reused for reg_tgen_vxde_en |
| `0x77[15:0]` | `VDE_Width` | 16b | [0x0,0xFFFF] | default: Vde=2160 ; reused for reg_tgen_vxde_en |
| `0x78[0]` | `MOD_TGEN_EN` | 1b | 0: Disable MOD TEGN; 1: Enable MOD TEGN | enable mod tgen |
| `0x78[1]` | `tgen_set_ready` | 1b | [0,1] | When SW need setting new value, deassert this bit to avoid mis-alignment RIU setting, and assert again for setting ready |
| `0x78[3:2]` | `tgen_engine` | 2b | [0,3] | setting tgen pixel mode for nP engine, 0:1P 1:2P 2:4P engine |
| `0x78[7:4]` | `tgen_replace_sel` | 4b | [0,15] | replace signal by MOD_TGEN, 1 is replace. [3:0] = [HDE, Hsync, VDE, Vsync] |
| `0x78[8]` | `tgen_db_en` | 1b | [0,1] | MOD_TGEN setting double buffer by Vsync rising |
| `0x78[9]` | `tgen_vxde_en` | 1b | [0,1] | Generate VxDE, logic-OR with input VDE; for dummy line insert |
| `0x78[10]` | `tgen_no_cont_hde` | 1b | [0,1] | 0: Continue HDE generate 1: (VDE & HDE) signal output |
| `0x79[15:0]` | `pat2_r___blue in rgbw` | 16b | [0,1023] | Red pattern color depth |
| `0x7A[15:0]` | `pat2_g___white in rgbw` | 16b | [0,1023] | Green pattern color depth |
| `0x7B[15:0]` | `pat2_b___red in rgbw` | 16b | [0,1023] | Blue pattern color depth |
| `0x7E[6:0]` | `unlock_cnt` | 7b | [0,127] | unlock counter status |
| `0x7E[7]` | `unlock_cnt_clr` | 1b | [0,1] | clear unlock counter |
| `0x7E[14:8]` | `unlock_cnt_osd` | 7b | [0,127] | unlock counter status |
| `0x7E[15]` | `unlock_cnt_clr_osd` | 1b | [0,1] | clear unlock counter |
| `0x7F[2:0]` | `sram_usage` | 3b | 0: FHD_TCON; 1: UHD_TCON; 2: MFT | select sram usage sel 0: FHD_TCON 1: UHD_TCON 2: MFT |
| `0x7F[4]` | `vby1_lockn_video_r` | 1b | [0,1] | mod vby1 video LOCKN for read |
| `0x7F[5]` | `vby1_htpdn_video_r` | 1b | [0,1] | mod vby1 video HTPDN for read |
| `0x7F[6]` | `vby1_lockn_osd_r` | 1b | [0,1] | mod vby1 osd LOCKN for read |
| `0x7F[7]` | `vby1_htpdn_osd_r` | 1b | [0,1] | mod vby1 osd HTPDN for read |
| `0x7F[11:8]` | `sram_bist_fail_mft` | 4b | [0,15] | bist fail status |
| `0x7F[15:12]` | `sram_bist_fail` | 4b | [0,15] | bist fail status |
