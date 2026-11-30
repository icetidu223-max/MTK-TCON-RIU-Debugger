# MT9216 / MT9011 / MT9219 RIU Register Reference

Hardware register reference for the **16-bit raw RIU bank** silicon family (**MT9216**, **MT9011**, and **MT9219**), organized strictly by functional hardware subsystem.

> **Addressing Rule**: Pass raw 16-bit bank IDs directly to `/proc/utopia_mdb/riuinfo` with **no `0x1xxxx` / `0x3xxxx` prefix** (for example: `echo Dump,0x111e > /proc/utopia_mdb/riuinfo`).
>
> **2K vs. 4K Compatibility**: Both 2K (FHD) and 4K (UHD) panels on this silicon family use the exact same bank map and bitfield layout. Newer derivatives such as **MT9219** preserve this base register map and add incremental PQ/SpatialOD extension banks (documented in Section 8).

---

## 1. Hardware Bank Map by Subsystem

| RIU Bank (16-bit) | Hardware Block | Controlled Subsystem | Silicon Availability |
| --- | --- | --- | --- |
| `0x1031` | `LPLL` | Pixel clock PLL synthesizer & Spread Spectrum Clock (SSC) | Base (MT9216 / MT9011 / MT9219) |
| `0x100A`, `0x100B`, `0x1523`, `0x102B` | `CLKGEN*` | Display, TCON, and scaler clock-tree muxes & gating | Base |
| `0x111E` | `MODA` | High-speed differential analog PHY (swing, pre-emphasis, VCM, CML, skew, bias cal) | Base |
| `0x1032` | `MODD` | Digital MOD framer, channel free-swap, P/N swap, H-mirror, internal test patterns | Base |
| `0x3602`, `0x3603` | `mini4K_MODA` / `mini4K` | Optional mini-4K output PHY & digital helper block | Optional / SKUs with mini-4K |
| `0x3030` | `TCBK0` | TCON core enable, data-path routing, pixel format & interface mode | Base |
| `0x3031` | `TCBK1` | TCON timing counters (`HTotal`/`VTotal`), P2P protocol framing & control | Base |
| `0x3038` | `TCBK8` | GOA/GPO global control, clock/sync select, region masks, VSync double-buffer latch | Base |
| `0x3039` | `TCBK9` | GOA/GPO waveform timing table for **GPO0..GPO7** (`FCNT`/`LCNT`/`PCNT`) | Base |
| `0x303A` | `TCBKA` | GOA/GPO waveform timing table for **GPO8..GPO15** (`FCNT`/`LCNT`/`PCNT`) | Base |
| `0x303F` | `TCBKF` | Extended TCON control & auxiliary timing status | Base |
| `0x302F` | `RGBW` | RGBW sub-pixel rendering and data remap engine | Base |
| `0x1310` | `SC10` | Scaler master panel output timing (`HTotal`, `VTotal`, sync & DE window) | Base |
| `0x1316` | `SC16` | Frame OverDrive (OD) control and lookup table interface | Base |
| `0x1324` | `SC24` | EVA / VAC / PGA / Gamma post-processing pipeline | Base |
| `0x1375` | `SC75` | Spatial OverDrive (SpatialOD) gain control | **MT9219 / Enhanced Revs** |
| `0x1377` | `SC77` | PCID / LineOD & Low-Power (LP) compensation control | **MT9219 / Enhanced Revs** |
| `0x1378` | `SC78` | Spatial OverDrive (SpatialOD) core processing block | **MT9219 / Enhanced Revs** |
| `0x3229` | `CHIPTOP` | Top-level pad multiplexing (TCON/GPO/LVDS/P2P pin routing) | Base |

---

## 2. Clock Generation & LPLL Spread Spectrum (`0x1031`, `0x100A/B`, `0x1523`)

Controls the display pixel clock (`DCLK`) synthesis and electromagnetic interference (EMI) spread-spectrum modulation.

### Bank `0x1031` (`LPLL`)

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x0D` | `[11]` | `SSC_EN` | Spread-spectrum clock enable (`0`: disable, `1`: enable). |
| `0x0F` | `[15:0]` | `LPLL_SET[15:0]` | Lower 16 bits of 32-bit LPLL frequency divisor. |
| `0x10` | `[15:0]` | `LPLL_SET[31:16]` | Upper 16 bits of 32-bit LPLL frequency divisor. |
| `0x17` | `[15:0]` | `SSC_STEP` | SSC frequency-step increment per modulation tick (controls spread deviation `%`). |
| `0x18` | `[13:0]` | `SSC_SPAN` | SSC triangular modulation half-period counter (controls modulation frequency `Fmod` in kHz). |

- Clock-tree banks `0x100A` (`CLKGEN1`), `0x100B` (`CLKGEN`), `0x1523` (`CLKGEN2`), and `0x102B` manage display/TCON/OD clock-domain selectors and gates.

---

## 3. High-Speed Analog Output PHY & Eye-Diagram (`MODA`, Bank `0x111E`)

Controls the electrical characteristics of every differential output pair (LVDS / V-by-One / mini-LVDS / P2P) driving the glass or source COF. Adjusting these registers changes oscilloscope eye height, eye width, rise/fall overshoot, and common-mode voltage in real time.

| Word Offset | Bits | Signal / Field | Range | Hardware Function |
| --- | --- | --- | --- | --- |
| `0x00`, `0x01` | `[15:0]` | `OUTPUT_CONFIG0/1` | Bitmask | Output PHY lane mode and active driver configuration (reflected in `cat /proc/utopia_mdb/pnl`). |
| `0x02` | `[1:0]`..`[15:14]` | `CH0..CH7_Skewadjust` | `0..3` per lane | 2-bit fine phase skew trim for lanes `CH0`–`CH7`. |
| `0x03` | `[1:0]`..`[15:14]` | `CH8..CH15_Skewadjust` | `0..3` per lane | 2-bit fine phase skew trim for lanes `CH8`–`CH15`. |
| `0x08`..`0x0F` | `[7:0]` (even), `[15:8]` (odd) | `CH0..CH15_Swingadjust` | `0..255` | Per-lane differential output swing level (`0x08`: CH0/1, `0x09`: CH2/3, …, `0x0F`: CH14/15). |
| `0x18`..`0x1F` | `[4:0]` (even), `[12:8]` (odd) | `gcr_pe_adj_ch0..ch15` | `0..31` | Per-lane 5-bit pre-emphasis boost strength (`0x18`: CH0/1, …, `0x1F`: CH14/15). |
| `0x30` | `[13:0]` | `Pre_emphasis_EN` | Bitmask | Per-lane pre-emphasis enable bitmask (`bit N` = `CH N`, `CH0..CH13`). |
| `0x33` | `[13:0]` | `gcr_en_xswing_ch_13_0` | Bitmask | Extreme output swing range enable bitmask (`CH0..CH13`). |
| `0x37` | `[6:0]` | `gcr_bias_con` | `0..127` | Global analog TX bias current master trim (scales overall swing across all lanes). |
| `0x38` | `[8]`, `[9]`, `[15]` | `en_skewclk_pb/pa/path2` | `0..1` | Enables skew clock branches for Part A, Part B, and Path 2. |
| `0x39` | `[6:5]` | `gcr_vcm` | `0..3` | Differential common-mode voltage select (`0`: 1.2V, `1`: 0.9V, `2`: 1.0V, `3`: 1.1V). |
| `0x39` | `[7]` | `gcr_en_cml` | `0..1` | Enables CML output driver mode (used by high-speed P2P/EPI links). |
| `0x3A` | `[1]` | `gcr_en_mini_skew` | `0..1` | Enables mini-LVDS fine skew adjustment path. |
| `0x67` | `[5:0]`, `[6]`, `[7]`, `[11:8]`, `[15:12]` | `skew_*` | Indirect | Indirect multi-channel skew programmer (`ch_sel`, `wr`, `en`, `wr_value`, `status`). |
| `0x69` | `[11:0]` | `ttl_skew*` | `0..3` per bus | Parallel TTL RGB channel skew trim. |
| `0x70` | `[13]`, `[12]` | `bias_con_hw_cal_on` / `keep_bias_con_cal_value` | `0..1` | Controls hardware auto-calibration of TX bias current and retention of calibrated value. |

---

## 4. Digital MOD Framer, Lane Mapping & Test Patterns (`MODD`, Bank `0x1032`)

Controls digital serialization, lane permutation, polarity inversion, horizontal scan direction, and built-in self-test patterns emitted before the analog PHY.

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x08`..`0x0B` (word) / `0x10`..`0x16` (byte) | `[15:0]` | `MOD_OutputChannelOrder` | 4-word free-swap permutation matrix routing logical lanes to physical PHY pairs (`Panel free swap`). |
| `0x20` | `[14]` | `H_mirror` | Horizontal mirror flip (`0`: normal left-to-right, `1`: horizontally mirrored). |
| `0x4F` | `[15]` | `H_PAT_EN` | Built-in MOD horizontal test-pattern generator enable (`0x8000`). |
| `0x50` | `[9:8]` | `H_PAT_MODE` | Horizontal test pattern mode select (`0x0300`). |
| `0x51` | `[15]` | `V_PAT_EN` | Built-in MOD vertical test-pattern generator enable (`0x8000`). |
| `0x52` | `[14:8]` | `PAT_CFG` | Test-pattern color/stripe configuration (`0x7000` / `0x7100`). |

---

## 5. TCON Core & Sub-Pixel Processing (`0x3030`, `0x3031`, `0x303F`, `0x302F`)

Controls the internal timing controller core, P2P packetizer, and panel timing counters.

- **`TCBK0` (`0x3030`)**: Master TCON enable (`0x00[0]`), sub-pixel data-path formatting, and interface selection.
- **`TCBK1` (`0x3031`)**: Core TCON raster timing & P2P protocol framing:
  - Word offsets `0x22` / `0x23` (`vtotal_odd/even`) and `0x24` / `0x25` (`htotal_odd/even`): TCON programmed frame totals.
  - Word offsets `0x28` / `0x29` (`VTotal - 1`) and `0x2A` / `0x2B` (`HTotal - 1`): Live double-buffered raster timing counters read back by `/proc/utopia_mdb/pnl`.
- **`TCBKF` (`0x303F`)**: Auxiliary TCON status and extended control flags.
- **`RGBW` (`0x302F`)**: RGBW sub-pixel mapping and luminance/chroma redistribution block.

---

## 6. GOA / GPO Waveform Engine & VSync Latch (`0x3038`, `0x3039`, `0x303A`)

Drives up to 16 programmable gate-driver / level-shifter timing signals (`GPO0..GPO15`, e.g., `STV`, `CKV1..N`, `LC1/2`, `RST`, `POL`).

### 6.1 Global GPO Control & Atomic Double-Buffer (`TCBK8`, Bank `0x3038`)

| Word Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `0x20`..`0x3F` | `[13:0]` | `GPO0..15 Region_pst / Region_pend` | Per-channel pixel-mask start/end coordinates (`0x20/21` = GPO0, `0x22/23` = GPO1, …, `0x3E/3F` = GPO15). |
| `0x50` | `[0]` | `gpo_ps_fcnt_rst` | Global frame-counter reset for power-sequence gating. |
| `0x50` | `[1]` | `gpo_sw_para_update_0` | Global legacy GPO software parameter update gate (`0`: hold, `1`: apply). |
| `0x50` | `[2]` | `gpo_repeat_fcnt_clr` | Clears frame-repeat counters (`0 → 1 → 0` pulse). |
| `0x50` | `[3]` | `gpo_reference_sync_sel` | Reference sync source (`0`: TCON V/Hsync, `1`: MFT V/Hsync). |
| `0x50` | `[4]` | `gpo_zone_clk_sel` | Zone-delay clock source (`0`: ODCLK, `1`: XTAL). |
| `0x51` | `[15:0]` | `gpo_clk_sel` | Per-channel clock domain select (`0`: ODCLK, `1`: XTAL). |
| `0x52` / `0x53` | `[15:0]` | `gpo_no_signal_gated_sel / val` | Failsafe gating unit (`0`: line, `1`: frame) and forced output level on signal loss. |
| `0x54` | `[15:0]` | `gpo_oen` | Output-enable bitmask for `GPO0..GPO15`. |
| `0x55` | `[15:0]` | `gpo_bypass_en` | Bypass mux (`0`: internal GPO waveform, `1`: external bypass). |
| `0x56` | `[15:0]` | `gpo_vdb_en` | Per-channel VSync double-buffer enable bitmask (`GPO0..GPO15`). |
| `0x57` | `[15:0]` | `gpo_repeat_fcnt_clr_mask` | Masks per-channel frame-repeat clear. |
| `0x58` | `[15:0]` | `gpo_no_signal_auto_gated` | Auto-gates GPO pins when video sync disappears. |
| `0x59` | `[15:0]` | `gpo_sw_para_update_each` | **Per-channel atomic VSync latch** (`bit N` latches `GPO N`: clear `0` → write channel regs → set `1`). |
| `0x5F` | `[15:14]`, `[13:0]` | `gpo_cnt_read_sel / rdata` | Live hardware pixel/line counter diagnostic readback. |

### 6.2 Per-Channel Waveform Tables (`TCBK9` `0x3039` & `TCBKA` `0x303A`)

Each bank hosts 8 GPO channels with a uniform stride of **`0x10` words per channel**:
- **`TCBK9` (`0x3039`)**: `GPO0` (`0x00..0x0F`), `GPO1` (`0x10..0x1F`), …, `GPO7` (`0x70..0x7F`).
- **`TCBKA` (`0x303A`)**: `GPO8` (`0x00..0x0F`), `GPO9` (`0x10..0x1F`), …, `GPO15` (`0x70..0x7F`).

Within each channel block (`base = (gpo_idx % 8) × 0x10`):

| Relative Offset | Bits | Signal / Field | Hardware Function |
| --- | --- | --- | --- |
| `base + 0x00` | `[15]` | `gpoN_en` | Channel waveform generator enable. |
| `base + 0x03` | `[11:8]`, `[14]` | `GPON_PS` / `per_frame_inv` | Power-sequence stage and per-frame polarity inversion toggle. |
| `base + 0x04` | `[15:0]` | `entry0_cmd0_FCNT` | Entry 0 frame-counter trigger / repeat control. |
| `base + 0x05` | `[12:0]` | `entry0_cmd1_LCNT` | Entry 0 command 1 vertical line counter (`LCNT`). |
| `base + 0x06` | `[13:0]` | `entry0_cmd2_PCNT` | Entry 0 command 2 horizontal pixel counter (`PCNT`). |
| `base + 0x07..0x0F` | — | `entry1..entry3` | Additional edge transition entries (`FCNT` / `LCNT` / `PCNT`) following the same 3-word cadence. |

---

## 7. Display Output Timing & Base PQ Pipeline (`0x1310`, `0x1316`, `0x1324`)

- **`SC10` (`0x1310`)**: Scaler panel output raster timing generator (`HTotal`, `VTotal`, H/V sync pulse width, active display enable window).
- **`SC16` (`0x1316`)**: Frame OverDrive (OD) control registers, enable switch, and OD LUT access.
- **`SC24` (`0x1324`)**: Post-processing PQ pipeline:
  - `0x0F[0]`: EVA / VAC curve processing enable.
  - `0x3F[0]`: Auxiliary PQ bypass/enable control.
  - `0x6D[12]` (`mask 0x1000`): PGA (Panel Gamma Adjustment) enable.

---

## 8. Incremental Extension Blocks on Newer Derivatives (MT9219 & Enhanced Revisions)

While **MT9219** shares the exact 16-bit raw RIU bank architecture and base register layout (`0x1031`, `0x1032`, `0x111E`, `0x3030..0x303A`, `0x1310..0x1324`) of **MT9216 / MT9011**, newer revisions expand the picture-quality and overdrive subsystem with three additional scaler banks:

| RIU Bank (16-bit) | Block | Controlled Feature |
| --- | --- | --- |
| `0x1375` | `SC75` | **SpatialOD Gain**: Spatial overdrive zone/segment weighting and adaptive gain trims. |
| `0x1377` | `SC77` | **PCID / LineOD & LP**: Pixel Compensation / Integrated Data (PCID) and Line OverDrive low-power control. |
| `0x1378` | `SC78` | **SpatialOD Core**: Spatial overdrive engine enable, thresholds, and region interpolation parameters. |

---

## 9. Top-Level Pin Multiplexing (`CHIPTOP`, Bank `0x3229`)

Controls chip-level GPIO pad muxing that connects internal TCON `GPO0..15` signals, backlight PWM, and panel power controls to physical SoC pins.

---

## 10. Common Live `riuinfo` Recipes (MT9216 / MT9011 / MT9219)

```sh
# 1. Dump analog eye-diagram bank (MODA) and LPLL SSC bank
echo Dump,0x111e > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24
echo Dump,0x1031 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24

# 2. Tune CH0 output swing to 160 (0xA0) without disturbing CH1
echo WordW,0x111e,0x08,0x00A0,0x00FF > /proc/utopia_mdb/riuinfo

# 3. Enable pre-emphasis on CH0..CH11 (0x0FFF) and set CH0 level to 16 (0x10)
echo WordW,0x111e,0x30,0x0FFF,0x3FFF > /proc/utopia_mdb/riuinfo
echo WordW,0x111e,0x18,0x0010,0x001F > /proc/utopia_mdb/riuinfo

# 4. Toggle LPLL SSC disable / enable
echo WordW,0x1031,0x0D,0x0000,0x0800 > /proc/utopia_mdb/riuinfo
echo WordW,0x1031,0x0D,0x0800,0x0800 > /proc/utopia_mdb/riuinfo

# 5. Atomically update GPO0 Entry0 LCNT to 120 (0x0078) with VSync latch
echo WordW1,0x3038,0x59,0,0 > /proc/utopia_mdb/riuinfo
echo WordW,0x3039,0x05,0x0078,0x1FFF > /proc/utopia_mdb/riuinfo
echo WordW1,0x3038,0x59,1,0 > /proc/utopia_mdb/riuinfo

# 6. Toggle horizontal mirror in MODD
echo WordW,0x1032,0x20,0x4000,0x4000 > /proc/utopia_mdb/riuinfo

# 7. Enable / disable MOD horizontal internal test pattern
echo WordW,0x1032,0x4F,0x8000,0x8000 > /proc/utopia_mdb/riuinfo
echo WordW,0x1032,0x4F,0x0000,0x8000 > /proc/utopia_mdb/riuinfo

# 8. Inspect MT9219 SpatialOD / PCID extension banks
echo Dump,0x1375 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24
echo Dump,0x1377 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24
echo Dump,0x1378 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 24
```
