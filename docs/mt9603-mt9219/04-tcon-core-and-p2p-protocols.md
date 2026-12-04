# MT9603 / MT9016 / MT9633 & MT9219 — TCON Core, P2P Protocols & Sub-Pixel Patterns

Complete register definitions for the TCON core data path (`TCBK0`), EPI/CEDS/P2P protocol control & CMD latch (`TCBK1`), CMPI/P2P packet framing (`TCBK2`), AFIFO & frame-sync (`TCBK3`), and built-in sub-pixel test patterns (`TCBK9`).

## Bank `0x12440` — TCBK0 (191 fields)

> **Hardware Domain**: TCON core data path: `4K2K_tcon` mode, sub-pixel panel structure (`Stripe`/`LTD`/`DRD`), `h_total_cnt`/`v_total_cnt`, `hde_size`, line-buffer base addresses, and dummy pixel/line insertion.
> **Dump Command**: `echo Dump,0x12440 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[0]` | `4K2K_tcon` | 1b | 0: Disable; 1: Enable | enable 4k2k tcon | 2K/4K |
| `0x01[3:2]` | `subpix_map_type` | 2b | [0,3] | Subpixel map type. 00 : Bypass 01 : 24-subpixel free swap 10 : 18-subpixel free swap 11 : Reserved | 2K/4K |
| `0x01[15:8]` | `ltd_zloop_wbline` | 8b | [0,255] | select LTD Zloop mode, which line need execute Zloop erite back. Need reference reg_shift_mode_lineN | 2K/4K |
| `0x02[2:0]` | `Structure_type` | 3b | 0: Normal (Stripe); 1: LTD (Shift pixel); 2: LTD (Z loop); 3: DRD (Normal); 4: DRD (Shift); 5: DRD (Z loop); 6: TRD (Normal); 7: TRD (shift) | cell structure type select, 0: Normal (Stripe) 1: LTD (Shift pixel) 2: LTD (Z loop) | 2K/4K |
| `0x02[6:4]` | `vld_bitmap_wrap` | 3b | [0,7] | select wrap vld_bitmap, defalut=5 to select vld_bitmap[5] to loop 12bank=h5; 8bank=h3; 6bank=h2; 2bank=h1 | 2K/4K |
| `0x02[15:8]` | `vld_bitmap` | 8b | [0,255] | setting vld bit, 12-pair = 6T1W12P, default=6'b000001 | 2K/4K |
| `0x03[11:0]` | `lb_wr_addr_ini` | 12b | [0,4095] | LineBuffer write address, initial | 2K/4K |
| `ch0: 0x03[15:15]; rd: 0x03[15:15]; wr: 0x03[15:15]; wtg: 0x03[15:15]` | `lb_force_init_trig` | 1b | [0,1] | LineBuffer force init value (reg_m_dummy_pix_data) trigger 0->1->0 | 2K/4K |
| `0x04[2:0]` | `0sub_ep1_sel` | 3b | [0,7] | Select follow_1 sub-pixel when follow DE* | 2K/4K |
| `0x04[6:4]` | `0sub_ep0_sel` | 3b | [0,7] | Select follow_0 sub-pixel when follow DE | 2K/4K |
| `0x04[10:8]` | `0sub_fp1_sel` | 3b | [0,7] | Select front_1 sub-pixel when first DE*, "*" mean normal function shold don't care! | 2K/4K |
| `0x04[14:12]` | `0sub_fp0_sel` | 3b | [0,7] | Select front_0 sub-pixel when first DE*, [0,1,2,3,4,5]=[R0,G0,B0,R1,G1,B1] | 2K/4K |
| `0x05[2:0]` | `1sub_ep1_sel` | 3b | [0,7] | Select follow_1 sub-pixel when follow DE* | 2K/4K |
| `0x05[6:4]` | `1sub_ep0_sel` | 3b | [0,7] | Select follow_0 sub-pixel when follow DE | 2K/4K |
| `0x05[10:8]` | `1sub_fp1_sel` | 3b | [0,7] | Select front_1 sub-pixel when first DE* | 2K/4K |
| `0x05[14:12]` | `1sub_fp0_sel` | 3b | [0,7] | Select front_0 sub-pixel when first DE | 2K/4K |
| `0x06[2:0]` | `2sub_ep1_sel` | 3b | [0,7] | Select follow_1 sub-pixel when follow DE | 2K/4K |
| `0x06[6:4]` | `2sub_ep0_sel` | 3b | [0,7] | Select follow_0 sub-pixel when follow DE | 2K/4K |
| `0x06[10:8]` | `2sub_fp1_sel` | 3b | [0,7] | Select front_1 sub-pixel when first DE | 2K/4K |
| `0x06[14:12]` | `2sub_fp0_sel` | 3b | [0,7] | Select front_0 sub-pixel when first DE | 2K/4K |
| `0x07[3:0]` | `sync_delay` | 4b | [0,15] | Because 4K.TCON with latency arroucd 6~8 cycle, setting delay for alignment | 2K/4K |
| `0x07[6:4]` | `out_de_delay_sel` | 3b | [0,7] | Select output DE delay cycle | 2K/4K |
| `0x07[7]` | `out_de_delay_en` | 1b | [0,1] | Enable fine tune output DE cycle | 2K/4K |
| `0x07[14]` | `reg_trd_shift_new_md` | 1b | [0,1] | TRD shift new mode, 1st/2nd/3rd DE shift mode independent | 2K/4K |
| `0x07[15]` | `drd_shift_new_md` | 1b | [0,1] | DRD shift new mode, Even/Odd DE shift mode independent | 2K/4K |
| `0x08[12:0]` | `hde_size` | 13b | [0,8191] | Hde size, default: UHD = 3840 | 2K/4K |
| `0x09[10:0]` | `rbase0_addr` | 11b | [0,2047] | base0 read start address = (reg_hde_size/bank/2sram)*0 | 2K/4K |
| `0x0A[10:0]` | `rbase1_addr` | 11b | [0,2047] | base1 read start address = (reg_hde_size/bank/2sram)*1 | 2K/4K |
| `0x0B[10:0]` | `rbase2_addr` | 11b | [0,2047] | base2 read start address = (reg_hde_size/bank/2sram)*2 | 2K/4K |
| `0x0C[10:0]` | `rbase3_addr` | 11b | [0,2047] | base3 read start address = (reg_hde_size/bank/2sram)*3 | 2K/4K |
| `0x0D[10:0]` | `rbase4_addr` | 11b | [0,2047] | base4 read start address = (reg_hde_size/bank/2sram)*4 | 2K/4K |
| `0x0E[10:0]` | `rbase5_addr` | 11b | [0,2047] | base5 read start address = (reg_hde_size/bank/2sram)*5 | 2K/4K |
| `0x0F[10:0]` | `rbasex_len` | 11b | [0,2047] | per-base read length = (reg_hde_size/bank/2sram)*1 +1 for LTD shift | 2K/4K |
| `0x10[0]` | `dummy_ep2_sel` | 1b | [0,1] | select eP2 pixel when last dummy data, 0:eP0 1: eP1 | 2K/4K |
| `0x10[1]` | `oddeven_swap` | 1b | [0,1] | input O/E pixel bus swap | 2K/4K |
| `0x10[2]` | `virtual_as_dummy` | 1b | [0,1] | LGv15 virtual pixel as all dummy pixel content. | 2K/4K |
| `0x10[3]` | `read_trig_sel` | 1b | [0,1] | select read LB trig event, 0: DE posedge 1: Hsync negedge | 2K/4K |
| `0x10[6:4]` | `rbasex_wrap` | 3b | [0,7] | select read wrap address, default 12bank=5, 8bank=3, 6bank=2, 2bank=0 ==> value = (bank/2)-1 | 2K/4K |
| `0x10[8]` | `keep_blanking_de_out` | 1b | [0,1] | Keep DE output when blanking. | 2K/4K |
| `0x10[9]` | `blanking_mask_lb_wr` | 1b | [0,1] | Power Save mode, 1: no write LB when blanking, 0: keep write every DE | 2K/4K |
| `0x10[10]` | `blanking_mask_lb_rd` | 1b | [0,1] | Power Save mode, 1: no read LB when blanking, 0: keep read every DE | 2K/4K |
| `0x10[11]` | `drd_dummy_ep2_sel` | 1b | [0,1] | select DRD eP2 pixel when last dummy data, 0:drd_eP0 1: drd_eP1 | 2K/4K |
| `0x10[12]` | `reg_trd_dummy_ep2_sel` | 1b | [0,1] | reg_trd_dummy_ep2_sel | 2K/4K |
| `0x11[9:0]` | `dummy_pix_data` | 10b | [0,1023] | setting dummy pixel data | 2K/4K |
| `0x12[15]` | `vblank_pix_keep_en` | 1b | [0,1] | setting dummy pixel data | 2K/4K |
| `0x13[3:0]` | `insert_front_dummy` | 4b | [0,15] | setting create fake DE to insert dummy to the start of line, unit : 2-Pixel | 2K/4K |
| `0x13[7:4]` | `insert_end_dummy` | 4b | [0,15] | setting create fake DE to insert dummy to the end of line, unit : 2-Pixel | 2K/4K |
| `0x13[8]` | `insert_end_dummy_dec` | 1b | [0,1] | this bit to decision "reg_insert_end_dummy *2 -1" | 2K/4K |
| `0x13[9]` | `tcon_4k_post_rb_swap` | 1b | [0,1] | R/B swap after dummy insertion | 2K/4K |
| `0x14[3:0]` | `fake_hsync_wid` | 4b | [0,15] | Fake Hsync width. TU = (odclk period) X (bank amount) 4'd0 : reserved 4'd1~4'd15 : 1~15 TU | 2K/4K |
| `0x14[15]` | `blk_sav_pow` | 1b | [0,1] | Save power at V-blanking region. 1'b0 : Disable. 1'b1 : Enable. | 2K/4K |
| `0x15[10:0]` | `rd_2nd_de_dly` | 11b | [0,2047] | DRD/TRD second DE delay amount(TU) | 2K/4K |
| `0x16[10:0]` | `rd_3rd_de_dly` | 11b | [0x0,0x7ff] | TRD third DE delay amount(TU) | 2K/4K |
| `0x17[10:0]` | `fake_hsync_1_dly` | 11b | [0,2047] | DRD/TRD fake Hsync-1 delay amount(TU) | 2K/4K |
| `0x18[10:0]` | `fake_hsync_2_dly` | 11b | [0x0,0x7ff] | TRD fake Hsync-2 delay amount(TU) | 2K/4K |
| `0x19[4:0]` | `data0_r_map` | 5b | [0,31] | Data0 R-subpix mapping value 0 : Circular Pixel-0's R-subpix, 1 : Circular Pixel-0's G-subpix, 2 : Circular Pixel-0's B-subpix 3 : Circular Pixel-1's R-subpix, 4 : Circular Pixel-1's G-subpix, 5 : Circular Pixel-1's B-subpix 6 : Circular Pixel-2's R-subpix, 7 : Circular Pixel-2's G-subpix, 8 : Circular Pixel-2's B-subpix 9 : Circular Pixel-3's R-subpix, 10 : Circular Pixel-3's G-subpix, 11 : Circular Pixel-3's B-subpix 12 : Circular Pixel-4's R-subpix, 13 : Circular Pixel-4's G-subpix, 14 : Circular Pixel-4's B-subpix 15 : Circular Pixel-5's R-subpix, 16 : Circular Pixel-5's G-subpix, 17 : Circular Pixel-5's B-subpix 18 : Circular Pixel-6's R-subpix, 19 : Circular Pixel-6's G-subpix, 20 : Circular Pixel-6's B-subpix 21 : Circular Pixel-7's R-subpix, 22 : Circular Pixel-7's G-subpix, 23 : Circular Pixel-7's B-subpix | 2K/4K |
| `0x19[12:8]` | `data0_g_map` | 5b | [0,31] | Data0 G-subpix mapping value | 2K/4K |
| `0x1A[4:0]` | `data0_b_map` | 5b | [0,31] | Data0 B-subpix mapping value | 2K/4K |
| `0x1A[12:8]` | `data1_r_map` | 5b | [0,31] | Data1 R-subpix mapping value | 2K/4K |
| `0x1B[4:0]` | `data1_g_map` | 5b | [0,31] | Data1 G-subpix mapping value | 2K/4K |
| `0x1B[12:8]` | `data1_b_map` | 5b | [0,31] | Data1 B-subpix mapping value | 2K/4K |
| `0x1C[4:0]` | `data2_r_map` | 5b | [0,31] | Data2 R-subpix mapping value | 2K/4K |
| `0x1C[12:8]` | `data2_g_map` | 5b | [0,31] | Data2 G-subpix mapping value | 2K/4K |
| `0x1D[4:0]` | `data2_b_map` | 5b | [0,31] | Data2 B-subpix mapping value | 2K/4K |
| `0x1D[12:8]` | `data3_r_map` | 5b | [0,31] | Data3 R-subpix mapping value | 2K/4K |
| `0x1E[4:0]` | `data3_g_map` | 5b | [0,31] | Data3 G-subpix mapping value | 2K/4K |
| `0x1E[12:8]` | `data3_b_map` | 5b | [0,31] | Data3 B-subpix mapping value | 2K/4K |
| `0x1F[4:0]` | `data4_r_map` | 5b | [0,31] | Data4 R-subpix mapping value | 2K/4K |
| `0x1F[12:8]` | `data4_g_map` | 5b | [0,31] | Data4 G-subpix mapping value | 2K/4K |
| `0x20[4:0]` | `data4_b_map` | 5b | [0,31] | Data4 B-subpix mapping value | 2K/4K |
| `0x20[12:8]` | `data5_r_map` | 5b | [0,31] | Data5 R-subpix mapping value | 2K/4K |
| `0x21[4:0]` | `data5_g_map` | 5b | [0,31] | Data5 G-subpix mapping value | 2K/4K |
| `0x21[12:8]` | `data5_b_map` | 5b | [0,31] | Data5 B-subpix mapping value | 2K/4K |
| `0x22[4:0]` | `data6_r_map` | 5b | [0,31] | Data6 R-subpix mapping value | 2K/4K |
| `0x22[12:8]` | `data6_g_map` | 5b | [0,31] | Data6 G-subpix mapping value | 2K/4K |
| `0x23[4:0]` | `data6_b_map` | 5b | [0,31] | Data6 B-subpix mapping value | 2K/4K |
| `0x23[12:8]` | `data7_r_map` | 5b | [0,31] | Data7 R-subpix mapping value | 2K/4K |
| `0x24[4:0]` | `data7_g_map` | 5b | [0,31] | Data7 G-subpix mapping value | 2K/4K |
| `0x24[12:8]` | `data7_b_map` | 5b | [0,31] | Data7 B-subpix mapping value | 2K/4K |
| `0x30[2:0]` | `drd_1sub_ep1_sel` | 3b | [0,7] | Select DRD follow_1 sub-pixel when follow DE with shift-1* | 2K/4K |
| `0x30[6:4]` | `drd_1sub_ep0_sel` | 3b | [0,7] | Select DRD follow_0 sub-pixel when follow DE with shift-1 | 2K/4K |
| `0x30[10:8]` | `drd_1sub_fp1_sel` | 3b | [0,7] | Select DRD front_1 sub-pixel when first DE with shift-1* | 2K/4K |
| `0x30[14:12]` | `drd_1sub_fp0_sel` | 3b | [0,7] | Select DRD front_0 sub-pixel when first DE with shift-1 | 2K/4K |
| `0x31[2:0]` | `drd_2sub_ep1_sel` | 3b | [0,7] | Select DRD follow_1 sub-pixel when follow DE with shift-2 | 2K/4K |
| `0x31[6:4]` | `drd_2sub_ep0_sel` | 3b | [0,7] | Select DRD follow_0 sub-pixel when follow DE with shift-2 | 2K/4K |
| `0x31[10:8]` | `drd_2sub_fp1_sel` | 3b | [0,7] | Select DRD front_1 sub-pixel when first DE with shift-2 | 2K/4K |
| `0x31[14:12]` | `drd_2sub_fp0_sel` | 3b | [0,7] | Select DRD front_0 sub-pixel when first DE with shift-2 | 2K/4K |
| `0x32[2:0]` | `drd_0sub_ep1_sel` | 3b | [0,7] | Select DRD follow_1 sub-pixel when follow DE with shift-0* | 2K/4K |
| `0x32[6:4]` | `drd_0sub_ep0_sel` | 3b | [0,7] | Select DRD follow_0 sub-pixel when follow DE with shift-0 | 2K/4K |
| `0x32[10:8]` | `drd_0sub_fp1_sel` | 3b | [0,7] | Select DRD front_1 sub-pixel when first DE with shift-0* | 2K/4K |
| `0x32[14:12]` | `drd_0sub_fp0_sel` | 3b | [0,7] | Select DRD front_0 sub-pixel when first DE with shift-0 | 2K/4K |
| `0x33[2:0]` | `trd_1sub_ep1_sel` | 3b | [0,7] | Select TRD follow_1 sub-pixel when follow DE with shift-1* | 2K/4K |
| `0x33[6:4]` | `trd_1sub_ep0_sel` | 3b | [0,7] | Select TRD follow_0 sub-pixel when follow DE with shift-1 | 2K/4K |
| `0x33[10:8]` | `trd_1sub_fp1_sel` | 3b | [0,7] | Select TRD front_1 sub-pixel when third DE with shift-1* | 2K/4K |
| `0x33[14:12]` | `trd_1sub_fp0_sel` | 3b | [0,7] | Select TRD front_0 sub-pixel when third DE with shift-1 | 2K/4K |
| `0x34[2:0]` | `trd_2sub_ep1_sel` | 3b | [0,7] | Select TRD follow_1 sub-pixel when follow DE with shift-2 | 2K/4K |
| `0x34[6:4]` | `trd_2sub_ep0_sel` | 3b | [0,7] | Select TRD follow_0 sub-pixel when follow DE with shift-2 | 2K/4K |
| `0x34[10:8]` | `trd_2sub_fp1_sel` | 3b | [0,7] | Select TRD front_1 sub-pixel when third DE with shift-2 | 2K/4K |
| `0x34[14:12]` | `trd_2sub_fp0_sel` | 3b | [0,7] | Select TRD front_0 sub-pixel when third DE with shift-2 | 2K/4K |
| `0x35[2:0]` | `trd_0sub_ep1_sel` | 3b | [0,7] | Select TRD follow_1 sub-pixel when follow DE with shift-0* | 2K/4K |
| `0x35[6:4]` | `trd_0sub_ep0_sel` | 3b | [0,7] | Select TRD follow_0 sub-pixel when follow DE with shift-0 | 2K/4K |
| `0x35[10:8]` | `trd_0sub_fp1_sel` | 3b | [0,7] | Select TRD front_1 sub-pixel when third DE with shift-0* | 2K/4K |
| `0x35[14:12]` | `trd_0sub_fp0_sel` | 3b | [0,7] | Select TRD front_0 sub-pixel when third DE with shift-0 | 2K/4K |
| `0x3C[10:0]` | `sp_jump_pos` | 11b | [0,2047] | TCON 4K linebuffer write special jump position. | 2K/4K |
| `0x3C[12]` | `sp_jump_flag` | 1b | [0,1] | TCON 4K linebuffer write special jump flag selection. | 2K/4K |
| `0x3C[15]` | `sp_jump_en` | 1b | [0,1] | TCON 4K linebuffer write special jump function. 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x3D[10:0]` | `sp_jump_dest_addr` | 11b | [0,2047] | TCON 4K linebuffer write special jump destinaion address. | 2K/4K |
| `0x3D[12]` | `sp_jump_dest_flag` | 1b | [0,1] | TCON 4K linebuffer write special jump destinaion flag | 2K/4K |
| `0x3E[11:0]` | `insert_front_dummy_adjust_posi` | 12b | [0,4095] | Insert front dummy adjust position | 2K/4K |
| `0x3E[12]` | `insert_front_dummy_adjust_md` | 1b | 0: Disable; 1: Enable | Insert front dummy adjust mode: 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x3F[11:0]` | `read_dly` | 12b | [0,4095] | setting the data read delay position if GPO FIFO been used. Delay from hsync_rp. | 2K/4K |
| `0x3F[12]` | `read_dly_en` | 1b | [0,1] | Data read dly enable | 2K/4K |
| `0x40[10:0]` | `rbase6_addr` | 11b | [0,2047] | base6 read start address = (reg_hde_size/bank/2sram)*6 | 2K/4K |
| `0x41[10:0]` | `rbase7_addr` | 11b | [0,2047] | base7 read start address = (reg_hde_size/bank/2sram)*7 | 2K/4K |
| `0x42[2:0]` | `shift_mode_line8` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line8 sub-pixel shift mode | 2K/4K |
| `0x42[6:4]` | `shift_mode_line9` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line9 sub-pixel shift mode | 2K/4K |
| `0x42[10:8]` | `shift_mode_line10` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line10 sub-pixel shift mode | 2K/4K |
| `0x42[14:12]` | `shift_mode_line11` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line11 sub-pixel shift mode | 2K/4K |
| `0x63[0]` | `map_per_line_chg` | 1b | [0,1] | rgb_map pre-line change enable | 2K/4K |
| `0x63[1]` | `map_mode_ini` | 1b | [0,1] | Select 2-line change ini type, and update this ini by Vsync | 2K/4K |
| `0x63[2]` | `map_mode_vfde_mask` | 1b | 0: Change per line always; 1: Change per line with vfde mask | Sub-pix mapping mode change be vfde mask 1'b0 : Change per line always 1'b1 : Change per line with vfde mask | 2K/4K |
| `0x64[4:0]` | `data0_r_map_mode1` | 5b | [0,31] | Data0 R-subpix mapping value | 2K/4K |
| `0x64[12:8]` | `data0_g_map_mode1` | 5b | [0,31] | Data0 G-subpix mapping value | 2K/4K |
| `0x65[4:0]` | `data0_b_map_mode1` | 5b | [0,31] | Data0 B-subpix mapping value | 2K/4K |
| `0x65[12:8]` | `data1_r_map_mode1` | 5b | [0,31] | Data1 R-subpix mapping value | 2K/4K |
| `0x66[4:0]` | `data1_g_map_mode1` | 5b | [0,31] | Data1 G-subpix mapping value | 2K/4K |
| `0x66[12:8]` | `data1_b_map_mode1` | 5b | [0,31] | Data1 B-subpix mapping value | 2K/4K |
| `0x67[4:0]` | `data2_r_map_mode1` | 5b | [0,31] | Data2 R-subpix mapping value | 2K/4K |
| `0x67[12:8]` | `data2_g_map_mode1` | 5b | [0,31] | Data2 G-subpix mapping value | 2K/4K |
| `0x68[4:0]` | `data2_b_map_mode1` | 5b | [0,31] | Data2 B-subpix mapping value | 2K/4K |
| `0x68[12:8]` | `data3_r_map_mode1` | 5b | [0,31] | Data3 R-subpix mapping value | 2K/4K |
| `0x69[4:0]` | `data3_g_map_mode1` | 5b | [0,31] | Data3 G-subpix mapping value | 2K/4K |
| `0x69[12:8]` | `data3_b_map_mode1` | 5b | [0,31] | Data3 B-subpix mapping value | 2K/4K |
| `0x6A[4:0]` | `data4_r_map_mode1` | 5b | [0,31] | Data4 R-subpix mapping value | 2K/4K |
| `0x6A[12:8]` | `data4_g_map_mode1` | 5b | [0,31] | Data4 G-subpix mapping value | 2K/4K |
| `0x6B[4:0]` | `data4_b_map_mode1` | 5b | [0,31] | Data4 B-subpix mapping value | 2K/4K |
| `0x6B[12:8]` | `data5_r_map_mode1` | 5b | [0,31] | Data5 R-subpix mapping value | 2K/4K |
| `0x6C[4:0]` | `data5_g_map_mode1` | 5b | [0,31] | Data5 G-subpix mapping value | 2K/4K |
| `0x6C[12:8]` | `data5_b_map_mode1` | 5b | [0,31] | Data5 B-subpix mapping value | 2K/4K |
| `0x6D[4:0]` | `data6_r_map_mode1` | 5b | [0,31] | Data6 R-subpix mapping value | 2K/4K |
| `0x6D[12:8]` | `data6_g_map_mode1` | 5b | [0,31] | Data6 G-subpix mapping value | 2K/4K |
| `0x6E[4:0]` | `data6_b_map_mode1` | 5b | [0,31] | Data6 B-subpix mapping value | 2K/4K |
| `0x6E[12:8]` | `data7_r_map_mode1` | 5b | [0,31] | Data7 R-subpix mapping value | 2K/4K |
| `0x6F[4:0]` | `data7_g_map_mode1` | 5b | [0,31] | Data7 G-subpix mapping value | 2K/4K |
| `0x6F[12:8]` | `data7_b_map_mode1` | 5b | [0,31] | Data7 B-subpix mapping value | 2K/4K |
| `0x70[0]` | `tcon_vld_cnt_rst_by_sync` | 1b | [0,1] | time slot counter reset by Vsync_pos or Hsync_pos | 2K/4K |
| `0x70[1]` | `tcon_vld_cnt_rst_sync_sel` | 1b | [0,1] | time slot counter reset sync select: 0:Vsync_pos 1:Hsync_pos | 2K/4K |
| `0x70[2]` | `gpo_hs_ltd_only` | 1b | 0: Only LTD hsync; 1: With all hsync | GPO hsync out : 1'b1 : Only LTD hsync 1'b0 : With all hsync | 2K/4K |
| `0x70[13:8]` | `tcon_vld_wrap_fix_htt` | 6b | [0,63] | valid wrap counter for fix htt to times of lanes; default=24-1 to meet all TS(3/4/6/12) & 30to20(x2) | 2K/4K |
| `0x70[15]` | `tcon_rd_trig_fix_htt_disable` | 1b | [0,1] | disable read trigger fix htt ot times of lanes | 2K/4K |
| `0x71[9:0]` | `dumy_r` | 10b | [0,1023] | dummy color R | 2K/4K |
| `0x72[9:0]` | `dumy_g` | 10b | [0,1023] | dummy color G | 2K/4K |
| `0x73[9:0]` | `dumy_b` | 10b | [0,1023] | dummy color B | 2K/4K |
| `0x74[3:0]` | `dumy_front_hde_mask` | 4b | [0,15] | mask front dummy line HDE number in VDE; 0:no mask N:mask n HDE | 2K/4K |
| `0x74[4]` | `dumy_en` | 1b | [0,1] | enable dummy line biffer function | 2K/4K |
| `0x74[5]` | `dumy_line_color_en` | 1b | [0,1] | dummy line data replace by RIU | 2K/4K |
| `0x74[6]` | `dumy_init_ptr_trig` | 1b | [0,1] | reload init W/R line buffer ptr | 2K/4K |
| `0x74[7]` | `dumy_h_mirror` | 1b | [0,1] | H mirror enable * | 2K/4K |
| `0x74[11:8]` | `dumy_total_lb_num` | 4b | [0,15] | number of line buffer - 1 | 2K/4K |
| `0x74[13]` | `dumy_line_work_on_vbk` | 1b | [0,1] | dummy line work on V-blanking | 2K/4K |
| `0x74[15]` | `dumy_lb01_repeat` | 1b | [0,1] | When insert dumy line, repeat read LB0/1 for 2D2G pre-charge mode, hint: if enable this bit, reg_insert_dumy_line need insert even lines. | 2K/4K |
| `0x75[10:0]` | `dumy_lb_wadr_ini` | 11b | [0,2047] | If H-mirror enable, setting value = HDE -1, else value=0 * | 2K/4K |
| `0x76[3:0]` | `dumy_insert_dumy_line` | 4b | [0,15] | Insert front dummy line number | 2K/4K |
| `0x76[7:4]` | `dumy_vde_exten` | 4b | [0,15] | extension vde signal, 0: no extension, n: extension n-line | 2K/4K |
| `0x76[11:8]` | `dumy_init_rptr` | 4b | [0,15] | initial line Rptr | 2K/4K |
| `0x76[15:12]` | `dumy_init_wptr` | 4b | [0,15] | initial line Wptr | 2K/4K |
| `0x77[4:0]` | `acc_gain_gpo_sel` | 5b | [0,31] | water fall: acc gain gpo select | 2K/4K |
| `0x78[0]` | `4ktcon_mini_path` | 1b | [0,1] | Enable 4K2K output data mux to mini engine | 2K/4K |
| `0x78[1]` | `Change SpatialOD path` | 1b | [0,1] | change to the path through SpatialOD | 2K/4K |
| `0x78[1]` | `od_mode` | 1b | [0,1] | After cell map, data input OD engine (1'b1) or not (1'b0) | 2K/4K |
| `0x78[3]` | `6x2_mode` | 1b | [0,1] | special arrangement for 6x2 case if reg_split_2pair_en = 1 | 2K/4K |
| `0x78[4]` | `split_2pair_en` | 1b | 0: Disable; 1: Enable | Function of splite 2pair. 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x78[5]` | `split_2pair_swap` | 1b | 0: Normal; 1: Swap | Splite 2pair swap. 1'b0 : Normal 1'b1 : Swap | 2K/4K |
| `0x79[0]` | `p2p_crc_en` | 1b | [0,1] | P2P CRC testing enable | 2K/4K |
| `0x79[1]` | `p2p_crc_clr` | 1b | [0,1] | P2P CRC testing clear | 2K/4K |
| `0x79[2]` | `p2p_crc_all_clr` | 1b | [0,1] | P2P CRC clear error flag and CRC result | 2K/4K |
| `0x79[8:4]` | `p2p_crc_ch_sel` | 5b | [0x0,0x1f] | P2P CRC channel select | 2K/4K |
| `0x79[15]` | `p2p_crc_error` | 1b | [0,1] | P2P CRC testing error | 2K/4K |
| `0x7A[15:0]` | `p2p_crc_value` | 16b | [0x0,0xff] | P2P CRC testing result | 2K/4K |
| `0x7B[7:0]` | `repeat_shift_mode_line0` | 8b | [0,255] | Setting front dummy N-line with same reg_shift_mode_line0, for LTD pre-charge function EX. If 8b1111_1110 ==> 1st/2nd line with same shift mode setting (reg_shift_mode_line0) If 8b1111_1100 ==> 1st/2nd/3rd line with same shift mode setting (reg_shift_mode_line0) If 8b1110_0000 ==> 1st/2nd/3rd~6nd line with same shift mode setting (reg_shift_mode_line0) | 2K/4K |
| `0x7C[2:0]` | `shift_mode_line0` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line0 sub-pixel shift mode 3'd0:normal 3'd1:shift 1-sub 3'd2:shift 2-sub 3'd3:shift 3-sub 3'd4:shift 4-sub 3'd5:shift 5-sub 3'd6:shift 6-sub | 2K/4K |
| `0x7C[6:4]` | `shift_mode_line1` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line1 sub-pixel shift mode | 2K/4K |
| `0x7C[10:8]` | `shift_mode_line2` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line2 sub-pixel shift mode | 2K/4K |
| `0x7C[14:12]` | `shift_mode_line3` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line3 sub-pixel shift mode | 2K/4K |
| `0x7D[2:0]` | `shift_mode_line4` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line4 sub-pixel shift mode | 2K/4K |
| `0x7D[6:4]` | `shift_mode_line5` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line5 sub-pixel shift mode | 2K/4K |
| `0x7D[10:8]` | `shift_mode_line6` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line6 sub-pixel shift mode | 2K/4K |
| `0x7D[14:12]` | `shift_mode_line7` | 3b | 0: normal; 1: shift 1-sub; 2: shift 2-sub; 3: shift 3-sub; 4: shift 4-sub; 5: shift 5-sub; 6: shift 6-sub | setting line7 sub-pixel shift mode | 2K/4K |
| `0x7E[15:0]` | `dummy0` | 16b | [0x0,0xFFFF] | dummy register0 | 2K/4K |
| `0x7F[15:0]` | `BOE 28S_4Frame_POL_Period` | 16b | [0x0,0xFFFF] | dummy register to store pol28s toggle period, Period = reg value + 1 | 2K/4K |
| `0x7F[15:0]` | `dummy1` | 16b | [0x0,0xFFFF] | dummy register1 | 2K/4K |
## Bank `0x12441` — TCBK1 (262 fields)

> **Hardware Domain**: P2P/EPI/CEDS protocol engine: `cout_type`, data mapping, inversion/polarity, pattern detection, control-bit muxes (`0x7C`/`0x7D`), and P2P CMD VSync double-buffer (`0x7D[10]`) & latch trigger (`0x7D[9]`).
> **Dump Command**: `echo Dump,0x12441 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[12:0]` | `vmdest` | 13b | [0,8191] | regenerate VMDEST start point | 2K/4K |
| `0x02[12:0]` | `hmdest` | 13b | [0,8191] | regenerate 1st HMDEST start point. | 2K/4K |
| `0x03[12:0]` | `hmdest2` | 13b | [0,8191] | regenerate 2st HMDEST start point. Its setting value should follow the below rule. DRD case: HMDEST2 - HMDEST == htotal/2. TRD case: HMDEST2 - HMDEST == htotal/3. Others: HMDEST2 == HMDEST. | 2K/4K |
| `0x04[12:0]` | `hmdest3` | 13b | [0,8191] | regenerate 3st HMDEST start point. Its setting value should follow the below rule. TRD case: HMDEST3 - HMDEST2 == htotal/3. Others: HMDEST3 == HMDEST. | 2K/4K |
| `0x05[12:0]` | `hmdeact` | 13b | [0,8191] | regenerate HMDE DE width. DRD case: HMDEACT == (Horizontal_display_resolution)/2. TRD case: HMDEACT == (Horizontal_display_resolution)/3. Others: HMDEACT == (Horizontal_display_resolution). | 2K/4K |
| `0x06[7:0]` | `hspre` | 8b | [0,255] | Horizontal sync offset before HMDEST by pixel unit. | 2K/4K |
| `0x07[1:0]` | `lb_byte_swap` | 2b | [0,3] | LB read byte ml swap. (Byte5~Byte0 swap) Bit[0]: for line buffer 0 (L-channel). Bit[1]: for line buffer 1 (R-channel). | 2K/4K |
| `0x07[3:2]` | `lb_bank_swap` | 2b | [0,3] | LB read bank swap. (High-bank (Bit[35:18]) and Low-bank (Bit[17:0]) swap) Bit[0]: for line buffer 0 (L-channel). Bit[1]: for line buffer 1 (R-channel). | 2K/4K |
| `0x07[5]` | `wr_a1` | 1b | [0,1] | LB write cycle add 1 when write finish | 2K/4K |
| `0x07[7:6]` | `rd_inv` | 2b | [0,3] | LB read address reverse enable. | 2K/4K |
| `0x07[11:8]` | `otype_sel` | 4b | [0,15] | Output data type select [0] : Normal - no-LB [1] : 1G output LB [2] : 2G output LB (DRD) [3] : 3G output LB (TRD) | 2K/4K |
| `0x07[14:12]` | `byte_shift` | 3b | [0,7] | LB output data byte shift number | 2K/4K |
| `0x07[15] + 0x6F[15] + 0x6F[14] + 0x6F[13]` | `cout_type` | 4b | [0,15] | Output single/dual mode select. 1: single mode. 0: dual mode. | 2K/4K |
| `0x08[10:0]` | `bank_len` | 11b | [0,2047] | LB read bank offset | 2K/4K |
| `0x09[10:0]` | `raddr_offset` | 11b | [0,2047] | LB read line address offset | 2K/4K |
| `0x0A[8:0]` | `lb_pair_swap_f` | 9b | [0,511] | First bank LB read byte even/odd swap. Bit[0]: for Byte1 and Byte0 swap. Bit[1]: for Byte3 and Byte2 swap. Bit[2]: for Byte5 and Byte4 swap. Bit[8:3]: Reserved. | 2K/4K |
| `0x0B[8:0]` | `lb_pair_swap_s` | 9b | [0,511] | Second bank LB read byte even/odd swap. Bit[0]: for Byte1 and Byte0 swap. Bit[1]: for Byte3 and Byte2 swap. Bit[2]: for Byte5 and Byte4 swap. Bit[8:3]: Reserved. | 2K/4K |
| `0x0C[7:0]` | `lb_gray_level` | 8b | [0,255] | Force line buffer output value in vertical blanking. Only active with LB_GRAY_EN=1. | 2K/4K |
| `0x0C[15]` | `lb_gray_en` | 1b | [0,1] | Enable line buffer control force value which is determined by register LB_GRAY_LEVEL in vertical blanking. | 2K/4K |
| `0x0D[4:0]` | `lb_rd_dly` | 5b | [0,31] | LB read delay to match reg_de_delay | 2K/4K |
| `0x0D[5]` | `hs_mask_inv` | 1b | [0,1] | invert hsync mask | 2K/4K |
| `0x0D[6]` | `hs_mask_en` | 1b | [0,1] | enable hsync mask 1 in 2 | 2K/4K |
| `0x0D[7]` | `mini_type_sel` | 1b | [0,1] | ready frame counter for display. | 2K/4K |
| `0x0D[8]` | `channel_max_3` | 1b | [0,1] | LB read delay to match reg_de_delay | 2K/4K |
| `0x0D[9]` | `lr_swap` | 1b | [0,1] | left/right swap //no used | 2K/4K |
| `0x0D[10]` | `byte_shift_force` | 1b | [0,1] | Force both byte shift in LB write for First and Second bank. Byte shift number is determined by register BYTE_SHIFT. | 2K/4K |
| `0x0D[11]` | `lb_de_blank_en` | 1b | [0,1] | Enable line buffer de toggle in vblanking | 2K/4K |
| `0x0D[15:12]` | `lb_sram_ctrl` | 4b | [0,15] | line buffer sram control //no used | 2K/4K |
| `0x0E[11:0]` | `fifo_de_len` | 12b | [0,4095] | fifo data valid length | 2K/4K |
| `0x0E[15:12]` | `rdy_fcnt` | 4b | [0,15] | ready frame counter for display. | 2K/4K |
| `0x0F[3:0]` | `mini_dm_sel` | 4b | [0,15] | mini-LVDS reset pulse insert delay select | 2K/4K |
| `0x0F[5]` | `rst_on_dest` | 1b | [0,1] | mini-LVDS reset pulse insert delay select. The delay unit is Mini-FIFO clock. Only active with MINI_DM_EN=1. | 2K/4K |
| `0x0F[6]` | `cont_de_sel` | 1b | [0,1] | 1: select continue de as hmde | 2K/4K |
| `0x0F[7]` | `odata_sth_sel` | 1b | [0,1] | Select STH signal for Mini-LVDS reset pulse of ODATA. 0: GPO8. 1: GPO6. | 2K/4K |
| `0x0F[10:8]` | `channel_max` | 3b | [0,7] | Channel number of miniLVDS | 2K/4K |
| `0x0F[11]` | `no_signal_en` | 1b | [0,1] | enable no-signal sram mask | 2K/4K |
| `0x0F[12]` | `mini_dm_en` | 1b | [0,1] | 1: Enable mini-LVDS reset pulse insert delay, use STH to control reset pulse | 2K/4K |
| `0x0F[13]` | `tp_rst_en` | 1b | [0,1] | 1: Using signal TP(SOE) rising edge to reset mini-fifo DE | 2K/4K |
| `0x0F[14]` | `bit_flag` | 1b | 1: 8bit mode; 0: 6bit mode | Mini-LVDS bit flag. 1:8bit mode 0:6bit mode | 2K/4K |
| `0x0F[15]` | `minilvds_en` | 1b | [0,1] | 1: Mini-LVDS enable. | 2K/4K |
| `0x10[11:0]` | `tmini_rst_on` | 12b | [0,4095] | LSB bit of timing tp1(SOE) to reset on | 2K/4K |
| `0x11[0]` | `hcnt_reset_sel` | 1b | [0,1] | TCON h counter reset by 1:vop2_hs 0:tcon_tgen_hs | 2K/4K |
| `0x11[1]` | `vcnt_reset_sel` | 1b | [0,1] | TCON v counter reset by 1:vop2_vs 0:tcon_tgen_vs | 2K/4K |
| `0x11[2]` | `en_fcnt` | 1b | [0,1] | enable frame counter | 2K/4K |
| `0x11[3]` | `drev` | 1b | [0,1] | RSDS output data inverse | 2K/4K |
| `0x11[4]` | `ivmd_en` | 1b | [0,1] | blanking data set enable. | 2K/4K |
| `0x11[5]` | `ivmd` | 1b | [0,1] | blanking data set value. Only active with IVMD_EN=1. | 2K/4K |
| `0x11[6]` | `swap_channel_l` | 1b | [0,1] | miniLVDS L channel swap. (CH5~CH0 --> CH0~CH5) | 2K/4K |
| `0x11[7]` | `swap_channel_r` | 1b | [0,1] | miniLVDS R channel swap. (CH5~CH0 --> CH0~CH5) | 2K/4K |
| `0x11[8]` | `rsds_gck_swap_f` | 1b | [0,1] | swap rsds g and clk for L-channel. | 2K/4K |
| `0x11[9]` | `rsds_gck_swap_s` | 1b | [0,1] | swap rsds g and clk for R-channel. | 2K/4K |
| `0x11[10]` | `pair_swap` | 1b | [0,1] | FIFO Output pair bit swap | 2K/4K |
| `0x11[11]` | `bank_swap` | 1b | [0,1] | FIFO Output LR bank swap | 2K/4K |
| `0x11[12]` | `swap_ml_f` | 1b | [0,1] | FIFO Output ML swap for L-channel. | 2K/4K |
| `0x11[13]` | `swap_ml_s` | 1b | [0,1] | FIFO Output ML swap for R-channel. | 2K/4K |
| `0x11[14]` | `6bit_l` | 1b | [0,1] | Align 6bit ML swap | 2K/4K |
| `0x11[15]` | `6bit_r` | 1b | [0,1] | Align 6bit ML swap | 2K/4K |
| `0x12[2:0]` | `lvd3_chassignl` | 3b | [0,7] | miniLVDS L channel3 data select. 0: Channel 3. 1: Channel 1. 2: Channel 2. 3: Channel 0. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x12[6:4]` | `lvd2_chassignl` | 3b | [0,7] | miniLVDS L channel2 data select. 0: Channel 2. 1: Channel 1. 2: Channel 0. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x12[10:8]` | `lvd1_chassignl` | 3b | [0,7] | miniLVDS L channel1 data select. 0: Channel 1. 1: Channel 0. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x12[14:12]` | `lvd0_chassignl` | 3b | [0,7] | miniLVDS L channel0 data select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x13[6:4]` | `ckdata_assignl` | 3b | [0,7] | miniLVDS L clock/data channel select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x13[10:8]` | `lvd5_chassignl` | 3b | [0,7] | miniLVDS L channel5 data select. 0: Channel 5. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 0. | 2K/4K |
| `0x13[14:12]` | `lvd4_chassignl` | 3b | [0,7] | miniLVDS L channel4 data select. 0: Channel 4. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 0. Others: Channel 5. | 2K/4K |
| `0x14[2:0]` | `lvd3_chassignr` | 3b | [0,7] | miniLVDS R channel3 data select. 0: Channel 3. 1: Channel 1. 2: Channel 2. 3: Channel 0. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x14[6:4]` | `lvd2_chassignr` | 3b | [0,7] | miniLVDS R channel2 data select. 0: Channel 2. 1: Channel 1. 2: Channel 0. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x14[10:8]` | `lvd1_chassignr` | 3b | [0,7] | miniLVDS R channel1 data select. 0: Channel 1. 1: Channel 0. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x14[14:12]` | `lvd0_chassignr` | 3b | [0,7] | miniLVDS R channel0 data select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x15[6:4]` | `ckdata_assignr` | 3b | [0,7] | miniLVDS R clock/data channel select. 0: Channel 0. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 5. | 2K/4K |
| `0x15[10:8]` | `lvd5_chassignr` | 3b | [0,7] | miniLVDS R channel5 data select. 0: Channel 5. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 4. Others: Channel 0. | 2K/4K |
| `0x15[14:12]` | `lvd4_chassignr` | 3b | [0,7] | miniLVDS R channel4 data select. 0: Channel 4. 1: Channel 1. 2: Channel 2. 3: Channel 3. 4: Channel 0. Others: Channel 5. | 2K/4K |
| `0x16[7:4] + 0x16[11:8] + 0x16[15:12]` | `DataMapping1` | 12b | [0,4095] | Source data mapping B channel select for pixel1. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. | 2K/4K |
| `0x17[11:8] + 0x17[15:12] + 0x16[3:0]` | `DataMapping2` | 12b | [0,4095] | Source data mapping B channel select for pixel2. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. | 2K/4K |
| `0x18[3:0] + 0x18[7:4] + 0x18[11:8]` | `DataMapping4` | 12b | [0,4095] | Source data mapping B channel select for pixel4. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. | 2K/4K |
| `0x18[15:12] + 0x17[3:0] + 0x17[7:4]` | `DataMapping3` | 12b | [0,4095] | Source data mapping B channel select for pixel3. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. | 2K/4K |
| `0x19[7:4] + 0x19[11:8] + 0x19[15:12]` | `DataMapping5` | 12b | [0,4095] | Source data mapping B channel select for pixel5. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. | 2K/4K |
| `0x1A[11:8] + 0x1A[15:12] + 0x19[3:0]` | `DataMapping6` | 12b | [0,4095] | Source data mapping B channel select for pixel6. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. | 2K/4K |
| `0x1B[3:0] + 0x1B[7:4] + 0x1B[11:8]` | `DataMapping8` | 12b | [0,4095] | Source data mapping B channel select for pixel8. 1G: 2. 2GM0 (DRD normal): 4. 2GM1 (DRD Bi-Scan): 0. | 2K/4K |
| `0x1B[15:12] + 0x1A[3:0] + 0x1A[7:4]` | `DataMapping7` | 12b | [0,4095] | Source data mapping B channel select for pixel7. 1G: 2. 2GM0 (DRD normal): 5. 2GM1 (DRD Bi-Scan): 1. | 2K/4K |
| `0x1C[6:0]` | `mini_1_bitmap` | 7b | [0,127] | Port1 channel test mode bitmap for mini lvds | 2K/4K |
| `0x1C[13:7]` | `mini_2_bitmap` | 7b | [0,127] | Port2 channel test mode bitmap for mini lvds | 2K/4K |
| `0x1C[14]` | `dsel_swap` | 1b | [0,1] | data select swapping | 2K/4K |
| `0x1C[15]` | `dsel_dmy` | 1b | [0,1] | Data mapping input fifo dummy data insert enable | 2K/4K |
| `0x1D[7:0]` | `dsel_pix` | 8b | [0,255] | G1G2 data frame select control, 8 frame 0:A 1:B | 2K/4K |
| `0x1D[15:8]` | `dsel_dmy_level` | 8b | [0,255] | Data mapping input fifo dummy data insert value | 2K/4K |
| `0x1E[7:0]` | `dummy_line_va` | 8b | [0,255] | dummy line value | 2K/4K |
| `0x1E[9:8]` | `dummy_line_tail` | 2b | [0,3] | dummy line number at tail | 2K/4K |
| `0x1E[11:10]` | `dummy_line_head` | 2b | [0,3] | dummy line number at head | 2K/4K |
| `0x1E[12]` | `ow_dual_val` | 1b | [0,1] | over write dualmode value | 2K/4K |
| `0x1E[13]` | `ow_dual_en` | 1b | [0,1] | over write dualmode enable | 2K/4K |
| `0x1E[14]` | `all_blk_dummy` | 1b | [0,1] | v blank all dummy enable. Please set CONT_DE_SEL=1 before enable this function. | 2K/4K |
| `0x1E[15]` | `dummy_line_en` | 1b | [0,1] | enable dummy line | 2K/4K |
| `0x1F[12:0]` | `vmdeend` | 13b | [0,8191] | delay for timing adjust in v-reset. (unit: Hsync) | 2K/4K |
| `0x1F[14:13]` | `mini_test_data` | 2b | [0,3] | Test mode data for mini lvds | 2K/4K |
| `0x1F[15]` | `mini_test_en` | 1b | [0,1] | Test data mode enable | 2K/4K |
| `0x20[12:0]` | `vcnt_delay` | 13b | [0,8191] | delay for timing adjust in h-reset. (unit: odclk) | 2K/4K |
| `0x20[13]` | `mini_prbs7_2bit_en` | 1b | [0,1] | Prbs7 test mode enable for mini lvds | 2K/4K |
| `0x21[12:0]` | `hcnt_delay` | 13b | [0,8191] | delay for timing adjust in h-reset | 2K/4K |
| `0x22[12:0]` | `vtotal_odd` | 13b | [0,8191] | vtotal value of odd field | 2K/4K |
| `0x23[12:0]` | `vtotal_even` | 13b | [0,8191] | vtotal value of even field | 2K/4K |
| `0x24[12:0]` | `htotal_odd` | 13b | [0,8191] | htotal value of odd field | 2K/4K |
| `0x25[12:0]` | `htotal_even` | 13b | [0,8191] | htotal value of even field | 2K/4K |
| `0x26[12:0]` | `htt` | 13b | [0,8191] | htotal value setting for h blank value auto set | 2K/4K |
| `0x26[13]` | `en_hblk` | 1b | [0,1] | enable hblk to delay GPO | 2K/4K |
| `0x26[14]` | `use_htt_hblk` | 1b | [0,1] | use htt to set h blank value | 2K/4K |
| `0x26[15]` | `use_auto_htt` | 1b | [0,1] | use auto htt to set h blank value | 2K/4K |
| `0x27[3:0]` | `lb_bist_fail` | 4b | [0,15] | line buffer bist fail flag | 2K/4K |
| `0x27[4]` | `sram_usage` | 1b | 0: TCON; 1: MFT | line buffer usage 0:TCON 1:MFT | 2K/4K |
| `0x27[15:8]` | `lb_rd_dummy` | 8b | [0,255] | lb read dummy | 2K/4K |
| `0x28[11:0]` | `2nd_hst` | 12b | [0,4095] | 2nd hst position | 2K/4K |
| `0x28[14:12]` | `bit_ptr_set` | 3b | [0,7] | set fifo read bit pointer | 2K/4K |
| `0x29[11:0]` | `insert_dummy_pt` | 12b | [0,4095] | single pixel insert point | 2K/4K |
| `0x29[13:12]` | `en_dummy_mux` | 2b | [0,3] | enable dummy pixel number | 2K/4K |
| `0x29[15]` | `en_dummy_insert` | 1b | [0,1] | enable dummy pixel insert | 2K/4K |
| `0x2A[11:0]` | `2hact_hst` | 12b | [0,4095] | 2nd hact position | 2K/4K |
| `0x2B[3:0]` | `13th_inv4` | 4b | [0,15] | EPI 13'th INV4 setting | 2K/4K |
| `0x2B[7:4]` | `14th_inv4` | 4b | [0,15] | EPI 14'th INV4 setting | 2K/4K |
| `0x2B[11:8]` | `15th_inv4` | 4b | [0,15] | EPI 15'th INV4 setting | 2K/4K |
| `0x2B[15:12]` | `16th_inv4` | 4b | [0,15] | EPI 16'th INV4 setting | 2K/4K |
| `0x2C[3:0]` | `9th_inv4` | 4b | [0,15] | EPI 9'th INV4 setting | 2K/4K |
| `0x2C[7:4]` | `10th_inv4` | 4b | [0,15] | EPI 10'th INV4 setting | 2K/4K |
| `0x2C[11:8]` | `11th_inv4` | 4b | [0,15] | EPI 11'th INV4 setting | 2K/4K |
| `0x2C[15:12]` | `12th_inv4` | 4b | [0,15] | EPI 12'th INV4 setting | 2K/4K |
| `0x2D[3:0]` | `5th_inv4` | 4b | [0,15] | EPI 5'th INV4 setting | 2K/4K |
| `0x2D[7:4]` | `6th_inv4` | 4b | [0,15] | EPI 6'th INV4 setting | 2K/4K |
| `0x2D[11:8]` | `7th_inv4` | 4b | [0,15] | EPI 7'th INV4 setting | 2K/4K |
| `0x2D[15:12]` | `8th_inv4` | 4b | [0,15] | EPI 8'th INV4 setting | 2K/4K |
| `0x2E[3:0]` | `1st_inv4` | 4b | [0,15] | EPI 1st INV4 setting | 2K/4K |
| `0x2E[7:4]` | `2nd_inv4` | 4b | [0,15] | EPI 2nd INV4 setting | 2K/4K |
| `0x2E[11:8]` | `3rd_inv4` | 4b | [0,15] | EPI 3rd INV4 setting | 2K/4K |
| `0x2E[15:12]` | `4th_inv4` | 4b | [0,15] | EPI 4'th INV4 setting | 2K/4K |
| `0x2F[14]` | `inv4_mode_sel` | 1b | 0: 8H; 1: 16H | INV4 repeat every 8 or 16H (1 : 16H ; 0 : 8H) | 2K/4K |
| `0x2F[15]` | `inv4_en` | 1b | [0,1] | INV4 enable for EPI ctrl | 2K/4K |
| `0x30[10:0]` | `waddr_sst` | 11b | [0,2047] | line buffer write address start | 2K/4K |
| `0x31[10:0]` | `waddr_send` | 11b | [0,2047] | line buffer write address end | 2K/4K |
| `0x33[11:0]` | `scr_num1` | 12b | [0x0,0xFFF] | scramble key number1 | 2K/4K |
| `0x34[11:0]` | `scr_num2` | 12b | [0x0,0xFFF] | scramble key number2 | 2K/4K |
| `0x35[15:0]` | `scr_key_sel` | 16b | [0x0,0xFFFF] | scramble key select, 0: scramble key1 1: scramble key2 | 2K/4K |
| `0x36[15:0] + 0x37[3:0]` | `epi_scr_rst_val_10b` | 20b | [0x0,0xFFFFF] | scramble 10bit rst value | 2K/4K |
| `0x37[6:4]` | `epi_scr_shift_sel` | 3b | [0,7] | scramble key shift {0,1,2} : fist scramble data XOR with 1st key (reg_epi_scr_rst_val_{8,10}b) >2 : fist scramble data XOR with {2nd, 3th} key | 2K/4K |
| `0x37[7]` | `epi_scr_rst_sel` | 1b | 0: hsync (default) ;; 1: vsync | Scramble reset select (0 : hsync (default) ; 1 : vsync) | 2K/4K |
| `0x37[8]` | `epi_scr_en` | 1b | [0,1] | enable for EPI 3G Scramble | 2K/4K |
| `0x37[10]` | `scr_word_flip_in` | 1b | [0,1] | scramble sub-pix word flip (input) | 2K/4K |
| `0x37[11]` | `scr_word_flip_out` | 1b | [0,1] | scramble sub-pix word flip (output) | 2K/4K |
| `0x37[12]` | `scr_bit_reverse_in` | 1b | [0,1] | EPI_3G Scramble input pixel bit reverse [29:0] => [0:29] (default : [29:0]) | 2K/4K |
| `0x37[13]` | `scr_bit_reverse_out` | 1b | [0,1] | EPI_3G Scramble output pixel bit reverse [29:0] => [0:29] (default : [29:0]) | 2K/4K |
| `0x37[14]` | `scr_sel` | 1b | [0,1] | 0:8b/10b LFSR (suggest) 1:24b/20b LFSR | 2K/4K |
| `0x37[15]` | `scr_ltd_mode` | 1b | [0,1] | scramble for LTD mode with two adjusted keys (key1 and key2) for different channel scramble | 2K/4K |
| `0x38[15:0] + 0x39[7:0]` | `epi_scr_rst_val_8b` | 24b | [0x0,0xFFFFFF] | scramble 8bit rst value | 2K/4K |
| `0x3A[7:0]` | `de_delay` | 8b | [0,255] | data valid delay | 2K/4K |
| `0x3A[15:8]` | `lb_rd_dummy2` | 8b | [0,255] | line buffer read insert dummy2 | 2K/4K |
| `0x3B[3:0]` | `epi_cnt_set` | 4b | [0,15] | to set initial value for epi counter | 2K/4K |
| `0x3B[6] + 0x3B[7] + 0x3B[12]` | `epi_pair` | 3b | 0: 8 Pair; 1: 2 Pair; 2: 4 Pair; 7: 6 Pair | epi 2 pair mode | 2K/4K |
| `0x3B[9]` | `epi_8bit` | 1b | [0,1] | epi 8bit mode | 2K/4K |
| `0x3B[10]` | `epi_lock` | 1b | 0: not lock; 1: lock | software epi lock register 0: not lock 1: lock | 2K/4K |
| `0x3B[11]` | `epi_lock_sel` | 1b | [0,1] | epi lock selection 0: from PAD 1: from reg_epi_lock | 2K/4K |
| `0x3B[13]` | `epi_pair_mux` | 1b | [0,1] | channel_max_num is used for epi output | 2K/4K |
| `0x3B[14]` | `epi` | 1b | [0,1] | enable epi interface | 2K/4K |
| `0x3B[15]` | `epi_hs_soe_sel` | 1b | 0: ctrl by GPO; 1: ctrl by hsync | EPI soe src select 0 : ctrl by GPO 1: ctrl by hsync | 2K/4K |
| `0x3C[1:0]` | `epi_low_key` | 2b | [0,3] | epi low key | 2K/4K |
| `0x3C[3:2]` | `epi_high_key` | 2b | [0,3] | epi low key | 2K/4K |
| `0x3C[5:4]` | `mini_order_sel` | 2b | [0,3] | MINIxxx order four Mode select | 2K/4K |
| `0x3C[7:6]` | `mini_order_mode` | 2b | 0: Bypass; 1: MINI238 order; 2: MINI168 order; 3: MINI138 order | 2'd0 : Bypass 2'd1 : MINI238 order 2'd2 : MINI168 order 2'd3 : MINI138 order | 2K/4K |
| `0x3E[6:4]` | `epi_de_dly` | 3b | [0,7] | — | 2K/4K |
| `0x3E[11:8]` | `epi_vld_sel` | 4b | 0: epi_auto_sel; 1: epi_2pair; 3: epi_4pair; 5: epi_6pair, 4k2ktcon (default); 7: epi_8pair; 10: epi_3g_10bit; 11: epi_3g_8bit | 0 : auto sel 1 : epi_2pair 3 : epi_4pair 5: epi_6pair, 4k2ktcon (default) 7 : epi_8pair 10: epi_3g_10bit 11 : epi_3g_8bit | 2K/4K |
| `0x3E[12]` | `ctrl_word_flip` | 1b | [0,1] | flip control word bit direction | 2K/4K |
| `0x3E[15:13]` | `epi_pair_swap` | 3b | [0,7] | epi pair swap | 2K/4K |
| `0x3F[13:0]` | `miniclk_sel` | 14b | [0x0,0x3fff] | select pair number as minilvds clk | 2K/4K |
| `0x3F[15:14]` | `miniclk_phase` | 2b | [0,3] | minilvds clock phase sel : 01 or 10 | 2K/4K |
| `0x45[15:0]` | `odata_dummy0` | 16b | [0x0,0xFFFF] | dummy registers | 2K/4K |
| `0x46[15:0]` | `odata_dummy1` | 16b | [0x0,0xFFFF] | dummy registers | 2K/4K |
| `0x47[7:0]` | `dummy_code3` | 8b | [0,255] | dummy code3 | 2K/4K |
| `0x47[15:8]` | `dummy_code2` | 8b | [0,255] | dummy code2 | 2K/4K |
| `0x48[15:8]` | `dummy_code5` | 8b | [0,255] | dummy code5 | 2K/4K |
| `0x49[9:0]` | `tcon_vb_r` | 10b | [0,1023] | CMPI/ISP VB data : colosr R | 2K/4K |
| `0x49[15]` | `cmpi_vfde_mask` | 1b | [0,1] | 0 : CMPI VBK data process with data 1 : VBK data set by {reg_tcon_vb_r,g,b} directly | 2K/4K |
| `0x4A[9:0]` | `tcon_vb_g` | 10b | [0,1023] | CMPI/ISP VB data : colosr G | 2K/4K |
| `0x4B[9:0]` | `tcon_vb_b` | 10b | [0,1023] | CMPI/ISP VB data : colosr B | 2K/4K |
| `0x4C[15:0]` | `epi_ch_pat_det` | 16b | [0x0,0xFFFF] | Per channel pattern detection enable | 2K/4K |
| `0x4D[15:0]` | `epi_pat_det_bitmap` | 16b | [0x0,0xFFFF] | Pattern detection enable bitmap 15 : EPI_pat_det : 3W3B 14 : EPI_pat_det : 2S2C_odd 13 : EPI_pat_det : 2S2C_even 12 : EPI_pat_det : 1S1C 11 : EPI_pat_det : 0S0C 10 : EPI_pat_det : 2P2Q 9 : EPI_pat_det : 1P1Q 8 : EPI_pat_det : 0P0Q 7 : SiW_pat_det : pat_det_siw_win7 6 : SiW_pat_det : pat_det_siw_win6 5 : SiW_pat_det : pat_det_siw_win5 4 : SiW_pat_det : pat_det_siw_win4 3 : SiW_pat_det : pat_det_siw_win3 2 : SiW_pat_det : pat_det_siw_win2 1 : SiW_pat_det : pat_det_siw_win1 0 : SiW_pat_det : pat_det_siw_win0 | 2K/4K |
| `0x4F[0]` | `pat_det_h2dot_val` | 1b | [0,1] | H2Dot value for HW mode | 2K/4K |
| `0x55[0]` | `post_rb_swap` | 1b | [0,1] | post RB_swap for 4KTCON output | 2K/4K |
| `0x56[15:0] + 0x57[7:0]` | `p2p_ch_cken_bitmap` | 24b | [0x0,0xFFFFFF] | EPI P2P per channel clock enable bitmap | 2K/4K |
| `0x5D[15:0] + 0x5E[13:0]` | `epi_test_data` | 30b | [0x0,0x3FFFFFFF] | EPI test data value | 2K/4K |
| `0x5E[14]` | `epi_test_en` | 1b | [0,1] | EPI test mode enable | 2K/4K |
| `0x5E[15]` | `epi_prbs7_en` | 1b | [0,1] | EPI PRBS7 enable | 2K/4K |
| `0x68[12:0]` | `epi_vtt_num` | 13b | [0,8191] | mask the hsync in vfde_active region when reg_epi_hs_soe_sel = 1 (Substitute hsync for SOE) Vtt Size, default = 2160 | 2K/4K |
| `0x68[15]` | `epi_org_vfde_regen` | 1b | [0,1] | 0 : Old VFDE_flag regen mode by setting reg_epi_vtt_num (should eq to VDE num) 1 : New VFDE_flag regen mode by setting reg_epi_vtt_num (can larger than real VDE_num) | 2K/4K |
| `0x69[10:0]` | `bank_len2` | 11b | [0,2047] | LB read bank offset2 | 2K/4K |
| `0x6A[10:0]` | `bank_len3` | 11b | [0,2047] | LB read bank offset3 | 2K/4K |
| `0x6B[10:0]` | `bank_len4` | 11b | [0,2047] | LB read bank offset4 | 2K/4K |
| `0x6C[10:0]` | `bank_len5` | 11b | [0,2047] | LB read bank offset5 | 2K/4K |
| `0x6D[10:0]` | `bank_len6` | 11b | [0,2047] | LB read bank offset6 | 2K/4K |
| `0x6E[10:0]` | `bank_len7` | 11b | [0,2047] | LB read bank offset7 | 2K/4K |
| `0x70[7:0]` | `mini_rst_en` | 8b | [0,255] | enable minilvds reset enable on pairs | 2K/4K |
| `0x71[11:0]` | `mlt_on` | 12b | [0,4095] | mlt on timing | 2K/4K |
| `0x71[15:12]` | `mlt_off` | 4b | [0,15] | mlt length | 2K/4K |
| `0x72[13:12]` | `cs_en` | 2b | [0,3] | enable cs on data pair 3 or 4 bit0: on pair3 bit1: on pair4 | 2K/4K |
| `0x72[14]` | `pol_en` | 1b | [0,1] | enable pol on data pair 2 | 2K/4K |
| `0x72[15]` | `mlt_en` | 1b | [0,1] | enable mlt on data pair 1 | 2K/4K |
| `0x73[0]` | `ctr_sw_mode` | 1b | [0,1] | Enable for every CTRST/CTR1/CTR2/CTR3 type sel | 2K/4K |
| `0x73[1]` | `epi_line_base_disable` | 1b | 0: Line base event (HDE rising); 1: OLD mode | 0: Line base event (HDE rising) 1: OLD mode | 2K/4K |
| `0x73[2]` | `ctrl2_soe_swap_en` | 1b | 1: in-direct {cmd2, cmd5, cmd6, cmd7} for 4H repeat; 0: Not repeat | Enable of CTR2[17:0] 4H repeat 1 : in-direct {cmd2, cmd5, cmd6, cmd7} for 4H repeat 0 : Not repeat | 2K/4K |
| `0x73[3]` | `ctrl1_soe_swap_en` | 1b | 1: in-direct {cmd1, cmd5, cmd6, cmd7} for 4H repeat; 0: Not repeat | Enable of CTR1[17:0] 4H repeat 1 : in-direct {cmd1, cmd5, cmd6, cmd7} for 4H repeat 0 : Not repeat | 2K/4K |
| `0x73[7:4]` | `epi_spec_sel` | 4b | 0: EPI_8bit; 1: EPI_10bit; 2: EPI_3G_8bit; 3: EPI_3G_10bit; 4: EPI_3G_V17_NON_DRD_8bit; 5: EPI_3G_V17_DRD_8bit; 6: EPI_2.1G_V17_10bit_60Hz; 7: EPI_2.1G_V17_10bit_120Hz; 8: CEDS | 0 : EPI_8bit 1 : EPI_10bit 2 : EPI_3G_8bit 3 : EPI_3G_10bit 4 : EPI_3G_V17_NON_DRD_8bit 5 : EPI_3G_V17_DRD_8bit 6 : EPI_2.1G_V17_10bit_60Hz 7 : EPI_2.1G_V17_10bit_120Hz 8 : CEDS | 2K/4K |
| `0x73[8]` | `ctrl_line_tog` | 1b | 1: enable; 0: disable | EPI V17 som ctrl bit should change H/L every 1H 1 : enable 0 : disable | 2K/4K |
| `0x73[9]` | `ctr_to_data` | 1b | 1: CTRL -> DATA; 0: CTRL -> PRE2 | 1 : CTRL -> DATA 0 : CTRL -> PRE2 | 2K/4K |
| `0x73[10]` | `ctr3_en` | 1b | 1: CTR2 -> CTR3; 0: CTR2 -> PRE2 | 1 : CTR2 -> CTR3 0 : CTR2 -> PRE2 | 2K/4K |
| `0x73[11]` | `ctr_st_en` | 1b | 1: PRE1 -> CTR_ST; 0: PRE1 -> CTR1 | 1 : PRE1 -> CTR_ST 0 : PRE1 -> CTR1 | 2K/4K |
| `0x73[12]` | `sw_ctrl_sel` | 1b | 1: Ctrl {ctr_st_en, ctr3_en, ctrl_to_data, ctrl_line_tog_en} by RIU; 0: Ctrl {ctr_st_en, ctr3_en, ctrl_to_data, ctrl_line_tog_en} by HW | 1 : Ctrl {ctr_st_en, ctr3_en, ctrl_to_data, ctrl_line_tog_en} by RIU 0 : Ctrl {ctr_st_en, ctr3_en, ctrl_to_data, ctrl_line_tog_en} by HW | 2K/4K |
| `0x73[14]` | `epi_scr_en_dly1h` | 1b | [0,1] | EPI SCR_EN dly 1 line enable | 2K/4K |
| `0x73[15]` | `epi_scr_rst_dly1h` | 1b | [0,1] | EPI SCR_RST dly 1 line enable | 2K/4K |
| `0x74[3:0]` | `ctr3_sel` | 4b | [0,15] | reg_ctr_sw_mode = 1 : every bit-map of CTR3 can be chosen reg_ctr_sw_mode = 0 : CTR3 with spec | 2K/4K |
| `0x74[7:4]` | `ctr2_sel` | 4b | [0,15] | reg_ctr_sw_mode = 1 : every bit-map of CTR2 can be chosen reg_ctr_sw_mode = 0 : CTR2 with spec | 2K/4K |
| `0x74[11:8]` | `ctr1_sel` | 4b | [0,15] | reg_ctr_sw_mode = 1 : every bit-map of CTR1 can be chosen reg_ctr_sw_mode = 0 : CTR1 with spec | 2K/4K |
| `0x74[15:12]` | `ctrst_sel` | 4b | [0,15] | reg_ctr_sw_mode = 1 : every bit-map of CTRST can be chosen reg_ctr_sw_mode = 0 : CTRST with spec | 2K/4K |
| `0x75[7:6]` | `yb_ctrl3_5to0_sel` | 2b | 0: CTR3[5:0]; 1: 1/2/4/8 line toggle XOR CTR3[5:0]; 2: reg_yellow_box_pol_inv XOR pol(GPO) | EPI V17 CTRL3[5:0] yellow_box sel 0 : CTR3[5:0] 1 : 1/2/4/8 line toggle XOR CTR3[5:0] 2 : reg_yellow_box_pol_inv XOR pol(GPO) | 2K/4K |
| `0x75[9:8]` | `yb_ctrl1_23to18_sel` | 2b | 0: CTR1[23:18]; 1: 1/2/4/8 line toggle XOR CTR1[23:18]; 2: reg_yellow_box_pol_inv XOR pol(GPO) | EPI V17 CTRL1[23:18] yellow_box sel 0 : CTR1[23:18] 1 : 1/2/4/8 line toggle XOR CTR1[23:18] 2 : reg_yellow_box_pol_inv XOR pol(GPO) | 2K/4K |
| `0x75[11:10]` | `yb_ctrl1_16to12_sel` | 2b | 0: INV4; 1: 1/2/4/8 line toggle XOR INV4; 2: reg_yellow_box_pol_inv XOR pol(GPO); 3: reg_yellow_box_pol_inv XOR pol(GPO) XOR INV4 | EPI V17 CTRL1[16:12] yellow_box sel 0 : INV4 1 : 1/2/4/8 line toggle XOR INV4 2 : reg_yellow_box_pol_inv XOR pol(GPO) 3 : reg_yellow_box_pol_inv XOR pol(GPO) XOR INV4 | 2K/4K |
| `0x75[13]` | `yellow_box_pol_inv` | 1b | [0,1] | EPI V17 CTRL yellow_box shoulde change H/L like pol When reg_ctrlX_MtoN_sel = 2, this bit can inv POL in some CTRL bit | 2K/4K |
| `0x75[15:14]` | `n_line_tog_sel` | 2b | 0: change every 1 Line; 1: change every 2 Line; 2: change every 4 Line | EPI V17 some CTRL should change H/L every Line 0 : change every 1 Line 1 : change every 2 Line 2 : change every 4 Line | 2K/4K |
| `0x76[3:0]` | `clk_scr_lfsr_rst_bitmap` | 4b | [0,15] | EPI H(V)BP clk scramble LFSR reset enable 0 : EPI LOCK rising rst (defult : on) 1 : HDE_end rst (default : on) 2 : Vsync_pos rst 3 : RIU ctr rst | 2K/4K |
| `0x76[4]` | `clk_scr_lfsr_proc` | 1b | [0,1] | RIU ctr H(V)BP clk scramble LFSR reset when reg_clk_scr_lfsr_rst_bitmap[3]=1 0 -> 1 -> 0 | 2K/4K |
| `0x76[5]` | `clk_edge_scr_en` | 1b | [0,1] | EPI delimiter (high key & low key) follow MSB data 0 : delimiter set by RIU 1 : HW clk edge scramble | 2K/4K |
| `0x76[6]` | `clk_scr_en` | 1b | [0,1] | EPI clk scramble H(V)BP enable 0 : clk_training pattern 1 : H(V)BP clk scramble pattern | 2K/4K |
| `0x76[7]` | `hs_sync_lock` | 1b | [0,1] | CLK_edge apply after (reg_clk_edge_dly_line + 1)H after 1 : real hs (not fake hs) synced EPI lock 0 : EPI lock | 2K/4K |
| `0x76[11:8]` | `clk_scr_fsm_rst_bitmap` | 4b | [0,15] | EPI H(V)BP clk scramble FSM reset enable 0 : EPI LOCK rising rst (defult : on) 1 : HDE_end rst (default : on) 2 : Vsync_pos rst 3 : RIU ctr rst | 2K/4K |
| `0x76[12]` | `clk_scr_fsm_proc` | 1b | [0,1] | RIU ctr H(V)BP clk scramble FSM reset when reg_clk_scr_fsm_rst_bitmap[3]=1 0 -> 1 -> 0 | 2K/4K |
| `0x76[13]` | `clk_edge_scr_type` | 1b | [0,1] | CLK_EDGE_SCR 0 : High_key = {~MSB_bit, ~MSB_bit}; EPI/CEDS default case 1 : High_key = { MSB_bit, MSB_bit} | 2K/4K |
| `0x77[4]` | `to_dats_force_low` | 1b | [0,1] | EPI High_key force low (in PRE2 final pixel)when PRE2 to DATS | 2K/4K |
| `0x77[5]` | `to_ctrl_force_low` | 1b | [0,1] | EPI High_key force low (in PRE1 final pixel)when PRE1 to CTRL | 2K/4K |
| `0x77[6]` | `to_data_force_high` | 1b | [0,1] | EPI Low_key force high (in DATA start pixel) when CTRL to DATA | 2K/4K |
| `0x77[7]` | `to_training_force_low` | 1b | [0,1] | EPI High_key force low (in DATA final pixel) when DATA to PRE1 | 2K/4K |
| `0x77[15:8]` | `clk_edge_dly_line` | 8b | [0,255] | clk_edge apply after reg_clk_edge_dly_line H after EPI lock default : 1H after EPI lock | 2K/4K |
| `0x78[15:0]` | `reg_pol_inv` | 16b | [0x0,0xFFFF] | CH-N POL inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x79[15:0]` | `reg_pol2_inv` | 16b | [0x0,0xFFFF] | CH-N POL2 inv by setting reg_pol2_inv[N]=1 | 2K/4K |
| `0x7A[0]` | `pol2_sel` | 1b | [0,1] | 1 : EPI POL2 = GPO_POL or Master_IN_GPO_POL(2chip must use this) 0 : EPI POL2 = GPO_POL2 | 2K/4K |
| `0x7C[15]` | `ctrl3_21_sel` | 1b | 1: TP_CONTROL by GPO (CEDS Y23); 0: ctrl by RIU.CTRL3[21] | EPI CTRL3[21] select 1 : TP_CONTROL by GPO (CEDS Y23) 0 : ctrl by RIU.CTRL3[21] | 2K/4K |
| `0x7D[0]` | `ctrl1_23_sel` | 1b | 1: VBP_Start by GPO (EPI V19); 0: ctrl by RIU.CTRL1[23] | EPI CTRL1[23] select 1 : VBP_Start by GPO (EPI V19) 0 : ctrl by RIU.CTRL1[23] | 2K/4K |
| `0x7D[1]` | `ctrl1_21to20_sel` | 1b | 1: {A10.2(LSB), A10.1 (MSB)} (EPI V20); 0: ctrl by RIU.CTRL1[21:20] | EPI CTRL1[21:20] select 1 : {A10.2(LSB), A10.1 (MSB)} (EPI V20) 0 : ctrl by RIU.CTRL1[21:20] | 2K/4K |
| `0x7D[2]` | `trd_2ch_modify_en` | 1b | [0,1] | TRD 2ch modify enable | 2K/4K |
| `0x7D[3]` | `switch_soe_on` | 1b | 1: Enable; 0: Disable | EPI's SOE change by even/odd line enable. 1'b0 : Disable 1'b1 : Enable | 2K/4K |
| `0x7D[4]` | `ctrl3_16to14_sel` | 1b | 1: ctrl by reg_scr_en; 0: ctrl by RIU.CTRL3[16:14] | EPI CTRL3[16:14] SCR_EN select 1 : ctrl by reg_scr_en 0 : ctrl by RIU.CTRL3[16:14] | 2K/4K |
| `0x7D[5]` | `ctrl3_19to17_sel` | 1b | 1: SCR_RST HW mode; 0: ctrl by RIU.CTRL3[19:17] | EPI CTRL3[19:17] select 1 : SCR_RST HW mode 0 : ctrl by RIU.CTRL3[19:17] | 2K/4K |
| `0x7D[6]` | `ctrl1_11_sel` | 1b | 1: H2Dot HW mode (for EPI); 0: ctrl by RIU.CTRL1[11] | EPI CTRL1[11] select 1 : H2Dot HW mode (for EPI) 0 : ctrl by RIU.CTRL1[11] | 2K/4K |
| `0x7D[7]` | `ctrl1_14_sel` | 1b | 1: H2POL HW mode (for CEDS); 0: ctrl by RIU.CTRL1[14] | EPI CTRL1[14] select 1 : H2POL HW mode (for CEDS) 0 : ctrl by RIU.CTRL1[14] | 2K/4K |
| `0x7D[8]` | `ctrl2_2_sel` | 1b | 1: H2Dot HW mode (for EPI); 0: ctrl by RIU.CTRL2[2] | EPI CTRL2[2] select 1 : H2Dot HW mode (for EPI) 0 : ctrl by RIU.CTRL2[2] | 2K/4K |
| `0x7D[9]` | `cmd_sw_para_update` | 1b | 1: enable; 0: disable | This bit to enable parameter update only useful for CEDS : CTRL1[8], CTRL1[17], CTRL2[17:0] | 2K/4K |
| `0x7D[10]` | `cmd_vdb_en` | 1b | 1: enable; 0: disable | Enable of CMD double buffer by Vsync only useful for CEDS : CTRL1[8], CTRL1[17], CTRL2[17:0] | 2K/4K |
| `0x7D[11]` | `ctrl1_13_sel` | 1b | 1: H2POL HW mode (for CEDS); 0: ctrl by RIU.CTRL1[13] | EPI CTRL1[13] select 1 : H2POL HW mode (for CEDS) 0 : ctrl by RIU.CTRL1[13] | 2K/4K |
| `0x7D[12]` | `ctrl2_scr_en_sel` | 1b | 1: ctrl by RIU.CTRL2 (ref EPI_ctrl for bitmap); 0: ctrl by reg_scr_en | EPI CTRL2 SCR_EN select 1 : ctrl by RIU.CTRL2 (ref EPI_ctrl for bitmap) 0 : ctrl by reg_scr_en | 2K/4K |
| `0x7D[13]` | `ctrl2_scr_rst_sel` | 1b | 1: ctrl by RIU.CTRL2 (ref EPI_ctrl for bitmap); 0: SCR_RST HW mode | EPI CTRL2 SCR_RST select 1 : ctrl by RIU.CTRL2 (ref EPI_ctrl for bitmap) 0 : SCR_RST HW mode | 2K/4K |
| `0x7D[14]` | `ctrst_5to0_sel` | 1b | 1: ctrl by RIU.CTRST[5:0]; 0: HW fix value | EPI CTRL_ST select 1 : ctrl by RIU.CTRST[5:0] 0 : HW fix value | 2K/4K |
| `0x7D[15]` | `datast_5to0_sel` | 1b | 1: ctrl by RIU.DATAST[5:0]; 0: HW fix value | EPI DATA_ST select 1 : ctrl by RIU.DATAST[5:0] 0 : HW fix value | 2K/4K |
| `0x7E[0]` | `30bto20b_mode` | 1b | [0,1] | enable EPI/CMPI-10bit case1 protocol | 2K/4K |
| `0x7E[1]` | `30bto20b_ptr_rst` | 1b | [0,1] | EPI/CMPI-10bit mode, 30b -> 20b fifo pointer reset | 2K/4K |
| `0x7E[3:2]` | `30bto20b_wptr_ini` | 2b | [0,3] | EPI/CMPI-10bit mode, 30b -> 20b fifo wptr reset value | 2K/4K |
| `0x7E[6:4]` | `30bto20b_rptr_ini` | 3b | [0,7] | EPI/CMPI-10bit mode, 30b -> 20b fifo rptr reset value | 2K/4K |
| `0x7E[7]` | `transfer_20b_swap` | 1b | [0,1] | transfered 20bit swap | 2K/4K |
| `0x7E[15:8]` | `30bto20b_bitmap_ini` | 8b | [0,255] | setting read event bit mapping | 2K/4K |
| `0x7F[3:0]` | `30bto20b_bitmap_sel` | 4b | [0,15] | setting read event bit mapping shift bit | 2K/4K |
| `0x7F[15:8]` | `30bto20b_bitmap_ini_ext` | 8b | [0,255] | setting read event bit mapping extend bit | 2K/4K |
## Bank `0x12442` — TCBK2 (465 fields)

> **Hardware Domain**: CMPI / CSPI / CHPI / USI-T / iSP packetizer: enable flags, 8-bit/10-bit packing, lock-init, VSync-init, command counts, control/data delimiters, and POL/BAC/EOL framing.
> **Dump Command**: `echo Dump,0x12442 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[0]` | `cmpi_en` | 1b | [0,1] | enable cmpi | 2K/4K |
| `0x01[0]` | `vdeb_p2p_sel` | 1b | 0: vde_bk ctrl by SW; 1: gpo1 | vde_bk sel (0: vde_bk ctrl by SW ; 1: gpo1) | 2K/4K |
| `0x01[15:0]` | `cdr_force_md_15~00` | 16b | [0x0,0xFFFF] | 1 : CDR force mode 0 : ORG CDR pattern | 2K/4K |
| `0x01[1]` | `cmpi_lock_sel` | 1b | [0,1] | sel of lock src (1 : reg_cmpi_lock) | 2K/4K |
| `0x01[1]` | `vdeb_p2p_sel2` | 1b | [0,1] | inv for reg_vdeb_p2p_sel | 2K/4K |
| `0x01[2]` | `cmpi_lock` | 1b | [0,1] | sw triger cmpi lock | 2K/4K |
| `0x01[2]` | `vbkpol_p2p_sel` | 1b | 0: vbk_bkpol ctr by SW; 1: gop2 | vde_set sel (0:vde_set ctr by SW ; 1 : gop2) | 2K/4K |
| `0x01[3]` | `cmpi_vs_init_en` | 1b | [0,1] | enable for Vsync reset CDR start packet | 2K/4K |
| `0x01[3]` | `isp_lock_sel` | 1b | 0: reg_isp_lock_sw; 1: from PAD | isp lock sel (1 : from PAD ; 0 : reg_isp_lock_sw) | 2K/4K |
| `0x01[4]` | `cmpi_vs_init_value` | 1b | [0,1] | Vsync reset CDR start packet (0: odd ; 1: even) if reg_cmpi_vs_init_en = 1 | 2K/4K |
| `0x01[4]` | `isp_lock_sw` | 1b | [0,1] | isp lock control by SW | 2K/4K |
| `0x01[5]` | `cmpi_lock_init_en` | 1b | [0,1] | enable for CMPI lock CDR start packet | 2K/4K |
| `0x01[15:5]` | `dummy_1_15_5` | 11b | [0,2047] | dummy register | 2K/4K |
| `0x01[6]` | `cmpi_lock_init_value` | 1b | [0,1] | CMPI lock CDR start packet (0: odd ; 1: even) if reg_cmpi_lock_init_en = 1 | 2K/4K |
| `0x01[7]` | `cmpi_pgam_flip` | 1b | [0,1] | word flip for PST & PEND packet | 2K/4K |
| `0x01[8]` | `hsync_ld_sel` | 1b | 0: ld; 1: hsync | Select for src to CMD state (1: hsync; 0: ld) | 2K/4K |
| `0x01[9]` | `cmpi_8bit_en` | 1b | 0: 10bit; 1: 8bit | CMPI (0 : 10bit ; 1: 8bit) mode | 2K/4K |
| `0x01[10]` | `pgama_sw_req` | 1b | [0,1] | SW trigger pgama req | 2K/4K |
| `0x01[14:11]` | `dummy_1_14_11` | 4b | [0,15] | dummy register | 2K/4K |
| `0x01[15]` | `cmpi_force_test_pat` | 1b | [0,1] | force cmpi test pattern | 2K/4K |
| `0x02[2:0]` | `CMPI_CTRL_DELIMITER` | 3b | [0,7] | CMPI CMD delimiter | 2K/4K |
| `0x02[15:0] + 0x03[13:0]` | `cdr0_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x02[15:0]` | `dummy_2_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x02[5:3]` | `CMPI_Data_DELIMITER` | 3b | [0,7] | CMPI CMD delimiter | 2K/4K |
| `0x02[8:6]` | `CMPI_CMD_NUM` | 3b | [0,7] | CMPI command packet number (3'd1~3'd6) Ex1: set 2(default) for 8bit mode 2 command packets Ex2: set 3 for 10bit mode 3 command packets | 2K/4K |
| `0x02[15:9]` | `dummy_2_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x03[8:0]` | `dummy_3_8_0` | 9b | [0,511] | dummy register | 2K/4K |
| `0x03[9:0]` | `vb_S123_num` | 10b | [0,1023] | Type1: 1 Type2: 0 Type3: 1 | 2K/4K |
| `0x03[9]` | `isp_10bit` | 1b | [0,1] | ISP FIFO deepth sel 1 : 4 LEVEL (old mode) 0 : 8 LEVEL | 2K/4K |
| `0x03[10]` | `ISP_BIT_SEL` | 1b | 0: 8bit; 1: 10bit | 1 : ISP_10bit 0 : ISP_8bit | 2K/4K |
| `0x03[15:10]` | `dummy_3_15_10` | 6b | [0,63] | dummy register | 2K/4K |
| `0x03[15:11]` | `dummy_3_15_11` | 5b | [0,31] | dummy register | 2K/4K |
| `0x03[15:14]` | `dummy_3_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x04[9:0]` | `vb_S1_num` | 10b | [0,1023] | Type1: 3 Type2: 0 Type3: 3 | 2K/4K |
| `0x04[12:0]` | `vdebst` | 13b | [0,8191] | start point for vde_bk when reg_vdeb_p2p_sel = 0 the start point of vde_bk should same as vde_set | 2K/4K |
| `0x04[15:0] + 0x05[13:0]` | `cdr1_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x04[15:10]` | `dummy_4_15_10` | 6b | [0,63] | dummy register | 2K/4K |
| `0x04[15:13]` | `dummy_4_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x05[9:0]` | `vb_s1_pg_num` | 10b | [0,1023] | Type1: 3 Type2: 3 Type3: 1 | 2K/4K |
| `0x05[12:0]` | `vdebend` | 13b | [0,8191] | end point for vde_bk when reg_vdeb_p2p_sel = 0 vde_bk pulse should longer than vde_set | 2K/4K |
| `0x05[14:10]` | `dummy_5_14_10` | 5b | [0x0,0x1F] | dummy register | 2K/4K |
| `0x05[15:13]` | `dummy_5_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x05[15:14]` | `dummy_5_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x05[15]` | `post_s1_en` | 1b | 0: Disable; 1: Enable | Type1: 0 Type2: 0 Type3: 1 | 2K/4K |
| `0x06[12:0]` | `post_s1_sel` | 13b | [0x0,0x1FFF] | Type1: 0 Type2: 0 Type3: Vbp-4 | 2K/4K |
| `0x06[12:0]` | `vbkpolst` | 13b | [0,8191] | start point for vde_set when reg_vdes_p2p_sel = 0 vde_set control ED location in V-blk for BAC=>BKPOL ouput configuration | 2K/4K |
| `0x06[15:0] + 0x07[13:0]` | `cdr2_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x06[15:13]` | `dummy_6_15_13` | 3b | [0x0,0x7] | dummy register | 2K/4K |
| `0x07[12:0]` | `vbkpolend` | 13b | [0,8191] | end point for vde_set when reg_vdes_p2p_sel = 0 vde_set control ED location in V-blk for BAC=>BKPOL ouput configuration | 2K/4K |
| `0x07[15:0]` | `dummy_7_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x07[15:13]` | `dummy_7_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x07[15:14]` | `dummy_7_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x08[12:0]` | `hsst_tmp` | 13b | [0,8191] | pixel situation point for vde_set & vde_bk | 2K/4K |
| `0x08[15:0] + 0x09[13:0]` | `cdr3_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x08[15:0] + 0x09[7:0]` | `vb_pdata_0` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 0 | 2K/4K |
| `0x08[13]` | `isp_engine_en` | 1b | [0,1] | Enable ISP engine for pre-process | 2K/4K |
| `0x08[15:14]` | `dummy_8_15_14` | 2b | [0,3] | dummy register | 2K/4K |
| `0x09[0]` | `isp_test_rgb_en` | 1b | [0,1] | Enable test RGB mode | 2K/4K |
| `0x09[1]` | `isp_vb_send_dummy_rgb` | 1b | [0,1] | Enable V-blanking send dummy RGB | 2K/4K |
| `0x09[2]` | `isp_dbg_sel` | 1b | [0,1] | sel for ISP debug (0: ISP ctrl dbg ; 1 : ISP pre-process dbg) | 2K/4K |
| `0x09[3]` | `init_clkv2` | 1b | [0,1] | init value of clkv2 for de_rp | 2K/4K |
| `0x09[4]` | `isp_en` | 1b | [0,1] | ISP enable from IDLE to BK state | 2K/4K |
| `0x09[15:5]` | `dummy_9_15_5` | 11b | [0,2047] | dummy register | 2K/4K |
| `0x09[15:8] + 0x0A[15:0]` | `vb_pdata_1` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 1 | 2K/4K |
| `0x09[15:14]` | `dummy_9_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x0A[0]` | `dummy_a_0` | 1b | [0,1] | dummy register | 2K/4K |
| `0x0A[15:0] + 0x0B[13:0]` | `cdr4_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x0A[1]` | `cspi_8b9b_v0p6` | 1b | 0: ORG 8b9b encode; 1: CSPI V0.6 8b9b encode | 0 : ORG 8b9b encode 1 : CSPI V0.6 8b9b encode | 2K/4K |
| `0x0A[2]` | `isp_v3p2_packer` | 1b | 0: ISP packer before V3.2; 1: ISP packer after V3.2 | 0 : ISP packer before V3.2 1 : ISP packer after V3.2 | 2K/4K |
| `0x0A[3]` | `set_aft_lock_line` | 1b | 0: de_rp; 1: de_fp Line re-download | when reg_set_aft_lock_sel = 0 : (0 : de_rp ; 1 : de_fp Line re-download) | 2K/4K |
| `0x0A[4]` | `ISPpairmode_SEL` | 1b | 0: single pair; 1: dual pair | output pair mode sel (0 : single pair ; 1: dual pair) | 2K/4K |
| `0x0A[5]` | `sd_lock_type` | 1b | 0: TYPE1; 1: TYPE2 | SD CDR selection (0: TYPE1 ; 1: TYPE2) | 2K/4K |
| `0x0A[6]` | `ISP_TX_Display` | 1b | 0: open; 1: close | enable for ISP tx display (1: close ; 0:open) | 2K/4K |
| `0x0A[7]` | `set_aft_lock_en` | 1b | [0,1] | SD settings re-download enable ctrl when SD from unlock to lock | 2K/4K |
| `0x0A[8]` | `set_aft_lock_sel` | 1b | 0: Line; 1: Frame | download setting procedure sel when SD from unlock to lock (0: Line ; 1 : Frame) re-download | 2K/4K |
| `0x0A[9]` | `set_line_sel` | 1b | [0,1] | 1 : go to BK stage after source driver set 0 : go to DATA state after source driver set | 2K/4K |
| `0x0A[10]` | `bypass_sdlock_en` | 1b | [0,1] | Ignore SDLOCK signal after power on | 2K/4K |
| `0x0A[11]` | `scr_en` | 1b | [0,1] | ISP scramble enable | 2K/4K |
| `0x0A[12]` | `scr_sel` | 1b | 0: pixel; 1: package | scr select (0: pixel ; 1: package) unit | 2K/4K |
| `0x0A[13]` | `8b9b_sel` | 1b | 0: TYPE2; 1: TYPE2 => TYPE1 | ISP 8b9b encoder type selecttion 0 : TYPE2 1 : TYPE2 => TYPE1 | 2K/4K |
| `0x0A[14]` | `p2p_por_sel` | 1b | 0: clk align lock_por; 1: hsync align | (1 : hsync align ; 0 : clk align lock_por) after ISP lock , where lock_por decide the source check for lock | 2K/4K |
| `0x0A[15]` | `scr_type` | 1b | 0: type 1; 1: type 2 | scr type select (0: type 1 ; 1: type 2) unit | 2K/4K |
| `0x0B[9:0]` | `vb_sd_set_frm` | 10b | [0,1023] | (reg_vb_sd_set_frm + 1) frames to implement SD setting re-download | 2K/4K |
| `0x0B[15:0] + 0x0C[7:0]` | `vb_pdata_2` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 2 | 2K/4K |
| `0x0B[10]` | `vb_sd_set_en` | 1b | [0,1] | SD settings re-download in V-blk enable ctrl | 2K/4K |
| `0x0B[11]` | `vb_sd_set_sel` | 1b | [0,1] | Enable the ed in de_rp in V-blk during vde_set | 2K/4K |
| `0x0B[12]` | `vb_sd_set2_sel` | 1b | [0,1] | Enable the ed in first de_rp in V-blk during vde_set2 | 2K/4K |
| `0x0B[15:13]` | `isp_nth_rpt_vld` | 3b | [0,7] | nth de_valid to do ISP data Read | 2K/4K |
| `0x0B[15:14]` | `dummy_b_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x0C[15:0] + 0x0D[13:0]` | `cdr5_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x0C[15:0]` | `dummy_c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x0C[15:8] + 0x0D[15:0]` | `vb_pdata_3` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 3 | 2K/4K |
| `0x0D[15:0]` | `dummy_d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x0D[15:14]` | `dummy_d_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x0E[15:0] + 0x0F[13:0]` | `cdr6_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x0E[15:0]` | `dummy_e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x0E[15:0] + 0x0F[7:0]` | `vb_pdata_4` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 4 | 2K/4K |
| `0x0F[15:0]` | `dummy_f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x0F[15:8] + 0x10[15:0]` | `vb_pdata_5` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 5 | 2K/4K |
| `0x0F[15:14]` | `dummy_f_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x10[15:0] + 0x11[13:0]` | `cdr7_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x10[15:0]` | `dummy_10_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x11[15:0]` | `dummy_11_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x11[15:0] + 0x12[7:0]` | `vb_pdata_6` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 6 | 2K/4K |
| `0x11[15:14]` | `dummy_11_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x12[15:0] + 0x13[13:0]` | `cdr8_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x12[15:0]` | `dummy_12_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x12[15:8] + 0x13[15:0]` | `vb_pdata_7` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 7 | 2K/4K |
| `0x13[15:0]` | `dummy_13_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x13[15:14]` | `dummy_13_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x14[15:0] + 0x15[13:0]` | `cdr9_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x14[15:0]` | `dummy_14_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x14[15:0] + 0x15[7:0]` | `vb_pdata_8` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 8 | 2K/4K |
| `0x15[15:0]` | `dummy_15_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x15[15:8] + 0x16[15:0]` | `vb_pdata_9` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 9 | 2K/4K |
| `0x15[15:14]` | `dummy_15_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x16[15:0] + 0x17[13:0]` | `cdr10_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x16[15:0]` | `dummy_16_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x17[15:0]` | `dummy_17_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x17[15:0] + 0x18[7:0]` | `vb_pdata_10` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 10 | 2K/4K |
| `0x17[15:14]` | `dummy_17_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x18[15:0] + 0x19[13:0]` | `cdr11_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x18[15:0]` | `dummy_18_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x18[15:8] + 0x19[15:0]` | `vb_pdata_11` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 11 | 2K/4K |
| `0x19[15:0]` | `dummy_19_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x19[15:14]` | `dummy_19_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x1A[15:0] + 0x1B[13:0]` | `cdr12_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x1A[15:0]` | `dummy_1a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1A[15:0] + 0x1B[7:0]` | `vb_pdata_12` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 12 | 2K/4K |
| `0x1B[15:0]` | `dummy_1b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1B[15:8] + 0x1C[15:0]` | `vb_pdata_13` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 13 | 2K/4K |
| `0x1B[15:14]` | `dummy_1b_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x1C[15:0] + 0x1D[13:0]` | `cdr13_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x1C[15:0]` | `dummy_1c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1D[15:0]` | `dummy_1d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1D[15:0] + 0x1E[7:0]` | `vb_pdata_14` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 14 | 2K/4K |
| `0x1D[15:14]` | `dummy_1d_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x1E[15:0] + 0x1F[13:0]` | `cdr14_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x1E[15:0]` | `dummy_1e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1E[15:8] + 0x1F[15:0]` | `vb_pdata_15` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 15 | 2K/4K |
| `0x1F[15:0]` | `dummy_1f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x1F[15:14]` | `dummy_1f_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x20[15:0] + 0x21[13:0]` | `cdr15_pattern` | 30b | [0x0,0x3FFFFFFF] | CDR0 force pattern default for CEDS V1.9 8bit = {15'h0, 15'h7fff} | 2K/4K |
| `0x20[15:0] + 0x21[7:0]` | `pol_inv` | 24b | [0x0,0xFFFFFF] | Bank-N POL inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x20[15:0] + 0x21[7:0]` | `vb_pdata_16` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 16 | 2K/4K |
| `0x21[15:8]` | `dummy_21_15_8` | 8b | [0x0,0xFF] | dummy register | 2K/4K |
| `0x21[15:8] + 0x22[15:0]` | `vb_pdata_17` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 17 | 2K/4K |
| `0x21[15:14]` | `dummy_21_31_30` | 2b | [0x0,0x3] | dummy register | 2K/4K |
| `0x22[15:0]` | `dummy_22_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x22[15:0] + 0x23[7:0]` | `pol_force` | 24b | [0x0,0xFFFFFF] | Bank-N POL force Enable | 2K/4K |
| `0x23[15:0]` | `dummy_23_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x23[15:0] + 0x24[7:0]` | `vb_pdata_18` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 18 | 2K/4K |
| `0x23[15:8]` | `dummy_23_15_8` | 8b | [0x0,0xFF] | dummy register | 2K/4K |
| `0x24[15:0]` | `dummy_24_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x24[15:0] + 0x25[7:0]` | `pol_force_value` | 24b | [0x0,0xFFFFFF] | Bank-N POL force Value in reg_pol_force[N]=1 | 2K/4K |
| `0x24[15:8] + 0x25[15:0]` | `vb_pdata_19` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 19 | 2K/4K |
| `0x25[15:0]` | `dummy_25_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x25[15:8]` | `dummy_25_15_8` | 8b | [0x0,0xFF] | dummy register | 2K/4K |
| `0x26[15:0]` | `dummy_26_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x26[15:0] + 0x27[7:0]` | `vb_pdata_20` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 20 | 2K/4K |
| `0x27[15:0]` | `dummy_27_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x27[15:8] + 0x28[15:0]` | `vb_pdata_21` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 21 | 2K/4K |
| `0x28[15:0]` | `dummy_28_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x29[15:0]` | `dummy_29_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x29[15:0] + 0x2A[7:0]` | `vb_pdata_22` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 22 | 2K/4K |
| `0x2A[15:0]` | `dummy_2a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2A[15:8] + 0x2B[15:0]` | `vb_pdata_23` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 23 | 2K/4K |
| `0x2B[15:0]` | `dummy_2b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2C[15:0]` | `dummy_2c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2C[15:0] + 0x2D[7:0]` | `vb_pdata_24` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 24 | 2K/4K |
| `0x2D[15:0]` | `dummy_2d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2D[15:8] + 0x2E[15:0]` | `vb_pdata_25` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 25 | 2K/4K |
| `0x2E[15:0]` | `dummy_2e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2F[15:0]` | `dummy_2f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x2F[15:0] + 0x30[7:0]` | `vb_pdata_26` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 26 | 2K/4K |
| `0x30[15:0]` | `dummy_30_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x30[15:8] + 0x31[15:0]` | `vb_pdata_27` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 27 | 2K/4K |
| `0x31[15:0]` | `dummy_31_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x32[15:0]` | `dummy_32_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x32[15:0] + 0x33[7:0]` | `vb_pdata_28` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 28 | 2K/4K |
| `0x33[15:0]` | `dummy_33_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x33[15:8] + 0x34[15:0]` | `vb_pdata_29` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 29 | 2K/4K |
| `0x34[15:0]` | `dummy_34_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x35[15:0]` | `dummy_35_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x35[15:0] + 0x36[7:0]` | `vb_pdata_30` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 30 | 2K/4K |
| `0x36[15:0]` | `dummy_36_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x36[15:8] + 0x37[15:0]` | `vb_pdata_31` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 31 | 2K/4K |
| `0x37[15:0]` | `dummy_37_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x38[15:0]` | `dummy_38_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x38[15:0] + 0x39[7:0]` | `vb_pdata_32` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 32 | 2K/4K |
| `0x39[15:0]` | `dummy_39_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x39[15:8] + 0x3A[15:0]` | `vb_pdata_33` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 33 | 2K/4K |
| `0x3A[15:0]` | `dummy_3a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3B[15:0]` | `dummy_3b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3B[15:0] + 0x3C[7:0]` | `vb_pdata_34` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 34 | 2K/4K |
| `0x3C[15:0]` | `dummy_3c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3C[15:8] + 0x3D[15:0]` | `vb_pdata_35` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 35 | 2K/4K |
| `0x3D[15:0]` | `dummy_3d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3E[5:0]` | `set_cnt` | 6b | [0,63] | set cnt reset num | 2K/4K |
| `0x3E[15:0]` | `dummy_3e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3E[15:0] + 0x3F[7:0]` | `vb_pdata_36` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 36 | 2K/4K |
| `0x3E[7:6]` | `dummy_3e_7_6` | 2b | [0,3] | dummy register | 2K/4K |
| `0x3E[15:8]` | `set_4` | 8b | [0,255] | 5th common settings | 2K/4K |
| `0x3F[7:0]` | `set_5` | 8b | [0,255] | 6th common settings | 2K/4K |
| `0x3F[15:0]` | `dummy_3f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x3F[15:8]` | `set_6` | 8b | [0,255] | 7th common settings | 2K/4K |
| `0x3F[15:8] + 0x40[15:0]` | `vb_pdata_37` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 37 | 2K/4K |
| `0x40[7:0]` | `set_7` | 8b | [0,255] | 8th common settings | 2K/4K |
| `0x40[15:0]` | `dummy_40_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x40[15:8]` | `set_8` | 8b | [0,255] | 9th common settings | 2K/4K |
| `0x41[7:0]` | `set_9` | 8b | [0,255] | 10th common settings | 2K/4K |
| `0x41[15:0]` | `dummy_41_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x41[15:0] + 0x42[7:0]` | `vb_pdata_38` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 38 | 2K/4K |
| `0x41[15:8]` | `set_10` | 8b | [0,255] | 11th common settings | 2K/4K |
| `0x42[7:0]` | `set_11` | 8b | [0,255] | 12th common settings | 2K/4K |
| `0x42[15:0]` | `dummy_42_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x42[15:8]` | `set_12` | 8b | [0,255] | 13th common settings | 2K/4K |
| `0x42[15:8] + 0x43[15:0]` | `vb_pdata_39` | 24b | [0x0,0xFFFFFF] | CMPI pgamma set for packet 39 | 2K/4K |
| `0x43[7:0]` | `set_13` | 8b | [0,255] | 14th common settings | 2K/4K |
| `0x43[15:0]` | `dummy_43_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x43[15:8]` | `set_14` | 8b | [0,255] | 15th common settings | 2K/4K |
| `0x44[5:0]` | `pgama_num` | 6b | [0,63] | pgamma packet num 8bit : 8 10bit:11 | 2K/4K |
| `0x44[7:0]` | `set_15` | 8b | [0,255] | 16th common settings | 2K/4K |
| `0x44[15:0]` | `dummy_44_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x44[15:6]` | `dummy_44_15_6` | 10b | [0,1023] | dummy register | 2K/4K |
| `0x44[15:8]` | `set_16` | 8b | [0,255] | 17th common settings | 2K/4K |
| `0x45[7:0]` | `set_17` | 8b | [0,255] | 18th common settings | 2K/4K |
| `0x45[15:0]` | `dummy_45_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x45[15:8]` | `set_18` | 8b | [0,255] | 19th common settings | 2K/4K |
| `0x46[7:0]` | `set_19` | 8b | [0,255] | 20th common settings | 2K/4K |
| `0x46[15:0]` | `dummy_46_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x46[15:8]` | `set_20` | 8b | [0,255] | 21th common settings | 2K/4K |
| `0x47[7:0]` | `set_21` | 8b | [0,255] | 22th common settings | 2K/4K |
| `0x47[15:0]` | `dummy_47_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x47[15:8]` | `set_22` | 8b | [0,255] | 23th common settings | 2K/4K |
| `0x48[7:0]` | `set_23` | 8b | [0,255] | 24th common settings | 2K/4K |
| `0x48[15:0]` | `dummy_48_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x48[15:8]` | `set_24` | 8b | [0,255] | 25th common settings | 2K/4K |
| `0x49[7:0]` | `set_25` | 8b | [0,255] | 26th common settings | 2K/4K |
| `0x49[15:0]` | `dummy_49_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x49[15:8]` | `set_26` | 8b | [0,255] | 27th common settings | 2K/4K |
| `0x4A[7:0]` | `set_27` | 8b | [0,255] | 28th common settings | 2K/4K |
| `0x4A[15:0]` | `dummy_4a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4A[15:8]` | `set_28` | 8b | [0,255] | 29th common settings | 2K/4K |
| `0x4B[0]` | `cdr_option_en` | 1b | 0: Disable; 1: Enable | Type1: 1 Type2: 1 Type3: 0 | 2K/4K |
| `0x4B[7:0]` | `set_29` | 8b | [0,255] | 30th common settings | 2K/4K |
| `0x4B[15:0]` | `dummy_4b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4B[1]` | `nor_s1_cdr_sel` | 1b | 0: clk_training2; 1: clk_training1 | Type1: 0 Type2: 0 Type3: 0 | 2K/4K |
| `0x4B[2]` | `vbk_s1_cdr_sel` | 1b | 0: clk_training2; 1: clk_training1 | Type1: 0 Type2: 0 Type3: 0 | 2K/4K |
| `0x4B[3]` | `s1_pg_cdr_sel` | 1b | 0: clk_training2; 1: clk_training1 | Type1: 1 Type2: 1 Type3: 0 | 2K/4K |
| `0x4B[4]` | `s1_cdr_sel` | 1b | 0: clk_training2; 1: clk_training1 | Type1: 0 Type2: 0 Type3: 0 | 2K/4K |
| `0x4B[15:5]` | `dummy_4b_15_5` | 11b | [0,2047] | dummy register | 2K/4K |
| `0x4B[15:8]` | `set_30` | 8b | [0,255] | 31th common settings | 2K/4K |
| `0x4C[7:0]` | `set_31` | 8b | [0,255] | 32th common settings | 2K/4K |
| `0x4C[15:0]` | `dummy_4c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4C[15:8]` | `set_32` | 8b | [0,255] | 33th common settings | 2K/4K |
| `0x4D[7:0]` | `set_33` | 8b | [0,255] | 34th common settings | 2K/4K |
| `0x4D[15:0]` | `dummy_4d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4D[15:8]` | `set_34` | 8b | [0,255] | 35th common settings | 2K/4K |
| `0x4E[7:0]` | `set_35` | 8b | [0,255] | 36th common settings | 2K/4K |
| `0x4E[15:0]` | `dummy_4e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4E[15:8]` | `set_36` | 8b | [0,255] | 37th common settings | 2K/4K |
| `0x4F[7:0]` | `set_37` | 8b | [0,255] | 38th common settings | 2K/4K |
| `0x4F[15:0]` | `dummy_4f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x4F[15:8]` | `set_38` | 8b | [0,255] | 39th common settings | 2K/4K |
| `0x50[7:0]` | `set_39` | 8b | [0,255] | 40th common settings | 2K/4K |
| `0x50[11:0]` | `pol_inv` | 12b | [0x0,0xFFF] | Bank-N POL inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x50[15:0]` | `dummy_50_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x50[15:8]` | `set_40` | 8b | [0,255] | 41th common settings | 2K/4K |
| `0x50[15:12]` | `dummy_50_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x51[7:0]` | `set_41` | 8b | [0,255] | 42th common settings | 2K/4K |
| `0x51[11:0]` | `pol_force` | 12b | [0x0,0xFFF] | Bank-N POL force Enable | 2K/4K |
| `0x51[15:0]` | `dummy_51_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x51[15:8]` | `set_42` | 8b | [0,255] | 43th common settings | 2K/4K |
| `0x51[15:12]` | `dummy_51_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x52[7:0]` | `set_43` | 8b | [0,255] | 44th common settings | 2K/4K |
| `0x52[11:0]` | `pol_force_value` | 12b | [0x0,0xFFF] | Bank-N POL force Value in reg_pol_force[N]=1 | 2K/4K |
| `0x52[15:0]` | `dummy_52_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x52[15:8]` | `set_44` | 8b | [0,255] | 45th common settings | 2K/4K |
| `0x52[15:12]` | `dummy_52_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x53[7:0]` | `set_45` | 8b | [0,255] | 46th common settings | 2K/4K |
| `0x53[11:0]` | `pol2_inv` | 12b | [0x0,0xFFF] | Bank-N POL2 inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x53[15:0]` | `dummy_53_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x53[15:8]` | `set_46` | 8b | [0,255] | 47th common settings | 2K/4K |
| `0x53[15:12]` | `dummy_53_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x54[7:0]` | `set_47` | 8b | [0,255] | 48th common settings | 2K/4K |
| `0x54[11:0]` | `pol2_force` | 12b | [0x0,0xFFF] | Bank-N POL2 force Enable | 2K/4K |
| `0x54[15:0]` | `dummy_54_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x54[15:8]` | `set_48` | 8b | [0,255] | 49th common settings | 2K/4K |
| `0x54[15:12]` | `dummy_54_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x55[7:0]` | `set_49` | 8b | [0,255] | 50th common settings | 2K/4K |
| `0x55[11:0]` | `pol2_force_value` | 12b | [0x0,0xFFF] | Bank-N POL2 force Value in reg_pol_force[N]=1 | 2K/4K |
| `0x55[15:0]` | `dummy_55_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x55[15:8]` | `set_50` | 8b | [0,255] | 51th common settings | 2K/4K |
| `0x55[15:12]` | `dummy_55_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x56[7:0]` | `set_51` | 8b | [0,255] | 52th common settings | 2K/4K |
| `0x56[11:0]` | `polc_inv` | 12b | [0x0,0xFFF] | Bank-N POLC inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x56[15:0]` | `dummy_56_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x56[15:8]` | `set_52` | 8b | [0,255] | 53th common settings | 2K/4K |
| `0x56[15:12]` | `dummy_56_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x57[7:0]` | `set_53` | 8b | [0,255] | 54th common settings | 2K/4K |
| `0x57[11:0]` | `polc_force` | 12b | [0x0,0xFFF] | Bank-N POLC force Enable | 2K/4K |
| `0x57[15:0]` | `dummy_57_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x57[15:8]` | `set_54` | 8b | [0,255] | 55th common settings | 2K/4K |
| `0x57[15:12]` | `dummy_57_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x58[11:0]` | `polc_force_value` | 12b | [0x0,0xFFF] | Bank-N POLC force Value in reg_pol_force[N]=1 | 2K/4K |
| `0x58[14:0]` | `isp_subpix_num` | 15b | [0,32767] | sub_pixel num in a line reg_isp_subpix_num = (Htt / pair * 3) * (bit_num/8) - 1 <ex> 3840 / 24 pair * 3 - 1 | 2K/4K |
| `0x58[15:0]` | `dummy_58_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x58[15:12]` | `dummy_58_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x58[15]` | `dummy_58_15` | 1b | [0,1] | dummy register | 2K/4K |
| `0x59[11:0]` | `pol3_inv` | 12b | [0x0,0xFFF] | Bank-N POL3 inv by setting reg_pol_inv[N]=1 | 2K/4K |
| `0x59[12:0]` | `isp_vde_num` | 13b | [0,8191] | num for generate the vfde_falling reg_isp_vtt_num = Vfde DE num - 1 <ex> 2160 - 1 | 2K/4K |
| `0x59[15:0]` | `dummy_59_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x59[15:12]` | `dummy_59_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x59[13]` | `vdes_p2p_sel` | 1b | 0: vde_set ctrl by SW; 1: gpo3 | vde_set sel (0: vde_set ctrl by SW ; 1: gpo3) | 2K/4K |
| `0x59[14]` | `dummy_59_14` | 1b | [0,1] | dummy register | 2K/4K |
| `0x59[15]` | `vfde_flag_sel` | 1b | 0: input vfde bypass; 1: ISP engine regen vfde by reg_isp_vde_num setting | 0 : input vfde bypass 1 : ISP engine regen vfde by reg_isp_vde_num setting | 2K/4K |
| `0x5A[11:0]` | `pol3_force` | 12b | [0x0,0xFFF] | Bank-N POL3 force Enable | 2K/4K |
| `0x5A[12:0]` | `vdesst` | 13b | [0,8191] | start point for vde_set vde_set control SD re-download location in V-blk every (reg_vb_set_frm+1) frame when reg_vb_se_set_en=1 | 2K/4K |
| `0x5A[15:0]` | `dummy_5a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5A[15:12]` | `dummy_5a_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x5A[15:13]` | `dummy_5a_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x5B[11:0]` | `pol3_force_value` | 12b | [0x0,0xFFF] | Bank-N POL3 force Value in reg_pol_force[N]=1 | 2K/4K |
| `0x5B[12:0]` | `vdesend` | 13b | [0,8191] | end point for vde_set vde_set control SD re-download location in V-blk every (reg_vb_set_frm+1) frame when reg_vb_se_set_en=1 | 2K/4K |
| `0x5B[15:0]` | `dummy_5b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5B[15:12]` | `dummy_5b_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x5B[15:13]` | `dummy_5b_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x5C[1:0]` | `cmpi_pol3_sel` | 2b | [0x0,0x3] | sel for pol3 (0 : gpo pol3 ; 1 : reg_cmpi_pol3_value) | 2K/4K |
| `0x5C[8:0]` | `isp_test_data` | 9b | [0,511] | Test data value for isp | 2K/4K |
| `0x5C[15:0]` | `dummy_5c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5C[2]` | `cmpi_pol3_value` | 1b | [0x0,0x1] | pol force by sw | 2K/4K |
| `0x5C[3]` | `cmd2_14_sel` | 1b | [0x0,0x1] | 0: cmd2[14] 1: pol3 | 2K/4K |
| `0x5C[15:4]` | `dummy_5c_15_4` | 12b | [0x0,0xFFF] | dummy register | 2K/4K |
| `0x5C[9]` | `isp_test_en` | 1b | [0,1] | Test data mode enable | 2K/4K |
| `0x5C[10]` | `isp_prbs7_en` | 1b | [0,1] | PRBS7 test mode enable | 2K/4K |
| `0x5C[15:11]` | `dummy_5c_15_11` | 5b | [0,31] | dummy register | 2K/4K |
| `0x5D[3:0]` | `isp_dbg_sel2` | 4b | [0,15] | ISP dbg sel for isp_dbg_fifo (when FSM state change, isp_dbg_fifo store the state sequence, we can use the reg_isp_dbg_sel2 to monitor ISP state variation) | 2K/4K |
| `0x5D[15:0]` | `dummy_5d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5D[4]` | `isp_dbg_en` | 1b | [0,1] | Enable for isp_dbg_fifo to store state sequence | 2K/4K |
| `0x5D[5]` | `sd_set_twice` | 1b | 0: reload once; 1: reload twice | SD reload setting twice enable 0 : reload once 1 : reload twice | 2K/4K |
| `0x5D[6]` | `set_rst_eol` | 1b | 0: setting => DM => EOL; 1: setting => EOL => DM | 0 : setting => DM => EOL 1 : setting => EOL => DM | 2K/4K |
| `0x5D[7]` | `tbk_en` | 1b | 0: dummy; 1: TBK1 or TBK2 | BK code 0 : dummy 1 : TBK1 or TBK2 | 2K/4K |
| `0x5D[8]` | `vde_mask` | 1b | [0,1] | vde_set, vde_set2, vde_bk can be everywhere, but we need them in V-blk. This bit ensure them in V-blk | 2K/4K |
| `0x5D[9]` | `force_data_st` | 1b | [0,1] | When we adjust the reg_vdebend large, the st_pol to st_data/st_bk may be wrong, we use this REG to protect this case | 2K/4K |
| `0x5D[10]` | `lfsr_sel` | 1b | 0: lfsr_key with command code; 1: lfsr_key without Command code | 0 : lfsr_key with command code 1: lfsr_key without Command code | 2K/4K |
| `0x5D[11]` | `vde_bk_full` | 1b | 0: vde_bk ctrl by reg_vdebst ~ reg_vdebend; 1: vde_bk in V-blk without bad effect for ISP | 0 : vde_bk ctrl by reg_vdebst ~ reg_vdebend 1 : vde_bk in V-blk without bad effect for ISP | 2K/4K |
| `0x5D[12]` | `vbk_bkpol_full` | 1b | 0: vbk_bkpol ctrl by reg_vbkpolst ~ reg_vbkpolend; 1: vbk_bkpol regen mode | 0 : vbk_bkpol ctrl by reg_vbkpolst ~ reg_vbkpolend 1 : vbk_bkpol regen mode | 2K/4K |
| `0x5D[13]` | `eol_lfsr_inc_en` | 1b | 1: inclued EOL; 0: exclude EOL | lfsr key change 1 : inclued EOL 0 : exclude EOL | 2K/4K |
| `0x5D[14]` | `vde_set_full` | 1b | 0: vde_set ctrl by reg_vdesst ~ reg_vdesend; 1: vde_set regen by mode | 0 : vde_set ctrl by reg_vdesst ~ reg_vdesend 1 : vde_set regen by mode | 2K/4K |
| `0x5D[15]` | `vb_de_regen_md` | 1b | 0: VB_DE_Flag : ~isp_vfde; 1: VB_DE_Flag regen mode | 0 : VB_DE_Flag : ~isp_vfde 1 : VB_DE_Flag regen mode | 2K/4K |
| `0x5E[8:0]` | `tbk_dummy` | 9b | [0,511] | Random gray level setting | 2K/4K |
| `0x5E[15:0]` | `dummy_5e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5E[9]` | `bk_dummy_bypass` | 1b | 0: dummy = reg_tbk_dummy[7:0] with Scram & 8b9b; 1: dummy = reg_tbk_dummy | dummy with Scramble & 8b9b or not 0 : dummy = reg_tbk_dummy[7:0] with Scram & 8b9b 1 : dummy = reg_tbk_dummy | 2K/4K |
| `0x5E[10]` | `reg_vde_bk_pipe_keep` | 1b | 0: vde_bk_d3 remove; 1: vde_bk_d3 keep | 1 : vde_bk_d3 keep 0 : vde_bk_d3 remove | 2K/4K |
| `0x5E[11]` | `reg_dummy_5e_11` | 1b | [0,1] | dummy register | 2K/4K |
| `0x5E[12]` | `new_dual_mode` | 1b | 0: For 1 pix, we use (fifo_clk = 3*pix_clk) to catch sub-pix; 1: We can use (fifo_clk = 3/2 pix_clk) to catch 2-sub_pix | ISP dual new mode enable 0 : For 1 pix, we use (fifo_clk = 3*pix_clk) to catch sub-pix 1 : We can use (fifo_clk = 3/2 pix_clk) to catch 2-sub_pix | 2K/4K |
| `0x5E[15:13]` | `dummy_5e_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x5F[8:0]` | `TBK1` | 9b | [0,511] | Command code for TBK1 | 2K/4K |
| `0x5F[15:0]` | `dummy_5f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x5F[15:9]` | `dummy_5f_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x60[8:0]` | `TBK2` | 9b | [0,511] | Command code for TBK2 | 2K/4K |
| `0x60[15:0]` | `dummy_60_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x60[15:9]` | `dummy_60_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x61[8:0]` | `BAC` | 9b | [0,511] | Command code for BAC | 2K/4K |
| `0x61[15:0] + 0x62[7:0]` | `cdr_even_pattern` | 24b | [0x0,0xFFFFFF] | CMPI CDR even pattern | 2K/4K |
| `0x61[15:0]` | `dummy_61_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x61[15:9]` | `dummy_61_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x62[8:0]` | `EOL` | 9b | [0,511] | Command code for EOL | 2K/4K |
| `0x62[15:0]` | `dummy_62_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x62[15:8]` | `dummy_62_15_8` | 8b | [0,255] | dummy register | 2K/4K |
| `0x62[15:9]` | `dummy_62_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x63[8:0]` | `POL_P` | 9b | [0,511] | Command code for POL_P | 2K/4K |
| `0x63[15:0] + 0x64[7:0]` | `cdr_odd_pattern` | 24b | [0x0,0xFFFFFF] | CMPI CDR odd pattern | 2K/4K |
| `0x63[15:0]` | `dummy_63_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x63[15:9]` | `dummy_63_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x64[8:0]` | `POL_N` | 9b | [0,511] | Command code for POL_N | 2K/4K |
| `0x64[15:0]` | `dummy_64_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x64[15:8]` | `dummy_64_15_8` | 8b | [0,255] | dummy register | 2K/4K |
| `0x64[15:9]` | `dummy_64_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x65[8:0]` | `POLBK_P` | 9b | [0,511] | Command code for POLBK_P | 2K/4K |
| `0x65[12:0]` | `cmpi_fs_start` | 13b | [0,8191] | Define FSTR flag start position, value:0 is 1st vfde line, value:1 is 2nd vfde line... etc | 2K/4K |
| `0x65[15:0]` | `dummy_65_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x65[15:9]` | `dummy_65_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x65[14:13]` | `dummy_65_14_13` | 2b | [0,3] | dummy register | 2K/4K |
| `0x65[15]` | `cmpi_fs_sel` | 1b | [0,1] | Define FSTR flag start position, value:0 is 1st vfde line, value:1 is 2nd vfde line... etc | 2K/4K |
| `0x66[8:0]` | `POLBK_N` | 9b | [0,511] | Command code for POLBK_N | 2K/4K |
| `0x66[12:0]` | `cmpi_fs_end` | 13b | [0,8191] | Define FSTR flag end position, value:0 is 1st vfde line, value:1 is 2nd vfde line... etc | 2K/4K |
| `0x66[15:0]` | `dummy_66_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x66[15:9]` | `dummy_66_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x66[15:13]` | `dummy_66_15_13` | 3b | [0,7] | dummy register | 2K/4K |
| `0x67[0]` | `cmpi_line_base_disable` | 1b | 0: Line base event (HDE rising); 1: OLD mode | 0: Line base event (HDE rising) 1: OLD mode | 2K/4K |
| `0x67[8:0]` | `set` | 9b | [0,511] | Command code for SET | 2K/4K |
| `0x67[15:0]` | `dummy_67_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x67[15:1]` | `dummy_67_15_1` | 15b | [0x0,0x7FFF] | dummy register | 2K/4K |
| `0x67[15:9]` | `dummy_67_15_9` | 7b | [0,127] | dummy register | 2K/4K |
| `0x68[8:0]` | `vb_fcnt_end` | 9b | [0,511] | when reg_vde_bk_full=1 and reg_vde_set_full = 1, we fill reg_vb_fcnt_end = V-blk DE number - 1 | 2K/4K |
| `0x68[15:0]` | `dummy_68_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x68[9]` | `vb_de_num_hw_md` | 1b | 0: mask VB_DE by reg_vb_fcnt_end; 1: mask full VB_DE by previous frame detected VB_DE num (default) | when reg_vde_bk_full=1 and reg_vde_set_full = 1 0 : mask VB_DE by reg_vb_fcnt_end 1 : mask full VB_DE by previous frame detected VB_DE num (default) | 2K/4K |
| `0x68[15:10]` | `dummy_68_15_10` | 6b | [0,63] | dummy register | 2K/4K |
| `0x69[0]` | `cmpi_pol_sel` | 1b | 0: gpo pol; 1: reg_cmpi_pol_value | sel for pol (0 : gpo pol ; 1 : reg_cmpi_pol_value) | 2K/4K |
| `0x69[7:0]` | `set_55` | 8b | [0,255] | 56th common settings | 2K/4K |
| `0x69[15:0]` | `dummy_69_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x69[1]` | `cmpi_pol_value` | 1b | [0,1] | pol force by sw | 2K/4K |
| `0x69[3:2]` | `cmpi_pol2_sel` | 2b | 0: gpo pol; 1: reg_cmpi_pol_value | sel for pol2 (0 : gpo pol2 ; 1 : reg_cmpi_pol2_value) | 2K/4K |
| `0x69[4]` | `cmpi_pol2_value` | 1b | [0,1] | pol2 force by sw | 2K/4K |
| `0x69[6:5]` | `cmpi_polc_sel` | 2b | 0: gpo pol; 1: reg_cmpi_pol_value | sel for polc (0 : gpo polc ; 1 : reg_cmpi_polc_value) | 2K/4K |
| `0x69[7]` | `cmpi_polc_value` | 1b | [0,1] | polc force by sw | 2K/4K |
| `0x69[15:8]` | `dummy_69_15_8` | 8b | [0,255] | dummy register | 2K/4K |
| `0x69[15:8]` | `set_56` | 8b | [0,255] | 57th common settings | 2K/4K |
| `0x6A[7:0]` | `set_57` | 8b | [0,255] | 58th common settings | 2K/4K |
| `0x6A[11:0]` | `scr_key_sel` | 12b | [0x0,0xFFF] | scramble key select, 0: scramble key1 1: scramble key2 | 2K/4K |
| `0x6A[15:0]` | `dummy_6a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x6A[15:8]` | `dummy_6a_15_8` | 8b | [0,255] | dummy register | 2K/4K |
| `0x6A[15:8]` | `set_58` | 8b | [0,255] | 59th common settings | 2K/4K |
| `0x6A[15:12]` | `dummy_6a_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x6B[7:0]` | `set_59` | 8b | [0,255] | 60th common settings | 2K/4K |
| `0x6B[11:0]` | `scr_num1` | 12b | [0x0,0xFFF] | scrambler key 1 number,The number =channel/3 | 2K/4K |
| `0x6B[15:0]` | `dummy_6b_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x6B[15:8]` | `dummy_6b_15_8` | 8b | [0,255] | dummy register | 2K/4K |
| `0x6B[15:12]` | `dummy_6b_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x6C[11:0]` | `scr_num2` | 12b | [0x0,0xFFF] | scrambler key 2 number,The number =channel/3 | 2K/4K |
| `0x6C[15:0]` | `dummy_6c_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x6C[15:12]` | `dummy_6c_15_12` | 4b | [0x0,0xF] | dummy register | 2K/4K |
| `0x6D[0]` | `scr_ltd_mode` | 1b | [0x0,0x1] | 0: 1 key 1: 2 key | 2K/4K |
| `0x6D[15:0]` | `dummy_6d_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x6D[15:1]` | `dummy_6d_15_1` | 15b | [0x0,0x7FFF] | dummy register | 2K/4K |
| `0x6E[15:0]` | `dummy_6e_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x6F[15:0]` | `dummy_6f_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x70[0]` | `cmpi_scr_swap` | 1b | [0,1] | scramble MSB, LSB swap | 2K/4K |
| `0x70[15:0]` | `dummy_70_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x70[1]` | `scram_rst_sel` | 1b | 0: line; 1: frame | scrambler rst src sel (0 : line ; 1: frame) | 2K/4K |
| `0x70[3:2]` | `dummy_70_3_2` | 2b | [0,3] | dummy register | 2K/4K |
| `0x70[6:4]` | `scr_shift_sel` | 3b | 0: not shift; 1: shift 1T | scrambler shift sel (0 : not shift ; 1: shift 1T) | 2K/4K |
| `0x70[15:7]` | `dummy_70_15_7` | 9b | [0,511] | dummy register | 2K/4K |
| `0x71[11:0]` | `scr_rst_val_8b` | 12b | [0,4095] | scrambler 8bit rst value | 2K/4K |
| `0x71[15:0]` | `dummy_71_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x71[15:12]` | `dummy_71_15_12` | 4b | [0,15] | dummy register | 2K/4K |
| `0x72[9:0]` | `scr_rst_val_10b` | 10b | [0,1023] | scrambler 10bit rst value | 2K/4K |
| `0x72[15:0]` | `dummy_72_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x72[15:10]` | `dummy_72_15_0` | 6b | [0,63] | dummy register | 2K/4K |
| `0x73[15:0] + 0x74[10:0]` | `cmpi_test_data` | 27b | [0x0,0x7FFFFFF] | CMPI test data value | 2K/4K |
| `0x73[15:0]` | `dummy_73_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x74[15:0]` | `dummy_74_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x74[11]` | `cmpi_test_en` | 1b | [0,1] | CMPI test mode enable | 2K/4K |
| `0x74[12]` | `cmpi_prbs7_en` | 1b | [0,1] | CMPI PRBS7 enable | 2K/4K |
| `0x74[15:13]` | `dummy_74_15_13` | 3b | [0x0,0x7] | dummy register | 2K/4K |
| `0x75[15:0]` | `dummy_75_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x76[15:0]` | `dummy_76_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x77[15:0]` | `dummy_77_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x78[0]` | `cmpi_dbg_en` | 1b | [0,1] | enable observe the FSM state fifo | 2K/4K |
| `0x78[15:0]` | `dummy_78_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x78[7:1]` | `dummy_78_7_1` | 7b | [0,127] | dummy register | 2K/4K |
| `0x78[15:8]` | `cmpi_dbg_sel` | 8b | [0,255] | bit8~bit11:sel to observe the FSM state fifo bit12~bit15: 0: protocal fsm dbg 1: sequence fsm dbg | 2K/4K |
| `0x79[1:0]` | `dummy_79_1_0` | 2b | [0,3] | dummy register | 2K/4K |
| `0x79[15:0]` | `dummy_79_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x79[15:0]` | `isp_dummy0` | 16b | [0x0,0xFFFF] | dummy reg for init value = 0 | 2K/4K |
| `0x79[2]` | `vb_cdr_force_keep_en` | 1b | [0,1] | Type1: 1 Type2: 1 Type3: 0 | 2K/4K |
| `0x79[15:3]` | `dummy_79_15_3` | 13b | [0,8191] | dummy register | 2K/4K |
| `0x7A[15:0]` | `dummy_7a_15_0` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x7A[15:0]` | `isp_dummy1` | 16b | [0x0,0xFFFF] | dummy reg for init value = 1 | 2K/4K |
| `0x7B[15:0]` | `dbg_status_7b` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x7C[15:0]` | `dbg_status_7c` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x7D[15:0]` | `dbg_status_7d` | 16b | [0x0,0xFFFF] | dummy register | 2K/4K |
| `0x7E[15:0]` | `dbg_status_7e` | 16b | [0x0,0xFFFF] | [0]reg_cmpi_pgama_finish => pgama_finish signal | 2K/4K |
| `0x7F[15:0]` | `dbg_status_7f` | 16b | [0x0,0xFFFF] | reg_isp_dbg_out => ISP dbg [3:0] data_cnt (confirm the FSM change) [8:4] isp_dbg_fifo (store the state variation sequence) [13:9] ISP state [14] vde_set [15] vfde (monitor [15:14] to know whether vde_set is set in V-blk or not) | 2K/4K |
## Bank `0x12443` — TCBK3 (265 fields)

> **Hardware Domain**: Asynchronous FIFO (AFIFO) thresholds, black-frame detection, dynamic polarity/inversion triggers, and frame-sync timing.
> **Dump Command**: `echo Dump,0x12443 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[0]` | `ctrl2_gmaen` | 1b | [0,1] | Control2 package gmaen. | 2K/4K |
| `0x01[1]` | `ctrl2_sdc` | 1b | [0,1] | Control2 package sdc. | 2K/4K |
| `0x01[2]` | `ctrl2_sleepv` | 1b | [0,1] | Control2 package sleepv. | 2K/4K |
| `0x01[3]` | `ctrl2_dpolinv` | 1b | [0,1] | Control2 package dpolinv. | 2K/4K |
| `0x01[5:4]` | `ctrl2_gmasm` | 2b | [0,3] | Control2 package gmasm. | 2K/4K |
| `0x01[6]` | `usii_porsd` | 1b | [0,1] | Control2 package porsd. | 2K/4K |
| `0x01[11:8]` | `lsp_seq_num` | 4b | [0,15] | Lsp sequence number. | 2K/4K |
| `0x02[4:0]` | `usii_port_num` | 5b | [0,31] | Port number of each USII port. 5'h0 for 1port, 5'h1 for 2port | 2K/4K |
| `0x02[9:8]` | `usii_lane_num` | 2b | [0,3] | Lane number of each USII port. 2'h0 for 1lane, 2'h1 for 2 lane. | 2K/4K |
| `0x02[13:12]` | `usii_bpc` | 2b | 0: 6bpc; 1: 8bpc; 2: 10bpc | Bit per color of USII interface. 2'b0: 6bpc, 2'b1: 8bpc, 2'b2: 10bpc | 2K/4K |
| `0x03[11:0]` | `k3_per_line` | 12b | [0,4095] | If setting to 1 for each port, means k2 in each line will be change to k3. | 2K/4K |
| `0x04[11:0]` | `k3_per_frame` | 12b | [0,4095] | If setting to 1 for each port, means in each frame there will be a k2 changed to k3. | 2K/4K |
| `0x05[2:0]` | `usii_impc00` | 3b | [0,7] | Control2 package impc. | 2K/4K |
| `0x05[6:4]` | `usii_impc01` | 3b | [0,7] | — | 2K/4K |
| `0x05[10:8]` | `usii_impc02` | 3b | [0,7] | — | 2K/4K |
| `0x05[14:12]` | `usii_impc03` | 3b | [0,7] | — | 2K/4K |
| `0x06[2:0]` | `usii_impc04` | 3b | [0,7] | — | 2K/4K |
| `0x06[6:4]` | `usii_impc05` | 3b | [0,7] | — | 2K/4K |
| `0x06[10:8]` | `usii_impc06` | 3b | [0,7] | — | 2K/4K |
| `0x06[14:12]` | `usii_impc07` | 3b | [0,7] | — | 2K/4K |
| `0x07[2:0]` | `usii_impc08` | 3b | [0,7] | — | 2K/4K |
| `0x07[6:4]` | `usii_impc09` | 3b | [0,7] | — | 2K/4K |
| `0x07[10:8]` | `usii_impc10` | 3b | [0,7] | — | 2K/4K |
| `0x07[14:12]` | `usii_impc11` | 3b | [0,7] | — | 2K/4K |
| `0x08[7:0]` | `pt00_lsp_len_num` | 8b | [0,255] | PortXX lsp sequence length. //New CHPI engine, this reg control Boot time LSP length | 2K/4K |
| `0x08[15:8]` | `pt01_lsp_len_num` | 8b | [0,255] | PortXX lsp sequence length. //New CHPI engine, this reg control V-Sleep LSP length | 2K/4K |
| `0x09[7:0]` | `pt02_lsp_len_num` | 8b | [0,255] | PortXX lsp sequence length. //New CHPI engine, this reg control H-Sleep LSP length | 2K/4K |
| `0x09[15:8]` | `pt03_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0A[7:0]` | `pt04_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0A[15:8]` | `pt05_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0B[7:0]` | `pt06_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0B[15:8]` | `pt07_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0C[7:0]` | `pt08_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0C[15:8]` | `pt09_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0D[7:0]` | `pt10_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0D[15:8]` | `pt11_lsp_len_num` | 8b | [0,255] | — | 2K/4K |
| `0x0E[7:0]` | `pt01_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x0E[15:8]` | `pt00_lsp_k3_num` | 8b | [0,255] | PortX lsp sequence k3 position. Need follow: 3 <= Value <= 9 | 2K/4K |
| `0x0F[7:0]` | `pt03_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x0F[15:8]` | `pt02_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x10[7:0]` | `pt05_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x10[15:8]` | `pt04_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x11[7:0]` | `pt07_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x11[15:8]` | `pt06_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x12[7:0]` | `pt09_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x12[15:8]` | `pt08_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x13[7:0]` | `pt11_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x13[15:8]` | `pt10_lsp_k3_num` | 8b | [0,255] | — | 2K/4K |
| `0x14[12:0]` | `pt00_k3_line_num` | 13b | [0,8191] | if reg_k3_per_frame[XX]=1, reg_ptXX_k3_line_nm line of each frame, k2 will be changed to k3. | 2K/4K |
| `0x15[12:0]` | `pt01_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x16[12:0]` | `pt02_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x17[12:0]` | `pt03_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x18[12:0]` | `pt04_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x19[12:0]` | `pt05_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1A[12:0]` | `pt06_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1B[12:0]` | `pt07_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1C[12:0]` | `pt08_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1D[12:0]` | `pt09_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1E[12:0]` | `pt10_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x1F[12:0]` | `pt11_k3_line_num` | 13b | [0,8191] | — | 2K/4K |
| `0x20[9:0]` | `pt00_h_active` | 10b | [0,1023] | Horizontal active pixel of portX | 2K/4K |
| `0x21[9:0]` | `pt01_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x22[9:0]` | `pt02_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x23[9:0]` | `pt03_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x24[9:0]` | `pt04_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x25[9:0]` | `pt05_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x26[9:0]` | `pt06_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x27[9:0]` | `pt07_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x28[9:0]` | `pt08_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x29[9:0]` | `pt09_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x2A[9:0]` | `pt10_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x2B[9:0]` | `pt11_h_active` | 10b | [0,1023] | — | 2K/4K |
| `0x2C[12:0]` | `v_active` | 13b | [0,8191] | Vertical active line. | 2K/4K |
| `0x30[0]` | `engine_en` | 1b | [0,1] | New CHPI engine enable | 2K/4K |
| `0x30[1]` | `replace_mode` | 1b | [0,1] | Replace to New CHPI engeine | 2K/4K |
| `0x30[2]` | `test_rgb_en` | 1b | [0,1] | replace test RGB write to FIFO input | 2K/4K |
| `0x30[3]` | `vb_send_dummy_rgb` | 1b | [0,1] | V-Blanking sent test RGB | 2K/4K |
| `0x30[4]` | `fsm_force_cnc_ready` | 1b | [0,1] | force FSM | 2K/4K |
| `0x30[5]` | `fsm_force_ia_en` | 1b | [0,1] | — | 2K/4K |
| `0x30[6]` | `fsm_force_cdr` | 1b | [0,1] | — | 2K/4K |
| `0x30[7]` | `fsm_force_wakeup` | 1b | [0,1] | — | 2K/4K |
| `0x30[8]` | `bkdu_regen` | 1b | [0,1] | CTRL2 BKDU bit replace by BKDU_flag; flag generate by reg_bdku_line_set/clr[12:0] | 2K/4K |
| `0x30[9]` | `dumy_line_en` | 1b | [0,1] | dummy line insert enable, need to setting reg_dumy_line_st/end to define VDE_dummy region | 2K/4K |
| `0x30[10]` | `dumy_line_vbd_mode` | 1b | [0,1] | dummy line content only 1-Byte VBD data | 2K/4K |
| `0x30[11]` | `dumy_line_can_k3` | 1b | [0,1] | allow dummy line's K2 can replace by K3, *SEPC is not allow | 2K/4K |
| `0x30[12]` | `sleep_data_mask` | 1b | [0,1] | When FSM Sleep state, output data mask to "0" | 2K/4K |
| `0x30[13]` | `push_extend_disable` | 1b | [0,1] | After last pixel write to FIFO, extend push 8 entry zero data | 2K/4K |
| `0x30[14]` | `sw_mask_wakeup` | 1b | [0,1] | For long sleep mode, SW set this bit to ignore HW wackup signal | 2K/4K |
| `0x31[15:0]` | `h_active_packet` | 16b | [0x0,0xFFFF] | Define per-lane send Byte data = HDE*Color_bit/8/Lane -1 (default: 3840x3x8b/8/12 -1 =319) | 2K/4K |
| `0x32[12:0]` | `c1_fsync_posi` | 13b | [0,8191] | Define FS flag triger position, value:0 is 1st vfde line, value:1 is 2nd vfde line... etc | 2K/4K |
| `0x33[15:0]` | `scr_attribute` | 16b | [0,511] | [8]: Other SCR ENC [7]: BERT ENC [6]: HBP SCR ENC [5]: DATA SCR ENC [4]: CTRL2 SCR ENC [3]: CTRL1 SCR ENC [2]: Kcode ENC [1]: LSP ENC [0]: CDR | 2K/4K |
| `0x34[15:0]` | `enc_attribute` | 16b | [0x0,0xFFFF] | Bitmap as same as SCR | 2K/4K |
| `0x35[5:0]` | `ctrl2_len` | 6b | [0,63] | CTRL2 length | 2K/4K |
| `0x35[11:8]` | `ctrl1_len` | 4b | [0,15] | CTRL1 length; default = 4 for Byte0~4 | 2K/4K |
| `0x36[7:0]` | `config_dumy` | 8b | [0,255] | dummy register | 2K/4K |
| `0x36[10:8]` | `afifo_wptr_ini` | 3b | [0,7] | default afifo start wptr | 2K/4K |
| `0x36[15:11]` | `afifo_rptr_ini` | 5b | [0,31] | default afifo start rptr | 2K/4K |
| `0x37[15:0]` | `chpi_dbg_status` | 16b | [0x0,0xFFFF] | debug status | 2K/4K |
| `0x38[3:0]` | `tus_time` | 4b | [0,15] | register for 10 us | 2K/4K |
| `0x38[8:4]` | `us_time` | 5b | [0,31] | register for 1 us; 12M Xtal --> set value = 12-1=11 (default) | 2K/4K |
| `0x38[15]` | `clk_live_gate_en` | 1b | [0,1] | register enable for xtal divide by 2 -12M Xtal --> set value = 0; no gate Xtal clk, keep 12M -24M Xtal --> set value = 1; gate Xtal clk to 12M | 2K/4K |
| `0x39[5:0]` | `cnc_glitch_pat` | 6b | [0,63] | cnc glitch pattern [0]: 5'b10110; [1]: 5'b10111; [2]: 5'b01000; [3]: 5'b01001; [4]: 5'b10011; [5]: 5'b01100; | 2K/4K |
| `0x39[11:8]` | `lt_cnc3_timeout_ext` | 4b | [0,15] | CNC mode3 link training timeout. Unit is 100uS. | 2K/4K |
| `0x3A[12:0]` | `dumy_line_st` | 13b | [0,8191] | setting dummy line VDE_dummy start; (line unit) | 2K/4K |
| `0x3B[12:0]` | `dumy_line_end` | 13b | [0,8191] | setting dummy line VDE_dummy end; (line unit) | 2K/4K |
| `0x3C[12:0]` | `bkdu_line_set` | 13b | [0,8191] | setting BKDU flag to hi; (line unit) | 2K/4K |
| `0x3D[12:0]` | `bkdu_line_clr` | 13b | [0,8191] | setting BKDU flag to low; (line unit) | 2K/4K |
| `0x3E[9:0]` | `blk_k2_1dist` | 10b | [0,1023] | Insert K2 first distance. | 2K/4K |
| `0x3E[15]` | `ins_k2_en` | 1b | [0,1] | Insert K2 at blank time enable. | 2K/4K |
| `0x3F[7:0]` | `blk_k2_dist` | 8b | [0,255] | Other distacne between 2 K2. | 2K/4K |
| `0x40[3:0]` | `lt_standby_tm` | 4b | [0,15] | Link training CNC standby timeout. Unit is 1uS. | 2K/4K |
| `0x40[7:4]` | `lt_cnc3_timeout` | 4b | [0,15] | CNC mode3 link training timeout. Unit is 100uS. | 2K/4K |
| `0x40[11:8]` | `half_bit_width` | 4b | [0,15] | CNC mode1 TX half bit width. | 2K/4K |
| `0x40[12]` | `tx_lt_clr` | 1b | [0,1] | Setting 1 will clear reg_rx_lt_state. | 2K/4K |
| `0x40[13]` | `tx_sd_irq_clr` | 1b | [0,1] | Setting 1 will clear reg_sd_irq_state. | 2K/4K |
| `0x40[14]` | `cnc_low_irq_clr` | 1b | [0,1] | — | 2K/4K |
| `0x41[5:0]` | `sd_irq_high` | 6b | [0,63] | CNC mode1 IRQ pulse high limit. | 2K/4K |
| `0x41[9:6]` | `sd_irq_low` | 4b | [0,15] | CNC mode1 IRQ pulse low limit. | 2K/4K |
| `0x41[13:10]` | `tx_retry_lt_times` | 4b | [0,15] | CNC mode1 link training retry times. | 2K/4K |
| `0x42[0]` | `sd_irq_sleepm` | 1b | [0,1] | Setting 1 mask Source Driver interrupt in Sleep mode. | 2K/4K |
| `0x42[3]` | `training_pat` | 1b | 0: 0x2AA; 1: 0x01F | Link training pattern selection. 0:0x2AA 1:0x01F | 2K/4K |
| `0x42[7:4]` | `usii_msk_frm` | 4b | [0,15] | Mask frame numbers when Power up. | 2K/4K |
| `0x42[15:8]` | `mc_lt_enable` | 8b | [0,255] | If this interface set to 8'haa, USII TX will manually raise a link training. Other value do not make means. | 2K/4K |
| `0x43[7:0]` | `usii_msk_porsd` | 8b | [0,255] | Mask porsd in frame numbers when Power up. | 2K/4K |
| `0x43[15:8]` | `wakeup_clk_num` | 8b | [0,255] | Sleep mode wake up clock pattern number. {reg_wakeup_clk_num_ext, reg_wakeup_clk_num} | 2K/4K |
| `0x44[7:0]` | `lsp_ea` | 8b | [0,255] | EA configuration in lsp sequence. | 2K/4K |
| `0x44[15:8]` | `lsp_eb` | 8b | [0,255] | EB configuration in lsp sequence. | 2K/4K |
| `0x45[7:0]` | `lsp_ec` | 8b | [0,255] | EC configuration in lsp sequence. | 2K/4K |
| `0x45[15:8]` | `lsp_ed` | 8b | [0,255] | ED configuration in lsp sequence. | 2K/4K |
| `0x46[7:0]` | `usii_vbd` | 8b | [0,255] | Dummy line VBD setting. | 2K/4K |
| `0x46[15:8]` | `usii_sleep_dly` | 8b | [0,255] | Sleep mode TX delay time. | 2K/4K |
| `0x47[7:0]` | `usii_rd_dly` | 8b | [0,255] | Fifo read delay count. Do not change this value from default value. | 2K/4K |
| `0x47[13:8]` | `usii_vfde_dl` | 6b | [0,63] | Vfde delay. Do not change this value from default value. | 2K/4K |
| `0x47[15:14]` | `usii_fsync_sel` | 2b | 0: Use Ctrl1 input FSYNC value; 1: FSYNC is 1 at first active line; 2: FSYNC is 1 at first dummy line | FSYNC selection. 2'h0: Use Ctrl1 input FSYNC value. 2'h1: FSYNC is 1 when the first active line in one frame. 2'h2: FSYNC is 1 when the first dummy line in one frame. | 2K/4K |
| `0x48[0]` | `usii_pol_sel` | 1b | 0: use control1 register configure value; 1: use input timing signal | 1'b1: POL bit in control 1 package use control1 register configure value; 1'b0: POL bit in control 1 package use input timing signal. | 2K/4K |
| `0x48[1]` | `sd_ps_en` | 1b | [0,1] | Source Driver power saving mode enable. | 2K/4K |
| `0x48[6:2]` | `sd_ps_le1_num` | 5b | [0,31] | Power saving leave1 set to 1 after reg_sd_ps_le1_nm line number. | 2K/4K |
| `0x48[13]` | `boot_by_frame_en` | 1b | [0,1] | frame base output after PowerOn | 2K/4K |
| `0x49[9:0]` | `chpi_test_data` | 10b | [0,1023] | Force test data value | 2K/4K |
| `0x49[10]` | `chpi_test_en` | 1b | [0,1] | Force test data enable | 2K/4K |
| `0x49[11]` | `chpi_prbs7_en` | 1b | [0,1] | Prbs7 test mode enable | 2K/4K |
| `0x4C[11:10]` | `usii_pol3_sel` | 2b | 0: use control1 register configure value; 1: equal to POL1; 2: is inversion of POL1; 3: follow input usii_pol3 | POL3 control signal selection. 2'h0: POL3 use control1 register configure value; 2'h1: POL3 equal to POL1; 2'h2: POL3 is inversion of POL1. 2'h3: POL3 follow input usii_pol3. | 2K/4K |
| `0x4C[12]` | `irq_lt_again` | 1b | [0,1] | If Source Driver IRQ can triger another link training. 1'b1: SD IRQ trigger a link training; 1'b0: SD IRQ do not trigger a link training. | 2K/4K |
| `0x4C[14:13]` | `usii_pol2_sel` | 2b | 0: use control1 register configure value; 1: equal to POL1; 2: inversion of POL1; 3: follow input usii_pol2 | POL2 control signal selection. 2'h0: POL2 use control1 register configure value; 2'h1: POL2 equal to POL1; 2'h2: POL2 is inversion of POL1. 2'h3: POL2 follow input usii_pol2. | 2K/4K |
| `0x4D[0]` | `ch_sh_en` | 1b | [0,1] | Source Driver charge share enable. | 2K/4K |
| `0x4D[5:1]` | `ch_sh_num` | 5b | [0,31] | Source Driver charge share enable line number in one frame. | 2K/4K |
| `0x4D[6]` | `ch_sh_type` | 1b | [0,1] | 1'b1: Charge share enable only at line reg_ch_sh_nm in 1 frame; 1'b0: Chareg share enable after line reg_ch_sh_nm in 1 frame. | 2K/4K |
| `0x4D[7]` | `force_load_finish` | 1b | [0,1] | Set this value to 1 means all configurations are loaded and USII can start initialization. | 2K/4K |
| `0x4D[15:8]` | `wakeup_clk_num_ext` | 8b | [0,255] | Sleep mode wake up clock pattern number. {reg_wakeup_clk_num_ext, reg_wakeup_clk_num} | 2K/4K |
| `0x4E[7:0]` | `usii_rsv00` | 8b | [0,255] | CNC lock stable counter. If CNC high over reg_usii_rsv0 value, means Source Driver lock stable. | 2K/4K |
| `0x4E[15:8]` | `usii_rsv01` | 8b | [0,255] | [7:4]: Port01 [3:0]: Port00 IA indicator assign | 2K/4K |
| `0x4F[7:0]` | `usii_rsv02` | 8b | [0,255] | [7:4]: Port03 [3:0]: Port02 IA indicator assign | 2K/4K |
| `0x4F[15:8]` | `usii_rsv03` | 8b | [0,255] | [7:4]: Port05 [3:0]: Port04 IA indicator assign | 2K/4K |
| `0x50[7:0]` | `usii_rsv04` | 8b | [0,255] | [7:4]: Port07 [3:0]: Port06 IA indicator assign | 2K/4K |
| `0x50[15:8]` | `usii_rsv05` | 8b | [0,255] | [7:4]: Port09 [3:0]: Port08 IA indicator assign | 2K/4K |
| `0x51[7:0]` | `usii_rsv06` | 8b | [0,255] | [7:4]: Port11 [3:0]: Port10 IA indicator assign | 2K/4K |
| `0x51[15:8]` | `usii_rsv07` | 8b | [0,255] | [7:4]: Port13 [3:0]: Port12 IA indicator assign | 2K/4K |
| `0x52[7:0]` | `usii_rsv08` | 8b | [0,255] | [7:4]: Port15 [3:0]: Port14 IA indicator assign | 2K/4K |
| `0x52[15:8]` | `usii_rsv09` | 8b | [0,255] | [7:4]: Port17 [3:0]: Port16 IA indicator assign | 2K/4K |
| `0x53[7:0]` | `usii_rsv10` | 8b | [0,255] | [7:4]: Port19 [3:0]: Port18 IA indicator assign | 2K/4K |
| `0x53[15:8]` | `usii_rsv11` | 8b | [0,255] | [7:4]: Port21 [3:0]: Port20 IA indicator assign | 2K/4K |
| `0x54[7:0]` | `usii_rsv12` | 8b | [0,255] | [7:4]: Port23 [3:0]: Port22 IA indicator assign | 2K/4K |
| `0x54[15:8]` | `usii_rsv13` | 8b | [0,255] | No use. | 2K/4K |
| `0x55[7:0]` | `usii_rsv14` | 8b | [0,255] | No use. | 2K/4K |
| `0x55[15:8]` | `usii_rsv15` | 8b | [0,255] | No use. | 2K/4K |
| `0x56[0]` | `usii_irq_ind` | 1b | [0,1] | CNC IRQ indicator pulse. | 2K/4K |
| `0x56[1]` | `rx_lt_state` | 1b | [0,1] | CNC IRQ for link training failure. | 2K/4K |
| `0x56[2]` | `sd_irq_state` | 1b | [0,1] | CNC IRQ for Source Driver IRQ. | 2K/4K |
| `0x56[3]` | `cnc_reply_up` | 1b | [0,1] | CNC reply update. If this bit set to 1, it means a CNC reply has been updated. This bit can only be clear to 0 by writ cnc_reply_clr to 1. | 2K/4K |
| `0x56[7:4]` | `cnc_reply_type` | 4b | 0: CNC reply OK;; 1: CNC no response;; 2: CNC IRQ.; 3: CNC is low for too long time;; 4: CNC Manchester coding error.; 5: CNC reply bit error;; 6: CNC reply checksum error." | 4'h0: CNC reply OK; 4'h1: CNC no response; 4'h2: CNC IRQ. 4'h3: CNC is low for too long time; 4'h4: CNC Manchester coding error. 4'h5: CNC reply bit error; 4'h6: CNC reply checksum error. | 2K/4K |
| `0x56[15:8]` | `cnc_reply_data` | 8b | [0,255] | CNC reply data. | 2K/4K |
| `0x57[15:0] + 0x58[15:0]` | `cnc_reply_data_all` | 32b | [0x0,0xFFFFFFFF] | All CNC reply data including CRC byte. | 2K/4K |
| `0x59[15:0] + 0x5A[7:0]` | `usii_ia_io_ctr` | 24b | [0x0,0xFFFFFF] | USII IA indicator active enable. | 2K/4K |
| `0x5A[8]` | `cnc_ia_state` | 1b | [0,1] | CNC state machine is at IA state. Debug use. | 2K/4K |
| `0x5A[9]` | `cnc_mia_state` | 1b | [0,1] | CNC state machine is at MIA state. Debug use. | 2K/4K |
| `0x5A[10]` | `cnc_bcc_state` | 1b | [0,1] | CNC state machine is at BCC state. Debug use. | 2K/4K |
| `0x5A[11]` | `cnc_bcl_state` | 1b | [0,1] | CNC state machine is at BCL state. Debug use. | 2K/4K |
| `0x5A[12]` | `cnc_bc1_state` | 1b | [0,1] | CNC state machine is at BC1 state. Debug use. | 2K/4K |
| `0x5A[13]` | `cnc_dc_state` | 1b | [0,1] | CNC state machine is at DC state. Debug use. | 2K/4K |
| `0x5A[14]` | `cnc_m3l_state` | 1b | [0,1] | CNC state machine is at M3L state. Debug use. | 2K/4K |
| `0x5B[15:0] + 0x5C[11:0]` | `cnc_low_timer` | 28b | [0x0,0xFFFFFFF] | Timer to caculate CNC low time. Debug use. | 2K/4K |
| `0x5C[12]` | `cnc_rx_data` | 1b | [0,1] | CNC rx line. Debug use. | 2K/4K |
| `0x5C[13]` | `cnc_lock_stable` | 1b | [0,1] | CNC is lock stable. Debug use. | 2K/4K |
| `0x5C[14]` | `cnc_low_stable` | 1b | [0,1] | CNC low stable. Debug use. | 2K/4K |
| `0x5C[15]` | `cnc_low_state` | 1b | [0,1] | CNC is low. Debug use. | 2K/4K |
| `0x5D[0]` | `disab_ini_cnc` | 1b | [0,1] | 1'b0: Disable BC, IA and link training CNC command in initialization; 1'b1: Do BC, IA and link training CNC command in initialization; | 2K/4K |
| `0x5D[1]` | `disable_tx_samp` | 1b | [0,1] | Set 1'b1 to disable Source Driver interrupt detection when USII TX is sending command. | 2K/4K |
| `0x5D[2]` | `dis_ini_ctrl2` | 1b | [0,1] | Set 1'b1 to disable send control2 package after link training. Debug use. | 2K/4K |
| `0x5D[3]` | `force_cnc_high` | 1b | [0,1] | Set 1'b1 to force CNC high. | 2K/4K |
| `0x5D[4]` | `force_cnc_low` | 1b | [0,1] | Set 1'b1 to force CNC low. | 2K/4K |
| `0x5D[5]` | `cnc_ini_irq_en` | 1b | [0,1] | Set 1'b1 to force send 1 Source Driver IRQ at initialization. Debug use. | 2K/4K |
| `0x5D[9:6]` | `standby_tm` | 4b | [0,15] | CNC standby timer. | 2K/4K |
| `0x5D[10]` | `single_pix_en` | 1b | [0,1] | Set 1'b1 means USII video input use single pixel bus. | 2K/4K |
| `0x5E[15:0]` | `cnc_ini_irq_st` | 16b | [0x0,0xFFFF] | Initialiation USII TX send Source Driver IRQ start time. | 2K/4K |
| `0x5F[15:0]` | `cnc_ini_irq_end` | 16b | [0x0,0xFFFF] | Initialiation USII TX send Source Driver IRQ stop time. | 2K/4K |
| `0x60[15:0] + 0x61[11:0]` | `cnc_low_irq_tm` | 28b | [0x0,0xFFFFFFF] | If CNC low for too long time, send interrupt to TCON timer. | 2K/4K |
| `0x62[7:0]` | `lt_fast_irq_low` | 8b | [0,255] | If CNC link traing too fast than reg_lt_fast_irq_low and slow than reg_lt_fast_irq_high, this link training is Source Driver IRQ. | 2K/4K |
| `0x62[15:8]` | `lt_fast_irq_high` | 8b | [0,255] | If CNC link traing too fast than reg_lt_fast_irq_low and slow than reg_lt_fast_irq_high, this link training is Source Driver IRQ. | 2K/4K |
| `0x63[4:0]` | `post_dummy_num` | 5b | [0,31] | Post dummy line number. | 2K/4K |
| `0x63[12:8]` | `pre_dummy_num` | 5b | [0,31] | Pre dummy line number. | 2K/4K |
| `0x64[15:0] + 0x65[1:0]` | `hsleep_time` | 18b | [0x0,0x3FFFF] | Horizontal sleep time. | 2K/4K |
| `0x66[15:0] + 0x67[1:0]` | `vsleep_time` | 18b | [0x0,0x3FFFF] | Vertical sleep time. | 2K/4K |
| `0x68[7:4]` | `md_ms_sw_dly` | 4b | [0,15] | Multi drop mode master slave switch delay. | 2K/4K |
| `0x68[8]` | `usii_tx_test` | 1b | [0,1] | If set to 1, USII TX send test pattern instead of video data. | 2K/4K |
| `0x68[11:9]` | `usii_test_sel` | 3b | [0,7] | USII TX test pattern select. 3'h7 for user configuration pattern. | 2K/4K |
| `0x68[12]` | `tx_lt_int_mask` | 1b | [0,1] | Setting 1 mask CNC link training fail interrupt. | 2K/4K |
| `0x68[13]` | `tx_sd_irq_mask` | 1b | [0,1] | Setting 1 mask Source Driver interrupt. | 2K/4K |
| `0x68[14]` | `cnc_low_irq_mask` | 1b | [0,1] | Setting 1 mask CNC low for too long time interrupt. | 2K/4K |
| `0x69[15:0]` | `cnc_init_dly` | 16b | [0x0,0xFFFF] | CNC initial delay time. | 2K/4K |
| `0x6A[7:0]` | `usii_sta_dbg` | 8b | [0,255] | USII TX debug setting. 8'ha1: Keep stable. USII TX keep in stable state. 8'ha2: Force wakeup; 8'ha3: Keep training; 8'ha4: Keep lsp; 8'ha5: Keep idle; 8'ha6: Keep video trans; 8'ha7: Keep sleep; 8'ha8: Keep wakeup. | 2K/4K |
| `0x6A[15:8]` | `cnc_rpy_timeout` | 8b | [0,255] | CNC DC or IA replies timeout. Unit is 10uS. | 2K/4K |
| `0x6B[7:0]` | `lt_timeout` | 8b | [0,255] | Link training timeout. Unit is 10uS. | 2K/4K |
| `0x6B[15:8]` | `release_timeout` | 8b | [0,255] | CNC mode1 link training CNC release timeout. Unit is 10uS. | 2K/4K |
| `0x6C[0]` | `cnc_mode_force_en` | 1b | [0,1] | Force CNC mode enable. 1: force CNC mode. | 2K/4K |
| `0x6C[1]` | `cnc_mode3_force` | 1b | [0,1] | If reg_cnc_mode_force_en is 1'b1 and reg_cnc_mode3_force is also 1'b1, USII TX CNC mode force to mode3. | 2K/4K |
| `0x6C[2]` | `cnc_mode12_set` | 1b | 0: cnc mode1; 1: cnc mode2 | 0: cnc mode1; 1: cnc mode2. | 2K/4K |
| `0x6C[3]` | `force_init_done` | 1b | [0,1] | Force initial done, despite of whether link training fail or link training success. | 2K/4K |
| `0x6C[4]` | `force_lt_fail` | 1b | [0,1] | Force link training fail, despite of whether link training fail or link training success. | 2K/4K |
| `0x6C[5]` | `cnc_ini_ia_en` | 1b | [0,1] | If CNC do IA in init. | 2K/4K |
| `0x6C[8:6]` | `cnc_bc_cmd` | 3b | 0: NA; 1: configuration command; 2: link training command; 3: configuration and link training command | CNC BC command at CNC mode1. 3'h1 : configuration command 3'h2 : link training command 3'h3: configuration and link training command | 2K/4K |
| `0x6C[11:9]` | `usii_bc_impc` | 3b | [0,7] | Termination resistance of CNC BC mode1 IMPC part. | 2K/4K |
| `0x6C[13:12]` | `usii_eq_sw_bc` | 2b | [0,3] | Adjust EQ peak gain of CNC BC mode1 EQ_SW_BC. | 2K/4K |
| `0x6D[2:0]` | `usii_eq_dc_bc` | 3b | [0,7] | Adjust EQ DC gain of CNC BC mode1 EQ_DC_BC. | 2K/4K |
| `0x6D[7:3]` | `usii_bc_ls` | 5b | [0,31] | The link speed of each data lane. CNC BC mode1 and Ctrl2 package LS part. | 2K/4K |
| `0x6D[8]` | `cnc_chk_sum_ign` | 1b | [0,1] | CNC checksum byte enable bit. CNC BC mode1 and DC CHK_SUM_IGN part. | 2K/4K |
| `0x6D[9]` | `cnc_irq_en` | 1b | [0,1] | CNC IRQ enable bit. CNC BC mode1 IRQEN part. | 2K/4K |
| `0x6D[10]` | `usii_scr_en` | 1b | [0,1] | Scramble enable control. CNC BC mode1 and Ctrl2 package SCREN part. | 2K/4K |
| `0x6D[12:11]` | `scrdef` | 2b | [0,3] | Scrambel LFSR selection. CNC BC mode1 and Ctrl2 package SCRDEF part. | 2K/4K |
| `0x6D[13]` | `usii_dum_opt` | 1b | [0,1] | USII dummy line implementation option. 1 means dummy line send as normal line, 0 means dummy line only send k1+Ctrl1+VBD+k2. | 2K/4K |
| `0x6D[15:14]` | `cnc_rxbias` | 2b | [0,3] | CNC BC mode1Rxbias. | 2K/4K |
| `0x6E[3:0]` | `cnc_b3_rsv` | 4b | [0,15] | CNC BC mode1 byte3 bit7:2 reserved part. | 2K/4K |
| `0x6E[11:4]` | `sd_conf` | 8b | [0,255] | CNC BC mode1 byte4 SD_CONFIG part. | 2K/4K |
| `0x6E[12]` | `cnc_cmd_en` | 1b | [0,1] | Set this bit to 1 can manually send a CNC command. Next time to send another CNC command must set this bit to 0 and then set to 1 again. This bit cannot self-clear. | 2K/4K |
| `0x6E[14:13]` | `cnc_cmd` | 2b | 0: BC command; 1: IA command; 2: DC command | If reg_cnc_cmd_en set to 1, USII TX send CNC command type depends on reg_cnc_cmd. 2'b00: BC command 2'b01: IA command 2'b10: DC command | 2K/4K |
| `0x6E[15]` | `cnc_reply_clr` | 1b | [0,1] | Set this bit to 1 will clear cnc_reply_up to 0. Next time to clear cnc_reply_up to 0 must set cnc_reply_clr to 0->1 again. This bit cannot self-clear. | 2K/4K |
| `0x6F[4:0]` | `cnc_dc_sdid` | 5b | [0,31] | CNC DC SDID part. | 2K/4K |
| `0x6F[5]` | `cnc_dc_wrcom` | 1b | [0,1] | CNC DC WRCOM part. 0:Write 1:Read | 2K/4K |
| `0x6F[9:6]` | `cnc_dc_rsv` | 4b | [0,15] | CNC DC byte1 bit5:2 reserved part. | 2K/4K |
| `0x70[9:0]` | `cnc_dc_addr` | 10b | [0,1023] | CNC DC OPADDR part. | 2K/4K |
| `0x71[7:0]` | `cnc_dc_wdata` | 8b | [0,255] | CNC DC OPWDATA part. | 2K/4K |
| `0x71[15:8]` | `preamble_hbit_num` | 8b | [0,255] | Half bit number of CNC preamble | 2K/4K |
| `0x72[3:0]` | `start_hbit_num` | 4b | [0,15] | Half bit number of CNC start. | 2K/4K |
| `0x72[7:4]` | `stop_hbit_num` | 4b | [0,15] | Half bit number of CNC stop. | 2K/4K |
| `0x72[15:8]` | `ia_hbit_num` | 8b | [0,255] | Half bit number of CNC IA. | 2K/4K |
| `0x73[7:0]` | `bc_chk_hbit_num` | 8b | [0,255] | Half bit number of CNC BC. | 2K/4K |
| `0x73[15:8]` | `dc_chk_rhbit_num` | 8b | [0,255] | Half bit number of CNC DC read. | 2K/4K |
| `0x74[7:0]` | `dc_chk_whbit_num` | 8b | [0,255] | Half bit number of CNC DC write. | 2K/4K |
| `0x74[11:8]` | `wait_dl_tm` | 4b | [0,15] | Delay clock cycle to receive CNC reply. | 2K/4K |
| `0x74[15:12] + 0x75[3:0]` | `cnc_st_high` | 8b | [0,255] | CNC reply high limit of CNC start. | 2K/4K |
| `0x75[11:4]` | `cnc_st_low` | 8b | [0,255] | CNC reply low limit of CNC start. | 2K/4K |
| `0x75[15:12]` | `cnc_hbit_high` | 4b | [0,15] | CNC half bit high limit. | 2K/4K |
| `0x76[7:0]` | `cnc_bit_high` | 8b | [0,255] | CNC bit high limit. | 2K/4K |
| `0x76[11:8]` | `ia_rpy_bit_num` | 4b | [0,15] | CNC IA reply bit number. | 2K/4K |
| `0x76[15:12] + 0x77[1:0]` | `dc_rpy_bit_num` | 6b | [0,63] | CNC DC reply bit number. | 2K/4K |
| `0x77[7:2]` | `stop_dl_tm` | 6b | [0,63] | CNC Stop symbol detect counter. | 2K/4K |
| `0x78[4:0]` | `cnc_ia_sdnm` | 5b | [0,31] | Manual IA command SD number. | 2K/4K |
| `0x78[12:8]` | `cnc_ia_sdid` | 5b | [0,31] | Manual IA command SDID. | 2K/4K |
| `0x79[3:0]` | `usii_dbg0_sel` | 4b | [0,15] | — | 2K/4K |
| `0x79[7:4]` | `usii_dbg1_sel` | 4b | [0,15] | — | 2K/4K |
| `0x79[11:8]` | `usii_dbg2_sel` | 4b | [0,15] | — | 2K/4K |
| `0x79[15:12]` | `usii_dbg3_sel` | 4b | [0,15] | — | 2K/4K |
| `0x7A[3:0]` | `pro_dbg_sel` | 4b | [0,15] | Debug function. | 2K/4K |
| `0x7B[15:0] + 0x7C[15:0]` | `usii_test_pat_a` | 32b | [0x0,0xFFFFFFFF] | USII TX user configuration pattern. 80bit length.(0~31bit) | 2K/4K |
| `0x7D[15:0] + 0x7E[15:0]` | `usii_test_pat_b` | 32b | [0x0,0xFFFFFFFF] | USII TX user configuration pattern. 80bit length.(32~63bit) | 2K/4K |
| `0x7F[15:0]` | `usii_test_pat_c` | 16b | [0x0,0xFFFF] | USII TX user configuration pattern. 80bit length.(64~79bit) | 2K/4K |
## Bank `0x12449` — TCBK9 (97 fields)

> **Hardware Domain**: Built-in per-subpixel TCON diagnostic pattern generator (`line*_subp*`).
> **Dump Command**: `echo Dump,0x12449 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25`

| Word Offset & Bits | Field Name | Width | Range / Enum | Description | Scope |
| --- | --- | ---: | --- | --- | --- |
| `0x01[0]` | `block_test_en` | 1b | [0,1] | block test pattern en | 2K/4K |
| `0x08[9:0]` | `line0_subp00_B` | 10b | [0,1023] | — | 2K/4K |
| `0x09[9:0]` | `line0_subp01_W` | 10b | [0,1023] | — | 2K/4K |
| `0x0A[9:0]` | `line0_subp02_R` | 10b | [0,1023] | — | 2K/4K |
| `0x0B[9:0]` | `line0_subp03_G` | 10b | [0,1023] | — | 2K/4K |
| `0x0C[9:0]` | `line0_subp04_B` | 10b | [0,1023] | — | 2K/4K |
| `0x0D[9:0]` | `line0_subp05_W` | 10b | [0,1023] | — | 2K/4K |
| `0x0E[9:0]` | `line0_subp06_R` | 10b | [0,1023] | — | 2K/4K |
| `0x0F[9:0]` | `line0_subp07_G` | 10b | [0,1023] | — | 2K/4K |
| `0x10[9:0]` | `line0_subp08_B` | 10b | [0,1023] | — | 2K/4K |
| `0x11[9:0]` | `line0_subp09_W` | 10b | [0,1023] | — | 2K/4K |
| `0x12[9:0]` | `line0_subp10_R` | 10b | [0,1023] | — | 2K/4K |
| `0x13[9:0]` | `line0_subp11_G` | 10b | [0,1023] | — | 2K/4K |
| `0x14[9:0]` | `line0_subp12_B` | 10b | [0,1023] | — | 2K/4K |
| `0x15[9:0]` | `line0_subp13_W` | 10b | [0,1023] | — | 2K/4K |
| `0x16[9:0]` | `line0_subp14_R` | 10b | [0,1023] | — | 2K/4K |
| `0x17[9:0]` | `line0_subp15_G` | 10b | [0,1023] | — | 2K/4K |
| `0x18[9:0]` | `line0_subp16_B` | 10b | [0,1023] | — | 2K/4K |
| `0x19[9:0]` | `line0_subp17_W` | 10b | [0,1023] | — | 2K/4K |
| `0x1A[9:0]` | `line0_subp18_R` | 10b | [0,1023] | — | 2K/4K |
| `0x1B[9:0]` | `line0_subp19_G` | 10b | [0,1023] | — | 2K/4K |
| `0x1C[9:0]` | `line0_subp20_B` | 10b | [0,1023] | — | 2K/4K |
| `0x1D[9:0]` | `line0_subp21_W` | 10b | [0,1023] | — | 2K/4K |
| `0x1E[9:0]` | `line0_subp22_R` | 10b | [0,1023] | — | 2K/4K |
| `0x1F[9:0]` | `line0_subp23_G` | 10b | [0,1023] | — | 2K/4K |
| `0x20[9:0]` | `line1_subp00_R` | 10b | [0,1023] | — | 2K/4K |
| `0x21[9:0]` | `line1_subp01_G` | 10b | [0,1023] | — | 2K/4K |
| `0x22[9:0]` | `line1_subp02_B` | 10b | [0,1023] | — | 2K/4K |
| `0x23[9:0]` | `line1_subp03_W` | 10b | [0,1023] | — | 2K/4K |
| `0x24[9:0]` | `line1_subp04_R` | 10b | [0,1023] | — | 2K/4K |
| `0x25[9:0]` | `line1_subp05_G` | 10b | [0,1023] | — | 2K/4K |
| `0x26[9:0]` | `line1_subp06_B` | 10b | [0,1023] | — | 2K/4K |
| `0x27[9:0]` | `line1_subp07_W` | 10b | [0,1023] | — | 2K/4K |
| `0x28[9:0]` | `line1_subp08_R` | 10b | [0,1023] | — | 2K/4K |
| `0x29[9:0]` | `line1_subp09_G` | 10b | [0,1023] | — | 2K/4K |
| `0x2A[9:0]` | `line1_subp10_B` | 10b | [0,1023] | — | 2K/4K |
| `0x2B[9:0]` | `line1_subp11_W` | 10b | [0,1023] | — | 2K/4K |
| `0x2C[9:0]` | `line1_subp12_R` | 10b | [0,1023] | — | 2K/4K |
| `0x2D[9:0]` | `line1_subp13_G` | 10b | [0,1023] | — | 2K/4K |
| `0x2E[9:0]` | `line1_subp14_B` | 10b | [0,1023] | — | 2K/4K |
| `0x2F[9:0]` | `line1_subp15_W` | 10b | [0,1023] | — | 2K/4K |
| `0x30[9:0]` | `line1_subp16_R` | 10b | [0,1023] | — | 2K/4K |
| `0x31[9:0]` | `line1_subp17_G` | 10b | [0,1023] | — | 2K/4K |
| `0x32[9:0]` | `line1_subp18_B` | 10b | [0,1023] | — | 2K/4K |
| `0x33[9:0]` | `line1_subp19_W` | 10b | [0,1023] | — | 2K/4K |
| `0x34[9:0]` | `line1_subp20_R` | 10b | [0,1023] | — | 2K/4K |
| `0x35[9:0]` | `line1_subp21_G` | 10b | [0,1023] | — | 2K/4K |
| `0x36[9:0]` | `line1_subp22_B` | 10b | [0,1023] | — | 2K/4K |
| `0x37[9:0]` | `line1_subp23_W` | 10b | [0,1023] | — | 2K/4K |
| `0x38[9:0]` | `line2_subp00_B` | 10b | [0,1023] | — | 2K/4K |
| `0x39[9:0]` | `line2_subp01_W` | 10b | [0,1023] | — | 2K/4K |
| `0x3A[9:0]` | `line2_subp02_R` | 10b | [0,1023] | — | 2K/4K |
| `0x3B[9:0]` | `line2_subp03_G` | 10b | [0,1023] | — | 2K/4K |
| `0x3C[9:0]` | `line2_subp04_B` | 10b | [0,1023] | — | 2K/4K |
| `0x3D[9:0]` | `line2_subp05_W` | 10b | [0,1023] | — | 2K/4K |
| `0x3E[9:0]` | `line2_subp06_R` | 10b | [0,1023] | — | 2K/4K |
| `0x3F[9:0]` | `line2_subp07_G` | 10b | [0,1023] | — | 2K/4K |
| `0x40[9:0]` | `line2_subp08_B` | 10b | [0,1023] | — | 2K/4K |
| `0x41[9:0]` | `line2_subp09_W` | 10b | [0,1023] | — | 2K/4K |
| `0x42[9:0]` | `line2_subp10_R` | 10b | [0,1023] | — | 2K/4K |
| `0x43[9:0]` | `line2_subp11_G` | 10b | [0,1023] | — | 2K/4K |
| `0x44[9:0]` | `line2_subp12_B` | 10b | [0,1023] | — | 2K/4K |
| `0x45[9:0]` | `line2_subp13_W` | 10b | [0,1023] | — | 2K/4K |
| `0x46[9:0]` | `line2_subp14_R` | 10b | [0,1023] | — | 2K/4K |
| `0x47[9:0]` | `line2_subp15_G` | 10b | [0,1023] | — | 2K/4K |
| `0x48[9:0]` | `line2_subp16_B` | 10b | [0,1023] | — | 2K/4K |
| `0x49[9:0]` | `line2_subp17_W` | 10b | [0,1023] | — | 2K/4K |
| `0x4A[9:0]` | `line2_subp18_R` | 10b | [0,1023] | — | 2K/4K |
| `0x4B[9:0]` | `line2_subp19_G` | 10b | [0,1023] | — | 2K/4K |
| `0x4C[9:0]` | `line2_subp20_B` | 10b | [0,1023] | — | 2K/4K |
| `0x4D[9:0]` | `line2_subp21_W` | 10b | [0,1023] | — | 2K/4K |
| `0x4E[9:0]` | `line2_subp22_R` | 10b | [0,1023] | — | 2K/4K |
| `0x4F[9:0]` | `line2_subp23_G` | 10b | [0,1023] | — | 2K/4K |
| `0x50[9:0]` | `line3_subp00_R` | 10b | [0,1023] | — | 2K/4K |
| `0x51[9:0]` | `line3_subp01_G` | 10b | [0,1023] | — | 2K/4K |
| `0x52[9:0]` | `line3_subp02_B` | 10b | [0,1023] | — | 2K/4K |
| `0x53[9:0]` | `line3_subp03_W` | 10b | [0,1023] | — | 2K/4K |
| `0x54[9:0]` | `line3_subp04_R` | 10b | [0,1023] | — | 2K/4K |
| `0x55[9:0]` | `line3_subp05_G` | 10b | [0,1023] | — | 2K/4K |
| `0x56[9:0]` | `line3_subp06_B` | 10b | [0,1023] | — | 2K/4K |
| `0x57[9:0]` | `line3_subp07_W` | 10b | [0,1023] | — | 2K/4K |
| `0x58[9:0]` | `line3_subp08_R` | 10b | [0,1023] | — | 2K/4K |
| `0x59[9:0]` | `line3_subp09_G` | 10b | [0,1023] | — | 2K/4K |
| `0x5A[9:0]` | `line3_subp10_B` | 10b | [0,1023] | — | 2K/4K |
| `0x5B[9:0]` | `line3_subp11_W` | 10b | [0,1023] | — | 2K/4K |
| `0x5C[9:0]` | `line3_subp12_R` | 10b | [0,1023] | — | 2K/4K |
| `0x5D[9:0]` | `line3_subp13_G` | 10b | [0,1023] | — | 2K/4K |
| `0x5E[9:0]` | `line3_subp14_B` | 10b | [0,1023] | — | 2K/4K |
| `0x5F[9:0]` | `line3_subp15_W` | 10b | [0,1023] | — | 2K/4K |
| `0x60[9:0]` | `line3_subp16_R` | 10b | [0,1023] | — | 2K/4K |
| `0x61[9:0]` | `line3_subp17_G` | 10b | [0,1023] | — | 2K/4K |
| `0x62[9:0]` | `line3_subp18_B` | 10b | [0,1023] | — | 2K/4K |
| `0x63[9:0]` | `line3_subp19_W` | 10b | [0,1023] | — | 2K/4K |
| `0x64[9:0]` | `line3_subp20_R` | 10b | [0,1023] | — | 2K/4K |
| `0x65[9:0]` | `line3_subp21_G` | 10b | [0,1023] | — | 2K/4K |
| `0x66[9:0]` | `line3_subp22_B` | 10b | [0,1023] | — | 2K/4K |
| `0x67[9:0]` | `line3_subp23_W` | 10b | [0,1023] | — | 2K/4K |
