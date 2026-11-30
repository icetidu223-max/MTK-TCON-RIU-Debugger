using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Ports;
using System.Text;
using System.Threading;

namespace TconRiuSerialBridge
{
    internal static class Program
    {
        private static readonly object OutputLock = new object();
        private static readonly object PortLock = new object();
        private static SerialPort _port = null;
        private static volatile bool _reading = false;
        private static Thread _readThread = null;

        private static void Emit(string line)
        {
            lock (OutputLock)
            {
                Console.Out.WriteLine(line);
                Console.Out.Flush();
            }
        }

        private static int ParseComNumber(string name)
        {
            if (name != null && name.StartsWith("COM", StringComparison.OrdinalIgnoreCase))
            {
                int n;
                if (int.TryParse(name.Substring(3), out n)) return n;
            }
            return int.MaxValue;
        }

        private static void ClosePortInternal()
        {
            _reading = false;
            SerialPort p;
            lock (PortLock)
            {
                p = _port;
                _port = null;
            }
            if (p != null)
            {
                try { if (p.IsOpen) p.Close(); } catch { }
                try { p.Dispose(); } catch { }
            }
            if (_readThread != null && _readThread.IsAlive && _readThread != Thread.CurrentThread)
            {
                try { _readThread.Join(300); } catch { }
            }
            _readThread = null;
        }

        private static void ReadLoop(object state)
        {
            SerialPort p = (SerialPort)state;
            byte[] buf = new byte[4096];
            while (_reading)
            {
                try
                {
                    if (p == null || !p.IsOpen)
                    {
                        break;
                    }
                    int available = p.BytesToRead;
                    if (available > 0)
                    {
                        int toRead = available > buf.Length ? buf.Length : available;
                        int count = p.Read(buf, 0, toRead);
                        if (count > 0)
                        {
                            string b64 = Convert.ToBase64String(buf, 0, count);
                            Emit("RX\t" + b64);
                        }
                    }
                    else
                    {
                        Thread.Sleep(8);
                    }
                }
                catch (TimeoutException)
                {
                    // Normal idle poll
                }
                catch (Exception ex)
                {
                    if (_reading)
                    {
                        Emit("ERR\t" + Sanitize(ex.Message));
                        Emit("DISCONNECTED");
                    }
                    break;
                }
            }
        }

        private static string Sanitize(string text)
        {
            if (string.IsNullOrEmpty(text)) return "Unknown error";
            return text.Replace("\r", " ").Replace("\n", " ").Replace("\t", " ");
        }

        private static void HandleList()
        {
            string[] names = SerialPort.GetPortNames();
            List<string> sorted = new List<string>(names);
            sorted.Sort(delegate(string a, string b)
            {
                int na = ParseComNumber(a);
                int nb = ParseComNumber(b);
                if (na != nb) return na.CompareTo(nb);
                return string.Compare(a, b, StringComparison.OrdinalIgnoreCase);
            });
            Emit("PORTS\t" + string.Join(",", sorted.ToArray()));
        }

        private static void HandleOpen(string[] parts)
        {
            if (parts.Length < 3)
            {
                Emit("ERR\tOPEN requires port and baud rate");
                return;
            }
            string portName = parts[1].Trim();
            int baud;
            if (!int.TryParse(parts[2].Trim(), out baud) || baud <= 0)
            {
                Emit("ERR\tInvalid baud rate: " + parts[2]);
                return;
            }

            ClosePortInternal();

            try
            {
                SerialPort p = new SerialPort(portName, baud, Parity.None, 8, StopBits.One);
                p.Handshake = Handshake.None;
                p.DtrEnable = false;
                p.RtsEnable = false;
                p.ReadTimeout = 100;
                p.WriteTimeout = 2000;
                p.ReadBufferSize = 65536;
                p.WriteBufferSize = 16384;
                p.Open();

                lock (PortLock)
                {
                    _port = p;
                }
                _reading = true;
                _readThread = new Thread(ReadLoop);
                _readThread.IsBackground = true;
                _readThread.Start(p);

                Emit("OPENED\t" + portName + "\t" + baud);
            }
            catch (Exception ex)
            {
                ClosePortInternal();
                Emit("ERR\t" + Sanitize(ex.Message));
            }
        }

        private static void HandleWrite(string[] parts)
        {
            if (parts.Length < 2)
            {
                Emit("ERR\tWRITE requires base64 payload");
                return;
            }
            SerialPort p;
            lock (PortLock) { p = _port; }
            if (p == null || !p.IsOpen)
            {
                Emit("ERR\tSerial port is not open");
                return;
            }
            try
            {
                byte[] data = Convert.FromBase64String(parts[1]);
                p.Write(data, 0, data.Length);
                Emit("WROTE\t" + data.Length);
            }
            catch (Exception ex)
            {
                Emit("ERR\t" + Sanitize(ex.Message));
            }
        }

        public static int Main(string[] args)
        {
            Console.InputEncoding = Encoding.UTF8;
            Console.OutputEncoding = Encoding.UTF8;
            Emit("READY\t1.0");

            try
            {
                string line;
                while ((line = Console.In.ReadLine()) != null)
                {
                    if (line.Length == 0) continue;
                    string[] parts = line.Split('\t');
                    string cmd = parts[0].Trim().ToUpperInvariant();
                    if (cmd == "PING")
                    {
                        Emit("PONG");
                    }
                    else if (cmd == "LIST")
                    {
                        HandleList();
                    }
                    else if (cmd == "OPEN")
                    {
                        HandleOpen(parts);
                    }
                    else if (cmd == "WRITE")
                    {
                        HandleWrite(parts);
                    }
                    else if (cmd == "CLOSE")
                    {
                        ClosePortInternal();
                        Emit("CLOSED");
                    }
                    else if (cmd == "QUIT")
                    {
                        break;
                    }
                    else
                    {
                        Emit("ERR\tUnknown command: " + Sanitize(cmd));
                    }
                }
            }
            finally
            {
                ClosePortInternal();
            }
            return 0;
        }
    }
}
