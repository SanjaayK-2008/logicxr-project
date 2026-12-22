import React, { useState, useEffect, useRef } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { SignalState, WireFault } from '../types/circuit';
import {
  Activity,
  AlertTriangle,
  Volume2,
  VolumeX,
  Radio,
  RotateCcw,
  Sliders,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface DebuggingLabProps {
  engine: CircuitEngine;
  onCircuitModified: () => void;
}

export const DebuggingLab: React.FC<DebuggingLabProps> = ({ engine, onCircuitModified }) => {
  const [selectedWireId, setSelectedWireId] = useState<string>('');
  const [selectedFault, setSelectedFault] = useState<WireFault>(WireFault.StuckAt0);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [probedPinId, setProbedPinId] = useState<string>('');
  const [probedState, setProbedState] = useState<SignalState | null>(null);

  // Audio Context for Logic Probe Beeps
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Waveform sample history buffer for 4 channels
  const [channelTraces, setChannelTraces] = useState<Record<string, SignalState[]>>({
    CH1: Array(32).fill(SignalState.Low),
    CH2: Array(32).fill(SignalState.Low),
    CH3: Array(32).fill(SignalState.Low),
    CH4: Array(32).fill(SignalState.Low),
  });

  const wiresList = Array.from(engine.wires.values());
  const pinsList = Array.from(engine.pins.values());

  // Handle Logic Probe Pin Click
  const handleProbePin = (pinId: string) => {
    const pin = engine.pins.get(pinId);
    if (!pin) return;

    setProbedPinId(pinId);
    setProbedState(pin.state);

    if (audioEnabled) {
      playProbeAudio(pin.state);
    }
  };

  const playProbeAudio = (state: SignalState) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      if (state === SignalState.High) {
        osc.frequency.setValueAtTime(880, now); // High pitch for 1
      } else if (state === SignalState.Low) {
        osc.frequency.setValueAtTime(220, now); // Low pitch for 0
      } else {
        osc.frequency.setValueAtTime(440, now); // Mid click
      }

      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  };

  // Inject Fault
  const handleInjectFault = () => {
    if (!selectedWireId) return;
    const wire = engine.wires.get(selectedWireId);
    if (wire) {
      wire.fault = selectedFault;
      engine.evaluateCircuit();
      onCircuitModified();
    }
  };

  // Clear Fault
  const handleClearFault = (wireId: string) => {
    const wire = engine.wires.get(wireId);
    if (wire) {
      wire.fault = WireFault.None;
      engine.evaluateCircuit();
      onCircuitModified();
    }
  };

  // Update waveform channels periodically or on frame tick
  useEffect(() => {
    const pKeys = Array.from(engine.pins.keys());
    setChannelTraces(prev => {
      const next = { ...prev };
      const chKeys = ['CH1', 'CH2', 'CH3', 'CH4'];
      for (let i = 0; i < chKeys.length; i++) {
        const key = chKeys[i];
        const pin = pKeys[i] ? engine.pins.get(pKeys[i]) : null;
        const cur = pin ? pin.state : SignalState.Low;
        const history = [...(prev[key] || [])];
        history.push(cur);
        if (history.length > 32) history.shift();
        next[key] = history;
      }
      return next;
    });
  }, [engine.totalFrames]);

  return (
    <div className="h-full bg-slate-950 p-4 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Debugging & Diagnostic Laboratory</span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/40">
                  OpenXR Tooling
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Isolate digital hardware faults with handheld audio logic probes and multi-channel timing diagrams.
              </p>
            </div>
          </div>

          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              audioEnabled
                ? 'bg-cyan-950/80 border-cyan-600/50 text-cyan-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioEnabled ? 'Probe Audio: 880Hz / 220Hz ON' : 'Audio Muted'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Handheld Logic Probe Tool Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
                <Radio className="w-4 h-4" />
                <span>Handheld Digital Logic Probe</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">TTL / CMOS 5V</span>
            </div>

            {/* Probe Readout HUD */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Probe Status</div>
              <div className="text-3xl font-extrabold my-2 font-mono flex items-center justify-center gap-2">
                {probedState === SignalState.High && <span className="text-emerald-400 animate-pulse">LOGIC 1 (HIGH)</span>}
                {probedState === SignalState.Low && <span className="text-sky-400">LOGIC 0 (LOW)</span>}
                {probedState === SignalState.HighZ && <span className="text-slate-500">HI-Z (FLOATING)</span>}
                {probedState === SignalState.Contention && <span className="text-rose-500">CONTENTION!</span>}
                {probedState === null && <span className="text-slate-600 text-xl">PROBE IDLE</span>}
              </div>
              <div className="text-[11px] text-slate-400">
                {probedPinId ? `Active Pin: ${probedPinId}` : 'Click any pin below to test voltage state'}
              </div>
            </div>

            {/* Pin Selection Grid */}
            <div className="space-y-1.5 flex-1 overflow-y-auto max-h-56">
              <div className="text-[11px] text-slate-400 font-medium">Select Pin on Breadboard:</div>
              {pinsList.length === 0 ? (
                <div className="text-xs text-slate-500 italic p-3 text-center">No pins currently in circuit.</div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {pinsList.map(pin => {
                    const isHigh = pin.state === SignalState.High;
                    return (
                      <button
                        key={pin.id}
                        onClick={() => handleProbePin(pin.id)}
                        className={`px-2 py-1.5 rounded text-left text-xs border transition flex items-center justify-between ${
                          probedPinId === pin.id
                            ? 'bg-cyan-950 border-cyan-500 text-cyan-200'
                            : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="truncate font-mono">{pin.name}</span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isHigh ? 'bg-emerald-400 shadow-sm shadow-emerald-500' : 'bg-sky-500'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Fault Injection Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Defect & Fault Injector</span>
              </div>
              <span className="text-[10px] text-slate-400">IEEE Standard 1149</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Target Wire Net:</label>
                <select
                  value={selectedWireId}
                  onChange={e => setSelectedWireId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-rose-500"
                >
                  <option value="">-- Choose Wire in Circuit --</option>
                  {wiresList.map(w => (
                    <option key={w.id} value={w.id}>
                      {w.sourcePinId} → {w.targetPinId} ({w.fault !== WireFault.None ? `FAULT: ${w.fault}` : 'Healthy'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Fault Type to Inject:</label>
                <select
                  value={selectedFault}
                  onChange={e => setSelectedFault(e.target.value as WireFault)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-rose-500"
                >
                  <option value={WireFault.StuckAt0}>Stuck-at-0 (Permanent Ground)</option>
                  <option value={WireFault.StuckAt1}>Stuck-at-1 (Permanent VCC Short)</option>
                  <option value={WireFault.OpenCircuit}>Open Circuit (Broken Wire / High-Z)</option>
                </select>
              </div>

              <button
                onClick={handleInjectFault}
                disabled={!selectedWireId}
                className="w-full py-2 px-3 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Inject Selected Fault
              </button>
            </div>

            {/* Currently Active Faults list */}
            <div className="mt-3 flex-1">
              <div className="text-[11px] text-slate-400 font-medium mb-1">Active Hardware Defect Netlist:</div>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {wiresList.filter(w => w.fault !== WireFault.None).length === 0 ? (
                  <div className="text-xs text-emerald-400 flex items-center gap-1.5 p-2 bg-emerald-950/20 border border-emerald-900/30 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>No injected faults active. Circuit healthy.</span>
                  </div>
                ) : (
                  wiresList
                    .filter(w => w.fault !== WireFault.None)
                    .map(w => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between p-2 rounded bg-rose-950/30 border border-rose-900/40 text-xs text-rose-300"
                      >
                        <div>
                          <div className="font-semibold">{w.fault}</div>
                          <div className="text-[10px] text-slate-400">
                            {w.sourcePinId} → {w.targetPinId}
                          </div>
                        </div>
                        <button
                          onClick={() => handleClearFault(w.id)}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px]"
                        >
                          Clear
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>

          {/* Multi-Channel Logic Analyzer (Oscilloscope) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                <Sliders className="w-4 h-4" />
                <span>Multi-Channel Logic Analyzer</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">10 MSa/s</span>
            </div>

            {/* Waveform Channels */}
            <div className="space-y-3 bg-[#05080f] p-3 rounded-lg border border-slate-800 font-mono text-[10px]">
              {Object.entries(channelTraces).map(([channel, samples]) => (
                <div key={channel} className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span className="text-cyan-400 font-bold">{channel}</span>
                    <span>State: {samples[samples.length - 1] === SignalState.High ? 'HIGH' : 'LOW'}</span>
                  </div>

                  {/* Waveform trace SVG */}
                  <svg className="w-full h-8 bg-slate-950 border border-slate-800/80 rounded">
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      points={samples
                        .map((s, idx) => {
                          const x = (idx / (samples.length - 1)) * 300;
                          const y = s === SignalState.High ? 6 : 24;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                  </svg>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-400">
              Waveforms automatically update as clocks pulse and inputs transition.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
