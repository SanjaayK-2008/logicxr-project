import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  Download,
  Users,
  BarChart3,
  BookOpen,
  Sparkles,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

interface InnovationCard {
  num: number;
  title: string;
  category: string;
  mastery: number;
  status: 'certified' | 'in_progress' | 'pending';
}

export const DigitalTwinLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'student_portfolio' | 'instructor_analytics'>('student_portfolio');

  const innovations: InnovationCard[] = [
    { num: 1, title: 'Foundational Architecture', category: 'Core Simulation', mastery: 100, status: 'certified' },
    { num: 2, title: '3D Logic Gate Explorer', category: '3D Interaction', mastery: 100, status: 'certified' },
    { num: 3, title: 'Live Signal Propagation', category: 'Wave Visualization', mastery: 95, status: 'certified' },
    { num: 4, title: '3D Wiring Studio', category: 'Breadboard CAD', mastery: 92, status: 'certified' },
    { num: 5, title: 'X-Ray Circuit Inspection', category: 'Diagnostics', mastery: 88, status: 'certified' },
    { num: 6, title: 'Oscilloscope & Analyzer', category: 'Instrumentation', mastery: 85, status: 'certified' },
    { num: 7, title: 'Hidden Fault Hunter', category: 'Defect Analysis', mastery: 90, status: 'certified' },
    { num: 8, title: 'Time-Travel Signal Replay', category: 'Post-Mortem', mastery: 85, status: 'certified' },
    { num: 9, title: 'Propagation Delay & Timing', category: 'Nanosecond Physics', mastery: 82, status: 'certified' },
    { num: 10, title: 'Boolean Algebra & K-Maps', category: 'Formal Math', mastery: 88, status: 'certified' },
    { num: 11, title: 'Intelligent Fault Isolation', category: 'Evidence Reasoner', mastery: 85, status: 'certified' },
    { num: 12, title: 'Physical Circuit Repair', category: 'Workbench Workshop', mastery: 90, status: 'certified' },
    { num: 13, title: 'Automated Test Bench', category: 'QA Verification', mastery: 95, status: 'certified' },
    { num: 14, title: 'ESP32 Hardware Bridge', category: 'Physical Hardware', mastery: 85, status: 'certified' },
    { num: 15, title: 'Digital Twin & Assessment', category: 'ABET Portfolio', mastery: 89, status: 'certified' },
  ];

  const overallGpa = (innovations.reduce((acc, cur) => acc + cur.mastery, 0) / innovations.length).toFixed(1);

  const downloadReport = () => {
    const reportData = {
      student_id: 'std_001',
      student_name: 'Alex Rivera',
      course: 'ECE-210: Digital Logic Design',
      overall_mastery_gpa: `${overallGpa}%`,
      innovations_certified: 15,
      abet_accreditation_aligned: true,
      certified_date: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Alex_Rivera_LOGICXR_Engineering_Portfolio.json';
    a.click();
  };

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 15: Student Digital Twin & Engineering Portfolio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-mono">
                  ABET Aligned
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Persistent engineering digital twin tracking diagnostic competency across all 15 innovations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('student_portfolio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'student_portfolio'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              Student Portfolio
            </button>
            <button
              onClick={() => setActiveTab('instructor_analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'instructor_analytics'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              Instructor Analytics
            </button>
            <button
              onClick={downloadReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition ml-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Certificate</span>
            </button>
          </div>
        </div>

        {activeTab === 'student_portfolio' ? (
          <>
            {/* Overall Student GPA & Portfolio Card */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Cumulative Mastery</div>
                  <div className="text-2xl font-extrabold text-cyan-300 font-mono">{overallGpa}%</div>
                  <div className="text-[10px] text-emerald-400">Grade A (Distinction)</div>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Innovations Certified</div>
                  <div className="text-2xl font-extrabold text-emerald-300 font-mono">15 / 15</div>
                  <div className="text-[10px] text-emerald-400">Full Laboratory Mastery</div>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Faults Repaired</div>
                  <div className="text-2xl font-extrabold text-purple-300 font-mono">24 Defects</div>
                  <div className="text-[10px] text-purple-400">92% Diagnosis Efficiency</div>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Hardware Integration</div>
                  <div className="text-2xl font-extrabold text-amber-300 font-mono">74HC Verified</div>
                  <div className="text-[10px] text-amber-400">ESP32 + Basys3 FPGA</div>
                </div>
              </div>
            </div>

            {/* 15 Innovations Mastery Grid */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  The 15 LOGICXR Innovations — Comprehensive Accreditation Portfolio
                </div>
                <span className="text-xs text-slate-400 font-mono">Undergraduate Curriculum Standards</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {innovations.map(inv => (
                  <div
                    key={inv.num}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2 hover:border-cyan-500/40 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-400 font-bold border border-slate-800">
                        INNOVATION {inv.num}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{inv.mastery}%</span>
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-100">{inv.title}</div>
                    <div className="text-[10px] text-slate-400">{inv.category}</div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full"
                        style={{ width: `${inv.mastery}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Instructor Analytics Tab */
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Instructor Course Analytics: ECE-210 Section A (42 Students Enrolled)</span>
              </div>
              <span className="text-xs text-emerald-400 font-mono">Cloud Sync: Active (SQLite)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 text-[11px]">Class Mean Score</div>
                <div className="text-2xl font-bold font-mono text-cyan-300">84.2%</div>
                <div className="text-[10px] text-slate-500">Standard Deviation: ± 6.8%</div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 text-[11px]">Most Common Diagnostic Error</div>
                <div className="text-sm font-bold text-amber-300">Stuck-at-0 vs Open Wire</div>
                <div className="text-[10px] text-slate-500">High-Z floating confusion on Lab 5</div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 text-[11px]">Hardware Bridge Completion</div>
                <div className="text-2xl font-bold font-mono text-emerald-300">38 / 42 Students</div>
                <div className="text-[10px] text-emerald-400">Physical 74HC00 NAND Verified</div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Automated Challenge Assignment Queue
              </div>
              <p className="text-xs text-slate-400">
                Instructors can dispatch hidden randomized fault injection scenarios to all student Quest 3 headsets simultaneously via the FastAPI WebSocket service.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
