# RIU Interface, Addressing Model & Complete Register Manual Index

This documentation provides the complete hardware-subsystem-organized RIU register reference for MediaTek TV TCON / MOD / Scaler SoCs (`/proc/utopia_mdb/riuinfo` on legacy Utopia platforms and `/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump` + `/proc/clkdbg` via `clk_dbg.ko` on Linux 5.x GKI **MT9219 / MT5873**), covering **4640 individual hardware register bitfields** across **52 RIU banks**.

All register tables are organized strictly by **hardware silicon block and physical RIU address** (`Bank -> Word Offset -> Bit Range`).

---

## 1. Unified 2K (FHD) vs. 4K (UHD) Register Architecture & MT9219 (MT5873) Protocol

- **2K (FHD) and 4K (UHD) Share the Exact Same Register Set**:
  - Within the same silicon generation, 2K (`1920x1080`) and 4K (`3840x2160`) panels use the **exact same RIU bank map, word offsets, and bitfield definitions**.
  - Resolution switching is controlled purely by programmed register values and mode bits inside those shared banks:
    - `BK1030 0x66[9:8]`: LPLL output post-divider (`0x0`: 4K120/4K1K144 div 1, `0x1`: 4K60 div 2, `0x2`: 2K60 div 4).
    - `DISP_MISC 0x50[15:0]`: Protocol clock gates (`bit 3`: `4K.TCON`, `bit 12`: `2K.TCON`, `bit 13`: `4K Mini`).
    - `MODD1 0x02[1:0]`: Line SRAM allocation (`0`: `FHD_TCON`, `1`: `UHD_TCON`, `2`: `MFT`).
    - `LPLL 0x0F..0x10` (`LPLL_SET`), `SCA0` / `SC10` raster totals, active lane masks, and GOA `LCNT`/`PCNT` timing counters.
- **Three Silicon Bank-Addressing & Kernel-Interface Generations**:
  1. **MT9216 / MT9011 (Legacy Utopia, 16-bit Raw RIU Banks)**: Accessed via `/proc/utopia_mdb/riuinfo` using raw 4-hex-digit bank IDs with no prefix (e.g., `0x1031`, `0x1032`, `0x111E`, `0x3030..0x303A`, `0x1310..0x1378`).
  2. **MT9603 / MT9016 / MT9633 (Legacy Utopia, 20-bit Prefixed RIU Banks)**: Accessed via `/proc/utopia_mdb/riuinfo` using 5-hex-digit prefixed bank IDs (`0x0000-0x7FFF -> 0x1xxxx`, `0xA000-0xAFFF -> 0x3xxxx`, e.g., `0x12421..0x1244D`, `0x3A324..0x3A4FA`).
  3. **MT9219 / MT5873 (Linux 5.x GKI DRM/KMS, 16-bit sysfs + kernel `/proc/clkdbg` via `clk_dbg.ko`)**: Shares the unified `0x2421..0x244D` / `0xA324..0xA4FA` / `0x1720` register layout with MT9603 (1,464+ identical word/bit offsets), but **does NOT expose `/proc/utopia_mdb/riuinfo`, `/proc/utopia_mdb/pnl`, or `/dev/mem` (`CONFIG_DEVMEM=n`)**. Instead, bank dumps go through `/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump` (raw 16-bit bank IDs) and single-word reads/writes go through `/proc/clkdbg` provided by `/vendor/lib/modules/clk_dbg.ko` (`ioremap` kernel MMIO against the linear RIU aperture at physical base `0x1C000000`, with `/vendor/bin/devmem` retained as an optional fallback for eng kernels with `/dev/mem`; see Section 3.2).
- **Incremental Additions on MT9219 (`MT9219+`)**:
  - `LPLL (0x2430 / 0x12430)`: `0x34[5:0]` (`LPLL1_fine_phsel1`), `0x34[13:8]` (`LPLL1_fine_phsel2`), `0x67[3:0]` (`LPLL1_skew_clk1_phase_sel`), `0x67[7:4]` (`LPLL1_skew_clk2_phase_sel`).
  - `MODA1 (0x2423 / 0x12423)`: Extended 14-lane bitmasks `0x02[13:0]` (`gcr_ds_pol_ch_13_00`) and `0x04[13:0]` (`gcr_pe_en_ch_13_00`).
  - `SC24 (0xA324 / 0x3A324)`: `0x3F[0]` (`dither_frc_on`, also reported by `cat .../mtk_dbg/dither_reg`).
  - Top-level auxiliary pinmux bank `BK1730 (0x1730)`.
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

## 3. Target Shell Register Access Protocols

Each RIU bank holds **128 16-bit words** (word offsets `0x00..0x7F`; byte offsets `0x00..0xFE` where `byte_offset = word_offset * 2`).

### 3.1 Legacy Utopia `/proc/utopia_mdb/riuinfo` (MT9216 / MT9603 / MT9016 / MT9633)

> If kernel prints do not appear on the serial console, enable kernel logging first: `echo 3 > /proc/sys/kernel/printk`.

| Operation | Command Syntax | Behavior |
| --- | --- | --- |
| **Dump Bank** | `echo Dump,<BANK> > /proc/utopia_mdb/riuinfo` | Dumps all 128 16-bit words (`h00/00`..`hf0/78`) to `dmesg`. Use uppercase `Dump` across both generations. |
| **Word Read** | `echo WordR,<BANK>,<OFFSET> > /proc/utopia_mdb/riuinfo` | Prints `Reg 0x<bank16><offset> (16BitOffset) = 0x<val>` to `dmesg`. |
| **Masked Write** | `echo WordW,<BANK>,<OFFSET>,<VAL>,<MASK> > /proc/utopia_mdb/riuinfo` | Atomic read-modify-write: `reg = (reg & ~MASK) | (VAL & MASK)`. |
| **Single-Bit Write** | `echo WordW1,<BANK>,<OFFSET>,<0\|1>,<BIT> > /proc/utopia_mdb/riuinfo` | Sets or clears `bit` (`0..15`) at `<OFFSET>`. |
| **Byte Poll** | `echo BytePoll,<BANK>,<BYTE_OFF>,<MS>,<N> > /proc/utopia_mdb/riuinfo` | Polls an 8-bit register offset `N` times every `MS` ms. |
| **Display Summary** | `cat /proc/utopia_mdb/pnl` | Displays live `Htotal/Vtotal`, `LPLL set`, `SSC Enable/Step/Span`, `Output config`, `Swing`, `Pre-emphasis`, and `VB1 Lock`. |

### 3.2 Linux 5.x GKI `mtk_dbg/panel_reg_dump` + `/proc/clkdbg` (`clk_dbg.ko`) (MT9219 / MT5873)

On **MT9219 (`mt5873`)**, `mediatek-drm-tv.ko` + `mtk_hwreg.ko` replace `/proc/utopia_mdb/riuinfo` with sysfs debug nodes under `/sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/`. Because Android 14 GKI Linux 5.15 compiles with `CONFIG_DEVMEM=n` (`/dev/mem` does not exist), register writes and single-word reads use the vendor kernel module **`/vendor/lib/modules/clk_dbg.ko`** (zero module dependencies; auto-loaded via `insmod`), which exposes **`/proc/clkdbg`** with kernel `ioremap` access for physical addresses `< 0x20000000`:

- **Physical MMIO Address Formula** (verified from MT5873 DTB `riu-base = 0x1C000000`, `mod = 0x1C484000`, `lpll = 0x1C486000`, `tcon = 0x1C488000`, `pinctrl = 0x1C2E4000`, `riubase SC = 0x1D46DE00` — all `< 0x20000000`):
  $$\text{phys\_addr} = \texttt{0x1C000000} + (\text{bank16} \ll 9) + (\text{word\_offset} \ll 2)$$
- **Important `/proc/clkdbg` Execution Semantic**: Writing to `/proc/clkdbg` only stores `last_cmd`; **`cat /proc/clkdbg` executes the stored command** and prints `readl(0x<virt>): 0x<val>` or `writel(0x<virt>, 0x<arg>): 0x<readback>`.
- **Optional `devmem` Fallback (eng kernels with `/dev/mem`)**: Switchable in Bank Map (`devmem` backend). MT9219 ships `/vendor/bin/devmem -> toybox_vendor` (width `4` bytes); BusyBox `devmem` uses `32` bits.

| Operation | Command Syntax (MT9219 / MT5873) | Behavior |
| --- | --- | --- |
| **Load Driver (once)** | `[ -e /proc/clkdbg ] \|\| insmod /vendor/lib/modules/clk_dbg.ko \|\| insmod /vendor_dlkm/lib/modules/clk_dbg.ko` | Registers `/proc/clkdbg` cleanly (no dependencies). Automatically executed on Probe or first write. |
| **Dump Bank** | `echo 0x2446 > /sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump; cat /sys/devices/platform/mediatek-drm-tv-kms/mtk_dbg/panel_reg_dump` | Prints `[BANK_REG]:0x2446` followed by 16 rows (`[00]`..`[78]`, 8 words/row) directly to stdout without `dmesg`. Takes **16-bit** bank IDs (`0x2423`, `0x2430`, `0x2446`, `0xA3A0`, `0x1730`). |
| **Word Read** | `echo "reg_read 0x1C488C14" > /proc/clkdbg && cat /proc/clkdbg` | Reads 32-bit RIU slot (`0x2446[0x05]`), printing `readl(0x...): 0x0000XXXX`. Falls back to `panel_reg_dump` if `/proc/clkdbg` is unavailable. |
| **Full-Word Write** | `echo "reg_write 0x1D47404C 0x0897" > /proc/clkdbg && cat /proc/clkdbg` | Writes 16-bit word directly to `0xA3A0[0x13]`, printing `writel(0x..., 0x00000897): 0x00000897`. |
| **Atomic Bit Set / Clear** | `echo "reg_set 0x1C488964 0x0040" > /proc/clkdbg && cat /proc/clkdbg` / `reg_clr` | Kernel-atomic `writel(readl(v) \| mask, v)` / `writel(readl(v) & ~mask, v)` for single-bit `WordW1` (GPO latches) and all-0/all-1 masked fields. |
| **Masked Write (RMW)** | `echo "reg_read 0x1C488C14" > /proc/clkdbg && v=$(cat /proc/clkdbg) && v=${v##* } && [ "${v#0x}" != "$v" ] && echo "reg_write 0x1C488C14 $(printf '0x%04X' $(( ($v & 0xE000) \| 0x0069 )))" > /proc/clkdbg && cat /proc/clkdbg` | Glitch-free single-write RMW preserving unmasked bits; aborts safely if `reg_read` output is malformed. |
| **Display / TCON Status** | `cat .../mtk_dbg/tcon_status; cat .../mtk_dbg/panel_mod_status; cat .../mtk_dbg/tg_param` | Replaces `cat /proc/utopia_mdb/pnl`. Additional nodes: `dither_reg`, `frc_status`, `frame_sync_status`, `swing_level`, `pe_level`, `ssc`, `pattern_tcon`, `pattern_pafrc_post`. |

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
   - **MT9216 (GPO0..15, riuinfo)**: `WordW1,0x3038,0x59,0,<bit>` -> `WordW,0x3039|0x303a,...` -> `WordW1,0x3038,0x59,1,<bit>`
   - **MT9603 (GPO0..15, riuinfo)**: `WordW1,0x12444,0x59,0,<bit>` -> `WordW,0x12446|0x12447,...` -> `WordW1,0x12444,0x59,1,<bit>`
   - **MT9603 (GPO16..23, riuinfo)**: `WordW1,0x12445,0x59,0,<bit-16>` -> `WordW,0x12448,...` -> `WordW1,0x12445,0x59,1,<bit-16>`
   - **MT9219 (GPO0..23, `/proc/clkdbg`)**: Same control registers (`0x2444[0x59]` = phys `0x1C488964` for GPO0..15, `0x2445[0x59]` = phys `0x1C488B64` for GPO16..23) toggled `0 -> 1` via kernel-atomic `reg_clr` / `reg_set` around `0x2446..0x2448` writes.
2. **P2P `CMD0` / `CMD1` Updates (`TCBKC`/`TCBKD`)**:
   - After updating `0x1244c`/`0x1244d` (MT9219: `0x244c`/`0x244d`), pulse `TCBK1 0x7d[9]` (`0x12441` / MT9219 phys `0x1C4883F4`) `0 -> 1` to latch on next VSync.
