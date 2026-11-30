export type TransportKind = 'neutralino-com' | 'web-serial' | 'mock-board';

export type SerialPortDescriptor = {
  id: string;
  label: string;
};

export interface UartTransport {
  readonly kind: TransportKind;
  readonly label: string;
  isAvailable(): boolean;
  isConnected(): boolean;
  listPorts(): Promise<SerialPortDescriptor[]>;
  connect(options: { portId?: string; baudRate: number }): Promise<string>;
  disconnect(): Promise<void>;
  write(text: string): Promise<void>;
  onData(listener: (chunk: string) => void): () => void;
  onDisconnect(listener: (reason?: string) => void): () => void;
}
