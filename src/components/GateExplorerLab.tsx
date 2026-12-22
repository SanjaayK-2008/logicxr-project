import React, { useState } from 'react';
import { GateType, SignalState } from '../types/circuit';
import {
  Zap,
  Sliders,
  CheckCircle2,
  Info,
  Layers,
  Sparkles,
  ArrowRight,
  Eye,
  RotateCw,
} from 'lucide-react';

export const GateExplorerLab: React.FC = () => {
  const [selectedGate, setSelectedGate] = useState<GateType>(GateType.AND);
  const [inputA, setInputA] = useState<boolean>(false);
  const [inputB, setInputB] = useState<boolean>(false);
  const [propagationSpeed, setPropagationSpeed] = useState<number>(1.0);
  const [gateRotation, setGateRotation] = useState<number>(0);

  const gateSpecs: Record<
    GateType,
    {
      name: string;
      ieee: string;
      formula: string;
      desc: string;
      inCount: number;
      truthTable: { a: number; b?: number; out: number }[];
    }
  > = {
    [GateType.AND]: {
      name: 'AND Gate (Conjunction)',
      ieee: '&',
      formula: 'Y = A · B',
      desc: 'Output is HIGH (1) if and only if all inputs are HIGH (1).',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 0, b: 1, out: 0 },
        { a: 1, b: 0, out: 0 },
        { a: 1, b: 1, out: 1 },
      ],
    },
    [GateType.OR]: {
      name: 'OR Gate (Disjunction)',
      ieee: '≥1',
      formula: 'Y = A + B',
      desc: 'Output is HIGH (1) if at least one input is HIGH (1).',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 0, b: 1, out: 1 },
        { a: 1, b: 0, out: 1 },
        { a: 1, b: 1, out: 1 },
      ],
    },
    [GateType.NOT]: {
      name: 'NOT Gate (Inverter)',
      ieee: '1 (Invert bubble)',
      formula: 'Y = ~A',
      desc: 'Output is the logical complement of the input signal.',
      inCount: 1,
      truthTable: [
        { a: 0, out: 1 },
        { a: 1, out: 0 },
      ],
    },
    [GateType.NAND]: {
      name: 'NAND Gate (Universal)',
      ieee: '& (Bubble)',
      formula: 'Y = ~(A · B)',
      desc: 'Output is LOW (0) only when all inputs are HIGH (1). Universal logic gate.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 1 },
        { a: 0, b: 1, out: 1 },
        { a: 1, b: 0, out: 1 },
        { a: 1, b: 1, out: 0 },
      ],
    },
    [GateType.NOR]: {
      name: 'NOR Gate (Universal)',
      ieee: '≥1 (Bubble)',
      formula: 'Y = ~(A + B)',
      desc: 'Output is HIGH (1) only when all inputs are LOW (0). Universal logic gate.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 1 },
        { a: 0, b: 1, out: 0 },
        { a: 1, b: 0, out: 0 },
        { a: 1, b: 1, out: 0 },
      ],
    },
    [GateType.XOR]: {
      name: 'XOR Gate (Exclusive OR)',
      ieee: '=1',
      formula: 'Y = A ⊕ B = A·~B + ~A·B',
      desc: 'Output is HIGH (1) when inputs are complementary (odd parity).',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 0, b: 1, out: 1 },
        { a: 1, b: 0, out: 1 },
        { a: 1, b: 1, out: 0 },
      ],
    },
    [GateType.XNOR]: {
      name: 'XNOR Gate (Equivalence)',
      ieee: '=1 (Bubble)',
      formula: 'Y = ~(A ⊕ B) = A·B + ~A·~B',
      desc: 'Output is HIGH (1) when both inputs have identical logical values.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 1 },
        { a: 0, b: 1, out: 0 },
        { a: 1, b: 0, out: 0 },
        { a: 1, b: 1, out: 1 },
      ],
    },
    [GateType.BUFFER]: {
      name: 'Buffer',
      ieee: '1',
      formula: 'Y = A',
      desc: 'Passes digital logic with impedance buffering.',
      inCount: 1,
      truthTable: [
        { a: 0, out: 0 },
        { a: 1, out: 1 },
      ],
    },
    [GateType.TRISTATE_BUFFER]: {
      name: 'Tri-State Buffer',
      ieee: 'Tri',
      formula: 'Y = (EN==1) ? A : Hi-Z',
      desc: 'High impedance output state when enable is deactivated.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 1, b: 1, out: 1 },
      ],
    },
    [GateType.D_FLIP_FLOP]: {
      name: 'D-FlipFlop',
      ieee: 'D-FF',
      formula: 'Q(t+1) = D @ CLK↑',
      desc: 'Rising-edge register memory element.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 1, out: 0 },
        { a: 1, b: 1, out: 1 },
      ],
    },
    [GateType.MUX_2TO1]: {
      name: '2:1 Multiplexer',
      ieee: 'MUX',
      formula: 'Y = SEL ? D1 : D0',
      desc: 'Data selector routing 1 of 2 inputs.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 1, b: 0, out: 1 },
      ],
    },
    [GateType.HALF_ADDER]: {
      name: 'Half Adder',
      ieee: 'HA',
      formula: 'S = A⊕B, C = A·B',
      desc: '1-bit binary adder with carry out.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 1, b: 1, out: 0 },
      ],
    },
    [GateType.FULL_ADDER]: {
      name: 'Full Adder',
      ieee: 'FA',
      formula: 'S = A⊕B⊕Cin, Cout = AB + Cin(A⊕B)',
      desc: '3-input cascaded arithmetic adder.',
      inCount: 2,
      truthTable: [
        { a: 0, b: 0, out: 0 },
        { a: 1, b: 1, out: 0 },
      ],
    },
  };

  const currentSpec = gateSpecs[selectedGate] || gateSpecs[GateType.AND];

  // Evaluate output
  const evaluateOutput = (): number => {
    const a = inputA ? 1 : 0;
    const b = inputB ? 1 : 0;
    switch (selectedGate) {
      case GateType.AND:
        return a & b;
      case GateType.OR:
        return a | b;
      case GateType.NOT:
        return a ? 0 : 1;
      case GateType.NAND:
        return (a & b) ? 0 : 1;
      case GateType.NOR:
        return (a | b) ? 0 : 1;
      case GateType.XOR:
        return a ^ b;
      case GateType.XNOR:
        return (a ^ b) ? 0 : 1;
      default:
        return a & b;
    }
  };

  const outputVal = evaluateOutput();
  const activeTableRowIndex =
    currentSpec.inCount === 1
      ? inputA ? 1 : 0
      : ((inputA ? 1 : 0) << 1) | (inputB ? 1 : 0);

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 2 & 3: 3D Logic Gate Explorer & Live Propagation</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-mono">
                  All 7 Primitives
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Inspect 3D physical IC packages, toggle input switches, view live wave transitions, and examine Boolean algebraic truth tables.
              </p>
            </div>
          </div>

          {/* Gate Selection Pills */}
          <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[
              GateType.AND,
              GateType.OR,
              GateType.NOT,
              GateType.NAND,
              GateType.NOR,
              GateType.XOR,
              GateType.XNOR,
            ].map(gt => (
              <button
                key={gt}
                onClick={() => setSelectedGate(gt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                  selectedGate === gt
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {gt}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Gate Workstation & Truth Table Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Spatial 3D Gate Preview Card */}
          <div className="lg:col-span-2 bg-[#060a12] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            {/* Background Grid */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: 'radial-gradient(circle, #38bdf8 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />

            {/* Top Toolbar */}
            <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div>
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-semibold">
                  {currentSpec.name}
                </span>
                <div className="text-[11px] text-slate-400">IEEE Symbol: {currentSpec.ieee}</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setGateRotation(r => (r + 45) % 360)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 text-xs hover:bg-slate-800"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Rotate 3D</span>
                </button>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span>Speed:</span>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.2"
                    value={propagationSpeed}
                    onChange={e => setPropagationSpeed(Number(e.target.value))}
                    className="w-20 accent-cyan-500"
                  />
                  <span className="font-mono text-cyan-300">{propagationSpeed}x</span>
                </div>
              </div>
            </div>

            {/* Interactive 3D Gate Schematic SVG */}
            <div className="relative z-10 py-10 flex items-center justify-center">
              <svg
                width="480"
                height="220"
                viewBox="0 0 480 220"
                style={{ transform: `rotate(${gateRotation}deg)`, transition: 'transform 0.3s ease' }}
              >
                <defs>
                  <linearGradient id="icGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="glow" />
                    <feComposite in="SourceGraphic" in2="glow" operator="over" />
                  </filter>
                </defs>

                {/* Input Wire A */}
                <line
                  x1="40"
                  y1="70"
                  x2="170"
                  y2="70"
                  stroke={inputA ? '#10b981' : '#0284c7'}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="40" cy="70" r="7" fill={inputA ? '#10b981' : '#0284c7'} />
                <text x="20" y="74" fill="#94a3b8" fontSize="12" fontWeight="bold">
                  A
                </text>

                {/* Signal Pulse A */}
                {inputA && (
                  <circle cx="105" cy="70" r="4" fill="#a7f3d0" filter="url(#glowGreen)">
                    <animate attributeName="cx" values="40;170" dur={`${1.2 / propagationSpeed}s`} repeatCount="indefinite" />
                  </circle>
                )}

                {/* Input Wire B (if 2-input gate) */}
                {currentSpec.inCount > 1 && (
                  <>
                    <line
                      x1="40"
                      y1="150"
                      x2="170"
                      y2="150"
                      stroke={inputB ? '#10b981' : '#0284c7'}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <circle cx="40" cy="150" r="7" fill={inputB ? '#10b981' : '#0284c7'} />
                    <text x="20" y="154" fill="#94a3b8" fontSize="12" fontWeight="bold">
                      B
                    </text>
                    {inputB && (
                      <circle cx="105" cy="150" r="4" fill="#a7f3d0" filter="url(#glowGreen)">
                        <animate attributeName="cx" values="40;170" dur={`${1.2 / propagationSpeed}s`} repeatCount="indefinite" />
                      </circle>
                    )}
                  </>
                )}

                {/* 3D Gate Body */}
                <rect
                  x="170"
                  y="40"
                  width="140"
                  height="140"
                  rx="16"
                  ry="16"
                  fill="url(#icGrad)"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  className="shadow-2xl"
                />
                {/* DIP Notch */}
                <path d="M 230 40 A 10 10 0 0 0 250 40" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="240" y="115" fill="#e2e8f0" fontSize="20" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  {selectedGate}
                </text>
                <text x="240" y="135" fill="#38bdf8" fontSize="11" textAnchor="middle" fontFamily="monospace">
                  74HC{selectedGate === GateType.NAND ? '00' : selectedGate === GateType.AND ? '08' : selectedGate === GateType.OR ? '32' : '86'}
                </text>

                {/* Output Wire */}
                <line
                  x1="310"
                  y1="110"
                  x2="440"
                  y2="110"
                  stroke={outputVal ? '#10b981' : '#0284c7'}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="440" cy="110" r="8" fill={outputVal ? '#10b981' : '#0284c7'} />
                <text x="455" y="115" fill="#94a3b8" fontSize="12" fontWeight="bold">
                  Y
                </text>

                {/* Output Pulse */}
                {outputVal === 1 && (
                  <circle cx="375" cy="110" r="4" fill="#a7f3d0" filter="url(#glowGreen)">
                    <animate attributeName="cx" values="310;440" dur={`${1.2 / propagationSpeed}s`} repeatCount="indefinite" />
                  </circle>
                )}
              </svg>
            </div>

            {/* Interactive Binary Input Switches */}
            <div className="relative z-10 flex flex-wrap items-center justify-around gap-4 pt-4 border-t border-slate-800/80 bg-slate-900/50 p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-300">Input A:</span>
                <button
                  onClick={() => setInputA(!inputA)}
                  className={`px-4 py-1.5 rounded-lg font-mono font-bold text-xs transition border flex items-center gap-2 ${
                    inputA
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${inputA ? 'bg-white' : 'bg-slate-600'}`} />
                  <span>{inputA ? '1 (HIGH)' : '0 (LOW)'}</span>
                </button>
              </div>

              {currentSpec.inCount > 1 && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-300">Input B:</span>
                  <button
                    onClick={() => setInputB(!inputB)}
                    className={`px-4 py-1.5 rounded-lg font-mono font-bold text-xs transition border flex items-center gap-2 ${
                      inputB
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${inputB ? 'bg-white' : 'bg-slate-600'}`} />
                    <span>{inputB ? '1 (HIGH)' : '0 (LOW)'}</span>
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-300">Computed Output (Y):</span>
                <div
                  className={`px-4 py-1.5 rounded-lg font-mono font-extrabold text-xs border ${
                    outputVal
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                      : 'bg-sky-950/80 border-sky-500 text-sky-300'
                  }`}
                >
                  {outputVal ? '1 (HIGH)' : '0 (LOW)'}
                </div>
              </div>
            </div>
          </div>

          {/* Live Truth Table & Boolean Formulation Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Live Truth Table
                </div>
                <span className="text-[10px] text-cyan-400 font-mono">Row {activeTableRowIndex + 1} Active</span>
              </div>

              {/* Truth Table */}
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-xs font-mono text-center">
                  <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                    <tr>
                      <th className="py-2">A</th>
                      {currentSpec.inCount > 1 && <th className="py-2">B</th>}
                      <th className="py-2 text-cyan-400">Y</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {currentSpec.truthTable.map((row, idx) => {
                      const isActive = idx === activeTableRowIndex;
                      return (
                        <tr
                          key={idx}
                          className={`transition ${
                            isActive
                              ? 'bg-cyan-950/70 text-cyan-300 font-bold border-l-4 border-l-cyan-400'
                              : 'text-slate-400 hover:bg-slate-900/40'
                          }`}
                        >
                          <td className="py-2">{row.a}</td>
                          {currentSpec.inCount > 1 && <td className="py-2">{row.b}</td>}
                          <td className={`py-2 font-bold ${row.out ? 'text-emerald-400' : 'text-sky-400'}`}>
                            {row.out}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Boolean Algebra Expression Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Formal Boolean Algebra
              </div>
              <div className="font-mono text-base font-extrabold text-cyan-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                {currentSpec.formula}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed pt-1">{currentSpec.desc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
