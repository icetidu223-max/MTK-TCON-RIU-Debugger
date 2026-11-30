import * as Neutralino from '@neutralinojs/lib';
import type { SerialPortDescriptor, UartTransport } from './types';

export function isNeutralinoDesktop(): boolean {
  return typeof window !== 'undefined' && typeof (window as { NL_PORT?: unknown }).NL_PORT === 'number';
}

type PendingReply = {
  match: (prefix: string) => boolean;
  resolve: (parts: string[]) => void;
  reject: (err: Error) => void;
  timer: number;
};

export class NeutralinoComTransport implements UartTransport {
  readonly kind = 'neutralino-com' as const;
  readonly label = 'Native Windows COM';

  private procId: number | null = null;
  private connectedPort: string | null = null;
  private stdoutBuf = '';
  private listenerRegistered = false;
  private pending: PendingReply | null = null;
  private dataListeners = new Set<(chunk: string) => void>();
  private disconnectListeners = new Set<(reason?: string) => void>();
  private decoder = new TextDecoder('utf-8', { fatal: false });
  private encoder = new TextEncoder();
  private initPromise: Promise<void> | null = null;

  isAvailable(): boolean {
    return isNeutralinoDesktop();
  }

  isConnected(): boolean {
    return this.connectedPort !== null && this.procId !== null;
  }

  private async ensureBridgeRunning(): Promise<void> {
    if (this.procId !== null) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.spawnBridge();
    try {
      await this.initPromise;
    } finally {
      this.initPromise = null;
    }
  }

  private async spawnBridge(): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Native COM bridge is only available in the desktop .exe runtime');
    }

    if (!this.listenerRegistered) {
      this.listenerRegistered = true;
      Neutralino.events.on('spawnedProcess', (evt: CustomEvent<{ id: number; action: string; data: unknown }>) => {
        const detail = evt.detail;
        if (!detail || detail.id !== this.procId) return;
        if (detail.action === 'stdOut' && typeof detail.data === 'string') {
          this.handleStdoutChunk(detail.data);
        } else if (detail.action === 'exit') {
          this.procId = null;
          if (this.connectedPort) {
            this.connectedPort = null;
            for (const fn of this.disconnectListeners) fn('Serial bridge process exited');
          }
        }
      });

      Neutralino.events.on('windowClose', async () => {
        await this.shutdownBridge();
        await Neutralino.app.exit(0);
      });
    }

    const tempDir = await Neutralino.os.getPath('temp');
    const bridgeDir = `${tempDir}\\tcon-riu-debugger`;
    const bridgeExe = `${bridgeDir}\\serial-bridge-v1.exe`;

    try {
      await Neutralino.filesystem.createDirectory(bridgeDir);
    } catch {
      // already exists
    }

    const resp = await fetch('./native/serial-bridge.exe');
    if (!resp.ok) {
      throw new Error(`Failed to load embedded serial bridge binary (${resp.status})`);
    }
    const exeBytes = await resp.arrayBuffer();

    let needWrite = true;
    try {
      const stats = await Neutralino.filesystem.getStats(bridgeExe);
      if (stats.size === exeBytes.byteLength) needWrite = false;
    } catch {
      needWrite = true;
    }
    if (needWrite) {
      await Neutralino.filesystem.writeBinaryFile(bridgeExe, exeBytes);
    }

    const readyPromise = this.waitForReply((p) => p === 'READY', 5000);
    const proc = await Neutralino.os.spawnProcess(`"${bridgeExe}"`);
    this.procId = proc.id;
    await readyPromise;
  }

  private handleStdoutChunk(chunk: string): void {
    this.stdoutBuf += chunk;
    let idx: number;
    while ((idx = this.stdoutBuf.indexOf('\n')) >= 0) {
      const rawLine = this.stdoutBuf.slice(0, idx).replace(/\r$/, '');
      this.stdoutBuf = this.stdoutBuf.slice(idx + 1);
      if (!rawLine) continue;
      this.handleProtocolLine(rawLine);
    }
  }

  private handleProtocolLine(line: string): void {
    const parts = line.split('\t');
    const tag = parts[0];

    if (tag === 'RX' && parts[1]) {
      const bytes = base64ToUint8(parts[1]);
      const text = this.decoder.decode(bytes, { stream: true });
      if (text) {
        for (const fn of this.dataListeners) fn(text);
      }
      return;
    }

    if (tag === 'DISCONNECTED') {
      this.connectedPort = null;
      for (const fn of this.disconnectListeners) fn('Serial connection closed');
      return;
    }

    if (this.pending) {
      const p = this.pending;
      if (tag === 'ERR') {
        this.pending = null;
        window.clearTimeout(p.timer);
        p.reject(new Error(parts.slice(1).join(' ') || 'Serial port operation failed'));
        return;
      }
      if (p.match(tag)) {
        this.pending = null;
        window.clearTimeout(p.timer);
        p.resolve(parts);
      }
    }
  }

  private waitForReply(match: (prefix: string) => boolean, timeoutMs: number): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        if (this.pending && this.pending.resolve === resolve) {
          this.pending = null;
        }
        reject(new Error('Timed out waiting for native serial bridge response'));
      }, timeoutMs);
      this.pending = { match, resolve, reject, timer };
    });
  }

  private async sendBridgeCmd(
    cmdLine: string,
    expectTag: string,
    timeoutMs = 4000,
  ): Promise<string[]> {
    await this.ensureBridgeRunning();
    if (this.procId === null) throw new Error('Serial bridge is not running');
    const reply = this.waitForReply((t) => t === expectTag, timeoutMs);
    await Neutralino.os.updateSpawnedProcess(this.procId, 'stdIn', cmdLine + '\n');
    return reply;
  }

  async listPorts(): Promise<SerialPortDescriptor[]> {
    const parts = await this.sendBridgeCmd('LIST', 'PORTS', 3000);
    const raw = (parts[1] ?? '').trim();
    if (!raw) return [];
    return raw
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((port) => ({ id: port, label: port }));
  }

  async connect(options: { portId?: string; baudRate: number }): Promise<string> {
    if (!options.portId) throw new Error('Please select a COM port first');
    const parts = await this.sendBridgeCmd(
      `OPEN\t${options.portId}\t${options.baudRate}`,
      'OPENED',
      4000,
    );
    this.connectedPort = parts[1] || options.portId;
    return `${this.connectedPort} @ ${options.baudRate}`;
  }

  async write(text: string): Promise<void> {
    if (!this.isConnected()) throw new Error('Serial port is not connected');
    const bytes = this.encoder.encode(text);
    const b64 = uint8ToBase64(bytes);
    await this.sendBridgeCmd(`WRITE\t${b64}`, 'WROTE', 3000);
  }

  async disconnect(): Promise<void> {
    if (this.procId !== null && this.connectedPort !== null) {
      try {
        await this.sendBridgeCmd('CLOSE', 'CLOSED', 2000);
      } catch {
        // ignore
      }
    }
    this.connectedPort = null;
  }

  async shutdownBridge(): Promise<void> {
    if (this.procId === null) return;
    const id = this.procId;
    this.procId = null;
    this.connectedPort = null;
    try {
      await Neutralino.os.updateSpawnedProcess(id, 'stdIn', 'QUIT\n');
    } catch {
      // ignore
    }
    try {
      await Neutralino.os.updateSpawnedProcess(id, 'exit');
    } catch {
      // ignore
    }
  }

  onData(listener: (chunk: string) => void): () => void {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }

  onDisconnect(listener: (reason?: string) => void): () => void {
    this.disconnectListeners.add(listener);
    return () => this.disconnectListeners.delete(listener);
  }
}

function uint8ToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}
