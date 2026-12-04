# MT9603 / MT9016 / MT9633 & MT9219 — 12-Lane 32-bit P2P Command Packet Words

Complete register definitions for the 12-lane P2P source-driver packet words (`TCBKC 0x1244C` for `CH0..CH7`, `TCBKD 0x1244D` for `CH8..CHB`). Each 32-bit `CMD0`/`CMD1` parameter spans two consecutive 16-bit words (`LSB word + MSB word`). When `cmd_vdb_en` (`0x12441[0x7D].bit10`) is active, pulse `0x12441[0x7D].bit9` (`0 -> 1`) to latch updates atomically on VSync.

## Bank `0x1244C` — TCBKC (72 fields)

> **Hardware Domain**: Per-lane P2P command/config packet words for **CH0–CH7** (`0x10` words per lane, including 32-bit `CHx_CMD0`, `CHx_CMD1`, and extended control words).
> **Dump Command**: `echo Dump,0x1244c > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[15:0] + 0x01[15:0]` | `CH0_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x00[15:0] + 0x01[15:0]` | `CH0_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x02[15:0] + 0x03[15:0]` | `CH0_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x04[15:0] + 0x05[15:0]` | `CH0_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x06[15:0] + 0x07[15:0]` | `CH0_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x08[15:0] + 0x09[15:0]` | `CH0_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x0A[15:0] + 0x0B[15:0]` | `CH0_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x0C[15:0] + 0x0D[15:0]` | `CH0_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x0E[15:0] + 0x0F[15:0]` | `CH0_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x10[15:0] + 0x11[15:0]` | `CH1_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x10[15:0] + 0x11[15:0]` | `CH1_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x12[15:0] + 0x13[15:0]` | `CH1_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x14[15:0] + 0x15[15:0]` | `CH1_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x16[15:0] + 0x17[15:0]` | `CH1_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x18[15:0] + 0x19[15:0]` | `CH1_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x1A[15:0] + 0x1B[15:0]` | `CH1_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x1C[15:0] + 0x1D[15:0]` | `CH1_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x1E[15:0] + 0x1F[15:0]` | `CH1_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x20[15:0] + 0x21[15:0]` | `CH2_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x20[15:0] + 0x21[15:0]` | `CH2_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x22[15:0] + 0x23[15:0]` | `CH2_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x24[15:0] + 0x25[15:0]` | `CH2_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x26[15:0] + 0x27[15:0]` | `CH2_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x28[15:0] + 0x29[15:0]` | `CH2_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x2A[15:0] + 0x2B[15:0]` | `CH2_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x2C[15:0] + 0x2D[15:0]` | `CH2_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x2E[15:0] + 0x2F[15:0]` | `CH2_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x30[15:0] + 0x31[15:0]` | `CH3_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x30[15:0] + 0x31[15:0]` | `CH3_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x32[15:0] + 0x33[15:0]` | `CH3_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x34[15:0] + 0x35[15:0]` | `CH3_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x36[15:0] + 0x37[15:0]` | `CH3_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x38[15:0] + 0x39[15:0]` | `CH3_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x3A[15:0] + 0x3B[15:0]` | `CH3_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x3C[15:0] + 0x3D[15:0]` | `CH3_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x3E[15:0] + 0x3F[15:0]` | `CH3_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x40[15:0] + 0x41[15:0]` | `CH4_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x40[15:0] + 0x41[15:0]` | `CH4_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x42[15:0] + 0x43[15:0]` | `CH4_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x44[15:0] + 0x45[15:0]` | `CH4_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x46[15:0] + 0x47[15:0]` | `CH4_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x48[15:0] + 0x49[15:0]` | `CH4_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x4A[15:0] + 0x4B[15:0]` | `CH4_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x4C[15:0] + 0x4D[15:0]` | `CH4_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x4E[15:0] + 0x4F[15:0]` | `CH4_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x50[15:0] + 0x51[15:0]` | `CH5_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x50[15:0] + 0x51[15:0]` | `CH5_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x52[15:0] + 0x53[15:0]` | `CH5_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x54[15:0] + 0x55[15:0]` | `CH5_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x56[15:0] + 0x57[15:0]` | `CH5_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x58[15:0] + 0x59[15:0]` | `CH5_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x5A[15:0] + 0x5B[15:0]` | `CH5_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x5C[15:0] + 0x5D[15:0]` | `CH5_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x5E[15:0] + 0x5F[15:0]` | `CH5_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x60[15:0] + 0x61[15:0]` | `CH6_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x60[15:0] + 0x61[15:0]` | `CH6_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x62[15:0] + 0x63[15:0]` | `CH6_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x64[15:0] + 0x65[15:0]` | `CH6_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x66[15:0] + 0x67[15:0]` | `CH6_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x68[15:0] + 0x69[15:0]` | `CH6_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x6A[15:0] + 0x6B[15:0]` | `CH6_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x6C[15:0] + 0x6D[15:0]` | `CH6_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x6E[15:0] + 0x6F[15:0]` | `CH6_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x70[15:0] + 0x71[15:0]` | `CH7_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x70[15:0] + 0x71[15:0]` | `CH7_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x72[15:0] + 0x73[15:0]` | `CH7_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x74[15:0] + 0x75[15:0]` | `CH7_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x76[15:0] + 0x77[15:0]` | `CH7_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x78[15:0] + 0x79[15:0]` | `CH7_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x7A[15:0] + 0x7B[15:0]` | `CH7_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x7C[15:0] + 0x7D[15:0]` | `CH7_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x7E[15:0] + 0x7F[15:0]` | `CH7_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
## Bank `0x1244D` — TCBKD (36 fields)

> **Hardware Domain**: Per-lane P2P command/config packet words for **CH8–CHB** (`0x10` words per lane, including 32-bit `CHx_CMD0`, `CHx_CMD1`, and extended control words).
> **Dump Command**: `echo Dump,0x1244d > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x00[15:0] + 0x01[15:0]` | `CH8_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x00[15:0] + 0x01[15:0]` | `CH8_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x02[15:0] + 0x03[15:0]` | `CH8_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x04[15:0] + 0x05[15:0]` | `CH8_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x06[15:0] + 0x07[15:0]` | `CH8_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x08[15:0] + 0x09[15:0]` | `CH8_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x0A[15:0] + 0x0B[15:0]` | `CH8_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x0C[15:0] + 0x0D[15:0]` | `CH8_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x0E[15:0] + 0x0F[15:0]` | `CH8_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x10[15:0] + 0x11[15:0]` | `CH9_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x10[15:0] + 0x11[15:0]` | `CH9_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x12[15:0] + 0x13[15:0]` | `CH9_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x14[15:0] + 0x15[15:0]` | `CH9_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x16[15:0] + 0x17[15:0]` | `CH9_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x18[15:0] + 0x19[15:0]` | `CH9_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x1A[15:0] + 0x1B[15:0]` | `CH9_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x1C[15:0] + 0x1D[15:0]` | `CH9_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x1E[15:0] + 0x1F[15:0]` | `CH9_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x20[15:0] + 0x21[15:0]` | `CHA_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x20[15:0] + 0x21[15:0]` | `CHA_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x22[15:0] + 0x23[15:0]` | `CHA_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x24[15:0] + 0x25[15:0]` | `CHA_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x26[15:0] + 0x27[15:0]` | `CHA_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x28[15:0] + 0x29[15:0]` | `CHA_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x2A[15:0] + 0x2B[15:0]` | `CHA_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x2C[15:0] + 0x2D[15:0]` | `CHA_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x2E[15:0] + 0x2F[15:0]` | `CHA_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
| `0x30[15:0] + 0x31[15:0]` | `CHB_CMD0` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x30[15:0] + 0x31[15:0]` | `CHB_CMD0_Reg0-3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (Comand start) | 2K/4K |
| `0x32[15:0] + 0x33[15:0]` | `CHB_CMD1` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 1) | 2K/4K |
| `0x34[15:0] + 0x35[15:0]` | `CHB_CMD2` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 2) | 2K/4K |
| `0x36[15:0] + 0x37[15:0]` | `CHB_CMD3` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 3) | 2K/4K |
| `0x38[15:0] + 0x39[15:0]` | `CHB_CMD4` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 4) | 2K/4K |
| `0x3A[15:0] + 0x3B[15:0]` | `CHB_CMD5` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 5) | 2K/4K |
| `0x3C[15:0] + 0x3D[15:0]` | `CHB_CMD6` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 6) | 2K/4K |
| `0x3E[15:0] + 0x3F[15:0]` | `CHB_CMD7` | 32b | [0x0,0xFFFFFFFF] | In-direct access CMD write data Hi-Lo 32bit (control 7) | 2K/4K |
