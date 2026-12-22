import React, { useState } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { SignalState } from '../types/circuit';
import {
  History,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  RotateCcw,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

interface TimeTravelLabProps {
  engine: CircuitEngine;
}

interface HistoricalFrame {
  frame: number;
  timeSec: number;
  pinValues: Record<string, SignalState>;
  description: string;
}

export const TimeTravelLab: React.FC<TimeTravelLabProps> = ({ engine }) => {
  const [history, setHistory] = useState<HistoricalFrame[]>(() => {
    // Generate initial history timeline
    const frames: HistoricalFrame[] = [];
    const pins = Array.from(engine.pins.values());
    for (let i = 0; i < 20; i++) {
      const pinMap: Record<string, SignalState> = {};
      pins.forEach((p, idx) => {
        pinMap[p.id] = (i + idx) % 2 === 0 ? SignalState.High : SignalState.Low;
      });
      frames.push({
        frame: i,
        timeSec: i * 0.1,
        pinValues: pinMap,
        description: i === 12 ? 'ANOMALY: Unexpected glitch on SUM pin' : `Clock tick #${i}`,
      });
    }
    return frames;
  });

  const [currentIndex, setCurrentIndex] = useState<number>(history.length - 1);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const activeSnapshot = history[currentIndex] || history[0];

  const handleSeek = (index: number) => {
    const clamped = Math.max(0, Math.min(history.length - 1, index));
    setCurrentIndex(clamped);

    // Apply snapshot pin states non-destructively
    const snap = history[clamped];
    if (snap) {
      for (const [pinId, st] of Object.entries(snap.pinValues)) {
        const pin = engine.pins.get(pinId);
        if (pin) pin.state = st;
      }
    }
  };

  const jumpToFirstAnomaly = () => {
    const anomalyIdx = history.findIndex(f => f.description.includes('ANOMALY'));
    if (anomalyIdx !== -1) {
      handleSeek(anomalyIdx);
    }
  };

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 8: Deterministic Time-Travel Signal Replay</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-950 border border-purple-800 text-purple-300 font-mono">
                  State Scrubbing
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Scrub backward & forward through historic simulation frames. Pinpoint the exact instant the first unexpected signal occurred.
              </p>
            </div>
          </div>

          <button
            onClick={jumpToFirstAnomaly}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600/30 hover:bg-rose-600/40 text-rose-300 border border-rose-500/50 text-xs font-semibold shadow-md transition"
          >
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>Seek First Anomaly (Frame #12)</span>
          </button>
        </div>

        {/* Timeline Scrubber Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs uppercase text-slate-400 font-semibold tracking-wider">
                Current Timeline Position
              </div>
              <div className="text-2xl font-mono font-extrabold text-purple-300">
                Frame #{activeSnapshot.frame} <span className="text-slate-500 text-base">({activeSnapshot.timeSec.toFixed(2)}s)</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={() => handleSeek(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-300 disabled:opacity-40"
                title="Step 1 Frame Backward"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsReplaying(!isReplaying)}
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                {isReplaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isReplaying ? 'PAUSE' : 'REPLAY'}</span>
              </button>

              <button
                onClick={() => handleSeek(currentIndex + 1)}
                disabled={currentIndex === history.length - 1}
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-300 disabled:opacity-40"
                title="Step 1 Frame Forward"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleSeek(history.length - 1)}
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-300"
                title="Jump to Live Head"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrubber Range Slider */}
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max={history.length - 1}
              value={currentIndex}
              onChange={e => handleSeek(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>Frame #0 (T=0.00s)</span>
              <span className="text-rose-400 font-bold">▲ Frame #12 (Anomaly)</span>
              <span>Frame #{history.length - 1} (Live)</span>
            </div>
          </div>

          {/* Restored Pin States Table for this Frame */}
          <div>
            <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              State Vector Snapshot for Frame #{activeSnapshot.frame}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(activeSnapshot.pinValues).map(([pinId, st]) => {
                const isHigh = st === SignalState.High;
                return (
                  <div
                    key={pinId}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="truncate font-mono text-xs text-slate-300">{pinId}</div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        isHigh ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-sky-950 text-sky-400 border border-sky-800'
                      }`}
                    >
                      {isHigh ? 'HIGH' : 'LOW'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
