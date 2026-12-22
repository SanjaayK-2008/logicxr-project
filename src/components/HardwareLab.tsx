import React, { useState } from 'react';
import { Radio, Cpu, RefreshCw, Terminal, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { SignalState } from '../types/circuit';

export const HardwareLab: React.FC = () => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [baudRate, setBaudRate] = useState<number>(115200);
  const [portName, setPortName] = useState<string>('COM3 (WebSerial /dev/ttyUSB0)');
  const [switches, setSwitches] = useState<boolean[]>([true, false, true, true, false, false, true, false]);
  const [pushbuttons, setPushbuttons] = useState<boolean[]>([false, false, false, false]);

  const [hexLogs, setHexLogs] = useState<string[]>([
    '[INIT] WebSerial bridge initialized with WebUSB driver.',
    '[SYNC] Connected to Digilent Basys3 / Spartan-7 FPGA @ 115200 baud.',
    '[TX] >> 0xAA 0x08 0xB2 0x00 0x00 0x55 (GPIO_SYNC)',
    '[RX] << 0xAA 0x08 0xB2 0x00 0x00 0x55 (ACK_OK)',
  ]);

  const toggleSwitch = (index: number) => {
    setSwitches(prev => {
      const next = [...prev];
      next[index] = !next[index];
      const hexVal = next.reduce((acc, bit, idx) => acc | (bit ? 1 << idx : 0), 0);
      const hexStr = hexVal.toString(16).toUpperCase().padStart(2, '0');
      setHexLogs(l => [
        `[TX] >> 0xAA 0x08 0x${hexStr} (SWITCH_UPDATE_IDX_${index})`,
        ...l.slice(0, 12),
      ]);
      return next;
    });
  };

  const handleButtonDown = (index: number) => {
    setPushbuttons(prev => {
      const next = [...prev];
      next[index] = true;
      setHexLogs(l => [`[TX] >> BTN_${index}_PRESSED (0x01)`, ...l.slice(0, 12)]);
      return next;
    });
  };

  const handleButtonUp = (index: number) => {
    setPushbuttons(prev => {
      const next = [...prev];
      next[index] = false;
      return next;
    });
  };

  return (
    <div className="h-full bg-slate-950 p-4 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Hardware-in-the-Loop Laboratory</span>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/40">
                  FPGA / Arduino Bridge
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Synchronize virtual Quest 3 circuit nodes with physical FPGA GPIO pins via WebSerial & UART protocol.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Bridge Active (115200 Baud)</span>
            </div>
          </div>
        </div>

        {/* Physical FPGA Board Emulation */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
              <Cpu className="w-4 h-4" />
              <span>Xilinx Artix-7 / Spartan-7 Development Board</span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">USB-UART JTAG Interface</span>
          </div>

          <div className="bg-[#0b121e] border border-slate-800 rounded-xl p-6 space-y-6">
            {/* 8 User LEDs (LD7..LD0) */}
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono mb-2 flex justify-between">
                <span>FPGA Output LEDs (LD7 .. LD0)</span>
                <span className="text-emerald-400 font-bold">Drive: 3.3V CMOS</span>
              </div>
              <div className="grid grid-cols-8 gap-3">
                {switches.map((isOn, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80">
                    <div
                      className={`w-6 h-6 rounded-full transition-all duration-150 ${
                        isOn
                          ? 'bg-emerald-400 shadow-lg shadow-emerald-500/80 scale-110'
                          : 'bg-slate-800 border border-slate-700'
                      }`}
                    />
                    <span className="text-[10px] font-mono text-slate-400">LD{7 - idx}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 8 User Slide Switches (SW7..SW0) */}
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono mb-2 flex justify-between">
                <span>FPGA Input Slide Switches (SW7 .. SW0)</span>
                <span className="text-cyan-400">Click to Toggle Bit</span>
              </div>
              <div className="grid grid-cols-8 gap-3">
                {switches.map((isOn, idx) => (
                  <button
                    key={idx}
                    onClick={() => toggleSwitch(idx)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition ${
                      isOn
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="w-6 h-10 bg-slate-900 rounded border border-slate-700 flex flex-col justify-between p-0.5">
                      <div
                        className={`w-full h-4 rounded transition-all ${
                          isOn ? 'bg-cyan-400 shadow-sm shadow-cyan-400' : 'bg-slate-700 mt-auto'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-mono">SW{7 - idx}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Pushbuttons */}
            <div className="pt-2">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono mb-2">
                Momentary Pushbuttons (BTNC, BTNU, BTNL, BTNR)
              </div>
              <div className="flex gap-4">
                {['BTNC (Center)', 'BTNU (Up)', 'BTNL (Left)', 'BTNR (Right)'].map((btnLabel, idx) => (
                  <button
                    key={idx}
                    onMouseDown={() => handleButtonDown(idx)}
                    onMouseUp={() => handleButtonUp(idx)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${
                      pushbuttons[idx]
                        ? 'bg-amber-600 text-white border-amber-400 scale-95'
                        : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {btnLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live UART Packet Stream Terminal */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <div className="flex items-center gap-2 text-slate-300 font-semibold text-xs">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Real-Time UART Protocol Telemetry Stream</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Packet Sync: 0xAA...0x55</span>
          </div>

          <div className="bg-black/80 rounded-lg p-3 font-mono text-xs text-emerald-400 space-y-1 max-h-36 overflow-y-auto border border-slate-900">
            {hexLogs.map((log, idx) => (
              <div key={idx} className="leading-tight">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
