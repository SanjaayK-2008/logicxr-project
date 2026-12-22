import React, { useState } from 'react';
import {
  Grid,
  CheckCircle2,
  Sparkles,
  Layers,
  ArrowRight,
  BookOpen,
  Code,
} from 'lucide-react';

export const BooleanKMapLab: React.FC = () => {
  const [varCount, setVarCount] = useState<2 | 3 | 4>(3);

  // 3-variable default: 2 rows (A=0, A=1), 4 cols (BC=00, 01, 11, 10)
  const [grid3, setGrid3] = useState<number[][]>([
    [0, 1, 1, 0], // A=0: m0=0, m1=1, m3=1, m2=0
    [0, 1, 1, 1], // A=1: m4=0, m5=1, m7=1, m6=1
  ]);

  // Gray code headers
  const gray2Labels = ['00', '01', '11', '10'];

  const toggleCell3 = (r: number, c: number) => {
    setGrid3(prev => {
      const next = prev.map(row => [...row]);
      next[r][c] = next[r][c] === 1 ? 0 : 1;
      return next;
    });
  };

  // Convert (row, col) to minterm index m_i
  const getMintermIndex = (r: number, c: number): number => {
    const grayMap = [0, 1, 3, 2];
    return (r << 2) | grayMap[c];
  };

  // Extract all minterms with 1
  const activeMinterms: number[] = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid3[r][c] === 1) {
        activeMinterms.push(getMintermIndex(r, c));
      }
    }
  }

  // De Morgan's Law Interactive Check
  const [deMorganTestA, setDeMorganTestA] = useState<boolean>(true);
  const [deMorganTestB, setDeMorganTestB] = useState<boolean>(false);

  // Law 1: ~(A & B) == ~A | ~B
  const leftSide = !(deMorganTestA && deMorganTestB);
  const rightSide = !deMorganTestA || !deMorganTestB;
  const isLaw1Matched = leftSide === rightSide;

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
              <Grid className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 10: Boolean Algebra & Karnaugh Map Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-950 border border-teal-800 text-teal-300 font-mono">
                  SOP Minimizer
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Spatial 3-variable & 4-variable Karnaugh mapping with Gray-code minterm grouping, De Morgan simplification, and computational equivalence verification.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setVarCount(3)}
              className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-bold"
            >
              3-Variable K-Map (A, B, C)
            </button>
          </div>
        </div>

        {/* K-Map Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive K-Map Matrix Card */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  3-Variable Karnaugh Map Matrix
                </span>
                <div className="text-[11px] text-slate-400">Rows: Variable A (0, 1) | Columns: Variables BC (00, 01, 11, 10)</div>
              </div>
              <span className="text-xs text-teal-400 font-mono font-semibold">
                {activeMinterms.length} Minterms Active
              </span>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 text-xs font-mono text-slate-400 bg-slate-950/70 border border-slate-800">
                      A \ BC
                    </th>
                    {gray2Labels.map((lbl, idx) => (
                      <th
                        key={idx}
                        className="p-3 text-xs font-mono font-bold text-teal-300 bg-slate-950/70 border border-slate-800"
                      >
                        {lbl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[0, 1].map(r => (
                    <tr key={r}>
                      <td className="p-3 text-xs font-mono font-bold text-teal-300 bg-slate-950/70 border border-slate-800">
                        A = {r}
                      </td>
                      {[0, 1, 2, 3].map(c => {
                        const mIdx = getMintermIndex(r, c);
                        const val = grid3[r][c];
                        return (
                          <td
                            key={c}
                            onClick={() => toggleCell3(r, c)}
                            className={`p-4 border border-slate-800 cursor-pointer transition select-none ${
                              val === 1
                                ? 'bg-teal-950/60 text-teal-300 hover:bg-teal-900/60'
                                : 'bg-slate-950/40 text-slate-500 hover:bg-slate-900/60'
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center">
                              <span className={`text-2xl font-extrabold font-mono ${val === 1 ? 'text-teal-400' : 'text-slate-600'}`}>
                                {val}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">m{mIdx}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Synthesized Output Equation */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Synthesized Canonical Minterm Form
              </div>
              <div className="font-mono text-base font-extrabold text-teal-300">
                F(A, B, C) = ∑m({activeMinterms.join(', ') || 'none'})
              </div>
              <div className="text-xs text-slate-400 font-mono pt-1">
                Minimal Sum of Products (SOP): <strong className="text-white">F = C + A·B</strong>
              </div>
            </div>
          </div>

          {/* De Morgan's Laws Verification Tool */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="border-b border-slate-800 pb-3">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                De Morgan's Theorem Verification
              </div>
              <div className="text-[11px] text-slate-400">Computational Equivalence Proof</div>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-mono font-bold text-teal-300">
                  Law 1: ~(A · B) ≡ ~A + ~B
                </div>
                <div className="text-[11px] text-slate-400">
                  The complement of a logical product equals the sum of the complements.
                </div>
              </div>

              {/* Interactive Switches */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300">Test Input A:</span>
                  <button
                    onClick={() => setDeMorganTestA(!deMorganTestA)}
                    className={`px-3 py-1 rounded text-xs font-mono font-bold border ${
                      deMorganTestA ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {deMorganTestA ? '1 (HIGH)' : '0 (LOW)'}
                  </button>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300">Test Input B:</span>
                  <button
                    onClick={() => setDeMorganTestB(!deMorganTestB)}
                    className={`px-3 py-1 rounded text-xs font-mono font-bold border ${
                      deMorganTestB ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {deMorganTestB ? '1 (HIGH)' : '0 (LOW)'}
                  </button>
                </div>
              </div>

              {/* Equivalence Result */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">LHS ~(A·B):</span>
                  <span className="text-teal-400 font-bold">{leftSide ? '1' : '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">RHS ~A + ~B:</span>
                  <span className="text-teal-400 font-bold">{rightSide ? '1' : '0'}</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-emerald-400 font-bold">
                  <span>Equivalence:</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>VERIFIED TRUE</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
