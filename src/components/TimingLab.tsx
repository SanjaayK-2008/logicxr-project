import React, { useState } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { SignalState } from '../types/circuit';
import {
  Activity,
  AlertTriangle,
  Sliders,
  Clock,
  Zap,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';

interface TimingLabProps {
  engine: CircuitEngine;
}

interface GlitchEvent {
  id: string;
  pinId: string;
  type: string;
  durationNs: number;
  timeSec: number;
  description: string;
}

export const TimingLab: React.FC<TimingLabProps> = ({ engine }) => {
  const [tplhNs, setTplhNs] = useState<number>(5.0); // Low-to-high propagation delay
  const [tphlNs, setTphlNs] = useState<number>(4.5); // High-to-low propagation delay
  const [clockHz, setClockHz] = useState<number>(10);
  const [setupWindowNs, setSetupWindowNs] = useState<number>(2.0);
  const [holdWindowNs, setHoldWindowNs] = useState<number>(1.5);

  const [glitchEvents, setGlitchEvents] = useState<GlitchEvent[]>([
    {
      id: 'g1',
      pinId: 'xor_out',
      type: 'Static-1 Hazard',
      durationNs: 1.2,
      timeSec: 0.14,
      description: 'Transient glitch on XOR output: Unequal path delay between A and B inverted inputs.',
    },
    {
      id: 'g2',
      pinId: 'dff_in_d',
      type: 'Setup Time Violation',
      durationNs: 0.8,
      timeSec: 0.32,
      description: 'Data transitioned 0.8ns before rising clock edge (Setup requirement: 2.0ns).',
    },
  ]);

  const triggerSimulatedGlitch = () => {
    const newG: GlitchEvent = {
      id: `g_${Date.now()}`,
      pinId: 'gate_and_out',
      type: 'Static-0 Hazard',
      durationNs: 1.4,
      timeSec: 0.45,
      description: 'Glitch: Simultaneous input transitions produced a brief 1.4ns active high pulse.',
    };
    setGlitchEvents(prev => [newG, ...prev.slice(0, 8)]);
  };

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 9: Propagation Delay & Dynamic Hazard Laboratory</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-orange-950 border border-orange-800 text-orange-300 font-mono">
                  Nanosecond Timing
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Simulate gate propagation delays (tPLH, tPHL), dynamic glitches, and setup/hold timing violations on sequential logic.
              </p>
            </div>
          </div>

          <button
            onClick={triggerSimulatedGlitch}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs transition shadow-md shadow-orange-950"
          >
            <Zap className="w-4 h-4" />
            <span>Simulate Race Condition</span>
          </button>
        </div>

        {/* Timing Parameters & Glitch Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timing Parameters Control Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
              Gate Inertial Delay Parameters
            </div>

            {/* tPLH */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">tPLH (Low-to-High Delay):</span>
                <span className="font-mono text-cyan-400 font-bold">{tplhNs.toFixed(1)} ns</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="20.0"
                step="0.5"
                value={tplhNs}
                onChange={e => setTplhNs(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* tPHL */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">tPHL (High-to-Low Delay):</span>
                <span className="font-mono text-cyan-400 font-bold">{tphlNs.toFixed(1)} ns</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="20.0"
                step="0.5"
                value={tphlNs}
                onChange={e => setTphlNs(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Setup window */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">D-FF Setup Window (ts):</span>
                <span className="font-mono text-amber-400 font-bold">{setupWindowNs.toFixed(1)} ns</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10.0"
                step="0.5"
                value={setupWindowNs}
                onChange={e => setSetupWindowNs(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* Hold window */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">D-FF Hold Window (th):</span>
                <span className="font-mono text-amber-400 font-bold">{holdWindowNs.toFixed(1)} ns</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10.0"
                step="0.5"
                value={holdWindowNs}
                onChange={e => setHoldWindowNs(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </div>

          {/* Glitch & Timing Violation Detector Feed */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <span>Dynamic Glitch & Race Condition Log</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">{glitchEvents.length} Events Captured</span>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
              {glitchEvents.map(evt => (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-xl bg-slate-950 border border-orange-900/40 text-xs space-y-1 hover:border-orange-500/50 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-orange-300 font-mono">{evt.type}</span>
                    <span className="text-[10px] text-slate-500 font-mono">T = {evt.timeSec.toFixed(2)}s</span>
                  </div>
                  <div className="text-slate-300">{evt.description}</div>
                  <div className="text-[10px] text-slate-400 font-mono flex gap-4 pt-1">
                    <span>Pin: {evt.pinId}</span>
                    <span>Duration: {evt.durationNs.toFixed(2)} ns</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
