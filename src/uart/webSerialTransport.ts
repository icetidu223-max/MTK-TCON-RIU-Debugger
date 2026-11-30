import type { SerialPortDescriptor, UartTransport } from './types';

type WebSerialPortLike = {
  open(options: { baudRate: number; dataBits?: number; stopBits?: number; parity?: string }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  getInfo?: () => { usbVendorId?: number; usbProductId?: number };
};

type NavigatorWithSerial = Navigator & {
  serial?: {
    requestPort(): Promise<WebSerialPortLike>;
    getPorts(): Promise<WebSerialPortLike[]>;
  };
};

export class WebSerialTransport implements UartTransport {
  readonly kind = 'web-serial' as const;
  readonly label = 'Browser Web Serial';

  private port: WebSerialPortLike | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private readLoopRunning = false;
  private dataListeners = new Set<(chunk: string) => void>();
  private disconnectListeners = new Set<(reason?: string) => void>();
  private decoder = new TextDecoder('utf-8', { fatal: false });
  private encoder = new TextEncoder();

  isAvailable(): boolean {
    return typeof navigator !== 'undefined' && Boolean((navigator as NavigatorWithSerial).serial);
  }

  isConnected(): boolean {
    return this.port !== null && this.readLoopRunning;
  }

  async listPorts(): Promise<SerialPortDescriptor[]> {
    if (!this.isAvailable()) return [];
    const serial = (navigator as NavigatorWithSerial).serial!;
    const granted = await serial.getPorts();
    const list: SerialPortDescriptor[] = [
      { id: '__picker__', label: 'Select a new COM port (Browser picker)...' },
    ];
    granted.forEach((p, idx) => {
      const info = p.getInfo?.() ?? {};
      const vid = info.usbVendorId !== undefined ? `VID:${info.usbVendorId.toString(16).toUpperCase()}` : '';
      const pid = info.usbProductId !== undefined ? `PID:${info.usbProductId.toString(16).toUpperCase()}` : '';
      const tag = [vid, pid].filter(Boolean).join(' ');
      list.push({
        id: `granted:${idx}`,
        label: tag ? `Authorized Port #${idx + 1} (${tag})` : `Authorized Port #${idx + 1}`,
      });
    });
    return list;
  }

  async connect(options: { portId?: string; baudRate: number }): Promise<string> {
    if (!this.isAvailable()) {
      throw new Error('Web Serial API is not supported in this browser (use Chrome/Edge or the Windows desktop .exe).');
    }
    await this.disconnect();

    const serial = (navigator as NavigatorWithSerial).serial!;
    let selectedPort: WebSerialPortLike;
    if (options.portId && options.portId.startsWith('granted:')) {
      const idx = Number.parseInt(options.portId.slice('granted:'.length), 10);
      const granted = await serial.getPorts();
      selectedPort = granted[idx] ?? (await serial.requestPort());
    } else {
      selectedPort = await serial.requestPort();
    }

    await selectedPort.open({
      baudRate: options.baudRate,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
    });

    this.port = selectedPort;
    if (selectedPort.writable) {
      this.writer = selectedPort.writable.getWriter();
    }
    this.readLoopRunning = true;
    void this.startReadLoop(selectedPort);

    const info = selectedPort.getInfo?.() ?? {};
    const detail =
      info.usbVendorId !== undefined
        ? `USB ${info.usbVendorId.toString(16).toUpperCase()}:${(info.usbProductId ?? 0).toString(16).toUpperCase()}`
        : 'Web Serial';
    return `${detail} @ ${options.baudRate}`;
  }

  private async startReadLoop(port: WebSerialPortLike): Promise<void> {
    if (!port.readable) return;
    this.reader = port.readable.getReader();
    try {
      while (this.readLoopRunning) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          const text = this.decoder.decode(value, { stream: true });
          if (text) {
            for (const fn of this.dataListeners) fn(text);
          }
        }
      }
    } catch (err) {
      if (this.readLoopRunning) {
        const msg = err instanceof Error ? err.message : String(err);
        for (const fn of this.disconnectListeners) fn(msg);
      }
    } finally {
      try {
        this.reader?.releaseLock();
      } catch {
        // ignore
      }
      this.reader = null;
      this.readLoopRunning = false;
    }
  }

  async write(text: string): Promise<void> {
    if (!this.writer) {
      throw new Error('Serial port is not connected');
    }
    const bytes = this.encoder.encode(text);
    await this.writer.write(bytes);
  }

  async disconnect(): Promise<void> {
    this.readLoopRunning = false;
    try {
      await this.reader?.cancel();
    } catch {
      // ignore
    }
    try {
      this.reader?.releaseLock();
    } catch {
      // ignore
    }
    this.reader = null;
    try {
      this.writer?.releaseLock();
    } catch {
      // ignore
    }
    this.writer = null;
    try {
      await this.port?.close();
    } catch {
      // ignore
    }
    this.port = null;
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
