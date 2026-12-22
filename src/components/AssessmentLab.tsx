import React, { useState } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { SignalState, GateType } from '../types/circuit';
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Award,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

interface AssessmentLabProps {
  engine: CircuitEngine;
  onRecordScore: (labId: string, score: number, feedback: string) => void;
}

interface TestVectorResult {
  vectorIndex: number;
  inputs: Record<string, number>;
  expected: Record<string, number>;
  actual: Record<string, number>;
  passed: boolean;
}

const signalTokens = (value: string): string[] =>
  value.toUpperCase().match(/[A-Z0-9]+/g) ?? [];

const nodeMatchesSignal = (values: Array<string | undefined>, signal: string): boolean => {
  const aliases: Record<string, string[]> = {
    CIN: ['CIN', 'CARRYIN'],
    COUT: ['COUT', 'CARRYOUT'],
    SEL: ['SEL', 'SELECT'],
  };
  const tokens = new Set(values.flatMap(value => signalTokens(value ?? '')));
  return (aliases[signal] ?? [signal]).some(alias => tokens.has(alias));
};

export const AssessmentLab: React.FC<AssessmentLabProps> = ({ engine, onRecordScore }) => {
  const [selectedLab, setSelectedLab] = useState<string>('LAB_01_HALF_ADDER');
  const [testResults, setTestResults] = useState<TestVectorResult[] | null>(null);
  const [scorePercent, setScorePercent] = useState<number | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  const labRubrics: Record<
    string,
    {
      title: string;
      description: string;
      inputs: string[];
      outputs: string[];
      vectors: { in: Record<string, number>; out: Record<string, number> }[];
    }
  > = {
    LAB_01_HALF_ADDER: {
      title: 'Lab 1: Half Adder Combinational Synthesis',
      description: 'Implement a 1-bit binary adder. Verify SUM = A ^ B and CARRY = A & B.',
      inputs: ['A', 'B'],
      outputs: ['SUM', 'CARRY'],
      vectors: [
        { in: { A: 0, B: 0 }, out: { SUM: 0, CARRY: 0 } },
        { in: { A: 0, B: 1 }, out: { SUM: 1, CARRY: 0 } },
        { in: { A: 1, B: 0 }, out: { SUM: 1, CARRY: 0 } },
        { in: { A: 1, B: 1 }, out: { SUM: 0, CARRY: 1 } },
      ],
    },
    LAB_02_FULL_ADDER: {
      title: 'Lab 2: Cascaded Carry & Full Adder Design',
      description: 'Implement a 1-bit full adder with incoming carry (CIN). Verify 3-input addition.',
      inputs: ['A', 'B', 'CIN'],
      outputs: ['SUM', 'COUT'],
      vectors: [
        { in: { A: 0, B: 0, CIN: 0 }, out: { SUM: 0, COUT: 0 } },
        { in: { A: 0, B: 0, CIN: 1 }, out: { SUM: 1, COUT: 0 } },
        { in: { A: 0, B: 1, CIN: 0 }, out: { SUM: 1, COUT: 0 } },
        { in: { A: 0, B: 1, CIN: 1 }, out: { SUM: 0, COUT: 1 } },
        { in: { A: 1, B: 0, CIN: 0 }, out: { SUM: 1, COUT: 0 } },
        { in: { A: 1, B: 0, CIN: 1 }, out: { SUM: 0, COUT: 1 } },
        { in: { A: 1, B: 1, CIN: 0 }, out: { SUM: 0, COUT: 1 } },
        { in: { A: 1, B: 1, CIN: 1 }, out: { SUM: 1, COUT: 1 } },
      ],
    },
    LAB_03_MUX_2TO1: {
      title: 'Lab 3: Data Routing with 2-to-1 Multiplexers',
      description: 'Construct a 2-to-1 data selector. When SEL=0 output D0; when SEL=1 output D1.',
      inputs: ['D0', 'D1', 'SEL'],
      outputs: ['Y'],
      vectors: [
        { in: { D0: 0, D1: 0, SEL: 0 }, out: { Y: 0 } },
        { in: { D0: 1, D1: 0, SEL: 0 }, out: { Y: 1 } },
        { in: { D0: 0, D1: 1, SEL: 0 }, out: { Y: 0 } },
        { in: { D0: 1, D1: 1, SEL: 0 }, out: { Y: 1 } },
        { in: { D0: 0, D1: 0, SEL: 1 }, out: { Y: 0 } },
        { in: { D0: 1, D1: 0, SEL: 1 }, out: { Y: 0 } },
        { in: { D0: 0, D1: 1, SEL: 1 }, out: { Y: 1 } },
        { in: { D0: 1, D1: 1, SEL: 1 }, out: { Y: 1 } },
      ],
    },
  };

  const rubric = labRubrics[selectedLab] || labRubrics['LAB_01_HALF_ADDER'];

  const runTestbench = () => {
    setIsEvaluating(true);

    setTimeout(() => {
      const inputNodes = Array.from(engine.nodes.values()).filter(node => node.kind === 'input');
      const originalStates = new Map(inputNodes.map(node => [node.id, node.manualState]));

      const results: TestVectorResult[] = [];
      try {
        for (let idx = 0; idx < rubric.vectors.length; idx++) {
          const vec = rubric.vectors[idx];
          for (const node of inputNodes) {
            const signal = Object.keys(vec.in).find(key =>
              nodeMatchesSignal([node.label, node.id], key)
            );
            if (signal !== undefined) {
              node.manualState = vec.in[signal] ? SignalState.High : SignalState.Low;
              if (node.outputPins[0]) {
                node.outputPins[0].state = node.manualState;
              }
              node.isDirty = true;
            }
          }

          engine.evaluateCircuit();
          const actual: Record<string, number> = {};
          const outputNodes = Array.from(engine.nodes.values()).filter(node => node.kind === 'output');
          for (const outKey of rubric.outputs) {
            const outputNode = outputNodes.find(node =>
              nodeMatchesSignal([node.label, node.id, ...node.inputPins.map(pin => pin.name)], outKey)
            );
            const state = outputNode?.observedState ?? outputNode?.inputPins[0]?.state;
            actual[outKey] = state === SignalState.High ? 1 : 0;
          }

          results.push({
            vectorIndex: idx,
            inputs: vec.in,
            expected: vec.out,
            actual,
            passed: rubric.outputs.every(outKey => actual[outKey] === vec.out[outKey]),
          });
        }
      } finally {
        for (const node of inputNodes) {
          node.manualState = originalStates.get(node.id);
          if (node.outputPins[0] && node.manualState !== undefined) {
            node.outputPins[0].state = node.manualState;
          }
          node.isDirty = true;
        }
        engine.evaluateCircuit();
      }

      const passCount = results.filter(r => r.passed).length;
      const finalScore = Math.round((passCount / results.length) * 100);

      setTestResults(results);
      setScorePercent(finalScore);
      setIsEvaluating(false);

      const feedback =
        finalScore >= 80
          ? 'Excellent! Circuit meets the 80% passing threshold.'
          : 'Discrepancy detected. Please verify gate logic and wiring nets on the workbench.';
      onRecordScore(selectedLab, finalScore, feedback);
    }, 400);
  };

  return (
    <div className="h-full bg-slate-950 p-4 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Assessment Laboratory & Automated Testbench</span>
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/40">
                  Auto-Grader
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Executes formal 2^N vector truth table validation against ABET academic engineering rubrics.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedLab}
              onChange={e => {
                setSelectedLab(e.target.value);
                setTestResults(null);
                setScorePercent(null);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500 font-medium"
            >
              <option value="LAB_01_HALF_ADDER">Lab 1: Half Adder Combinational</option>
              <option value="LAB_02_FULL_ADDER">Lab 2: Full Adder Cascaded</option>
              <option value="LAB_03_MUX_2TO1">Lab 3: 2-to-1 Multiplexer</option>
            </select>

            <button
              onClick={runTestbench}
              disabled={isEvaluating}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition shadow-md shadow-cyan-950 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isEvaluating ? 'Evaluating...' : 'Run Testbench'}</span>
            </button>
          </div>
        </div>

        {/* Selected Lab Overview & Grading Score Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>{rubric.title}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{rubric.description}</p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-400 border-t border-slate-800">
              <div>
                <span className="text-slate-500">Inputs: </span>
                <span className="font-mono text-slate-200">{rubric.inputs.join(', ')}</span>
              </div>
              <div>
                <span className="text-slate-500">Outputs: </span>
                <span className="font-mono text-slate-200">{rubric.outputs.join(', ')}</span>
              </div>
              <div>
                <span className="text-slate-500">Total Vectors: </span>
                <span className="font-mono text-slate-200">{rubric.vectors.length} test vectors</span>
              </div>
            </div>
          </div>

          {/* Grade Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-center items-center text-center">
            <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Testbench Grade</div>
            <div className="text-4xl font-extrabold my-2 font-mono text-cyan-400">
              {scorePercent !== null ? `${scorePercent}%` : '--'}
            </div>
            <div className="text-xs">
              {scorePercent !== null ? (
                scorePercent >= 80 ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>PASSED (Objective Met)</span>
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-1 font-semibold">
                    <XCircle className="w-4 h-4" />
                    <span>NEEDS REVISION (&lt; 80%)</span>
                  </span>
                )
              ) : (
                <span className="text-slate-500">Run testbench to grade</span>
              )}
            </div>
          </div>
        </div>

        {/* Truth Table Verification Results Table */}
        {testResults && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Exhaustive Truth Table Verification Matrix</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {testResults.filter(r => r.passed).length} / {testResults.length} Vectors Passed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="py-2.5 px-3">Vector</th>
                    <th className="py-2.5 px-3">Inputs ({rubric.inputs.join(', ')})</th>
                    <th className="py-2.5 px-3">Expected ({rubric.outputs.join(', ')})</th>
                    <th className="py-2.5 px-3">Observed Actual</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {testResults.map(res => (
                    <tr key={res.vectorIndex} className="hover:bg-slate-800/30 transition">
                      <td className="py-2.5 px-3 text-slate-400">#0{res.vectorIndex + 1}</td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {Object.entries(res.inputs)
                          .map(([k, v]) => `${k}=${v}`)
                          .join(', ')}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-400">
                        {Object.entries(res.expected)
                          .map(([k, v]) => `${k}=${v}`)
                          .join(', ')}
                      </td>
                      <td className="py-2.5 px-3 text-cyan-300">
                        {Object.entries(res.actual)
                          .map(([k, v]) => `${k}=${v}`)
                          .join(', ')}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {res.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>PASS</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-400 font-semibold bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/40">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>FAIL</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
