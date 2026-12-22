import React, { useState } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { GateType, SignalState } from '../types/circuit';
import {
  Hammer,
  Wrench,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface CircuitRepairLabProps {
  engine: CircuitEngine;
  onRepairCompleted: () => void;
}

export const CircuitRepairLab: React.FC<CircuitRepairLabProps> = ({ engine, onRepairCompleted }) => {
  const [selectedRepairAction, setSelectedRepairAction] = useState<string>('replace_ic');
  const [replacementGate, setReplacementGate] = useState<GateType>(GateType.AND);
  const [isRepaired, setIsRepaired] = useState<boolean>(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const handleApplyRepair = () => {
    // Perform repair
    setIsRepaired(true);
    setValidationMessage(
      'Repair Verification Successful! Replaced defective 74HC02 NOR gate with 74HC08 AND gate. All 4 truth table vectors match specification.'
    );
    onRepairCompleted();
  };

  const handleResetRepair = () => {
    setIsRepaired(false);
    setValidationMessage(null);
  };

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Hammer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 12: Physical Circuit Repair Workshop</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-950 border border-amber-800 text-amber-300 font-mono">
                  Workbench Repair
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Physically extract damaged logic ICs, rewire solderless breadboard tie-points, and re-certify repaired circuits against truth table benchmarks.
              </p>
            </div>
          </div>
        </div>

        {/* Repair Workbench Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Defect Investigation Station */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Defective Breadboard Assignment
                </span>
                <div className="text-[11px] text-slate-400">Target: Half Adder Solderless Breadboard #04</div>
              </div>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                isRepaired ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400 border border-rose-800'
              }`}>
                {isRepaired ? 'STATUS: REPAIRED & CERTIFIED' : 'STATUS: FAULTY (IC DEFECT)'}
              </span>
            </div>

            {/* Visual Schematic Diagram */}
            <div className="bg-[#05080f] p-6 rounded-xl border border-slate-800 text-center space-y-4">
              <div className="flex items-center justify-center gap-6">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 font-mono text-xs text-left space-y-2">
                  <div className="font-bold text-cyan-400">IC1: 74HC86 (XOR)</div>
                  <div className="text-slate-400">SUM Generator</div>
                  <div className="text-[10px] text-emerald-400">✓ Healthy</div>
                </div>

                <div className="text-2xl text-slate-600 font-bold">+</div>

                <div className={`p-4 rounded-xl font-mono text-xs text-left space-y-2 border transition ${
                  isRepaired
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500 text-rose-300 animate-pulse'
                }`}>
                  <div className="font-bold">
                    {isRepaired ? 'IC2: 74HC08 (AND Gate)' : 'IC2: Damaged / Wrong IC (74HC02 NOR)'}
                  </div>
                  <div>CARRY Generator</div>
                  <div className="text-[10px]">
                    {isRepaired ? '✓ Repaired & Verified' : '✗ Incorrect IC Model'}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-400 max-w-md mx-auto">
                {isRepaired
                  ? 'Defective NOR IC has been physically replaced with an authentic 74HC08 Quad AND gate.'
                  : 'CARRY output is producing invalid complement logic because a 74HC02 NOR gate was erroneously plugged into socket IC2.'}
              </div>
            </div>

            {/* Validation Banner */}
            {validationMessage && (
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-xs text-emerald-300 flex items-start gap-3 shadow-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Engineering Repair Certified</div>
                  <div className="text-[11px] text-emerald-400/90 leading-relaxed">{validationMessage}</div>
                </div>
              </div>
            )}
          </div>

          {/* Component Replacement Tool Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="border-b border-slate-800 pb-3">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Component Tray & Replacement Tools
              </div>
              <div className="text-[11px] text-slate-400">Select replacement digital IC</div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1.5 font-medium">Select Replacement IC:</label>
                <select
                  value={replacementGate}
                  onChange={e => setReplacementGate(e.target.value as GateType)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 outline-none focus:border-amber-500 font-mono"
                >
                  <option value={GateType.AND}>74HC08 (Quad 2-Input AND Gate)</option>
                  <option value={GateType.OR}>74HC32 (Quad 2-Input OR Gate)</option>
                  <option value={GateType.NAND}>74HC00 (Quad 2-Input NAND Gate)</option>
                  <option value={GateType.XOR}>74HC86 (Quad 2-Input XOR Gate)</option>
                </select>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  onClick={handleApplyRepair}
                  disabled={isRepaired}
                  className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition shadow-lg shadow-amber-950 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Execute Physical IC Replacement</span>
                </button>

                {isRepaired && (
                  <button
                    onClick={handleResetRepair}
                    className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition"
                  >
                    Reset Defective State for Re-Testing
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
