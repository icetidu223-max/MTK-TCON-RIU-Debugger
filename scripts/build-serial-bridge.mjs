import { existsSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcFile = path.join(root, 'native', 'SerialBridge.cs');
const outDir = path.join(root, 'public', 'native');
const outExe = path.join(outDir, 'serial-bridge.exe');

if (process.platform !== 'win32') {
  console.log('[build-serial-bridge] Non-Windows platform detected; skipping C# serial-bridge.exe build.');
  process.exit(0);
}

const candidates = [
  'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
  'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe',
];

const csc = candidates.find((p) => existsSync(p));
if (!csc) {
  throw new Error('Cannot find .NET Framework 4.x csc.exe to compile native/SerialBridge.cs');
}

mkdirSync(outDir, { recursive: true });
const args = [
  '/nologo',
  '/optimize+',
  '/target:exe',
  `/out:${outExe}`,
  '/r:System.dll',
  srcFile,
];

const res = spawnSync(csc, args, { stdio: 'inherit' });
if (res.error) throw res.error;
if (res.status !== 0) {
  process.exit(res.status ?? 1);
}
console.log(`[build-serial-bridge] Built ${outExe}`);
