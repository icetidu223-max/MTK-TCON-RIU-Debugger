# MT9216 / MT9011 — Clock Tree, LPLL SSC & Pin Multiplexing

Controls display pixel-clock synthesis (LPLL), spread-spectrum modulation (SSC), display/MOD clock gating, and top-level TCON/UART pad multiplexing using raw 16-bit RIU bank IDs.

## Bank `0x1031` — LPLL (8 fields)

> **Hardware Domain**: Pixel clock PLL frequency divisor (`LPLL_SET`) and Spread Spectrum Clock (`SSC_EN`, `SSC_SPAN`, `SSC_STEP`).
> **Dump Command**: `echo Dump,0x1031 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x0D[11]` | `SSC Enable` | 1b | 0: disable; 1: enable | SSC Enable |
| `0x0F[15:0] + 0x10[15:0]` | `LPLL_SET` | 32b | [0,0xFFFFFFFF] | — |
| `0x17[15:0] (SSC formula)` | `Percentage` | 16b | [0,0x3FFF] | SSC Span |
| `0x18[13:0] + 0x17 (SSC formula)` | `Fmodulation` | 14b | [1,0x3FFF] | SSC Step |
| `0x34[5:0]` | `LPLL1_fine_phsel1` | 6b | [0,63] | — |
| `0x34[13:8]` | `LPLL1_fine_phsel2` | 6b | [0,63] | — |
| `0x67[3:0]` | `LPLL1 skew_clk1_phase_sel` | 4b | [0,15] | — |
| `0x67[7:4]` | `LPLL1 skew_clk2_phase_sel` | 4b | [0,15] | — |
## Bank `0x1523` — CLKGEN2 (18 fields)

> **Hardware Domain**: Display / MOD clock dividers and clock-gate selectors (including `reg_ckg_mod_det_od` for MOD TGEN).
> **Dump Command**: `echo Dump,0x1523 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x0F[4:0]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x10[4:0]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x10[12:8]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x11[4:0]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x11[12:8]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x12[12:8]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x13[15:0]` | `clkgen_setting` | 16b | [0, 65535] | for test |
| `0x20[15:0]` | `clkgen_setting` | 16b | [0, 65535] | for test |
| `0x21[5:0]` | `clkgen_setting` | 6b | [0, 63] | for test |
| `0x22[4:0]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x22[12:8]` | `clkgen_setting` | 5b | [0, 31] | for test |
| `0x30[2:0]` | `clkgen_setting` | 3b | [0, 7] | for test |
| `0x31[2:0]` | `clkgen_setting` | 3b | [0, 7] | for test |
| `0x31[10:8]` | `clkgen_setting` | 3b | [0, 7] | for test |
| `0x32[15:0]` | `clkgen_setting` | 16b | [0, 65535] | for test |
| `0x33[15:0]` | `clkgen_setting` | 16b | [0, 65535] | for test |
| `0x70[3:0]` | `clkgen_setting` | 4b | [0, 15] | reg_ckg_mod_det_od (need to set "0" if MOD TGEN is used) |
| `0x70[11:8]` | `clkgen_setting` | 4b | [0, 15] | for test |
## Bank `0x3229` — CHIPTOP (1 fields)

> **Hardware Domain**: Top-level GPIO / TCON / secondary UART pad pinmux routing.
> **Dump Command**: `echo Dump,0x3229 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description |
| --- | --- | ---: | --- | --- |
| `0x21[1:0]` | `seconduartmode` | 2b | [0, 3] | TCON1_output config setting |
