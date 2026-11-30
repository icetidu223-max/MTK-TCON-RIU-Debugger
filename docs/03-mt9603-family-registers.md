# MT9603 / MT9016 / MT9633 RIU Register Reference

Hardware register reference for the **20-bit prefixed RIU bank** silicon family (**MT9603**, **MT9016**, and **MT9633**), organized strictly by functional hardware subsystem.

> **Addressing Rule**: Pass 20-bit prefixed bank IDs to `/proc/utopia_mdb/riuinfo`:
> - Core display / TCON / MOD / LPLL / TOP banks (`0x0000`–`0x7FFF`) map to **`0x1xxxx`** (e.g., `0x2446 → 0x12446`).
> - Scaler / PQ / OverDrive / Output-Timing banks (`0xA000`–`0xAFFF`) map to **`0x3xxxx`** (e.g., `0xA3A0 → 0x3A3A0`).
> - Always use uppercase **`Dump`** (`echo Dump,0x12446 > /proc/utopia_mdb/riuinfo`); lowercase `dump` prints the help banner on this kernel.
>
> **2K vs. 4K Compatibility**: Both 2K (FHD) and 4K (UHD) panels on this SoC family use the exact same bank map and bitfields. Switching resolutions changes programmed clock/timing/lane values and mode selectors (such as `sram_usage` in `MODD1` and `4K2K_tcon` in `TCBK0`), not the register addresses.

---

## 1. Hardware Bank Map by Subsystem

| RIU Bank (20-bit) | Local 16-bit ID | Hardware Block | Controlled Subsystem |
| --- | --- | --- | --- |
| `0x12430` | `0x2430` | `LPLL` | Pixel clock PLL synthesizer (`LPLL_SET`) & Spread Spectrum Clock (SSC) |
| `0x12421` | `0x2421` | `DISP_MISC` | Display miscellaneous controls & subsystem clock gating |
| `0x1243B` | `0x243B` | `PWM` | Display-synchronized PWM phase offset & timing generator |
| `0x11030`, `0x11034`, `0x11035`, `0x11038`, `0x1103A`, `0x1103C` | `0x103x` | `BK103x` | Auxiliary PLL, clock distribution, and PHY support controls |
| `0x12423` | `0x2423` | `MODA1` | Primary analog PHY: bias current, per-lane swing, pre-emphasis, PE enhance, USIT swing |
| `0x12426` | `0x2426` | `MODA4` | Secondary analog PHY: CML common-mode feedback (CMFB), VCM select, RINT readback |
| `0x12422` | `0x2422` | `MODD1` | Digital MOD framer, TGEN enable, SRAM allocation, channel swap, indirect word skew |
| `0x12427` | `0x2427` | `MODV11` | MOD internal timing generator (`HTT`/`VTT`/`HSYNC`/`VSYNC`/`HDE`/`VDE`) & patterns |
| `0x12440` | `0x2440` | `TCBK0` | TCON core data path, sub-pixel array structure, `HTotal`/`VTotal`, line-buffer bases |
| `0x12441` | `0x2441` | `TCBK1` | P2P / EPI / CEDS protocol muxes, `cout_type`, CMD VSync double-buffer & latch (`0x7D[9]`) |
| `0x12442` | `0x2442` | `TCBK2` | CMPI / P2P packet framing, delimiters, lock/vsync init, POL/BAC/EOL framing |
| `0x12443` | `0x2443` | `TCBK3` | Async FIFO (AFIFO), black-frame detect, and frame-sync timing |
| `0x12444`, `0x12445` | `0x2444`, `0x2445` | `TCBK4`, `TCBK5` | 24-ch GPO global ctrl, VSync double-buffer (`0x56`), atomic latch (`0x59`), zone bounds |
| `0x12446`, `0x12447`, `0x12448` | `0x2446`–`0x2448` | `TCBK6`–`TCBK8` | GOA/GPO waveform tables: **GPO0..7** (`TCBK6`), **GPO8..15** (`TCBK7`), **GPO16..23** (`TCBK8`) |
| `0x12449` | `0x2449` | `TCBK9` | Per-subpixel built-in TCON test pattern generator |
| `0x1244A`, `0x1244B` | `0x244A`, `0x244B` | `TCBKA`, `TCBKB` | GPO zone delay and zone boundary extension tables |
| `0x1244C`, `0x1244D` | `0x244C`, `0x244D` | `TCBKC`, `TCBKD` | 12-lane 32-bit `P2P_CMD0` & `P2P_CMD1` packet control words (`CH0..CH7` / `CH8..CHB`) |
| `0x3A3A0` | `0xA3A0` | `SCA0` | Master scaler panel output timing (`HTotal`, `VTotal`, sync & DE coordinates) |
| `0x3A324` | `0xA324` | `SC24` | EVA / VAC viewing-angle compensation, PGA (`0x6D[12]`), and Gamma path |
| `0x3A336` | `0xA336` | `SC36` | Frame OverDrive (OD) enable, weight, threshold, and strength slope |
| `0x3A377` | `0xA377` | `SC77` | PCID bypass (`0x10[0]`), Demura (`0x2F[2:0]`), LineOD & LP (`0x50[0]`) |
| `0x3A37F` | `0xA37F` | `SC7F` | Line OverDrive (LineOD) engine (`0x60[0]`) |
| `0x3A3A8` | `0xA3A8` | `SCA8` | Spatial OverDrive (SpatialOD) gain enable & 20-bit segment gain fractions |
| `0x3A4F7` | `0xA4F7` | `BKA4F7` | OD / PGA pipeline data-path router (`dmc_od_pga_path_sel`) |
| `0x3A32C`, `0x3A339`, `0x3A3CD`, `0x3A3DE`, `0x3A4xx` | `0xA3xx` / `0xA4xx` | Auxiliary `SC*` / `BKA4*` | Extended PQ, Demura compression, and panel compensation sub-blocks |
| `0x11720`, `0x11730` | `0x1720`, `0x1730` | `TOP` / `BK1730` | Top-level GPIO pad multiplexing (`PAD_TCON0..N → GPO0..N`) |

---

## 2. Clocking, LPLL Spread Spectrum & PWM (`0x12430`, `0x12421`, `0x1243B`)

### 2.1 Pixel Clock & SSC (`LPLL`, Bank `0x12430`)

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x0D` | `[11]` | `SSC_EN` | Spread-spectrum clock enable (`0`: disable, `1`: enable). |
| `0x0F` | `[15:0]` | `LPLL_SET[15:0]` | Lower 16 bits of 32-bit LPLL frequency divisor. |
| `0x10` | `[15:0]` | `LPLL_SET[31:16]` | Upper 16 bits of 32-bit LPLL frequency divisor. |
| `0x17` | `[13:0]` | `SSC_STEP` | 14-bit SSC step increment per tick (controls spread percentage `%`). |
| `0x18` | `[13:0]` | `SSC_SPAN` | 14-bit SSC span half-period counter (controls modulation frequency `Fmod` in kHz). |

### 2.2 Display Misc & PWM (`0x12421`, `0x1243B`)

- **`DISP_MISC` (`0x12421`)**: Display clock-gate bitmaps (e.g., `0x50[15:0]`) and top display misc switches.
- **`PWM` (`0x1243B`)**: 24-bit display-locked PWM phase offset spanning `0x08[15:0]` (LSB word) and `0x09[7:0]` (MSB byte).

---

## 3. High-Speed Analog PHY & Eye-Diagram (`MODA1 0x12423`, `MODA4 0x12426`)

Controls differential driver eye-diagram parameters for up to 16 high-speed output channels (`CH00..CH15`) across EPI, CEDS, CMPI, CHPI, ISP, CSPI, USIT, V-by-One, and mini-LVDS modes.

### 3.1 Primary Analog PHY (`MODA1`, Bank `0x12423`)

| Word Offset | Bits | Signal / Field | Range | Hardware Function |
| --- | --- | --- | --- | --- |
| `0x04` | `[11:0]` | `gcr_pe_en_ch_11_00` | Bitmask | Per-lane pre-emphasis enable bitmask (`CH00..CH11`). |
| `0x11` | `[6:0]` | `gcr_bias_con` | `0x0..0x7F` | Global TX bias current master trim. |
| `0x18` | `[15:0]` | `P2P_OUT_CFG` | Bitmask | `CH0..CH7` analog P2P output driver enable / mode configuration. |
| `0x1F` | `[15:0]` | `en_pe_enhance_ch` | Bitmask | Per-lane pre-emphasis enhance enable (`CH00..CH15`). |
| `0x20`..`0x27` | `[5:0]` (even), `[13:8]` (odd) | `gcr_pe_adj_ch0..ch15` | `0..63` | Per-lane 6-bit pre-emphasis boost level (`0x20`: CH0/1, …, `0x27`: CH14/15). |
| `0x2C`..`0x33` | `[7:0]` (even), `[15:8]` (odd) | `CH00..CH15_icon_Swing_adj` | `0..255` | Per-lane 8-bit differential output current swing (`0x2C`: CH0/1, …, `0x33`: CH14/15). |
| `0x38`..`0x3F` | `[5:0]` (even), `[13:8]` (odd) | `gcr_rcon_ch0..ch15` | `0x0..0x3F` | Per-lane USIT `rcon` impedance/swing trim. |
| `0x42`..`0x43` | 2 bits per lane | `pe_enhance_sel_ch00..15` | `0..3` | Per-lane pre-emphasis enhance strength (`0x42`: CH0..7, `0x43`: CH8..15). |
| `0x50`..`0x53` | 4 bits per lane | `CH00..CH15_vreg_Swing_adj` | `0..15` | Per-lane USIT `vreg` voltage-mode output swing trim (`4 lanes/word`). |

### 3.2 Secondary Analog PHY (`MODA4`, Bank `0x12426`)

| Word Offset | Bits | Signal / Field | Range | Hardware Function |
| --- | --- | --- | --- | --- |
| `0x0E` | `[2:1]` | `test_mod[2:1]` | `0..1` | Analog MOD test mode control bits. |
| `0x10` | `[15:0]` | `gcr_en_cml_cmfb_chx` | Bitmask | Per-lane CML common-mode feedback (CMFB) enable (`CH00..CH15`). |
| `0x11`..`0x14` | `[1:0]`, `[5:4]`, `[9:8]`, `[13:12]` | `gcr_vcm_sel_cml_ch00..15` | `0..3` | Per-lane CML common-mode voltage (`VCM`) selector (`4 lanes/word`). |
| `0x58` | `[15:0]` | `gcr_en_rint_rd` | Read-only | Readback of active internal termination (`RINT`) enable state sent to analog PHY. |

---

## 4. Digital MOD Framer & Timing Generator (`MODD1 0x12422`, `MODV11 0x12427`)

### 4.1 Digital MOD Control (`MODD1`, Bank `0x12422`)

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x00` | `[0]` | `MOD_TGEN_EN` | Enables MOD internal timing generator (`0`: disable, `1`: enable). |
| `0x02` | `[1:0]` | `sram_usage` | Line SRAM allocation mode (`0`: `FHD_TCON`, `1`: `UHD_TCON`, `2`: `MFT`). |
| `0x70`, `0x71` | `[15]`, `[6:4]` | `word_skew_ch*` | Indirect coarse word-skew selector (`0x70[15]` trigger/select, `0x71[6:4]` delay in 16 UI steps). |

### 4.2 MOD Internal Timing Generator (`MODV11`, Bank `0x12427`)

Controls the MOD-domain video raster timing counters (independent of or synchronized to the scaler output):

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x70` | `[15:0]` | `MOD_HTT` | MOD horizontal total pixels. |
| `0x71` | `[15:0]` | `MOD_HSYNC_Width` | MOD horizontal sync pulse width. |
| `0x72` | `[15:0]` | `MOD_HDE_ST` | MOD horizontal active data-enable start. |
| `0x73` | `[15:0]` | `MOD_HDE_Width` | MOD horizontal active width. |
| `0x74` | `[15:0]` | `MOD_VTT` | MOD vertical total lines. |
| `0x75` | `[15:0]` | `MOD_VSYNC_Width` | MOD vertical sync pulse width. |
| `0x76` | `[15:0]` | `MOD_VDE_ST` | MOD vertical active data-enable start. |
| `0x77` | `[15:0]` | `MOD_VDE_Width` | MOD vertical active height. |

---

## 5. TCON Core, P2P Protocols & 32-bit `P2P_CMD0/1` (`0x12440`–`0x12443`, `0x12449`, `0x1244C`–`0x1244D`)

### 5.1 TCON Core & P2P Control (`TCBK0`–`TCBK3`, `TCBK9`)

- **`TCBK0` (`0x12440`)**:
  - `0x00[0]`: `4K2K_tcon` — enables 4K2K TCON data path.
  - `0x01[2:0]`: `Structure_type` — panel sub-pixel array topology (`0`: Normal Stripe, `1`: LTD Shift Pixel, `2`: LTD Z-loop, `3`: DRD Normal).
  - `0x10[13:0]` (`h_total_cnt`), `0x11[12:0]` (`v_total_cnt`): TCON internal horizontal/vertical total counters.
  - Line-buffer read base pointers (`rbase*`), `hde_size`, fake HSync width, and dummy insertion controls.
- **`TCBK1` (`0x12441`)**:
  - Multi-word `cout_type` protocol selector (`0x07[15]` + `0x6F[15:13]`).
  - `0x7C[15]`, `0x7D[0..8, 11..15]`: EPI / CEDS control-bit source muxes (hardware mode vs. RIU/GPO override for `CTRL1`/`CTRL2`/`CTRL3`, SOE even/odd line switching, scramble enable/reset, `CTRST`/`DATAST`).
  - `0x7D[10]`: `cmd_vdb_en` — enables VSync double-buffering for CEDS/P2P CMD updates.
  - `0x7D[9]`: `cmd_sw_para_update` — pulses `0 → 1` to atomically latch updated `P2P_CMD` registers on the next VSync.
- **`TCBK2` (`0x12442`)**: CMPI / P2P packetizer (`cmpi_en`, 8-bit mode, lock-init, VSync-init, `CMPI_CMD_NUM`, control/data delimiters, `POL`/`BAC`/`EOL`).
- **`TCBK3` (`0x12443`)**: Asynchronous FIFO (AFIFO), black-frame detection, and frame-sync timing.
- **`TCBK9` (`0x12449`)**: Built-in per-subpixel TCON test pattern registers (`line*_subp*`).

### 5.2 12-Lane 32-bit `P2P_CMD0` & `P2P_CMD1` Packet Words (`TCBKC 0x1244C`, `TCBKD 0x1244D`)

Each P2P source-driver lane (`CH0` through `CHB`, 12 lanes total) has dedicated 32-bit command packet words mapped across two consecutive 16-bit registers (`LSB word` + `MSB word`), with a uniform stride of **`0x10` words per lane**:

| Lane Index | RIU Bank | `CHx_CMD0` (32-bit: LO / HI) | `CHx_CMD1` (32-bit: LO / HI) |
| --- | --- | --- | --- |
| `CH0` | `0x1244C` (`TCBKC`) | `0x00[15:0]` / `0x01[15:0]` | `0x02[15:0]` / `0x03[15:0]` |
| `CH1` | `0x1244C` (`TCBKC`) | `0x10[15:0]` / `0x11[15:0]` | `0x12[15:0]` / `0x13[15:0]` |
| … | … | `(ch × 0x10)` / `(ch × 0x10 + 1)` | `(ch × 0x10 + 2)` / `(ch × 0x10 + 3)` |
| `CH7` | `0x1244C` (`TCBKC`) | `0x70[15:0]` / `0x71[15:0]` | `0x72[15:0]` / `0x73[15:0]` |
| `CH8` | `0x1244D` (`TCBKD`) | `0x00[15:0]` / `0x01[15:0]` | `0x02[15:0]` / `0x03[15:0]` |
| … | … | `((ch - 8) × 0x10)` / `+1` | `((ch - 8) × 0x10 + 2)` / `+3` |
| `CHB` (`CH11`) | `0x1244D` (`TCBKD`) | `0x30[15:0]` / `0x31[15:0]` | `0x32[15:0]` / `0x33[15:0]` |

> **Latching Note**: When `cmd_vdb_en` (`0x12441[0x7D].bit10`) is enabled, pulse `0x12441[0x7D].bit9` (`0 → 1`) after writing `TCBKC`/`TCBKD` words so all lanes latch simultaneously at VSync.

---

## 6. 24-Channel GOA / GPO Waveform Engine (`0x12444`–`0x12448`, `0x1244A`–`0x1244B`)

Supports up to 24 programmable GOA/level-shifter timing channels (`GPO0..GPO23`) with VSync-synchronized double-buffering and zone delay modulation.

### 6.1 Global Control & Atomic Latch (`TCBK4 0x12444`, `TCBK5 0x12445`)

| RIU Bank | Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- | --- |
| `0x12444` | `0x50` | `[1]` | `gpo_sw_para_update` | Global GPO parameter update gate. |
| `0x12444` | `0x56` | `[15:0]` | `gpo_vdb_en_0_15` | VSync double-buffer enable bitmask for `GPO0..GPO15`. |
| `0x12444` | `0x59` | `[15:0]` | `gpo_sw_para_update_each_0_15` | **Per-channel atomic VSync latch for `GPO0..GPO15`** (`bit N` = `GPO N`). |
| `0x12445` | `0x56` | `[7:0]` | `gpo_vdb_en_16_23` | VSync double-buffer enable bitmask for `GPO16..GPO23`. |
| `0x12445` | `0x59` | `[7:0]` | `gpo_sw_para_update_each_16_23` | **Per-channel atomic VSync latch for `GPO16..GPO23`** (`bit N` = `GPO(16+N)`). |

### 6.2 Per-Channel Waveform Banks (`TCBK6`–`TCBK8`) & Zone Tables (`TCBKA`/`B`)

Each bank holds 8 GPO channels with a stride of **`0x10` words per channel**:
- **`TCBK6` (`0x12446`)**: `GPO0` (`0x00..0x0F`) through `GPO7` (`0x70..0x7F`) → latch bit `0..7` in `0x12444[0x59]`.
- **`TCBK7` (`0x12447`)**: `GPO8` (`0x00..0x0F`) through `GPO15` (`0x70..0x7F`) → latch bit `8..15` in `0x12444[0x59]`.
- **`TCBK8` (`0x12448`)**: `GPO16` (`0x00..0x0F`) through `GPO23` (`0x70..0x7F`) → latch bit `0..7` in `0x12445[0x59]`.

Typical per-channel layout (`base = (gpo_idx % 8) × 0x10`):

| Relative Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `base + 0x00` | `[15]` | `gpoN_en` | Enables channel waveform generator. |
| `base + 0x00` & `+0x01` | `[11:8]` & `[13]` | `gpoN_combin_sel` | 5-bit split field selecting combiner partner channel (`0..23`). |
| `base + 0x04` | `[15:14]` | `entry0_cmd1_act` | Entry 0 Command 1 edge action (`0`: NOP, `1`: Toggle, `2`: Pull Low, `3`: Pull High). |
| `base + 0x05` | `[12:0]` | `entry0_cmd1_LCNT` | Entry 0 Command 1 vertical line counter (`LCNT`). |
| `base + 0x06` | `[12:0]` | `entry0_cmd1_PCNT` | Entry 0 Command 1 horizontal pixel counter (`PCNT`). |
| `base + 0x07` | `[15:14]` | `entry0_cmd2_act` | Entry 0 Command 2 edge action (`0..3`). |
| `base + 0x08` | `[12:0]` | `entry0_cmd2_LCNT` | Entry 0 Command 2 vertical line counter (`LCNT`). |
| `base + 0x09` | `[12:0]` | `entry0_cmd2_PCNT` | Entry 0 Command 2 horizontal pixel counter (`PCNT`). |

- **`TCBKA` (`0x1244A`)** and **`TCBKB` (`0x1244B`)**: Store multi-zone delay offsets (`zone_dly_val`) and zone line boundaries (`zone_boundary`) for display-row dependent GOA compensation.

---

## 7. Scaler Output Timing & Post-Processing PQ Pipeline (`0x3A3xx` / `0x3A4xx`)

### 7.1 Master Display Output Timing (`SCA0`, Bank `0x3A3A0`)

Programmed by the kernel display driver to define the active panel raster timing sent to the TCON/MOD pipeline:

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x13` | `[15:0]` | `PanelHTotal - 1` | Master horizontal total pixel count minus 1. |
| `0x14` / `0x15` | `[15:0]` | `Hsync start / end` | Horizontal sync active interval. |
| `0x16` / `0x17` | `[15:0]` | `HFDE start / end` | Horizontal active data-enable window. |
| `0x23` | `[15:0]` | `PanelVTotal - 1` | Master vertical total line count minus 1. |
| `0x24` / `0x25` | `[15:0]` | `Vsync start / end` | Vertical sync active interval. |
| `0x26` / `0x27` | `[15:0]` | `VFDE start / end` | Vertical active data-enable window. |

### 7.2 Picture Quality, OverDrive & Demura Pipeline

| RIU Bank | Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- | --- |
| `0x3A324` (`SC24`) | `0x0F` | `[0]` | `eva_curve_fit_en` | EVA / VAC viewing-angle compensation curve enable. |
| `0x3A324` (`SC24`) | `0x6D` | `[12]` | `pga_en` | Panel Gamma Adjustment (PGA) enable (`mask 0x1000`). |
| `0x3A336` (`SC36`) | `0x10` | `[0]` | `OD_EN` | Frame OverDrive master enable. |
| `0x3A336` (`SC36`) | `0x11` | `[7:0]` | `OD_Weight` | OverDrive global blending weight (`0..255`). |
| `0x3A336` (`SC36`) | `0x12` | `[7:0]` | `OD_act_thrd` | OverDrive activation delta threshold. |
| `0x3A336` (`SC36`) | `0x3A` | `[13:8]` | `OD_strength_slop` | OverDrive strength slope trim. |
| `0x3A377` (`SC77`) | `0x10` | `[0]` | `pcid_bypass` | PCID pipeline bypass (`0`: normal, `1`: bypass). |
| `0x3A377` (`SC77`) | `0x2F` | `[2:0]` | `demura_en` | Demura optical-uniformity compensation enable (`mask 0x0007`). |
| `0x3A377` (`SC77`) | `0x50` | `[0]` | `lineod_lp_en` | LineOD & Low-Power compensation enable. |
| `0x3A37F` (`SC7F`) | `0x60` | `[0]` | `lineod_en` | Line OverDrive core enable. |
| `0x3A3A8` (`SCA8`) | `0x01` | `[0]` | `spatialod_gain_en` | Spatial OverDrive gain enable. |
| `0x3A3A8` (`SCA8`) | `0x20`, `0x21` | `[15:0]`, `[3:0]` | `spatialod_seg_gw*` | 20-bit SpatialOD segment gain fractions. |
| `0x3A4F7` (`BKA4F7`) | — | — | `dmc_od_pga_path_sel` | Selects OD / PGA data-path ordering in the output compositor. |

---

## 8. Top-Level Pin Multiplexing (`TOP 0x11720`, `BK1730 0x11730`)

Maps internal `GPO0..GPO23` timing signals onto physical `PAD_TCON*` package pins:

- `0x11720` offsets `0x30`–`0x35`: 4-bit pad-mux fields assigning `PAD_TCON0` (`0x30[11:8]`) through `PAD_TCON7` (`0x35[15:12]`) and subsequent TCON pads.

---

## 9. Common Live `riuinfo` Recipes (MT9603 / MT9016 / MT9633)

```sh
# 1. Dump analog eye-diagram bank (MODA1) and GPO0..7 bank (TCBK6)
echo Dump,0x12423 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24
echo Dump,0x12446 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24

# 2. Tune CH00 output swing to 144 (0x90) without altering CH01
echo WordW,0x12423,0x2C,0x0090,0x00FF > /proc/utopia_mdb/riuinfo

# 3. Enable pre-emphasis on CH00..CH11 and set CH00 level to 20 (0x14)
echo WordW,0x12423,0x04,0x0FFF,0x0FFF > /proc/utopia_mdb/riuinfo
echo WordW,0x12423,0x20,0x0014,0x003F > /proc/utopia_mdb/riuinfo

# 4. Update 32-bit CH0_CMD0 (0x12345678) and latch via TCBK1 0x7D[9]
echo WordW,0x1244c,0x00,0x5678,0xFFFF > /proc/utopia_mdb/riuinfo
echo WordW,0x1244c,0x01,0x1234,0xFFFF > /proc/utopia_mdb/riuinfo
echo WordW1,0x12441,0x7d,0,9 > /proc/utopia_mdb/riuinfo
echo WordW1,0x12441,0x7d,1,9 > /proc/utopia_mdb/riuinfo

# 5. Atomically update GPO0 Entry0 Command 1 LCNT to 105 (0x0069) with VSync latch
echo WordW1,0x12444,0x59,0,0 > /proc/utopia_mdb/riuinfo
echo WordW,0x12446,0x05,0x0069,0x1FFF > /proc/utopia_mdb/riuinfo
echo WordW1,0x12444,0x59,1,0 > /proc/utopia_mdb/riuinfo

# 6. Toggle PQ / OverDrive / Demura blocks live
echo WordW,0x3a336,0x10,0x0001,0x0001 > /proc/utopia_mdb/riuinfo   # OD enable
echo WordW,0x3a336,0x11,0x0040,0x00FF > /proc/utopia_mdb/riuinfo   # OD weight = 64
echo WordW,0x3a37f,0x60,0x0001,0x0001 > /proc/utopia_mdb/riuinfo   # LineOD enable
echo WordW,0x3a377,0x50,0x0001,0x0001 > /proc/utopia_mdb/riuinfo   # LineOD & LP enable
echo WordW,0x3a3a8,0x01,0x0001,0x0001 > /proc/utopia_mdb/riuinfo   # SpatialOD gain enable
echo WordW,0x3a324,0x6d,0x1000,0x1000 > /proc/utopia_mdb/riuinfo   # PGA enable
echo WordW,0x3a377,0x2f,0x0007,0x0007 > /proc/utopia_mdb/riuinfo   # Demura enable
```
