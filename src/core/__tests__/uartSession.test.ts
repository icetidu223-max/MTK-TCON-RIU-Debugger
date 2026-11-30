import assert from 'node:assert/strict';
import test from 'node:test';
import { createDemoWorkbook } from '../demoWorkbook';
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
