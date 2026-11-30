# RIU Interface, Addressing Model & 2K/4K Silicon Compatibility

This guide documents the kernel `/proc/utopia_mdb/riuinfo` debugging interface, bank addressing rules across MediaTek TV TCON/display SoC generations, and how display resolutions (2K/FHD vs. 4K/UHD) and silicon revisions map onto the hardware register space.

---

## 1. Unified 2K (FHD) vs. 4K (UHD) Register Architecture

A frequent point of confusion when bringing up different panel sizes or resolutions is whether 2K (FHD, `1920×1080`) and 4K (UHD, `3840×2160`) panels require different hardware register maps.

- **Same SoC Family = Same Register Map**: Within a given SoC family (for example, the **MT9216 / MT9011 / MT9219** 16-bit bank family, or the **MT9603 / MT9016 / MT9633** 20-bit bank family), **2K and 4K displays use the exact same underlying RIU banks, word offsets, and bitfield definitions**.
- **What Changes Between 2K and 4K**: Only the *programmed values* inside those registers change:
  - **Pixel Clock & SSC**: `LPLL_SET` (`0x0F..0x10`) tracks the target pixel clock (e.g., ~148.5 MHz for 2K60 vs. ~594 MHz for 4K60), which in turn scales `SSC_SPAN` and `SSC_STEP`.
  - **Display Raster Timing**: `HTotal`, `VTotal`, `HSync`, `VSync`, `HDE`, and `VDE` counters in the scaler output timing block and MOD timing generator.
  - **Lane Count & Data Path Mode**: Active differential lane bitmasks (e.g., 4/6/8-lane vs. 12/16-lane output swing/pre-emphasis enables), `4K2K_tcon` / `sram_usage` (`FHD_TCON` vs. `UHD_TCON`), and channel-swap mappings.
  - **GOA / GPO Timing Counters**: Gate-driver pulse `LCNT` (line counter) and `PCNT` (pixel counter) coordinates scale with the panel's active lines and horizontal total.
- **Incremental Derivative Extensions (e.g., MT9219)**:
  - Newer derivative chips in the same family — such as **MT9219** derived from the **MT9216 / MT9011** baseline — keep the core clock, MOD analog/digital, TCON core, and GPO waveform banks intact, while **adding incremental extension banks and tuning fields** (for example, enhanced Spatial OverDrive and PCID/LineOD blocks `0x1375`, `0x1377`, and `0x1378` alongside the base `0x1310`/`0x1316`/`0x1324` pipeline).

---

## 2. Two Silicon RIU Addressing Generations

Although both generations expose the same `/proc/utopia_mdb/riuinfo` procfs node, they differ in bank address width and peripheral bank layout:

| Hardware Subsystem | MT9216 / MT9011 / MT9219 Family (16-bit Raw Banks) | MT9603 / MT9016 / MT9633 Family (20-bit Prefixed Banks) |
| --- | --- | --- |
| **RIU Bank Format** | Raw 16-bit bank ID (no prefix), e.g. `0x111E`, `0x3038` | 20-bit prefixed bank ID (`0x0000–0x7FFF → 0x1xxxx`, `0xA000–0xAFFF → 0x3xxxx`) |
| **Pixel Clock & SSC (LPLL)** | `0x1031` | `0x12430` |
| **Analog PHY / Eye-Diagram** | `0x111E` (`MODA`) | `0x12423` (`MODA1`), `0x12426` (`MODA4`) |
| **Digital MOD Framer & Swap** | `0x1032` (`MODD`) | `0x12422` (`MODD1`), `0x12427` (`MODV11`) |
| **TCON Core & Protocol Engine** | `0x3030` (`TCBK0`), `0x3031` (`TCBK1`), `0x303F` (`TCBKF`) | `0x12440`..`0x12443` (`TCBK0`..`TCBK3`), `0x1244C`/`0x1244D` (`P2P_CMD0/1`) |
| **GOA / GPO Control & Latch** | `0x3038` (`TCBK8`, latch `0x59[15:0]`) | `0x12444` (`TCBK4`, GPO0..15) & `0x12445` (`TCBK5`, GPO16..23), latch `0x59` |
| **GOA / GPO Waveform Tables** | `0x3039` (GPO0..7), `0x303A` (GPO8..15) | `0x12446` (GPO0..7), `0x12447` (GPO8..15), `0x12448` (GPO16..23) |
| **Master Output Timing** | `0x1310` (`SC10`) | `0x3A3A0` (`SCA0`) |
| **OverDrive / SpatialOD / PQ** | `0x1316`, `0x1324` (+ `0x1375`/`0x1377`/`0x1378` on newer revs) | `0x3A324`, `0x3A336`, `0x3A377`, `0x3A37F`, `0x3A3A8`, `0x3A4F7` |
| **Top-Level Pinmux** | `0x3229` (`CHIPTOP`) | `0x11720` (`TOP`), `0x11730` |

> **Hardware Note**: Each RIU bank contains **128 16-bit registers** (word offsets `0x00`..`0x7F`, corresponding to 8-bit byte offsets `0x00`..`0xFE` where `byte_offset = word_offset × 2`).

---

## 3. `/proc/utopia_mdb/riuinfo` Command Syntax

All register reads and writes are issued by echoing comma-separated commands to `/proc/utopia_mdb/riuinfo`. Read outputs are printed to the kernel ring buffer (`dmesg`).

> **Tip**: If `dmesg` does not display kernel output on the UART console, raise the printk level or inspect `dmesg` directly:
> ```sh
> echo 3 > /proc/sys/kernel/printk
> ```

### Supported Operations

| Operation | Syntax | Description |
| --- | --- | --- |
| **Full Bank Dump** | `echo Dump,<BANK> > /proc/utopia_mdb/riuinfo` | Dumps all 128 16-bit words (`0x00..0x7F`) of `<BANK>` to `dmesg`. Use uppercase `Dump` for compatibility across both MT9603 and MT9216 kernels. |
| **16-bit Word Read** | `echo WordR,<BANK>,<OFFSET> > /proc/utopia_mdb/riuinfo` | Reads a single 16-bit word at `<OFFSET>` (`0x00..0x7F`). |
| **Masked 16-bit Write** | `echo WordW,<BANK>,<OFFSET>,<VALUE>,<MASK> > /proc/utopia_mdb/riuinfo` | Performs a hardware read-modify-write: `reg = (reg & ~MASK) | (VALUE & MASK)`. Only bits set to `1` in `<MASK>` are altered. |
| **Single-Bit Write** | `echo WordW1,<BANK>,<OFFSET>,<0\|1>,<BIT> > /proc/utopia_mdb/riuinfo` | Sets or clears bit `<BIT>` (`0..15`) of the 16-bit word at `<OFFSET>`. |
| **Byte Poll** | `echo BytePoll,<BANK>,<BYTE_OFF>,<MS>,<COUNT> > /proc/utopia_mdb/riuinfo` | Polls an 8-bit register offset `<COUNT>` times at `<MS>` ms intervals (supported on Utopia kernels). |

### Decoding `dmesg` Output

1. **`Dump` Output Format**:
   ```text
   Bank: 0x2446
   Bit8/16
    h00/00 8000 0000 0000 0100 c000 0064 00c8 8000
    h10/08 0068 00f0 0000 0000 0000 0000 0000 0000
    ...
    hf0/78 0000 0000 0000 0000 0000 0000 0000 0000
   ```
   - Each row header `h<BB>/<WW>` lists the 8-bit byte offset `<BB>` and the 16-bit word offset `<WW>`, followed by 8 consecutive 16-bit hex words (`+0` through `+7`).
   - Example: Word `0x05` is the 6th column on row `h00/00` (`0x0064`).

2. **`WordR` Output Format**:
   ```text
   Reg 0x24465 (16BitOffset) = 0x0064
   Reg 0x244459 (16BitOffset) = 0x0000
   ```
   - Note that the kernel prints `<bank16>` concatenated directly with the unpadded hex word offset (`0x2446` + `0x05` → `0x24465`; `0x2444` + `0x59` → `0x244459`).

3. **Live Display Diagnostics (`/proc/utopia_mdb/pnl`)**:
   ```sh
   cat /proc/utopia_mdb/pnl
   ```
   Prints live readouts of `Htotal/Vtotal`, `LPLL set`, `SSC Enable/Step/Span`, `Output config`, `Panel free swap`, `Panel swing`, `Panel pre-emphasis`, and `VB1 Lock/HTPDN/LockN` status.

---

## 4. Core Hardware Formulas & Latching Rules

### 4.1 LPLL Spread Spectrum Clock (SSC)

Both families share the same LPLL spread-spectrum counter equations (bank `0x1031` on MT9216-family, bank `0x12430` on MT9603-family):

- `LPLL_SET` is a 32-bit divisor stored across word `0x0F` (bits `[15:0]`) and word `0x10` (bits `[31:16]`).
- Numerator constant: `N = 864 × 524288 × 16 = 7,247,757,312`.
- **Forward (Target `Fmod` in kHz & `Percentage` in `%` → Hardware Registers)**:
  - `SSC_SPAN` (`0x18[13:0]`) = `round(((N / LPLL_SET) × 1000) / (Fmod × 4))`
  - `SSC_STEP` (`0x17`) = `round((LPLL_SET × Percentage / 100) / SSC_SPAN)`
- **Reverse (Hardware Registers → Actual `Fmod` & `Percentage`)**:
  - `Fmod (kHz)` = `((N / LPLL_SET) × 1000) / (SSC_SPAN × 4)`
  - `Percentage (%)` = `(SSC_STEP × SSC_SPAN × 100) / LPLL_SET`

### 4.2 GOA / GPO Horizontal Pixel Counter (`PCNT`) Timing

- One pixel-counter tick equals one pixel clock period in the TCON domain:
  `1 PCNT = 1 / (frame_rate × VTotal × HTotal)`
- Valid range: `0 <= PCNT <= HTotal - 1`.
- Valid line-counter range: `0 <= LCNT <= VTotal - 1`.

### 4.3 Atomic VSync Double-Buffer Latch (GPO & P2P CMD)

To prevent mid-frame tearing or gate-driver glitches when updating live GOA/GPO timing registers, hardware double-buffering (`gpo_vdb_en`) must be armed via a three-step atomic sequence:

1. **Hold shadow register**: Clear the channel's update bit (`WordW1,<CTRL_BANK>,0x59,0,<bit>`).
2. **Write new timing words**: Issue one or more `WordW` commands to the GPO channel's bank/offsets.
3. **Latch on next VSync**: Set the channel's update bit (`WordW1,<CTRL_BANK>,0x59,1,<bit>`).

For P2P `CMD0`/`CMD1` registers on the MT9603 family, toggle `cmd_sw_para_update` (`0x12441`, offset `0x7D`, bit `9`: `0 → 1`) after updating `TCBKC`/`TCBKD` words.
