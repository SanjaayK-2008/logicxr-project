import React from 'react';
import {
  Layers,
  CheckCircle2,
  Clock,
  Circle,
  Glasses,
  BatteryCharging,
  Wifi,
  Sparkles,
  ArrowRight,
  Database,
  ShieldCheck,
  Cpu,
  Download,
} from 'lucide-react';
import { LabScene } from './Navbar';

interface MainMenuLabProps {
  onLaunchLab: (scene: LabScene) => void;
  studentScores: Record<string, number>;
}

export const MainMenuLab: React.FC<MainMenuLabProps> = ({ onLaunchLab, studentScores }) => {
  const labCurriculum = [
    {
      id: 'LAB_01_HALF_ADDER',
      title: 'Lab 1: Half Adder Combinational Synthesis',
      scene: 'CircuitLaboratory' as LabScene,
      difficulty: 'Introductory',
      timeEst: '45 mins',
      score: studentScores['LAB_01_HALF_ADDER'] ?? 95,
      status: 'completed',
      summary: 'Construct 1-bit addition using basic XOR and AND gates. Observe truth table output waveforms.',
    },
    {
      id: 'LAB_02_FULL_ADDER',
      title: 'Lab 2: Cascaded Carry & Full Adder Design',
      scene: 'CircuitLaboratory' as LabScene,
      difficulty: 'Intermediate',
      timeEst: '60 mins',
      score: studentScores['LAB_02_FULL_ADDER'] ?? 82.5,
      status: 'in_progress',
      summary: 'Cascade two half adders with OR carry generation for 3-input binary arithmetic.',
    },
    {
      id: 'LAB_03_MUX_2TO1',
      title: 'Lab 3: Data Routing with Multiplexers',
      scene: 'CircuitLaboratory' as LabScene,
      difficulty: 'Intermediate',
      timeEst: '50 mins',
      score: studentScores['LAB_03_MUX_2TO1'] ?? 0,
      status: 'not_started',
      summary: 'Design a 2-to-1 data multiplexer with enable lines and investigate glitches.',
    },
    {
      id: 'LAB_04_D_FLIP_FLOP',
      title: 'Lab 4: Synchronous Sequential Clocking',
      scene: 'TimingLaboratory' as LabScene,
      difficulty: 'Advanced',
      timeEst: '75 mins',
      score: studentScores['LAB_04_D_FLIP_FLOP'] ?? 0,
      status: 'not_started',
      summary: 'Investigate rising edge clocking, setup time, hold time, and register bit storage.',
    },
    {
      id: 'LAB_05_FAULT_ISOLATION',
      title: 'Lab 5: Digital Debugging & Fault Diagnosis',
      scene: 'FaultHunter' as LabScene,
      difficulty: 'Advanced',
      timeEst: '90 mins',
      score: studentScores['LAB_05_FAULT_ISOLATION'] ?? 0,
      status: 'not_started',
      summary: 'Use handheld logic probe and 4-channel timing diagrams to isolate hidden stuck-at faults.',
    },
    {
      id: 'LAB_06_HARDWARE_BRIDGE',
      title: 'Lab 6: Hardware-in-the-Loop FPGA Bridge',
      scene: 'HardwareLaboratory' as LabScene,
      difficulty: 'Capstone',
      timeEst: '90 mins',
      score: studentScores['LAB_06_HARDWARE_BRIDGE'] ?? 0,
      status: 'not_started',
      summary: 'Bidirectional UART protocol streaming to physical Xilinx Spartan-7 development board.',
    },
  ];

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-slate-800 p-6 md:p-8 shadow-2xl">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Undergraduate Digital Logic Laboratory System</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Interactive Digital Logic Debugging Laboratory
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              LOGICXR is an immersive spatial engineering laboratory combining graph-based digital logic evaluation,
              OpenXR hands & controller interaction, physical FPGA loopback, and automated grading.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onLaunchLab('CircuitLaboratory')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-950 transition"
              >
                <span>Launch Interactive Workbench</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onLaunchLab('VerificationBench')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition"
              >
                <span>Open Auto-Grader Testbench</span>
              </button>
              <a
                href="/logicxr_project.zip"
                download="logicxr_project.zip"
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 transition"
              >
                <Download className="w-4 h-4" />
                <span>Download Project (.ZIP - 168 KB)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Device & Architecture Telemetry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Glasses className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Target XR Device</div>
              <div className="text-sm font-bold text-slate-100">Meta Quest 3 / 3S</div>
              <div className="text-[10px] text-emerald-400">OpenXR 1.10 Native</div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Tracking Modality</div>
              <div className="text-sm font-bold text-slate-100">XR Hands + Pinch</div>
              <div className="text-[10px] text-emerald-400">Continuous Skeletal</div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Academic Database</div>
              <div className="text-sm font-bold text-slate-100">SQLite + FastAPI</div>
              <div className="text-[10px] text-cyan-400">logicxr.db Ready</div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Engine Foundation</div>
              <div className="text-sm font-bold text-slate-100">Unity 6 C# Core</div>
              <div className="text-[10px] text-amber-400">Authoritative Graph</div>
            </div>
          </div>
        </div>

        {/* Laboratory Curriculum Syllabus Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Laboratory Course Curriculum (ECE-210)</span>
            </h2>
            <span className="text-xs text-slate-400">6 Modular Laboratories</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {labCurriculum.map(lab => (
              <div
                key={lab.id}
                onClick={() => onLaunchLab(lab.scene)}
                className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-5 cursor-pointer transition flex flex-col justify-between group shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {lab.difficulty}
                    </span>
                    {lab.status === 'completed' && (
                      <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{lab.score}%</span>
                      </span>
                    )}
                    {lab.status === 'in_progress' && (
                      <span className="text-xs text-amber-400 flex items-center gap-1 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{lab.score}% (In Progress)</span>
                      </span>
                    )}
                    {lab.status === 'not_started' && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Circle className="w-3.5 h-3.5" />
                        <span>Not Started</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition">
                    {lab.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{lab.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800 text-xs">
                  <span className="text-slate-500">{lab.timeEst}</span>
                  <span className="text-cyan-400 group-hover:translate-x-1 transition font-medium flex items-center gap-1">
                    <span>Enter Lab</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
