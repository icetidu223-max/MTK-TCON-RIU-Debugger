# RIU Interface, Addressing Model & Complete Register Manual Index

This documentation provides the complete hardware-subsystem-organized `/proc/utopia_mdb/riuinfo` register reference for MediaTek TV TCON / MOD / Scaler SoCs, covering **4640 individual hardware register bitfields** across **52 RIU banks**.

All register tables are organized strictly by **hardware silicon block and physical RIU address** (`Bank -> Word Offset -> Bit Range`).

---

## 1. Unified 2K (FHD) vs. 4K (UHD) Register Architecture & MT9219 Extensions

- **2K (FHD) and 4K (UHD) Share the Exact Same Register Set**:
  - Within the same silicon generation, 2K (`1920x1080`) and 4K (`3840x2160`) panels use the **exact same RIU bank map, word offsets, and bitfield definitions**.
  - Resolution switching is controlled purely by programmed register values and mode bits inside those shared banks:
    - `BK1030 0x66[9:8]`: LPLL output post-divider (`0x0`: 4K120/4K1K144 div 1, `0x1`: 4K60 div 2, `0x2`: 2K60 div 4).
    - `DISP_MISC 0x50[15:0]`: Protocol clock gates (`bit 3`: `4K.TCON`, `bit 12`: `2K.TCON`, `bit 13`: `4K Mini`).
    - `MODD1 0x02[1:0]`: Line SRAM allocation (`0`: `FHD_TCON`, `1`: `UHD_TCON`, `2`: `MFT`).
    - `LPLL 0x0F..0x10` (`LPLL_SET`), `SCA0` / `SC10` raster totals, active lane masks, and GOA `LCNT`/`PCNT` timing counters.
- **Two Silicon Bank-Addressing Generations**:
  1. **16-bit Raw RIU Bank Generation (`MT9216` / `MT9011`)**: Uses raw 4-hex-digit bank IDs with no prefix (e.g., `0x1031`, `0x1032`, `0x111E`, `0x3030..0x303A`, `0x1310..0x1378`).
  2. **20-bit Prefixed Unified 2K/4K Generation (`MT9603` / `MT9016` / `MT9633` & newer 2K derivatives such as `MT9219`)**: Uses 5-hex-digit prefixed bank IDs (`0x0000-0x7FFF -> 0x1xxxx`, `0xA000-0xAFFF -> 0x3xxxx`, e.g., `0x12421..0x1244D`, `0x3A324..0x3A4FA`).
- **Incremental Additions on Newer Derivatives (`MT9219`)**:
  - Newer 2K derivatives like **MT9219** inherit the unified 20-bit `0x12421..0x1244D` / `0x3A3xx` register architecture shared with 4K **MT9603** (1,464+ overlapping fields with identical addresses/bitfields), while adding targeted extensions marked **`MT9219+`** in the tables:
    - `LPLL (0x12430)`: `0x34[5:0]` (`LPLL1_fine_phsel1`), `0x34[13:8]` (`LPLL1_fine_phsel2`), `0x67[3:0]` (`LPLL1_skew_clk1_phase_sel`), `0x67[7:4]` (`LPLL1_skew_clk2_phase_sel`).
    - `MODA1 (0x12423)`: Extended 14-lane bitmasks `0x02[13:0]` (`gcr_ds_pol_ch_13_00`) and `0x04[13:0]` (`gcr_pe_en_ch_13_00`).
    - Top-level auxiliary pinmux bank `BK1730 (0x11730)`.
  - *(Some MT9216-class revisions also add SpatialOD/PCID banks `0x1375`, `0x1377`, `0x1378` on top of the base 16-bit map; all are documented in full below.)*

---

## 2. Complete Register Manual Directory

### A. MT9216 / MT9011 Family (16-bit Raw RIU Banks — 1221 Granular Fields)

| Subsystem Manual | Covered RIU Banks | Field Count |
| --- | --- | ---: |
| [01-clock-lpll-and-pinmux.md](mt9216/01-clock-lpll-and-pinmux.md) | `0x1031` (LPLL), `0x1523` (CLKGEN2), `0x3229` (CHIPTOP) | 27 |
| [02-mod-phy-and-framer.md](mt9216/02-mod-phy-and-framer.md) | `0x111E` (MODA), `0x1032` (MODD) | 489 |
| [03-tcon-core-and-gpo-engine.md](mt9216/03-tcon-core-and-gpo-engine.md) | `0x3030` (TCBK0), `0x3031` (TCBK1), `0x3038` (TCBK8), `0x3039` (TCBK9), `0x303A` (TCBKA) | 583 |
| [04-scaler-timing-od-and-pq.md](mt9216/04-scaler-timing-od-and-pq.md) | `0x1310` (SC10), `0x1316` (SC16), `0x1324` (SC24), `0x1375` (SC75), `0x1377` (SC77), `0x1378` (SC78) | 122 |

### B. MT9603 / MT9016 / MT9633 & MT9219 Unified 2K/4K Architecture (20-bit Prefixed RIU Banks — 3419 Granular Fields)

| Subsystem Manual | Covered RIU Banks | Field Count |
| --- | --- | ---: |
| [01-clock-lpll-pwm-and-pinmux.md](mt9603-mt9219/01-clock-lpll-pwm-and-pinmux.md) | `0x12430` (LPLL), `0x12421` (DISP_MISC), `0x1243B` (PWM_243B), `0x11030` (BK1030), `0x11034` (BK1034), `0x11035` (BK1035), `0x11038` (BK1038), `0x1103A` (BK103A), `0x1103C` (BK103C), `0x11720` (TOP) | 81 |
| [02-mod-analog-phy-and-eye.md](mt9603-mt9219/02-mod-analog-phy-and-eye.md) | `0x12423` (MODA1), `0x12426` (MODA4) | 266 |
| [03-mod-digital-framer-and-tgen.md](mt9603-mt9219/03-mod-digital-framer-and-tgen.md) | `0x12422` (MODD1), `0x12427` (MODV11) | 251 |
| [04-tcon-core-and-p2p-protocols.md](mt9603-mt9219/04-tcon-core-and-p2p-protocols.md) | `0x12440` (TCBK0), `0x12441` (TCBK1), `0x12442` (TCBK2), `0x12443` (TCBK3), `0x12449` (TCBK9) | 1280 |
| [05-p2p-lane-cmd-words.md](mt9603-mt9219/05-p2p-lane-cmd-words.md) | `0x1244C` (TCBKC), `0x1244D` (TCBKD) | 108 |
| [06-gpo-waveform-and-zone-engine.md](mt9603-mt9219/06-gpo-waveform-and-zone-engine.md) | `0x12444` (TCBK4), `0x12445` (TCBK5), `0x12446` (TCBK6), `0x12447` (TCBK7), `0x12448` (TCBK8), `0x1244A` (TCBKA), `0x1244B` (TCBKB) | 1145 |
| [07-scaler-timing-od-demura-and-pq.md](mt9603-mt9219/07-scaler-timing-od-demura-and-pq.md) | `0x3A3A0` (SCA0), `0x3A324` (SC24), `0x3A336` (SC36), `0x3A377` (SC77), `0x3A37F` (SC7F), `0x3A3A8` (SCA8), `0x3A4F7` (BKA4F7), `0x3A4FA` (BKA4FA) | 288 |

---

## 3. `/proc/utopia_mdb/riuinfo` Command Syntax & Decoding

Each RIU bank holds **128 16-bit words** (word offsets `0x00..0x7F`; byte offsets `0x00..0xFE` where `byte_offset = word_offset * 2`).

> If kernel prints do not appear on the serial console, enable kernel logging first: `echo 3 > /proc/sys/kernel/printk`.

| Operation | Command Syntax | Behavior |
| --- | --- | --- |
| **Dump Bank** | `echo Dump,<BANK> > /proc/utopia_mdb/riuinfo` | Dumps all 128 16-bit words (`h00/00`..`hf0/78`) to `dmesg`. Use uppercase `Dump` across both generations. |
| **Word Read** | `echo WordR,<BANK>,<OFFSET> > /proc/utopia_mdb/riuinfo` | Prints `Reg 0x<bank16><offset> (16BitOffset) = 0x<val>` to `dmesg`. |
| **Masked Write** | `echo WordW,<BANK>,<OFFSET>,<VAL>,<MASK> > /proc/utopia_mdb/riuinfo` | Atomic read-modify-write: `reg = (reg & ~MASK) | (VAL & MASK)`. |
| **Single-Bit Write** | `echo WordW1,<BANK>,<OFFSET>,<0\|1>,<BIT> > /proc/utopia_mdb/riuinfo` | Sets or clears `bit` (`0..15`) at `<OFFSET>`. |
| **Byte Poll** | `echo BytePoll,<BANK>,<BYTE_OFF>,<MS>,<N> > /proc/utopia_mdb/riuinfo` | Polls an 8-bit register offset `N` times every `MS` ms. |
| **Display Summary** | `cat /proc/utopia_mdb/pnl` | Displays live `Htotal/Vtotal`, `LPLL set`, `SSC Enable/Step/Span`, `Output config`, `Swing`, `Pre-emphasis`, and `VB1 Lock`. |

---

## 4. Core Hardware Formulas & Atomic VSync Latch Sequences

### 4.1 LPLL Spread Spectrum Clock (SSC)

- `LPLL_SET` = 32-bit divisor across `0x0F[15:0]` (LO) and `0x10[15:0]` (HI) in bank `0x1031` (MT9216) or `0x12430` (MT9603/MT9219).
- Constant numerator: `N = 864 * 524288 * 16 = 7,247,757,312`.
- `SSC_SPAN` (`0x18[13:0]`) = `round(((N / LPLL_SET) * 1000) / (Fmod_kHz * 4))`
- `SSC_STEP` (`0x17`) = `round((LPLL_SET * Pct / 100) / SSC_SPAN)`

### 4.2 GOA / GPO Horizontal Pixel Counter (`PCNT`)

- `1 PCNT = 1 / (frame_rate * VTotal * HTotal)` (valid range `0 .. HTotal - 1`).

### 4.3 Atomic VSync Double-Buffer Latch

1. **GPO Timing Updates**:
   - **MT9216 (GPO0..15)**: `WordW1,0x3038,0x59,0,<bit>` -> `WordW,0x3039|0x303a,...` -> `WordW1,0x3038,0x59,1,<bit>`
   - **MT9603 / MT9219 (GPO0..15)**: `WordW1,0x12444,0x59,0,<bit>` -> `WordW,0x12446|0x12447,...` -> `WordW1,0x12444,0x59,1,<bit>`
   - **MT9603 / MT9219 (GPO16..23)**: `WordW1,0x12445,0x59,0,<bit-16>` -> `WordW,0x12448,...` -> `WordW1,0x12445,0x59,1,<bit-16>`
2. **P2P `CMD0` / `CMD1` Updates (`TCBKC`/`TCBKD`)**:
   - After updating `0x1244c`/`0x1244d`, pulse `WordW1,0x12441,0x7d,0,9` then `WordW1,0x12441,0x7d,1,9` to latch on next VSync.
