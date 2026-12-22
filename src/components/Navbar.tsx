import React from 'react';
import {
  Cpu,
  Layers,
  Wrench,
  Activity,
  Radio,
  ClipboardCheck,
  Code2,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Glasses,
  Monitor,
  User,
  Zap,
  Sliders,
  History,
  Grid,
  Hammer,
  ShieldAlert,
  GraduationCap,
  Download,
} from 'lucide-react';

export type LabScene =
  | 'MainMenu'
  | 'GateExplorer'
  | 'CircuitLaboratory'
  | 'XRayInspection'
  | 'MeasurementWorkstation'
  | 'FaultHunter'
  | 'TimeTravelReplay'
  | 'TimingLaboratory'
  | 'BooleanKMap'
  | 'CircuitRepair'
  | 'VerificationBench'
  | 'HardwareLaboratory'
  | 'DigitalTwin'
  | 'ArchitectureExplorer';

interface NavbarProps {
  currentScene: LabScene;
  onSelectScene: (scene: LabScene) => void;
  isSimulating: boolean;
  onToggleSimulating: () => void;
  onStepSimulation: () => void;
  onResetCircuit: () => void;
  simulationClockHz: number;
  onChangeClockHz: (hz: number) => void;
  targetDevice: 'quest3' | 'quest3s' | 'desktop';
  onChangeDevice: (dev: 'quest3' | 'quest3s' | 'desktop') => void;
  deltaCycles: number;
  totalFrames: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScene,
  onSelectScene,
  isSimulating,
  onToggleSimulating,
  onStepSimulation,
  onResetCircuit,
  simulationClockHz,
  onChangeClockHz,
  targetDevice,
  onChangeDevice,
  deltaCycles,
  totalFrames,
}) => {
  const sceneItems: { id: LabScene; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'MainMenu', label: 'Main Menu', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'GateExplorer', label: '1. Gate Explorer', icon: <Zap className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: 'CircuitLaboratory', label: '2. Wiring Studio', icon: <Cpu className="w-3.5 h-3.5 text-emerald-400" /> },
    { id: 'XRayInspection', label: '3. X-Ray Inspect', icon: <Glasses className="w-3.5 h-3.5 text-sky-400" /> },
    { id: 'MeasurementWorkstation', label: '4. Scope & Analyzer', icon: <Sliders className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'FaultHunter', label: '5. Fault Hunter', icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> },
    { id: 'TimeTravelReplay', label: '6. Time Travel', icon: <History className="w-3.5 h-3.5 text-purple-400" /> },
    { id: 'TimingLaboratory', label: '7. Timing & Glitches', icon: <Activity className="w-3.5 h-3.5 text-orange-400" /> },
    { id: 'BooleanKMap', label: '8. K-Map Studio', icon: <Grid className="w-3.5 h-3.5 text-teal-400" /> },
    { id: 'CircuitRepair', label: '9. Repair Shop', icon: <Hammer className="w-3.5 h-3.5 text-amber-500" /> },
    { id: 'VerificationBench', label: '10. Auto-Grader', icon: <ClipboardCheck className="w-3.5 h-3.5 text-green-400" /> },
    { id: 'HardwareLaboratory', label: '11. ESP32 & 74HC', icon: <Radio className="w-3.5 h-3.5 text-blue-400" /> },
    { id: 'DigitalTwin', label: '12. Digital Twin', icon: <GraduationCap className="w-3.5 h-3.5 text-cyan-300" /> },
    { id: 'ArchitectureExplorer', label: 'Unity 6 C# Arch', icon: <Code2 className="w-3.5 h-3.5 text-slate-400" /> },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-50 select-none shadow-md">
      {/* Top Bar: Brand, Device Selector, Simulation Controls, Student Profile */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-sm shadow-cyan-950">
            <Zap className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-wider text-sm bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                LOGICXR
              </span>
              <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-cyan-950/90 border border-cyan-700/50 text-cyan-300">
                15 Innovations
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">Digital Logic Debugging Laboratory</p>
          </div>
        </div>

        {/* Central Simulation Controls */}
        <div className="flex items-center gap-2 bg-slate-950/90 border border-slate-800/80 rounded-lg px-2.5 py-1 shadow-inner">
          <button
            onClick={onToggleSimulating}
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold transition ${
              isSimulating
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/50 hover:bg-amber-600/40'
                : 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-600/40'
            }`}
            title={isSimulating ? 'Pause Simulation (P)' : 'Run Continuous Clock (P)'}
          >
            {isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isSimulating ? 'PAUSE' : 'RUN'}</span>
          </button>

          <button
            onClick={onStepSimulation}
            disabled={isSimulating}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition ${
              isSimulating
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Single Step Simulation (Space)"
          >
            <SkipForward className="w-3 h-3" />
            <span className="hidden md:inline">STEP</span>
          </button>

          <button
            onClick={onResetCircuit}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs text-rose-400 hover:bg-rose-950/50 hover:text-rose-300 border border-rose-900/40 transition"
            title="Reset Circuit (R)"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">RESET</span>
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Clock Frequency */}
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>CLK:</span>
            <select
              value={simulationClockHz}
              onChange={e => onChangeClockHz(Number(e.target.value))}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-1.5 py-0.5 outline-none focus:border-cyan-500"
            >
              <option value={1}>1 Hz</option>
              <option value={5}>5 Hz</option>
              <option value={10}>10 Hz</option>
              <option value={50}>50 Hz</option>
            </select>
          </div>

          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

          {/* Telemetry info */}
          <div className="text-[10px] font-mono text-cyan-400/90 hidden sm:flex items-center gap-2">
            <span>Δ-Cycles: {deltaCycles}</span>
            <span className="text-slate-600">•</span>
            <span>Frames: {totalFrames}</span>
          </div>
        </div>

        {/* Right Section: Device Selector & Student Profile */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => onChangeDevice('quest3')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition ${
                targetDevice === 'quest3'
                  ? 'bg-cyan-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Glasses className="w-3 h-3" />
              <span className="hidden lg:inline">Quest 3</span>
            </button>
            <button
              onClick={() => onChangeDevice('desktop')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition ${
                targetDevice === 'desktop'
                  ? 'bg-cyan-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3 h-3" />
              <span className="hidden lg:inline">Desktop</span>
            </button>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-2 py-1 text-xs">
            <div className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-400 font-bold text-[9px]">
              AR
            </div>
            <div className="hidden sm:block text-left">
              <div className="font-semibold text-slate-200 text-[11px] leading-tight">Alex Rivera</div>
              <div className="text-[9px] text-emerald-400">ECE-210 • 88.8%</div>
            </div>
          </div>

          {/* Download Project ZIP Button */}
          <a
            href="/logicxr_project.zip"
            download="logicxr_project.zip"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-950 transition"
            title="Download Complete LOGICXR Ready-To-Run Project ZIP (168 KB)"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Download .ZIP</span>
          </a>
        </div>
      </div>

      {/* Navigation Sub-bar: 12 Laboratory Scene Stations */}
      <div className="bg-slate-950/90 border-t border-slate-800/60 px-4 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-1 py-1.5 min-w-max">
          {sceneItems.map(item => {
            const isActive = currentScene === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectScene(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                  isActive
                    ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/50 shadow-sm shadow-cyan-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
