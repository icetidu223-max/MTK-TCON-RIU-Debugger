import assert from 'node:assert/strict';
import test from 'node:test';
import { createBuiltinPresetWorkbook, createDemoWorkbook } from '../demoWorkbook';
import { unpackRegisterFromDump } from '../riuCodec';
import { MockBoardTransport } from '../../uart/mockBoardTransport';
import { RiuSession } from '../../uart/riuSession';

test('RiuSession performs framed Dump, WordR, WordW + atomic GPO commit over MockBoardTransport', async () => {
  const wb = createDemoWorkbook();
  const mock = new MockBoardTransport(wb);
  const logs: string[] = [];
  const session = new RiuSession((dir, text) => logs.push(`${dir}:${text}`));

  await mock.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  session.attach(mock);

  // 1. Probe board shell and /proc/utopia_mdb/riuinfo
  const probe = await session.probeBoard();
  assert.equal(probe.shellOk, true);
  assert.equal(probe.riuinfoOk, true);

  // 2. Batch dump TCBK6 and verify demo board diff (101 on board vs 100 in Excel)
  const gpio = wb.sheets.find((s) => s.name === 'GPIO')!;
  const lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;
  const dumps = await session.dumpBanks([0x12446, 0x12444]);
  assert.equal(unpackRegisterFromDump(lcnt, dumps), 101);

  // 3. Write 105 with atomic GPO0 double-buffer latch
  const cmds = await session.writeRegister(lcnt, 105, true);
  assert.equal(cmds.length, 3);

  // Verify hardware word + GPO0 update bit 0 on 0x12444[0x59] were updated!
  assert.equal(mock.getBankWord(0x12446, 0x05) & 0x1fff, 105);
  assert.equal(mock.getBankWord(0x12444, 0x59) & 0x0001, 1);

  // 4. Read back via single WordR
  const readBack = await session.readRegister(lcnt);
  assert.equal(readBack, 105);

  // 5. Multi-word 24-bit PWM write & readback
  const sc = wb.sheets.find((s) => s.name === 'SC')!;
  const pwm0 = sc.items.find((i) => i.name === 'pwm0_offset')!;
  await session.writeRegister(pwm0, 0x123456, true);
  const pwmRead = await session.readRegister(pwm0);
  assert.equal(pwmRead, 0x123456);

  // 6. Raw Ctrl+C control char breaks into console:/ # and triggers rx observer
  let rxSeen = '';
  const unsub = session.onRawRx((chunk) => {
    rxSeen += chunk;
  });
  await session.sendControlChar('\x03');
  unsub();
  assert.match(rxSeen, /console:\/\s*#/);
});

test('RiuSession supports MT9219 (MT5873) GKI (no /dev/mem) auto-insmod clk_dbg.ko, /proc/clkdbg R/W & panel_reg_dump', async () => {
  const wb = createBuiltinPresetWorkbook('mt9219');
  const mock = new MockBoardTransport(wb);
  const logs: string[] = [];
  const session = new RiuSession((dir, text) => logs.push(`${dir}:${text}`));

  await mock.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  session.attach(mock);

  // Fresh GKI board: /dev/mem does NOT exist and clk_dbg.ko is not loaded yet
  assert.equal(mock.isClkdbgLoaded(), false);

  // 1. Probe detects MT9219 sysfs panel_reg_dump, auto-loads clk_dbg.ko, and honestly reports /dev/mem missing
  const probe = await session.probeBoard();
  assert.equal(probe.shellOk, true);
  assert.equal(probe.riuinfoOk, false);
  assert.equal(probe.mt9219SysfsOk, true);
  assert.equal(probe.clkdbgOk, true);
  assert.equal(probe.clkdbgLoadedByProbe, true);
  assert.equal(mock.isClkdbgLoaded(), true);
  assert.equal(probe.devmemNodeOk, false);
  assert.equal(probe.devmemOk, false);
  assert.equal(probe.detectedProtocol, 'mt9219-sysfs-devmem');
  assert.equal(probe.detectedWriteBackend, 'clkdbg');

  // Switch session protocol as store.probeBoard() does
  session.setProtocol(probe.detectedProtocol!);

  // 2. Dump TCBK6 (0x2446), SC24 (0xA324), SCA0 (0xA3A0) via sysfs panel_reg_dump
  const gpio = wb.sheets.find((s) => s.name === 'GPIO')!;
  const lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;
  const sc = wb.sheets.find((s) => s.name === 'SC')!;
  const frc = sc.items.find((i) => i.name === 'dither_frc_on')!;
  const htotal = sc.items.find((i) => i.name === 'PanelHTotal')!;

  const dumps = await session.dumpBanks([0x2446, 0x2444, 0xa324, 0xa3a0]);
  assert.equal(unpackRegisterFromDump(lcnt, dumps), 101); // injected demo diff 101 vs 100
  assert.equal(unpackRegisterFromDump(frc, dumps), 1);
  assert.equal(unpackRegisterFromDump(htotal, dumps), 2199);

  // 3. Write GPO0 LCNT=105 via /proc/clkdbg RMW + atomic GPO0 shadow latch on 0x2444[0x59].bit0
  const cmds = await session.writeRegister(lcnt, 105, true);
  assert.equal(cmds.length, 3);
  assert.equal(mock.getBankWord(0x2446, 0x05) & 0x1fff, 105);
  assert.equal(mock.getBankWord(0x2444, 0x59) & 0x0001, 1);

  // 4. Read back via /proc/clkdbg reg_read
  assert.equal(await session.readRegister(lcnt), 105);

  // 5. Full-word write on Scaler bank SCA0 (0xA3A0[0x13] -> 0x1D47404C)
  await session.writeRegister(htotal, 2249, true);
  assert.equal(mock.getBankWord(0xa3a0, 0x13), 2249);
  assert.equal(await session.readRegister(htotal), 2249);

  // 6. Toggle single bit on SC24 (0xA324[0x3F].bit0 dither_frc_on -> 0 via reg_clr)
  await session.writeRegister(frc, 0, true);
  assert.equal(mock.getBankWord(0xa324, 0x3f) & 1, 0);
  assert.equal(await session.readRegister(frc), 0);

  // 7. Multi-word 24-bit PWM write & readback on 0x243B via /proc/clkdbg
  const pwm0 = sc.items.find((i) => i.name === 'pwm0_offset')!;
  await session.writeRegister(pwm0, 0x123456, true);
  assert.equal(await session.readRegister(pwm0), 0x123456);

  // 8. Simulate board reboot (clk_dbg.ko unloads mid-session) -> write auto-reloads clk_dbg.ko & succeeds!
  mock.setMt9219Capabilities({ clkdbgLoaded: false });
  await session.writeRegister(frc, 1, true);
  assert.equal(mock.isClkdbgLoaded(), true);
  assert.equal(mock.getBankWord(0xa324, 0x3f) & 1, 1);
});

test('RiuSession auto-loads clk_dbg.ko on direct MT9219 write without prior Probe, and falls back to devmem when /dev/mem exists', async () => {
  const wb = createBuiltinPresetWorkbook('mt9219');
  const gpio = wb.sheets.find((s) => s.name === 'GPIO')!;
  const lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;

  // Case A: Direct write without clicking Probe first (exact real-board flow)
  const mockA = new MockBoardTransport(wb);
  const sessionA = new RiuSession(() => undefined);
  sessionA.setProtocol('mt9219-sysfs-devmem');
  await mockA.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  sessionA.attach(mockA);
  assert.equal(mockA.isClkdbgLoaded(), false);

  await sessionA.writeRegister(lcnt, 112, true);
  assert.equal(mockA.isClkdbgLoaded(), true);
  assert.equal(mockA.getBankWord(0x2446, 0x05) & 0x1fff, 112);

  // Case B: clk_dbg.ko blocked + /dev/mem missing -> throws actionable error
  const mockB = new MockBoardTransport(wb);
  mockB.setMt9219Capabilities({ clkdbgLoaded: false, clkdbgAllowInsmod: false, hasDevMemNode: false });
  const sessionB = new RiuSession(() => undefined);
  sessionB.setProtocol('mt9219-sysfs-devmem');
  await mockB.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  sessionB.attach(mockB);
  await assert.rejects(
    () => sessionB.writeRegister(lcnt, 120, true),
    /clk_dbg\.ko|setenforce 0/,
  );

  // Case C: clk_dbg.ko blocked + /dev/mem present (eng kernel) -> auto-falls back to devmem and succeeds
  const mockC = new MockBoardTransport(wb);
  mockC.setMt9219Capabilities({ clkdbgLoaded: false, clkdbgAllowInsmod: false, hasDevMemNode: true });
  const sessionC = new RiuSession(() => undefined);
  sessionC.setProtocol('mt9219-sysfs-devmem');
  await mockC.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  sessionC.attach(mockC);
  await sessionC.writeRegister(lcnt, 128, true);
  assert.equal(sessionC.getMt9219Config().writeBackend, 'devmem');
  assert.equal(mockC.getBankWord(0x2446, 0x05) & 0x1fff, 128);
});

test('RiuSession auto-switches MT9603 (MT5876) GKI board from utopia-riuinfo to panel_reg_dump + clkdbg on first read or write without prior Probe', async () => {
  // User loads MT9603 workbook (default protocol = utopia-riuinfo, 20-bit bank IDs like 0x12421 / 0x12446 / 0x3A324)
  // but connects to a Linux 5.x GKI MT9603 (MT5876) board that has panel_reg_dump + clk_dbg.ko and NO /proc/utopia_mdb/riuinfo.
  const wb = createBuiltinPresetWorkbook('mt9603');
  const gpio = wb.sheets.find((s) => s.name === 'GPIO')!;
  const lcnt = gpio.items.find((i) => i.name === 'gpo0_entry0_cmd1_LCNT')!;

  // Case A: Direct Read Sheet / dumpBanks without clicking Probe first
  const mockRead = new MockBoardTransport(wb);
  mockRead.setProtocol('mt9219-sysfs-devmem');
  let autoSwitchedTo: string | null = null;
  const sessionRead = new RiuSession(
    () => undefined,
    undefined,
    (proto) => {
      autoSwitchedTo = proto;
    },
  );
  // Session starts in default utopia-riuinfo mode (exact MT9603 default!)
  assert.equal(sessionRead.getProtocol(), 'utopia-riuinfo');
  await mockRead.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  sessionRead.attach(mockRead);

  const dumps = await sessionRead.dumpBanks([0x12421, 0x12446, 0x12444, 0x3a324]);
  assert.equal(autoSwitchedTo, 'mt9219-sysfs-devmem');
  assert.equal(sessionRead.getProtocol(), 'mt9219-sysfs-devmem');
  assert.equal(unpackRegisterFromDump(lcnt, dumps), 101);
  assert.equal(mockRead.isClkdbgLoaded(), true);

  // Subsequent write works via /proc/clkdbg with 20-bit bank key masked to 16-bit
  await sessionRead.writeRegister(lcnt, 118, true);
  assert.equal(mockRead.getBankWord(0x2446, 0x05) & 0x1fff, 118);
  assert.equal(await sessionRead.readRegister(lcnt), 118);

  // Case B: Direct Write without any prior Probe or Read
  const mockWrite = new MockBoardTransport(wb);
  mockWrite.setProtocol('mt9219-sysfs-devmem');
  let writeAutoSwitched: string | null = null;
  const sessionWrite = new RiuSession(
    () => undefined,
    undefined,
    (proto) => {
      writeAutoSwitched = proto;
    },
  );
  await mockWrite.connect({ portId: 'MOCK-UART0', baudRate: 115200 });
  sessionWrite.attach(mockWrite);

  await sessionWrite.writeRegister(lcnt, 132, true);
  assert.equal(writeAutoSwitched, 'mt9219-sysfs-devmem');
  assert.equal(sessionWrite.getProtocol(), 'mt9219-sysfs-devmem');
  assert.equal(mockWrite.getBankWord(0x2446, 0x05) & 0x1fff, 132);
});
