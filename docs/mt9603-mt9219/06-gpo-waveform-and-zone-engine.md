# MT9603 / MT9016 / MT9633 & MT9219 — 24-Channel GOA / GPO Waveform & Zone Engine

Complete register definitions for the 24-channel programmable GOA / level-shifter timing engine (`GPO0..GPO23`), covering global control & atomic VSync latches (`TCBK4`/`TCBK5`), per-channel waveform entry tables (`TCBK6`/`TCBK7`/`TCBK8`), and row-dependent zone delay / boundary modulation (`TCBKA`/`TCBKB`).

## Bank `0x12444` — TCBK4 (81 fields)

> **Hardware Domain**: GPO0–GPO15 global control, clock/sync select, output enables, failsafe gating, VSync double-buffer enable (`0x56`), atomic per-channel latch (`0x59[15:0]`), and zone boundaries.
> **Dump Command**: `echo Dump,0x12444 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[15:0] + 0x01[7:0]` | `zone_func_en` | 24b | [0x0,0xFFFFFF] | per GPO enable zone delay function | 2K/4K |
| `0x02[15:0] + 0x03[7:0]` | `zone_active_sel` | 24b | [0x0,0xFFFFFF] | per zone delay function active select, 0: GPO is high active 1: GPO is low active | 2K/4K |
| `0x04[12:0]` | `zone_boundary_000` | 13b | [0,8191] | define zone.0 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x05[12:0]` | `zone_dly_val_000` | 13b | [0,8191] | define zone.0 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x20[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x21[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x22[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x23[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x24[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x25[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x26[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x27[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x28[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x29[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x2A[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x2B[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x2C[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x2D[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x2E[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x2F[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x30[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x31[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x32[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x33[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x34[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x35[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x36[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x37[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x38[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x39[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x3A[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x3B[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x3C[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x3D[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x3E[13:0]` | `Region_pst` | 14b | [0,16383] | P mask start point | 2K/4K |
| `0x3F[13:0]` | `Region_pend` | 14b | [0,16383] | P mask end point | 2K/4K |
| `0x50[0]` | `gpo_ps_fcnt_rst` | 1b | [0,1] | Global frame cnt reset for Power Sequence Control | 2K/4K |
| `ch0: 0x50[1:1]; rd: 0x50[1:1]; wr: 0x50[1:1]; wtg: 0x50[1:1]` | `gpo_sw_para_update` | 1b | [0,1] | During SW setting GPO parameter, need set Low this bit to disable New parameter update | 2K/4K |
| `0x50[2]` | `gpo_repeat_fcnt_clr` | 1b | [0,1] | GPOn Frame_repeat cnt clear by sw setting 0->1->0; function mask by reg_gpo_repeat_fcnt_clr_mask | 2K/4K |
| `0x50[3]` | `gpo_reference_sync_sel` | 1b | 0: 4K.TCON V/Hsync output; 1: MFT V/Hsync output | 0: 4K.TCON V/Hsync output 1:MFT V/Hsync output | 2K/4K |
| `0x50[4]` | `zone_clk_sel` | 1b | 0: odclk; 1: Xtal clk | GPOn zone delay function clock select, 0:odclk 1:Xtal clk | 2K/4K |
| `0x50[8:5]` | `gpo_bitmap` | 4b | [0x0,0xF] | GPO output channel select for SFC function | 2K/4K |
| `0x50[14]` | `gpo_no_signal` | 1b | [0,1] | GPO no signal | 2K/4K |
| `0x50[15]` | `gpo_no_signal_sw_en` | 1b | [0,1] | GPO no signal SW enable | 2K/4K |
| `0x51[15:0]` | `gpo_clk_sel` | 16b | [0x0,0xFFFF] | GPOn clock select, 0:odclk 1:Xtal clk | 2K/4K |
| `0x52[15:0]` | `gpo_no_signal_gated_sel` | 16b | [0x0,0xFFFF] | no signal gated by 0:line 1:frame | 2K/4K |
| `0x53[15:0]` | `gpo_no_signal_gated_val` | 16b | [0x0,0xFFFF] | no signal gated value | 2K/4K |
| `0x54[15:0]` | `gpo_oen` | 16b | [0x0,0xFFFF] | GPOn OEN | 2K/4K |
| `0x55[15:0]` | `gpo_bypass_en` | 16b | [0x0,0xFFFF] | Bypass mode, 0: GPO out 1: External signal bypass out | 2K/4K |
| `0x56[15:0]` | `gpo_vdb_en` | 16b | [0x0,0xFFFF] | GPOn double buffer by Vsync Enable, | 2K/4K |
| `0x57[15:0]` | `gpo_repeat_fcnt_clr_mask` | 16b | [0x0,0xFFFF] | 0: fcnt clr by reg_gpo_repeat_fcnt_clr 1:bypass reg_gpo_repeat_fcnt_clr | 2K/4K |
| `0x58[15:0]` | `gpo_no_signal_auto_gated` | 16b | [0x0,0xFFFF] | Auto gated GPO output when no_signal case; 1:auto gated EN 0:ignore no_signal | 2K/4K |
| `0x59[15:0]` | `gpo_sw_para_update_each` | 16b | [0x0,0xFFFF] | During SW setting GPOn parameter, need set Low this bit to disable New parameter update hint: each bit control each-GPOn | 2K/4K |
| `0x5A[15:0]` | `gpo_sec_toggle_en (ex: BOE 28s toggle use case)` | 16b | [0x0,0xFFFF] | bitmap for each GPOn, to replace GPOn_SEL by sec flag toggle (ex: BOE 28s toggle use case) | 2K/4K |
| `0x5B[0]` | `gpo_vdb_en_sec_toggle` | 1b | [0,1] | reg_gpo_sec_toggle_stop double buffer by Vsync Enable | 2K/4K |
| `0x5B[1]` | `gpo_sec_toggle_stop` | 1b | [0,1] | toggle flag change double buffer by Vsync Enable | 2K/4K |
| `0x5C[15:0]` | `gpo_sec_tgl_adj_sel` | 16b | [0x0,0xFFFF] | Second level GPOn type select, 0: fix type 1: adjustable type | 2K/4K |
| `0x5D[0]` | `gpo_sec_toggle_inv` | 1b | [0,1] | Second level gpo signal invert | 2K/4K |
| `0x5D[1]` | `gpo_sec_adj_toggle_inv` | 1b | [0,1] | Adjustable second level gpo signal invert | 2K/4K |
| `0x5D[15]` | `gpo_sec_adj_frame_tgl_en` | 1b | [0,1] | Second level gpo frame count toggle enable | 2K/4K |
| `0x5F[13:0]` | `gpo_cnt_read_rdata` | 14b | [0,16383] | read cnt status, | 2K/4K |
| `0x5F[15:14]` | `gpo_cnt_read_sel` | 2b | [0,3] | read status select; [1] = 0: odclk, 1: Xtal clk [0] = 0: report pixel cnt, 1: repeat line cnt | 2K/4K |
| `0x60[15:0]` | `GOA_LC toggle_Period` | 16b | [0x0,0xFFFF] | dummy register to store lc toggle period = reg value + 1 | 2K/4K |
| `0x61[15:0]` | `gpo_status_15_00` | 16b | [0x0,0xFFFF] | read GPO status | 2K/4K |
| `0x62[3:0]` | `ps_out_fcnt_value_M` | 4b | [0,15] | HW.power on sequence, decision P2P out at Frame = M | 2K/4K |
| `0x62[7:4]` | `ps_lock_fcnt_value_X` | 4b | [0,15] | HW.power on sequence, decision LOCK_Mask at Frame = X | 2K/4K |
| `0x62[13]` | `ps_seri_fix_en` | 1b | [0,1] | Seri Fix Power on sequence enable 0 : non_P2P 1 : PS_SERI_FIX | 2K/4K |
| `0x62[14]` | `ps_lock_mask_en` | 1b | [0,1] | LOCK Power on sequence enable 0 : PAD_LOCK 1 : PS_LOCK_mask | 2K/4K |
| `0x62[15]` | `ps_outconfig_en` | 1b | [0,1] | Analog pair ON Power on sequence enable 0 : non_P2P 1 : P2P suggest used | 2K/4K |
| `0x63[12:0]` | `ps_out_lcnt_value_N` | 13b | [0,8191] | HW.power on sequence, decision P2P out at Line = N | 2K/4K |
| `0x64[12:0]` | `ps_lock_lcnt_value_Y` | 13b | [0,8191] | HW.power on sequence, decision LOCK_Mask at Line = Y | 2K/4K |
| `0x65[0]` | `ps_vdb_en` | 1b | [0,1] | LOCK Power on sequence enable 0 : PAD_LOCK 1 : PS_LOCK_mask | 2K/4K |
| `0x66[15:0]` | `gpo_sec_toggle_th` | 16b | [0x0,0xFFFF] | toggle flag change event by threshold value (unit: Vsync) | 2K/4K |
| `0x67[12:0]` | `gpo_sec_sec_toggle_line` | 13b | [0x0,0x1FFF] | Second level gpo positive trigger changed event by line | 2K/4K |
| `0x68[13:0]` | `gpo_sec_sec_toggle_pix` | 14b | [0x0,0x3FFF] | Second level gpo positive trigger changed event by pixel | 2K/4K |
| `0x69[15:0]` | `gpo_sec_pos_adj_toggle_th` | 16b | [0x0,0xFFFF] | Adjustable second level gpo positive toggle flag change event by threshold value (unit: Vsync) | 2K/4K |
| `0x6A[12:0]` | `gpo_sec_pos_adj_toggle_line` | 13b | [0x0,0x1FFF] | Adjustable second level gpo positive trigger changed event by line | 2K/4K |
| `0x6B[13:0]` | `gpo_sec_pos_adj_toggle_pix` | 14b | [0x0,0x3FFF] | Adjustable second level gpo positive trigger changed event by pixel | 2K/4K |
| `0x6C[15:0]` | `gpo_sec_neg_adj_toggle_th` | 16b | [0x0,0xFFFF] | Adjustable second level gpo negative toggle flag change event by threshold value (unit: Vsync) | 2K/4K |
| `0x6D[12:0]` | `gpo_sec_neg_adj_toggle_line` | 13b | [0x0,0x1FFF] | Adjustable second level gpo negative trigger changed event by line | 2K/4K |
| `0x6E[13:0]` | `gpo_sec_neg_adj_toggle_pix` | 14b | [0x0,0x3FFF] | Adjustable second level gpo negative trigger changed event by pixel | 2K/4K |
## Bank `0x12445` — TCBK5 (30 fields)

> **Hardware Domain**: GPO16–GPO23 global control, VSync double-buffer enable (`0x56[7:0]`), atomic per-channel latch (`0x59[7:0]`), and extended zone controls.
> **Dump Command**: `echo Dump,0x12445 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x20[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x21[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x22[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x23[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x24[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x25[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x26[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x27[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x28[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x29[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x2A[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x2B[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x2C[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x2D[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x2E[13:0]` | `Region_pst` | 14b | [0,16383] | V mask start Pixel point | 2K/4K |
| `0x2F[13:0]` | `Region_pend` | 14b | [0,16383] | V mask end Pixel point | 2K/4K |
| `0x50[5]` | `gpo_bitmap` | 1b | [0x0,0x1] | GPO output channel select for SFC function | 2K/4K |
| `0x51[7:0]` | `gpo_clk_sel` | 8b | [0x0,0xFF] | GPOn clock select, 0:odclk 1:Xtal clk | 2K/4K |
| `0x52[7:0]` | `gpo_no_signal_gated_sel` | 8b | [0x0,0xFF] | no signal gated by 0:line 1:frame | 2K/4K |
| `0x53[7:0]` | `gpo_no_signal_gated_val` | 8b | [0x0,0xFF] | no signal gated value | 2K/4K |
| `0x54[7:0]` | `gpo_oen` | 8b | [0x0,0xFF] | GPOn OEN | 2K/4K |
| `0x55[7:0]` | `gpo_bypass_en` | 8b | [0x0,0xFF] | Bypass mode, 0: GPO out 1: External signal bypass out | 2K/4K |
| `0x56[7:0]` | `gpo_vdb_en` | 8b | [0x0,0xFF] | GPOn double buffer by Vsync Enable, | 2K/4K |
| `0x57[7:0]` | `gpo_repeat_fcnt_clr_mask` | 8b | [0x0,0xFF] | 0: fcnt clr by reg_gpo_repeat_fcnt_clr 1:bypass reg_gpo_repeat_fcnt_clr | 2K/4K |
| `0x58[7:0]` | `gpo_no_signal_auto_gated` | 8b | [0x0,0xFF] | Auto gated GPO output when no_signal case; 1:auto gated EN 0:ignore no_signal | 2K/4K |
| `0x59[7:0]` | `gpo_sw_para_update_each` | 8b | [0x0,0xFF] | During SW setting GPOn parameter, need set Low this bit to disable New parameter update hint: each bit control each-GPOn | 2K/4K |
| `0x5A[7:0]` | `gpo_sec_toggle_en` | 8b | [0x0,0xFF] | bitmap for each GPOn, to replace GPOn_SEL by sec flag toggle (ex: BOE 28s toggle use case) | 2K/4K |
| `0x5C[7:0]` | `gpo_sec_tgl_adj_sel` | 8b | [0x0,0xFF] | Second level GPOn type select, 0: fix type 1: adjustable type | 2K/4K |
| `0x60[7:0]` | `gpo_ch_cken_bitmap` | 8b | [0x0,0xFF] | — | 2K/4K |
| `0x61[7:0]` | `gpo_status` | 8b | [0x0,0xFF] | read GPO status | 2K/4K |
## Bank `0x12446` — TCBK6 (262 fields)

> **Hardware Domain**: Per-channel GOA/GPO waveform timing tables for **GPO0–GPO7** (`0x10` words per channel; latched via `0x12444[0x59]` bits `0..7`).
> **Dump Command**: `echo Dump,0x12446 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x00[11:8] + 0x01[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x00[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x00[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x01[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x01[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x01[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x02[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x03[11:8]` | `GPO0_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x03[11:8]` | `GPO0_PS_value_BLNK` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x03[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x03[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x03[14]` | `gpo0_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x04[7:0]` | `gpo0_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x04[14]` | `gpo0_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x04[15]` | `gpo0_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x05[12:0]` | `gpo0_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x06[13:0]` | `gpo0_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x07[7:0]` | `gpo0_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x07[14]` | `gpo0_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x07[15]` | `gpo0_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x08[12:0]` | `gpo0_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x09[13:0]` | `gpo0_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0A[7:0]` | `gpo0_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0A[14]` | `gpo0_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0A[15]` | `gpo0_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0B[12:0]` | `gpo0_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0C[13:0]` | `gpo0_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0D[7:0]` | `gpo0_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0D[14]` | `gpo0_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0D[15]` | `gpo0_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0E[12:0]` | `gpo0_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0F[13:0]` | `gpo0_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x10[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x10[11:8] + 0x11[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x10[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x10[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x11[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x11[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x11[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x12[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x13[11:8]` | `GPO1_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x13[11:8]` | `GPO1_PS_value_STV` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x13[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x13[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x13[14]` | `gpo1_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x14[7:0]` | `gpo1_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x14[14]` | `gpo1_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x14[15]` | `gpo1_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x15[12:0]` | `gpo1_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x16[13:0]` | `gpo1_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x17[7:0]` | `gpo1_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x17[14]` | `gpo1_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x17[15]` | `gpo1_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x18[12:0]` | `gpo1_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x19[13:0]` | `gpo1_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1A[7:0]` | `gpo1_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1A[14]` | `gpo1_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1A[15]` | `gpo1_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1B[12:0]` | `gpo1_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1C[13:0]` | `gpo1_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1D[7:0]` | `gpo1_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1D[14]` | `gpo1_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1D[15]` | `gpo1_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1E[12:0]` | `gpo1_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1F[13:0]` | `gpo1_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x20[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x20[11:8] + 0x21[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x20[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x20[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x21[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x21[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x21[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x22[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x23[11:8]` | `GPO2_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x23[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x23[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x23[14]` | `gpo2_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x24[7:0]` | `gpo2_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x24[14]` | `gpo2_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x24[15]` | `gpo2_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x25[12:0]` | `gpo2_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x26[13:0]` | `gpo2_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x27[7:0]` | `gpo2_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x27[14]` | `gpo2_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x27[15]` | `gpo2_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x28[12:0]` | `gpo2_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x29[13:0]` | `gpo2_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2A[7:0]` | `gpo2_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2A[14]` | `gpo2_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2A[15]` | `gpo2_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2B[12:0]` | `gpo2_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2C[13:0]` | `gpo2_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2D[7:0]` | `gpo2_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2D[14]` | `gpo2_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2D[15]` | `gpo2_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2E[12:0]` | `gpo2_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2F[13:0]` | `gpo2_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x30[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x30[11:8] + 0x31[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x30[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x30[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x31[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x31[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x31[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x32[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x33[11:8]` | `GPO3_POL2_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x33[11:8]` | `GPO3_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x33[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x33[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x33[14]` | `GPO3_POL2_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x34[7:0]` | `GPO3_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x34[14]` | `GPO3_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x34[15]` | `gpo3_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x35[12:0]` | `GPO3_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x36[13:0]` | `GPO3_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x37[7:0]` | `GPO3_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x37[14]` | `GPO3_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x37[15]` | `gpo3_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x38[12:0]` | `GPO3_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x39[13:0]` | `GPO3_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3A[7:0]` | `GPO3_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3A[14]` | `GPO3_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3A[15]` | `gpo3_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3B[12:0]` | `GPO3_POL2_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3C[13:0]` | `GPO3_POL2_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3D[7:0]` | `GPO3_POL2_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3D[14]` | `GPO3_POL2_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3D[15]` | `gpo3_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3E[12:0]` | `GPO3_POL2_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3F[13:0]` | `GPO3_POL2_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x40[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x40[11:8] + 0x41[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x40[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x40[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x41[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x41[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x41[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x42[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x43[11:8]` | `GPO4_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x43[11:8]` | `GPO4_PS_value_VCE merge` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x43[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x43[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x43[14]` | `gpo4_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x44[7:0]` | `gpo4_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x44[14]` | `gpo4_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x44[15]` | `gpo4_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x45[12:0]` | `gpo4_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x46[13:0]` | `gpo4_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x47[7:0]` | `gpo4_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x47[14]` | `gpo4_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x47[15]` | `gpo4_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x48[12:0]` | `gpo4_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x49[13:0]` | `gpo4_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4A[7:0]` | `gpo4_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4A[14]` | `gpo4_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4A[15]` | `gpo4_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4B[12:0]` | `gpo4_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4C[13:0]` | `gpo4_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4D[7:0]` | `gpo4_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4D[14]` | `gpo4_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4D[15]` | `gpo4_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4E[12:0]` | `gpo4_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4F[13:0]` | `gpo4_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x50[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x50[11:8] + 0x51[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x50[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x50[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x51[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x51[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x51[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x52[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x53[11:8]` | `GPO5_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x53[11:8]` | `GPO5_PS_value_TEND` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x53[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x53[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x53[14]` | `gpo5_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x54[7:0]` | `gpo5_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x54[14]` | `gpo5_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x54[15]` | `gpo5_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x55[12:0]` | `gpo5_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x56[13:0]` | `gpo5_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x57[7:0]` | `gpo5_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x57[14]` | `gpo5_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x57[15]` | `gpo5_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x58[12:0]` | `gpo5_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x59[13:0]` | `gpo5_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5A[7:0]` | `gpo5_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5A[14]` | `gpo5_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5A[15]` | `gpo5_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5B[12:0]` | `gpo5_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5C[13:0]` | `gpo5_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5D[7:0]` | `gpo5_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5D[14]` | `gpo5_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5D[15]` | `gpo5_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5E[12:0]` | `gpo5_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5F[13:0]` | `gpo5_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x60[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x60[11:8] + 0x61[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x60[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x60[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x61[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x61[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x61[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x62[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x63[11:8]` | `GPO6_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x63[11:8]` | `GPO6_PS_value_VCE` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x63[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x63[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x63[14]` | `gpo6_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x64[7:0]` | `gpo6_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x64[14]` | `gpo6_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x64[15]` | `gpo6_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x65[12:0]` | `gpo6_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x66[13:0]` | `gpo6_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x67[7:0]` | `gpo6_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x67[14]` | `gpo6_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x67[15]` | `gpo6_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x68[12:0]` | `gpo6_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x69[13:0]` | `gpo6_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6A[7:0]` | `gpo6_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6A[14]` | `gpo6_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6A[15]` | `gpo6_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6B[12:0]` | `gpo6_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6C[13:0]` | `gpo6_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6D[7:0]` | `gpo6_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6D[14]` | `gpo6_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6D[15]` | `gpo6_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6E[12:0]` | `gpo6_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6F[13:0]` | `gpo6_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x70[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x70[11:8] + 0x71[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x70[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x70[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x71[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x71[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x71[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x72[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x73[11:8]` | `GPO7_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x73[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x73[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x73[14]` | `gpo7_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x74[7:0]` | `gpo7_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x74[14]` | `gpo7_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x74[15]` | `gpo7_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x75[12:0]` | `gpo7_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x76[13:0]` | `gpo7_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x77[7:0]` | `gpo7_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x77[14]` | `gpo7_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x77[15]` | `gpo7_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x78[12:0]` | `gpo7_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x79[13:0]` | `gpo7_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7A[7:0]` | `gpo7_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7A[14]` | `gpo7_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7A[15]` | `gpo7_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7B[12:0]` | `gpo7_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7C[13:0]` | `gpo7_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7D[7:0]` | `gpo7_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7D[14]` | `gpo7_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7D[15]` | `gpo7_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7E[12:0]` | `gpo7_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7F[13:0]` | `gpo7_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
## Bank `0x12447` — TCBK7 (260 fields)

> **Hardware Domain**: Per-channel GOA/GPO waveform timing tables for **GPO8–GPO15** (`0x10` words per channel; latched via `0x12444[0x59]` bits `8..15`).
> **Dump Command**: `echo Dump,0x12447 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x00[11:8] + 0x01[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x00[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x00[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x01[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x01[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x01[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x02[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x03[11:8]` | `GPO8_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x03[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x03[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x03[14]` | `gpo8_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x04[7:0]` | `gpo8_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x04[14]` | `gpo8_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x04[15]` | `gpo8_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x05[12:0]` | `gpo8_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x06[13:0]` | `gpo8_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x07[7:0]` | `gpo8_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x07[14]` | `gpo8_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x07[15]` | `gpo8_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x08[12:0]` | `gpo8_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x09[13:0]` | `gpo8_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0A[7:0]` | `gpo8_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0A[14]` | `gpo8_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0A[15]` | `gpo8_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0B[12:0]` | `gpo8_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0C[13:0]` | `gpo8_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0D[7:0]` | `gpo8_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0D[14]` | `gpo8_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0D[15]` | `gpo8_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0E[12:0]` | `gpo8_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0F[13:0]` | `gpo8_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x10[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x10[11:8] + 0x11[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x10[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x10[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x11[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x11[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x11[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x12[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x13[11:8]` | `GPO9_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x13[11:8]` | `GPO9_PS_value_POL merge` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x13[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x13[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x13[14]` | `gpo9_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x14[7:0]` | `gpo9_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x14[14]` | `gpo9_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x14[15]` | `gpo9_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x15[12:0]` | `gpo9_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x16[13:0]` | `gpo9_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x17[7:0]` | `gpo9_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x17[14]` | `gpo9_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x17[15]` | `gpo9_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x18[12:0]` | `gpo9_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x19[13:0]` | `gpo9_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1A[7:0]` | `gpo9_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1A[14]` | `gpo9_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1A[15]` | `gpo9_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1B[12:0]` | `gpo9_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1C[13:0]` | `gpo9_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1D[7:0]` | `gpo9_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1D[14]` | `gpo9_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1D[15]` | `gpo9_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1E[12:0]` | `gpo9_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1F[13:0]` | `gpo9_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x20[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x20[11:8] + 0x21[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x20[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x20[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x21[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x21[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x21[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x22[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x23[11:8]` | `GPOA_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x23[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x23[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x23[14]` | `gpoa_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x24[7:0]` | `gpo10_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x24[14]` | `gpo10_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x24[15]` | `gpo10_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x25[12:0]` | `gpo10_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x26[13:0]` | `gpo10_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x27[7:0]` | `gpo10_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x27[14]` | `gpo10_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x27[15]` | `gpo10_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x28[12:0]` | `gpo10_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x29[13:0]` | `gpo10_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2A[7:0]` | `gpo10_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2A[14]` | `gpo10_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2A[15]` | `gpo10_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2B[12:0]` | `gpo10_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2C[13:0]` | `gpo10_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2D[7:0]` | `gpo10_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2D[14]` | `gpo10_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2D[15]` | `gpo10_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2E[12:0]` | `gpo10_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2F[13:0]` | `gpo10_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x30[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x30[11:8] + 0x31[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x30[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x30[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x31[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x31[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x31[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x32[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x33[11:8]` | `GPOB_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x33[11:8]` | `GPOB_PS_value_POLC` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x33[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x33[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x33[14]` | `gpob_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x34[7:0]` | `gpo11_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x34[14]` | `gpo11_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x34[15]` | `gpo11_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x35[12:0]` | `gpo11_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x36[13:0]` | `gpo11_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x37[7:0]` | `gpo11_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x37[14]` | `gpo11_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x37[15]` | `gpo11_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x38[12:0]` | `gpo11_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x39[13:0]` | `gpo11_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3A[7:0]` | `gpo11_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3A[14]` | `gpo11_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3A[15]` | `gpo11_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3B[12:0]` | `gpo11_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3C[13:0]` | `gpo11_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3D[7:0]` | `gpo11_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3D[14]` | `gpo11_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3D[15]` | `gpo11_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3E[12:0]` | `gpo11_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3F[13:0]` | `gpo11_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x40[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x40[11:8] + 0x41[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x40[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x40[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x41[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x41[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x41[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x42[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x43[11:8]` | `GPOC_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x43[11:8]` | `GPOC_PS_value_POL2` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x43[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x43[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x43[14]` | `gpoc_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x44[7:0]` | `gpo12_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x44[14]` | `gpo12_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x44[15]` | `gpo12_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x45[12:0]` | `gpo12_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x46[13:0]` | `gpo12_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x47[7:0]` | `gpo12_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x47[14]` | `gpo12_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x47[15]` | `gpo12_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x48[12:0]` | `gpo12_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x49[13:0]` | `gpo12_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4A[7:0]` | `gpo12_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4A[14]` | `gpo12_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4A[15]` | `gpo12_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4B[12:0]` | `gpo12_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4C[13:0]` | `gpo12_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4D[7:0]` | `gpo12_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4D[14]` | `gpo12_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4D[15]` | `gpo12_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4E[12:0]` | `gpo12_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4F[13:0]` | `gpo12_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x50[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x50[11:8] + 0x51[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x50[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x50[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x51[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x51[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x51[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x52[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x53[11:8]` | `GPOD_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x53[11:8]` | `GPOD_PS_value_POL1` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x53[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x53[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x53[14]` | `gpod_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x54[7:0]` | `gpo13_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x54[14]` | `gpo13_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x54[15]` | `gpo13_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x55[12:0]` | `gpo13_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x56[13:0]` | `gpo13_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x57[7:0]` | `gpo13_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x57[14]` | `gpo13_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x57[15]` | `gpo13_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x58[12:0]` | `gpo13_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x59[13:0]` | `gpo13_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5A[7:0]` | `gpo13_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5A[14]` | `gpo13_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5A[15]` | `gpo13_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5B[12:0]` | `gpo13_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5C[13:0]` | `gpo13_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5D[7:0]` | `gpo13_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5D[14]` | `gpo13_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5D[15]` | `gpo13_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5E[12:0]` | `gpo13_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5F[13:0]` | `gpo13_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x60[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x60[11:8] + 0x61[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x60[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x60[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x61[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x61[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x61[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x62[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x63[11:8]` | `GPOE_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x63[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x63[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x63[14]` | `gpoe_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x64[7:0]` | `gpo14_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x64[14]` | `gpo14_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x64[15]` | `gpo14_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x65[12:0]` | `gpo14_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x66[13:0]` | `gpo14_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x67[7:0]` | `gpo14_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x67[14]` | `gpo14_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x67[15]` | `gpo14_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x68[12:0]` | `gpo14_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x69[13:0]` | `gpo14_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6A[7:0]` | `gpo14_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6A[14]` | `gpo14_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6A[15]` | `gpo14_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6B[12:0]` | `gpo14_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6C[13:0]` | `gpo14_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6D[7:0]` | `gpo14_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6D[14]` | `gpo14_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6D[15]` | `gpo14_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6E[12:0]` | `gpo14_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6F[13:0]` | `gpo14_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x70[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x70[11:8] + 0x71[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x70[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x70[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x71[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x71[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x71[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x72[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x73[11:8]` | `GPOF_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x73[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x73[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x73[14]` | `gpof_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x74[7:0]` | `gpo15_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x74[14]` | `gpo15_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x74[15]` | `gpo15_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x75[12:0]` | `gpo15_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x76[13:0]` | `gpo15_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x77[7:0]` | `gpo15_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x77[14]` | `gpo15_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x77[15]` | `gpo15_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x78[12:0]` | `gpo15_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x79[13:0]` | `gpo15_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7A[7:0]` | `gpo15_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7A[14]` | `gpof_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7A[15]` | `gpof_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7B[12:0]` | `gpo15_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7C[13:0]` | `gpo15_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7D[7:0]` | `gpo15_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7D[14]` | `gpo15_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7D[15]` | `gpo15_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7E[12:0]` | `gpo15_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7F[13:0]` | `gpo15_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
## Bank `0x12448` — TCBK8 (256 fields)

> **Hardware Domain**: Per-channel GOA/GPO waveform timing tables for **GPO16–GPO23** (`0x10` words per channel; latched via `0x12445[0x59]` bits `0..7`).
> **Dump Command**: `echo Dump,0x12448 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x00[11:8] + 0x01[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x00[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x00[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x01[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x01[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x01[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x02[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x03[11:8]` | `GPO16_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x03[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x03[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x03[14]` | `gpo16_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x04[7:0]` | `gpo16_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x04[14]` | `gpo16_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x04[15]` | `gpo16_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x05[12:0]` | `gpo16_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x06[13:0]` | `gpo16_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x07[7:0]` | `gpo16_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x07[14]` | `gpo16_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x07[15]` | `gpo16_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x08[12:0]` | `gpo16_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x09[13:0]` | `gpo16_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0A[7:0]` | `gpo16_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0A[14]` | `gpo16_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0A[15]` | `gpo16_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0B[12:0]` | `gpo16_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0C[13:0]` | `gpo16_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x0D[7:0]` | `gpo16_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x0D[14]` | `gpo16_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x0D[15]` | `gpo16_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x0E[12:0]` | `gpo16_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x0F[13:0]` | `gpo16_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x10[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x10[11:8] + 0x11[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x10[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x10[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x11[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x11[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x11[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x12[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x13[11:8]` | `GPO17_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x13[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x13[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x13[14]` | `gpo17_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x14[7:0]` | `gpo17_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x14[14]` | `gpo17_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x14[15]` | `gpo17_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x15[12:0]` | `gpo17_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x16[13:0]` | `gpo17_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x17[7:0]` | `gpo17_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x17[14]` | `gpo17_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x17[15]` | `gpo17_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x18[12:0]` | `gpo17_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x19[13:0]` | `gpo17_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1A[7:0]` | `gpo17_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1A[14]` | `gpo17_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1A[15]` | `gpo17_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1B[12:0]` | `gpo17_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1C[13:0]` | `gpo17_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x1D[7:0]` | `gpo17_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x1D[14]` | `gpo17_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x1D[15]` | `gpo17_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x1E[12:0]` | `gpo17_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x1F[13:0]` | `gpo17_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x20[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x20[11:8] + 0x21[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x20[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x20[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x21[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x21[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x21[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x22[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x23[11:8]` | `GPO18_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x23[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x23[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x23[14]` | `gpo18_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x24[7:0]` | `gpo18_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x24[14]` | `gpo18_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x24[15]` | `gpo18_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x25[12:0]` | `gpo18_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x26[13:0]` | `gpo18_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x27[7:0]` | `gpo18_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x27[14]` | `gpo18_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x27[15]` | `gpo18_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x28[12:0]` | `gpo18_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x29[13:0]` | `gpo18_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2A[7:0]` | `gpo18_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2A[14]` | `gpo18_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2A[15]` | `gpo18_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2B[12:0]` | `gpo18_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2C[13:0]` | `gpo18_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x2D[7:0]` | `gpo18_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x2D[14]` | `gpo18_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x2D[15]` | `gpo18_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x2E[12:0]` | `gpo18_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x2F[13:0]` | `gpo18_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x30[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x30[11:8] + 0x31[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x30[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x30[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x31[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x31[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x31[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x32[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x33[11:8]` | `GPO19_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x33[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x33[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x33[14]` | `gpo19_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x34[7:0]` | `gpo19_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x34[14]` | `gpo19_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x34[15]` | `gpo19_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x35[12:0]` | `gpo19_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x36[13:0]` | `gpo19_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x37[7:0]` | `gpo19_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x37[14]` | `gpo19_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x37[15]` | `gpo19_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x38[12:0]` | `gpo19_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x39[13:0]` | `gpo19_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3A[7:0]` | `gpo19_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3A[14]` | `gpo19_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3A[15]` | `gpo19_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3B[12:0]` | `gpo19_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3C[13:0]` | `gpo19_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x3D[7:0]` | `gpo19_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x3D[14]` | `gpo19_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x3D[15]` | `gpo19_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x3E[12:0]` | `gpo19_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x3F[13:0]` | `gpo19_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x40[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x40[11:8] + 0x41[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x40[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x40[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x41[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x41[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x41[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x42[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x43[11:8]` | `GPO20_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x43[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x43[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x43[14]` | `gpo20_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x44[7:0]` | `gpo20_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x44[14]` | `gpo20_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x44[15]` | `gpo20_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x45[12:0]` | `gpo20_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x46[13:0]` | `gpo20_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x47[7:0]` | `gpo20_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x47[14]` | `gpo20_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x47[15]` | `gpo20_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x48[12:0]` | `gpo20_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x49[13:0]` | `gpo20_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4A[7:0]` | `gpo20_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4A[14]` | `gpo20_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4A[15]` | `gpo20_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4B[12:0]` | `gpo20_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4C[13:0]` | `gpo20_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x4D[7:0]` | `gpo20_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x4D[14]` | `gpo20_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x4D[15]` | `gpo20_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x4E[12:0]` | `gpo20_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x4F[13:0]` | `gpo20_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x50[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x50[11:8] + 0x51[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x50[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x50[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x51[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x51[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x51[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x52[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x53[11:8]` | `GPO21_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x53[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x53[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x53[14]` | `gpo21_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x54[7:0]` | `gpo21_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x54[14]` | `gpo21_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x54[15]` | `gpo21_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x55[12:0]` | `gpo21_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x56[13:0]` | `gpo21_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x57[7:0]` | `gpo21_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x57[14]` | `gpo21_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x57[15]` | `gpo21_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x58[12:0]` | `gpo21_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x59[13:0]` | `gpo21_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5A[7:0]` | `gpo21_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5A[14]` | `gpo21_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5A[15]` | `gpo21_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5B[12:0]` | `gpo21_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5C[13:0]` | `gpo21_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x5D[7:0]` | `gpo21_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x5D[14]` | `gpo21_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x5D[15]` | `gpo21_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x5E[12:0]` | `gpo21_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x5F[13:0]` | `gpo21_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x60[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x60[11:8] + 0x61[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x60[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x60[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x61[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x61[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x61[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x62[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x63[11:8]` | `GPO22_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x63[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x63[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x63[14]` | `gpo22_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x64[7:0]` | `gpo22_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x64[14]` | `gpo22_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x64[15]` | `gpo22_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x65[12:0]` | `gpo22_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x66[13:0]` | `gpo22_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x67[7:0]` | `gpo22_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x67[14]` | `gpo22_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x67[15]` | `gpo22_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x68[12:0]` | `gpo22_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x69[13:0]` | `gpo22_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6A[7:0]` | `gpo22_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6A[14]` | `gpo22_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6A[15]` | `gpo22_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6B[12:0]` | `gpo22_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6C[13:0]` | `gpo22_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x6D[7:0]` | `gpo22_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x6D[14]` | `gpo22_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x6D[15]` | `gpo22_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x6E[12:0]` | `gpo22_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x6F[13:0]` | `gpo22_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x70[7:0]` | `Repeat_Count_num` | 8b | [0,255] | Repeat number for line/frame repeat mode | 2K/4K |
| `0x70[11:8] + 0x71[13]` | `GPO_Combin_SEL` | 5b | [0,23] | Free select GPOx to execute logic function | 2K/4K |
| `0x70[14:12]` | `Logic_function` | 3b | 0: ORG; 1: AND; 2: OR; 3: XOR; 4: NOT; 5: Hi; 6: Low; 7: NA | GPOn output logic calc with GPO_freeSEL; 0: ORG 1:AND 2:OR 3:XOR 4: NOT 5: Hi 6: Low 7:NA | 2K/4K |
| `0x70[15]` | `Repeat_mode_SEL` | 1b | 0: by Line; 1: by Frame | Repeat mode select; 0: by Line 1: by Frame | 2K/4K |
| `0x71[12:0]` | `Region_VST` | 13b | [0,8191] | V mask start point | 2K/4K |
| `0x71[14]` | `Region_other_Value` | 1b | [0,1] | Except V mask region, keep this value | 2K/4K |
| `0x71[15]` | `Mask_region_EN` | 1b | [0,1] | GPOn output mask by V-region enable | 2K/4K |
| `0x72[12:0]` | `Region_VEND` | 13b | [0,8191] | V mask end point | 2K/4K |
| `0x73[11:8]` | `GPO23_PS_value` | 4b | [0,15] | GPO enable frame cnt for Power Sequence Control | 2K/4K |
| `0x73[12]` | `Line_repeat_Startpoint` | 1b | 0: start by vsync; 1: start by region_vst event | Line_repeat cnt start trig select; 0: start by vsync 1: start by region_vst event | 2K/4K |
| `0x73[13]` | `Frame_CNTreset` | 1b | [0,1] | Frame_repeat cnt clear by sw setting 0->1->0 | 2K/4K |
| `0x73[14]` | `gpo23_per_frame_inv` | 1b | [0,1] | GPO output every frame inverse | 2K/4K |
| `0x74[7:0]` | `gpo23_entry0_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x74[14]` | `gpo23_entry0_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x74[15]` | `gpo23_entry0_enable _______0` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x75[12:0]` | `gpo23_entry0_cmd1_LCNT` | 13b | [0,8191] | [12:0] Lcnt | 2K/4K |
| `0x76[13:0]` | `gpo23_entry0_cmd2_PCNT` | 14b | [0,16383] | [13:0] Pcnt | 2K/4K |
| `0x77[7:0]` | `gpo23_entry1_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x77[14]` | `gpo23_entry1_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x77[15]` | `gpo23_entry1_enable _______1` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x78[12:0]` | `gpo23_entry1_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x79[13:0]` | `gpo23_entry1_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7A[7:0]` | `gpo23_entry2_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7A[14]` | `gpo23_entry2_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7A[15]` | `gpo23_entry2_enable _______2` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7B[12:0]` | `gpo23_entry2_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7C[13:0]` | `gpo23_entry2_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
| `0x7D[7:0]` | `gpo23_entry3_cmd0_FCNT` | 8b | [0,255] | [7:0] Frame_cnt | 2K/4K |
| `0x7D[14]` | `gpo23_entry3_Trigger_Value` | 1b | 0: Low; 1: High | Trigger Value select; 0: Low 1: High | 2K/4K |
| `0x7D[15]` | `gpo23_entry3_enable _______3` | 1b | [0,1] | [15]Entry_EN | 2K/4K |
| `0x7E[12:0]` | `gpo23_entry3_cmd1_LCNT` | 13b | [0,8191] | — | 2K/4K |
| `0x7F[13:0]` | `gpo23_entry3_cmd2_PCNT` | 14b | [0,16383] | — | 2K/4K |
## Bank `0x1244A` — TCBKA (128 fields)

> **Hardware Domain**: Zone-based GOA edge delay values (`zone_dly_val`) and vertical zone boundaries (bank A).
> **Dump Command**: `echo Dump,0x1244a > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[12:0]` | `zone_dly_val_001` | 13b | [0,8191] | define zone.1 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x01[12:0]` | `zone_dly_val_002` | 13b | [0,8191] | define zone.2 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x02[12:0]` | `zone_dly_val_003` | 13b | [0,8191] | define zone.3 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x03[12:0]` | `zone_dly_val_004` | 13b | [0,8191] | define zone.4 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x04[12:0]` | `zone_dly_val_005` | 13b | [0,8191] | define zone.5 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x05[12:0]` | `zone_dly_val_006` | 13b | [0,8191] | define zone.6 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x06[12:0]` | `zone_dly_val_007` | 13b | [0,8191] | define zone.7 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x07[12:0]` | `zone_dly_val_008` | 13b | [0,8191] | define zone.8 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x08[12:0]` | `zone_dly_val_009` | 13b | [0,8191] | define zone.9 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x09[12:0]` | `zone_dly_val_010` | 13b | [0,8191] | define zone.10 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0A[12:0]` | `zone_dly_val_011` | 13b | [0,8191] | define zone.11 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0B[12:0]` | `zone_dly_val_012` | 13b | [0,8191] | define zone.12 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0C[12:0]` | `zone_dly_val_013` | 13b | [0,8191] | define zone.13 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0D[12:0]` | `zone_dly_val_014` | 13b | [0,8191] | define zone.14 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0E[12:0]` | `zone_dly_val_015` | 13b | [0,8191] | define zone.15 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0F[12:0]` | `zone_dly_val_016` | 13b | [0,8191] | define zone.16 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x10[12:0]` | `zone_dly_val_017` | 13b | [0,8191] | define zone.17 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x11[12:0]` | `zone_dly_val_018` | 13b | [0,8191] | define zone.18 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x12[12:0]` | `zone_dly_val_019` | 13b | [0,8191] | define zone.19 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x13[12:0]` | `zone_dly_val_020` | 13b | [0,8191] | define zone.20 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x14[12:0]` | `zone_dly_val_021` | 13b | [0,8191] | define zone.21 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x15[12:0]` | `zone_dly_val_022` | 13b | [0,8191] | define zone.22 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x16[12:0]` | `zone_dly_val_023` | 13b | [0,8191] | define zone.23 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x17[12:0]` | `zone_dly_val_024` | 13b | [0,8191] | define zone.24 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x18[12:0]` | `zone_dly_val_025` | 13b | [0,8191] | define zone.25 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x19[12:0]` | `zone_dly_val_026` | 13b | [0,8191] | define zone.26 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1A[12:0]` | `zone_dly_val_027` | 13b | [0,8191] | define zone.27 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1B[12:0]` | `zone_dly_val_028` | 13b | [0,8191] | define zone.28 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1C[12:0]` | `zone_dly_val_029` | 13b | [0,8191] | define zone.29 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1D[12:0]` | `zone_dly_val_030` | 13b | [0,8191] | define zone.30 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1E[12:0]` | `zone_dly_val_031` | 13b | [0,8191] | define zone.31 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1F[12:0]` | `zone_dly_val_032` | 13b | [0,8191] | define zone.32 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x20[12:0]` | `zone_dly_val_033` | 13b | [0,8191] | define zone.33 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x21[12:0]` | `zone_dly_val_034` | 13b | [0,8191] | define zone.34 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x22[12:0]` | `zone_dly_val_035` | 13b | [0,8191] | define zone.35 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x23[12:0]` | `zone_dly_val_036` | 13b | [0,8191] | define zone.36 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x24[12:0]` | `zone_dly_val_037` | 13b | [0,8191] | define zone.37 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x25[12:0]` | `zone_dly_val_038` | 13b | [0,8191] | define zone.38 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x26[12:0]` | `zone_dly_val_039` | 13b | [0,8191] | define zone.39 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x27[12:0]` | `zone_dly_val_040` | 13b | [0,8191] | define zone.40 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x28[12:0]` | `zone_dly_val_041` | 13b | [0,8191] | define zone.41 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x29[12:0]` | `zone_dly_val_042` | 13b | [0,8191] | define zone.42 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2A[12:0]` | `zone_dly_val_043` | 13b | [0,8191] | define zone.43 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2B[12:0]` | `zone_dly_val_044` | 13b | [0,8191] | define zone.44 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2C[12:0]` | `zone_dly_val_045` | 13b | [0,8191] | define zone.45 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2D[12:0]` | `zone_dly_val_046` | 13b | [0,8191] | define zone.46 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2E[12:0]` | `zone_dly_val_047` | 13b | [0,8191] | define zone.47 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2F[12:0]` | `zone_dly_val_048` | 13b | [0,8191] | define zone.48 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x30[12:0]` | `zone_dly_val_049` | 13b | [0,8191] | define zone.49 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x31[12:0]` | `zone_dly_val_050` | 13b | [0,8191] | define zone.50 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x32[12:0]` | `zone_dly_val_051` | 13b | [0,8191] | define zone.51 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x33[12:0]` | `zone_dly_val_052` | 13b | [0,8191] | define zone.52 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x34[12:0]` | `zone_dly_val_053` | 13b | [0,8191] | define zone.53 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x35[12:0]` | `zone_dly_val_054` | 13b | [0,8191] | define zone.54 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x36[12:0]` | `zone_dly_val_055` | 13b | [0,8191] | define zone.55 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x37[12:0]` | `zone_dly_val_056` | 13b | [0,8191] | define zone.56 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x38[12:0]` | `zone_dly_val_057` | 13b | [0,8191] | define zone.57 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x39[12:0]` | `zone_dly_val_058` | 13b | [0,8191] | define zone.58 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3A[12:0]` | `zone_dly_val_059` | 13b | [0,8191] | define zone.59 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3B[12:0]` | `zone_dly_val_060` | 13b | [0,8191] | define zone.60 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3C[12:0]` | `zone_dly_val_061` | 13b | [0,8191] | define zone.61 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3D[12:0]` | `zone_dly_val_062` | 13b | [0,8191] | define zone.62 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3E[12:0]` | `zone_dly_val_063` | 13b | [0,8191] | define zone.63 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3F[12:0]` | `zone_dly_val_064` | 13b | [0,8191] | define zone.64 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x40[12:0]` | `zone_dly_val_065` | 13b | [0,8191] | define zone.65 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x41[12:0]` | `zone_dly_val_066` | 13b | [0,8191] | define zone.66 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x42[12:0]` | `zone_dly_val_067` | 13b | [0,8191] | define zone.67 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x43[12:0]` | `zone_dly_val_068` | 13b | [0,8191] | define zone.68 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x44[12:0]` | `zone_dly_val_069` | 13b | [0,8191] | define zone.69 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x45[12:0]` | `zone_dly_val_070` | 13b | [0,8191] | define zone.70 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x46[12:0]` | `zone_dly_val_071` | 13b | [0,8191] | define zone.71 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x47[12:0]` | `zone_dly_val_072` | 13b | [0,8191] | define zone.72 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x48[12:0]` | `zone_dly_val_073` | 13b | [0,8191] | define zone.73 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x49[12:0]` | `zone_dly_val_074` | 13b | [0,8191] | define zone.74 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4A[12:0]` | `zone_dly_val_075` | 13b | [0,8191] | define zone.75 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4B[12:0]` | `zone_dly_val_076` | 13b | [0,8191] | define zone.76 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4C[12:0]` | `zone_dly_val_077` | 13b | [0,8191] | define zone.77 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4D[12:0]` | `zone_dly_val_078` | 13b | [0,8191] | define zone.78 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4E[12:0]` | `zone_dly_val_079` | 13b | [0,8191] | define zone.79 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4F[12:0]` | `zone_dly_val_080` | 13b | [0,8191] | define zone.80 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x50[12:0]` | `zone_dly_val_081` | 13b | [0,8191] | define zone.81 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x51[12:0]` | `zone_dly_val_082` | 13b | [0,8191] | define zone.82 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x52[12:0]` | `zone_dly_val_083` | 13b | [0,8191] | define zone.83 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x53[12:0]` | `zone_dly_val_084` | 13b | [0,8191] | define zone.84 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x54[12:0]` | `zone_dly_val_085` | 13b | [0,8191] | define zone.85 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x55[12:0]` | `zone_dly_val_086` | 13b | [0,8191] | define zone.86 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x56[12:0]` | `zone_dly_val_087` | 13b | [0,8191] | define zone.87 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x57[12:0]` | `zone_dly_val_088` | 13b | [0,8191] | define zone.88 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x58[12:0]` | `zone_dly_val_089` | 13b | [0,8191] | define zone.89 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x59[12:0]` | `zone_dly_val_090` | 13b | [0,8191] | define zone.90 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5A[12:0]` | `zone_dly_val_091` | 13b | [0,8191] | define zone.91 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5B[12:0]` | `zone_dly_val_092` | 13b | [0,8191] | define zone.92 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5C[12:0]` | `zone_dly_val_093` | 13b | [0,8191] | define zone.93 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5D[12:0]` | `zone_dly_val_094` | 13b | [0,8191] | define zone.94 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5E[12:0]` | `zone_dly_val_095` | 13b | [0,8191] | define zone.95 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5F[12:0]` | `zone_dly_val_096` | 13b | [0,8191] | define zone.96 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x60[12:0]` | `zone_dly_val_097` | 13b | [0,8191] | define zone.97 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x61[12:0]` | `zone_dly_val_098` | 13b | [0,8191] | define zone.98 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x62[12:0]` | `zone_dly_val_099` | 13b | [0,8191] | define zone.99 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x63[12:0]` | `zone_dly_val_100` | 13b | [0,8191] | define zone.100 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x64[12:0]` | `zone_dly_val_101` | 13b | [0,8191] | define zone.101 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x65[12:0]` | `zone_dly_val_102` | 13b | [0,8191] | define zone.102 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x66[12:0]` | `zone_dly_val_103` | 13b | [0,8191] | define zone.103 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x67[12:0]` | `zone_dly_val_104` | 13b | [0,8191] | define zone.104 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x68[12:0]` | `zone_dly_val_105` | 13b | [0,8191] | define zone.105 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x69[12:0]` | `zone_dly_val_106` | 13b | [0,8191] | define zone.106 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6A[12:0]` | `zone_dly_val_107` | 13b | [0,8191] | define zone.107 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6B[12:0]` | `zone_dly_val_108` | 13b | [0,8191] | define zone.108 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6C[12:0]` | `zone_dly_val_109` | 13b | [0,8191] | define zone.109 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6D[12:0]` | `zone_dly_val_110` | 13b | [0,8191] | define zone.110 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6E[12:0]` | `zone_dly_val_111` | 13b | [0,8191] | define zone.111 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6F[12:0]` | `zone_dly_val_112` | 13b | [0,8191] | define zone.112 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x70[12:0]` | `zone_dly_val_113` | 13b | [0,8191] | define zone.113 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x71[12:0]` | `zone_dly_val_114` | 13b | [0,8191] | define zone.114 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x72[12:0]` | `zone_dly_val_115` | 13b | [0,8191] | define zone.115 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x73[12:0]` | `zone_dly_val_116` | 13b | [0,8191] | define zone.116 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x74[12:0]` | `zone_dly_val_117` | 13b | [0,8191] | define zone.117 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x75[12:0]` | `zone_dly_val_118` | 13b | [0,8191] | define zone.118 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x76[12:0]` | `zone_dly_val_119` | 13b | [0,8191] | define zone.119 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x77[12:0]` | `zone_dly_val_120` | 13b | [0,8191] | define zone.120 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x78[12:0]` | `zone_dly_val_121` | 13b | [0,8191] | define zone.121 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x79[12:0]` | `zone_dly_val_122` | 13b | [0,8191] | define zone.122 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7A[12:0]` | `zone_dly_val_123` | 13b | [0,8191] | define zone.123 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7B[12:0]` | `zone_dly_val_124` | 13b | [0,8191] | define zone.124 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7C[12:0]` | `zone_dly_val_125` | 13b | [0,8191] | define zone.125 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7D[12:0]` | `zone_dly_val_126` | 13b | [0,8191] | define zone.126 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7E[12:0]` | `zone_dly_val_127` | 13b | [0,8191] | define zone.127 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7F[12:0]` | `zone_dly_val_128` | 13b | [0,8191] | define zone.128 delay value; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
## Bank `0x1244B` — TCBKB (128 fields)

> **Hardware Domain**: Zone-based GOA edge delay values and vertical zone boundaries (bank B).
> **Dump Command**: `echo Dump,0x1244b > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[12:0]` | `zone_boundary_001` | 13b | [0,8191] | define zone.1 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x01[12:0]` | `zone_boundary_002` | 13b | [0,8191] | define zone.2 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x02[12:0]` | `zone_boundary_003` | 13b | [0,8191] | define zone.3 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x03[12:0]` | `zone_boundary_004` | 13b | [0,8191] | define zone.4 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x04[12:0]` | `zone_boundary_005` | 13b | [0,8191] | define zone.5 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x05[12:0]` | `zone_boundary_006` | 13b | [0,8191] | define zone.6 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x06[12:0]` | `zone_boundary_007` | 13b | [0,8191] | define zone.7 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x07[12:0]` | `zone_boundary_008` | 13b | [0,8191] | define zone.8 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x08[12:0]` | `zone_boundary_009` | 13b | [0,8191] | define zone.9 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x09[12:0]` | `zone_boundary_010` | 13b | [0,8191] | define zone.10 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0A[12:0]` | `zone_boundary_011` | 13b | [0,8191] | define zone.11 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0B[12:0]` | `zone_boundary_012` | 13b | [0,8191] | define zone.12 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0C[12:0]` | `zone_boundary_013` | 13b | [0,8191] | define zone.13 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0D[12:0]` | `zone_boundary_014` | 13b | [0,8191] | define zone.14 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0E[12:0]` | `zone_boundary_015` | 13b | [0,8191] | define zone.15 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x0F[12:0]` | `zone_boundary_016` | 13b | [0,8191] | define zone.16 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x10[12:0]` | `zone_boundary_017` | 13b | [0,8191] | define zone.17 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x11[12:0]` | `zone_boundary_018` | 13b | [0,8191] | define zone.18 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x12[12:0]` | `zone_boundary_019` | 13b | [0,8191] | define zone.19 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x13[12:0]` | `zone_boundary_020` | 13b | [0,8191] | define zone.20 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x14[12:0]` | `zone_boundary_021` | 13b | [0,8191] | define zone.21 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x15[12:0]` | `zone_boundary_022` | 13b | [0,8191] | define zone.22 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x16[12:0]` | `zone_boundary_023` | 13b | [0,8191] | define zone.23 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x17[12:0]` | `zone_boundary_024` | 13b | [0,8191] | define zone.24 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x18[12:0]` | `zone_boundary_025` | 13b | [0,8191] | define zone.25 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x19[12:0]` | `zone_boundary_026` | 13b | [0,8191] | define zone.26 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1A[12:0]` | `zone_boundary_027` | 13b | [0,8191] | define zone.27 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1B[12:0]` | `zone_boundary_028` | 13b | [0,8191] | define zone.28 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1C[12:0]` | `zone_boundary_029` | 13b | [0,8191] | define zone.29 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1D[12:0]` | `zone_boundary_030` | 13b | [0,8191] | define zone.30 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1E[12:0]` | `zone_boundary_031` | 13b | [0,8191] | define zone.31 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x1F[12:0]` | `zone_boundary_032` | 13b | [0,8191] | define zone.32 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x20[12:0]` | `zone_boundary_033` | 13b | [0,8191] | define zone.33 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x21[12:0]` | `zone_boundary_034` | 13b | [0,8191] | define zone.34 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x22[12:0]` | `zone_boundary_035` | 13b | [0,8191] | define zone.35 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x23[12:0]` | `zone_boundary_036` | 13b | [0,8191] | define zone.36 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x24[12:0]` | `zone_boundary_037` | 13b | [0,8191] | define zone.37 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x25[12:0]` | `zone_boundary_038` | 13b | [0,8191] | define zone.38 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x26[12:0]` | `zone_boundary_039` | 13b | [0,8191] | define zone.39 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x27[12:0]` | `zone_boundary_040` | 13b | [0,8191] | define zone.40 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x28[12:0]` | `zone_boundary_041` | 13b | [0,8191] | define zone.41 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x29[12:0]` | `zone_boundary_042` | 13b | [0,8191] | define zone.42 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2A[12:0]` | `zone_boundary_043` | 13b | [0,8191] | define zone.43 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2B[12:0]` | `zone_boundary_044` | 13b | [0,8191] | define zone.44 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2C[12:0]` | `zone_boundary_045` | 13b | [0,8191] | define zone.45 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2D[12:0]` | `zone_boundary_046` | 13b | [0,8191] | define zone.46 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2E[12:0]` | `zone_boundary_047` | 13b | [0,8191] | define zone.47 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x2F[12:0]` | `zone_boundary_048` | 13b | [0,8191] | define zone.48 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x30[12:0]` | `zone_boundary_049` | 13b | [0,8191] | define zone.49 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x31[12:0]` | `zone_boundary_050` | 13b | [0,8191] | define zone.50 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x32[12:0]` | `zone_boundary_051` | 13b | [0,8191] | define zone.51 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x33[12:0]` | `zone_boundary_052` | 13b | [0,8191] | define zone.52 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x34[12:0]` | `zone_boundary_053` | 13b | [0,8191] | define zone.53 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x35[12:0]` | `zone_boundary_054` | 13b | [0,8191] | define zone.54 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x36[12:0]` | `zone_boundary_055` | 13b | [0,8191] | define zone.55 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x37[12:0]` | `zone_boundary_056` | 13b | [0,8191] | define zone.56 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x38[12:0]` | `zone_boundary_057` | 13b | [0,8191] | define zone.57 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x39[12:0]` | `zone_boundary_058` | 13b | [0,8191] | define zone.58 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3A[12:0]` | `zone_boundary_059` | 13b | [0,8191] | define zone.59 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3B[12:0]` | `zone_boundary_060` | 13b | [0,8191] | define zone.60 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3C[12:0]` | `zone_boundary_061` | 13b | [0,8191] | define zone.61 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3D[12:0]` | `zone_boundary_062` | 13b | [0,8191] | define zone.62 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3E[12:0]` | `zone_boundary_063` | 13b | [0,8191] | define zone.63 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x3F[12:0]` | `zone_boundary_064` | 13b | [0,8191] | define zone.64 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x40[12:0]` | `zone_boundary_065` | 13b | [0,8191] | define zone.65 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x41[12:0]` | `zone_boundary_066` | 13b | [0,8191] | define zone.66 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x42[12:0]` | `zone_boundary_067` | 13b | [0,8191] | define zone.67 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x43[12:0]` | `zone_boundary_068` | 13b | [0,8191] | define zone.68 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x44[12:0]` | `zone_boundary_069` | 13b | [0,8191] | define zone.69 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x45[12:0]` | `zone_boundary_070` | 13b | [0,8191] | define zone.70 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x46[12:0]` | `zone_boundary_071` | 13b | [0,8191] | define zone.71 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x47[12:0]` | `zone_boundary_072` | 13b | [0,8191] | define zone.72 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x48[12:0]` | `zone_boundary_073` | 13b | [0,8191] | define zone.73 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x49[12:0]` | `zone_boundary_074` | 13b | [0,8191] | define zone.74 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4A[12:0]` | `zone_boundary_075` | 13b | [0,8191] | define zone.75 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4B[12:0]` | `zone_boundary_076` | 13b | [0,8191] | define zone.76 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4C[12:0]` | `zone_boundary_077` | 13b | [0,8191] | define zone.77 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4D[12:0]` | `zone_boundary_078` | 13b | [0,8191] | define zone.78 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4E[12:0]` | `zone_boundary_079` | 13b | [0,8191] | define zone.79 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x4F[12:0]` | `zone_boundary_080` | 13b | [0,8191] | define zone.80 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x50[12:0]` | `zone_boundary_081` | 13b | [0,8191] | define zone.81 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x51[12:0]` | `zone_boundary_082` | 13b | [0,8191] | define zone.82 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x52[12:0]` | `zone_boundary_083` | 13b | [0,8191] | define zone.83 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x53[12:0]` | `zone_boundary_084` | 13b | [0,8191] | define zone.84 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x54[12:0]` | `zone_boundary_085` | 13b | [0,8191] | define zone.85 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x55[12:0]` | `zone_boundary_086` | 13b | [0,8191] | define zone.86 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x56[12:0]` | `zone_boundary_087` | 13b | [0,8191] | define zone.87 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x57[12:0]` | `zone_boundary_088` | 13b | [0,8191] | define zone.88 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x58[12:0]` | `zone_boundary_089` | 13b | [0,8191] | define zone.89 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x59[12:0]` | `zone_boundary_090` | 13b | [0,8191] | define zone.90 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5A[12:0]` | `zone_boundary_091` | 13b | [0,8191] | define zone.91 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5B[12:0]` | `zone_boundary_092` | 13b | [0,8191] | define zone.92 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5C[12:0]` | `zone_boundary_093` | 13b | [0,8191] | define zone.93 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5D[12:0]` | `zone_boundary_094` | 13b | [0,8191] | define zone.94 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5E[12:0]` | `zone_boundary_095` | 13b | [0,8191] | define zone.95 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x5F[12:0]` | `zone_boundary_096` | 13b | [0,8191] | define zone.96 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x60[12:0]` | `zone_boundary_097` | 13b | [0,8191] | define zone.97 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x61[12:0]` | `zone_boundary_098` | 13b | [0,8191] | define zone.98 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x62[12:0]` | `zone_boundary_099` | 13b | [0,8191] | define zone.99 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x63[12:0]` | `zone_boundary_100` | 13b | [0,8191] | define zone.100 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x64[12:0]` | `zone_boundary_101` | 13b | [0,8191] | define zone.101 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x65[12:0]` | `zone_boundary_102` | 13b | [0,8191] | define zone.102 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x66[12:0]` | `zone_boundary_103` | 13b | [0,8191] | define zone.103 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x67[12:0]` | `zone_boundary_104` | 13b | [0,8191] | define zone.104 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x68[12:0]` | `zone_boundary_105` | 13b | [0,8191] | define zone.105 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x69[12:0]` | `zone_boundary_106` | 13b | [0,8191] | define zone.106 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6A[12:0]` | `zone_boundary_107` | 13b | [0,8191] | define zone.107 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6B[12:0]` | `zone_boundary_108` | 13b | [0,8191] | define zone.108 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6C[12:0]` | `zone_boundary_109` | 13b | [0,8191] | define zone.109 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6D[12:0]` | `zone_boundary_110` | 13b | [0,8191] | define zone.110 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6E[12:0]` | `zone_boundary_111` | 13b | [0,8191] | define zone.111 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x6F[12:0]` | `zone_boundary_112` | 13b | [0,8191] | define zone.112 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x70[12:0]` | `zone_boundary_113` | 13b | [0,8191] | define zone.113 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x71[12:0]` | `zone_boundary_114` | 13b | [0,8191] | define zone.114 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x72[12:0]` | `zone_boundary_115` | 13b | [0,8191] | define zone.115 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x73[12:0]` | `zone_boundary_116` | 13b | [0,8191] | define zone.116 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x74[12:0]` | `zone_boundary_117` | 13b | [0,8191] | define zone.117 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x75[12:0]` | `zone_boundary_118` | 13b | [0,8191] | define zone.118 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x76[12:0]` | `zone_boundary_119` | 13b | [0,8191] | define zone.119 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x77[12:0]` | `zone_boundary_120` | 13b | [0,8191] | define zone.120 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x78[12:0]` | `zone_boundary_121` | 13b | [0,8191] | define zone.121 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x79[12:0]` | `zone_boundary_122` | 13b | [0,8191] | define zone.122 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7A[12:0]` | `zone_boundary_123` | 13b | [0,8191] | define zone.123 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7B[12:0]` | `zone_boundary_124` | 13b | [0,8191] | define zone.124 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7C[12:0]` | `zone_boundary_125` | 13b | [0,8191] | define zone.125 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7D[12:0]` | `zone_boundary_126` | 13b | [0,8191] | define zone.126 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7E[12:0]` | `zone_boundary_127` | 13b | [0,8191] | define zone.127 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
| `0x7F[12:0]` | `zone_boundary_128` | 13b | [0,8191] | define zone.127 start boundary; zones 1..128 mapped in TCBKA/TCBKB (0x1244A/0x1244B) | 2K/4K |
