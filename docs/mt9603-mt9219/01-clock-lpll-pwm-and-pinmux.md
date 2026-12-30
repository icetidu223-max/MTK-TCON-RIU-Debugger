# MT9603 / MT9016 / MT9633 & MT9219 — Clock Tree, LPLL SSC, PWM & Pinmux

Controls pixel-clock synthesis (`LPLL 0x12430` / MT9219 `0x2430`, including MT9219 fine-phase/skew-clock extensions), 2K/4K clock-domain gating (`DISP_MISC 0x12421`, `BK1030..BK103C`), display-locked PWM (`0x1243B`), and top-level `PAD_TCON` pinmux (`TOP 0x11720`, MT9219 `BK1730 0x1730`).

> **MT9219 (`mt5873`) Note**: Linux 5.x GKI MT9219 uses raw 16-bit bank IDs (`bank20 & 0xFFFF`, e.g., `0x2430`) via `/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump` for bank dumps and `/vendor/bin/devmem` at `0x1C000000 + (bank16 << 9) + (offset << 2)` for register R/W. See [01-riuinfo-protocol-and-architecture.md](../01-riuinfo-protocol-and-architecture.md#32-linux-5x-gki-mtk_dbgpanel_reg_dump--vendorbindevmem-mt9219--mt5873).

## Bank `0x12430` — LPLL (8 fields)

> **Hardware Domain**: 32-bit pixel clock divisor (`LPLL_SET`), Spread Spectrum Clock (`SSC_EN`, `SSC_SPAN`, `SSC_STEP`), and **MT9219+ incremental fine-phase & skew-clock phase controls (`0x34`, `0x67`)**.
> **Dump Command**: `echo Dump,0x12430 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x0D[11]` | `SSC Enable` | 1b | 0: disable; 1: enable | SSC Enable | 2K/4K |
| `0x0F[15:0] + 0x10[15:0]` | `LPLL_SET` | 32b | [0,0xFFFFFFFF] | — | 2K/4K |
| `0x17[13:0] (SSC formula)` | `Percentage` | 14b | [0,0x3FFF] | SSC Span Unit: ±% | 2K/4K |
| `0x18[13:0] + 0x17 (SSC formula)` | `Fmodulation` | 14b | [1,0x3FFF] | SSC Step Unit: kHz | 2K/4K |
| `0x34[5:0]` | `LPLL1_fine_phsel1` | 6b | [0,63] | — | **MT9219+** |
| `0x34[13:8]` | `LPLL1_fine_phsel2` | 6b | [0,63] | — | **MT9219+** |
| `0x67[3:0]` | `LPLL1 skew_clk1_phase_sel` | 4b | [0,15] | — | **MT9219+** |
| `0x67[7:4]` | `LPLL1 skew_clk2_phase_sel` | 4b | [0,15] | — | **MT9219+** |
## Bank `0x12421` — DISP_MISC (4 fields)

> **Hardware Domain**: Display root clock enable (`odclk_root_en`) and per-protocol clock-gate bitmap (`clken_bitmap` covering both `2K.TCON` bit 12 and `4K.TCON` bit 3).
> **Dump Command**: `echo Dump,0x12421 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x40[0]` | `odclk_root_en` | 1b | [0, 1] | 0: clock gated 1: clock enable | 2K/4K |
| `0x42[15:0] + 0x43[15:0]` | `seri_ch_cken_bitmap_ch0-31` | 32b | [0x0,0xffffffff] | Serializer channel clock enable 0: clock gated 1: clock enable | 2K/4K |
| `0x44[15:0]` | `seri_ch_cken_bitmap_ch32-39` | 16b | [0x0,0xff] | Serializer channel clock enable 0: clock gated 1: clock enable | 2K/4K |
| `0x50[15:0]` | `clken_bitmap` | 16b | [0, 65535] | Clock gated for power save, "1" is clk ON, "0" is clk OFF, default all gated. [0]: reserve bit [1]: reserve bit [2]: reserve bit [3]: 4K.TCON [4]: Mini [5]: CMPI [6]: CHPI [7]: EPI [8]: iSP [9]: USI-T [10]: 30bto20b; need on for TCON 10bit [11]: reserve bit [12]: 2K.TCON [13]: 4K Mini [14]: TCON central setting [15]: reserve bit | 2K/4K |
## Bank `0x1243B` — PWM_243B (16 fields)

> **Hardware Domain**: 8-channel 24-bit display-synchronized PWM waveform phase offsets and timing.
> **Dump Command**: `echo Dump,0x1243b > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x08[15:0] + 0x09[7:0]` | `pwm0_offset (PWM0 position)` | 24b | [0,16777215] | PWM0 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x0B[8]` | `pwm_bypass_en0 (PWM0 onoff)` | 1b | [0,1] | PWM0 bypass en 0:Normal PWM mode (default) 1:P2M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x18[15:0] + 0x19[7:0]` | `pwm1_offset (PWM1 position)` | 24b | [0,16777215] | PWM1 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x1B[8]` | `pwm_bypass_en1 (PWM1 onoff)` | 1b | [0,1] | PWM1 bypass en 0:Normal PWM mode (default) 1:P3M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x28[15:0] + 0x29[7:0]` | `pwm2_offset (PWM2 position)` | 24b | [0,16777215] | PWM2 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x2B[8]` | `pwm_bypass_en2 (PWM2 onoff)` | 1b | [0,1] | PWM2 bypass en 0:Normal PWM mode (default) 1:P4M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x38[15:0] + 0x39[7:0]` | `pwm3_offset (PWM3 position)` | 24b | [0,16777215] | PWM3 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x3B[8]` | `pwm_bypass_en3 (PWM3 onoff)` | 1b | [0,1] | PWM3 bypass en 0:Normal PWM mode (default) 1:P5M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x48[15:0] + 0x49[7:0]` | `pwm4_offset (PWM4 position)` | 24b | [0,16777215] | PWM4 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x4B[8]` | `pwm_bypass_en4 (PWM4 onoff)` | 1b | [0,1] | PWM4 bypass en 0:Normal PWM mode (default) 1:P6M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x58[15:0] + 0x59[7:0]` | `pwm5_offset (PWM5 position)` | 24b | [0,16777215] | PWM5 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x5B[8]` | `pwm_bypass_en5 (PWM5 onoff)` | 1b | [0,1] | PWM5 bypass en 0:Normal PWM mode (default) 1:P7M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x68[15:0] + 0x69[7:0]` | `pwm6_offset (PWM6 position)` | 24b | [0,16777215] | PWM6 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x6B[8]` | `pwm_bypass_en6 (PWM6 onoff)` | 1b | [0,1] | PWM6 bypass en 0:Normal PWM mode (default) 1:P8M_ace_gain_sel (WaterFall) | 2K/4K |
| `0x78[15:0] + 0x79[7:0]` | `pwm7_offset (PWM7 position)` | 24b | [0,16777215] | PWM7 waveform offset Adjust PWM offset into H-blanking region (can remain constant). | 2K/4K |
| `0x7B[8]` | `pwm_bypass_en7 (PWM7 onoff)` | 1b | [0,1] | PWM7 bypass en 0:Normal PWM mode (default) 1:P9M_ace_gain_sel (WaterFall) | 2K/4K |
## Bank `0x11030` — BK1030 (1 fields)

> **Hardware Domain**: LPLL output post-divider selecting 4K120 (div 1), 4K60 (div 2), or 2K60 (div 4) on the shared register map.
> **Dump Command**: `echo Dump,0x11030 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x66[9:8]` | `clkgen_setting` | 2b | [0, 3] | 0x0 : LPLL frequency for 4K2K120Hz / LPLL frequency no division for 4K1K144 0x1 : LPLL frequency divide by 2 for 4K2K60 0x2 : LPLL frequency divide by 4 for 2K1K60 | 2K/4K |
## Bank `0x11034` — BK1034 (13 fields)

> **Hardware Domain**: MOD analog/digital and V1/MFT multi-stage pixel clock dividers, gates, and inverters.
> **Dump Command**: `echo Dump,0x11034 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x44[15:0]` | `clkgen_setting` | 16b | [0, 65535] | reg_ckg_mod_a_odclk [0]:gate [1]:inv | 2K/4K |
| `0x46[15:0]` | `clkgen_setting` | 16b | [0, 65535] | reg_ckg_mod_d_odclk [0]:gate [1]:inv [4:2]:div sel | 2K/4K |
| `0x47[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [4:0]reg_ckg_mod_o_sr_wclk 1P mft [0]:gate [1]:inv [4:2]:div sel [5] 0: odclk 1: fifo clk | 2K/4K |
| `0x48[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [4:0]reg_ckg_mod_v1_sr_wclk 64P vby1 32 -> 64 [0]:gate [1]:inv [4:2]:div sel [5] 0: odclk 1: fifo clk | 2K/4K |
| `0x5C[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [2:0]reg_ckg_v1_mod_sr_rclk [0]:gate [1]:inv [2]: 0:mod_1x4digclk_1_buf_ck 1:mod_1x4digclk_2_buf_ck | 2K/4K |
| `0x5E[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk 1P mod [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x60[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk 2P mod [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x62[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk 4P mod [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x64[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk_stg3 8P mft sram write [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x66[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk_stg4 8P mft sram read [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x68[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk_stg5 4P mft [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x6A[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk_stg6 2P mft [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
| `0x6C[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [5:0]reg_ckg_v1_odclk_stg7 1P mft [0]:gate [1]:inv [2]: 0:xtal 1:odclk [5:3]:div sel | 2K/4K |
## Bank `0x11035` — BK1035 (3 fields)

> **Hardware Domain**: MOD serializer read-clock pre/final stage clock-tree controls.
> **Dump Command**: `echo Dump,0x11035 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x08[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [2:0]reg_ckg_v1_mod_sr_rclk_finial [0]:gate [1]:inv [2]: 0:mod_1x4digclk_1_buf_ck 1:mod_1x4digclk_2_buf_ck | 2K/4K |
| `0x0A[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [2:0]reg_ckg_v1_mod_sr_rclk_pre0 [0]:gate [1]:inv [2]: 0:mod_1x4digclk_1_buf_ck 1:mod_1x4digclk_2_buf_ck | 2K/4K |
| `0x0C[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [2:0]reg_ckg_v1_mod_sr_rclk_pre1 [0]:gate [1]:inv [2]: 0:mod_1x4digclk_1_buf_ck 1:mod_1x4digclk_2_buf_ck | 2K/4K |
## Bank `0x11038` — BK1038 (1 fields)

> **Hardware Domain**: Auxiliary clock-tree configuration register.
> **Dump Command**: `echo Dump,0x11038 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x52[5:2]` | `Clock Setting` | 4b | 0: NA; 1: 4K2K120Hz; 2: NA; 3: 4K2K60Hz | Clock Setting: 3'b001 , select b2p_odclk to 2P 600 clk // LPLL 600M @ 4K2K120Hz 3'b011 , select b2p_odclk to 2P 300 clk // LPLL 600M @ 4K2K60Hz | 2K/4K |
## Bank `0x1103A` — BK103A (7 fields)

> **Hardware Domain**: Per-channel GPO0..23 and TCON clock software enables (note: do not alter TEE-locked PMIC `PWM_DAC` bits).
> **Dump Command**: `echo Dump,0x1103a > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x26[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [15]reg_sw_en_gpo_152gpo [14]reg_sw_en_gpo_142gpo [13]reg_sw_en_gpo_132gpo [12]reg_sw_en_gpo_122gpo [11]reg_sw_en_gpo_112gpo [10]reg_sw_en_gpo_102gpo [9]reg_sw_en_gpo_092gpo [8]reg_sw_en_gpo_082gpo [7]reg_sw_en_gpo_072gpo [6]reg_sw_en_gpo_062gpo [5]reg_sw_en_gpo_052gpo [4]reg_sw_en_gpo_042gpo [3]reg_sw_en_gpo_032gpo [2]reg_sw_en_gpo_022gpo [1]reg_sw_en_gpo_012gpo [0]reg_sw_en_gpo_002gpo [0]:gate [1]:inv [2]: 0:mod_1x4digclk_1_buf_ck 1:mod_1x4digclk_2_buf_ck | 2K/4K |
| `0x28[7:0]` | `clkgen_setting` | 8b | [0, 255] | [7]reg_sw_en_gpo_232gpo [6]reg_sw_en_gpo_222gpo [5]reg_sw_en_gpo_212gpo [4]reg_sw_en_gpo_202gpo [3]reg_sw_en_gpo_192gpo [2]reg_sw_en_gpo_182gpo [1]reg_sw_en_gpo_172gpo [0]reg_sw_en_gpo_162gpo | 2K/4K |
| `0x28[8]` | `clkgen_setting` | 1b | [0, 1] | [8]reg_sw_en_gpo_zone2gpo | 2K/4K |
| `0x28[8]` | `zone_ckgen` | 1b | [0,1] | Zone delay clk | 2K/4K |
| `0x28[9]` | `clkgen_setting` | 1b | [0, 1] | [10]reg_sw_en_pwm_dac2pwm_dac (Dual PWM_DAC controls external CPU/core PMIC voltage; locked by TEE after boot — do not modify at runtime) [9]reg_sw_en_mod_v1_sr_wclk2tcon | 2K/4K |
| `0x28[11]` | `clkgen_setting` | 1b | [0, 1] | [11]reg_sw_en_v1_odclk_stg72tcon | 2K/4K |
| `0x28[12]` | `clkgen_setting` | 1b | [0, 1] | [12]reg_sw_en_xtal_12m2tcon | 2K/4K |
## Bank `0x1103C` — BK103C (15 fields)

> **Hardware Domain**: Software clock enables for MOD analog/digital, LVDS/TTL/V-by-One, and multi-stage V1 paths.
> **Dump Command**: `echo Dump,0x1103c > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x04[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_mod_a_odclk2mod_a | 2K/4K |
| `0x05[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [2]reg_sw_en_mod_d_odclk2ttl[1]reg_sw_en_mod_d_odclk2lvds[0]reg_sw_en_mod_d_odclk2mod_d | 2K/4K |
| `0x07[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [1]reg_sw_en_mod_v1_sr_wclk2vby1_v1[0]reg_sw_en_mod_v1_sr_wclk2v1 | 2K/4K |
| `0x12[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_mod_sr_rclk2v1 | 2K/4K |
| `0x13[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg12v1 | 2K/4K |
| `0x14[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg22v1 | 2K/4K |
| `0x15[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg32v1 | 2K/4K |
| `0x16[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg42v1 | 2K/4K |
| `0x17[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg52v1 | 2K/4K |
| `0x18[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg62v1 | 2K/4K |
| `0x19[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk_stg72v1 | 2K/4K |
| `0x1B[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_odclk2v1 | 2K/4K |
| `0x2A[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_mod_sr_rclk_finial2v1 | 2K/4K |
| `0x2B[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_mod_sr_rclk_pre02v1 | 2K/4K |
| `0x2C[15:0]` | `clkgen_setting` | 16b | [0, 65535] | [0]reg_sw_en_v1_mod_sr_rclk_pre12v1 | 2K/4K |
## Bank `0x11720` — TOP (13 fields)

> **Hardware Domain**: Top-level pad multiplexing connecting internal `GPO0..23` signals to physical `PAD_TCON*` package pins (newer derivatives like MT9219 also expose extension pinmux bank `0x11730`).
> **Dump Command**: `echo Dump,0x11720 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x30[11:8]` | `PAD_TCON0 -> GPO0` | 4b | 0: GPO OFF; 4: TCON_GPO0 | PAD_TCON0 0000:gpio(i/o) 0100:tcon_0(o) | 2K/4K |
| `0x30[11:8]` | `PAD_TCON0 -> GPO0_BLNK` | 4b | 0: GPO OFF; 4: TCON_GPO0 | PAD_TCON0 0000:gpio(i/o) 0100:tcon_0(o) | 2K/4K |
| `0x30[15:12]` | `PAD_TCON1 -> GPO1` | 4b | 0: GPO OFF; 4: TCON GPO1 | PAD_TCON1 0000:gpio(i/o) 0100 : tcon_1(o) | 2K/4K |
| `0x30[15:12]` | `PAD_TCON1 -> GPO1_STV` | 4b | 0: GPO OFF; 4: TCON GPO1 | PAD_TCON1 0000:gpio(i/o) 0100 : tcon_1(o) | 2K/4K |
| `0x31[3:0]` | `PAD_TCON2 -> GPO2` | 4b | 0: GPO OFF; 4: TCON GPO2 | PAD_TCON2 0000:gpio(i/o) 0100 : tcon_2(o) | 2K/4K |
| `0x31[7:4]` | `PAD_TCON3 -> GPO3` | 4b | 0: GPO OFF; 4: TCON GPO3 | PAD_TCON3 0000:gpio(i/o) 0100 : tcon_3(o) | 2K/4K |
| `0x31[11:8]` | `PAD_TCON4 -> GPO4` | 4b | 0: GPO OFF; 4: TCON GPO4 | PAD_TCON4 0000:gpio(i/o) 0100 : tcon_4(o) | 2K/4K |
| `0x35[3:0]` | `PAD_LOCK` | 4b | 0: GPO OFF; 4: LOCK | PAD_LOCK 0000 : gpio(i/o) 0100 : lock(i/o) | 2K/4K |
| `0x35[7:4]` | `PAD_TCON5 -> GPO5` | 4b | 0: GPO OFF; 4: TCON GPO5 | PAD_TCON5 0000:gpio(i/o) 0100 : tcon_5(i/o) | 2K/4K |
| `0x35[7:4]` | `PAD_TCON5 -> GPO5_TEND` | 4b | 0: GPO OFF; 4: TCON GPO5 | PAD_TCON5 0000:gpio(i/o) 0100 : tcon_5(i/o) | 2K/4K |
| `0x35[11:8]` | `PAD_TCON6 -> GPO6` | 4b | 0: GPO OFF; 4: TCON GPO6 | PAD_TCON6 0000:gpio(i/o) 0100 : tcon_6(i/o) | 2K/4K |
| `0x35[11:8]` | `PAD_TCON6 -> GPO6_VCE` | 4b | 0: GPO OFF; 4: TCON GPO6 | PAD_TCON6 0000:gpio(i/o) 0100 : tcon_6(i/o) | 2K/4K |
| `0x35[15:12]` | `PAD_TCON7 -> GPO7` | 4b | 0: GPO OFF; 4: TCON GPO7 | PAD_TCON7 0000:gpio(i/o) 0100 : tcon_7(i/o) | 2K/4K |
