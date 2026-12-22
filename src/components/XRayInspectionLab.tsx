import React, { useState } from 'react';
import { CircuitEngine } from '../engine/CircuitEngine';
import { SignalState, PinDirection } from '../types/circuit';
import {
  Glasses,
  Eye,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Sparkles,
  Layers,
} from 'lucide-react';

interface XRayInspectionLabProps {
  engine: CircuitEngine;
}

export const XRayInspectionLab: React.FC<XRayInspectionLabProps> = ({ engine }) => {
  const [renderMode, setRenderMode] = useState<'normal' | 'transparent' | 'signal_only'>('transparent');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const nodesList = Array.from(engine.nodes.values());
  const wiresList = Array.from(engine.wires.values());

  // Scan for floating/unconnected inputs
  const floatingPins = Array.from(engine.pins.values()).filter(
    p => p.direction === PinDirection.Input && p.connectedWireIds.length === 0
  );

  // Compute upstream drivers and downstream sinks for selected node
  const selectedNode = selectedNodeId ? engine.nodes.get(selectedNodeId) : null;

  const upstreamNodes: string[] = [];
  const downstreamNodes: string[] = [];

  if (selectedNode) {
    // Upstream: wires driving selectedNode inputs
    for (const inPin of selectedNode.inputPins) {
      for (const wire of wiresList) {
        if (wire.targetPinId === inPin.id) {
          const srcPin = engine.pins.get(wire.sourcePinId);
          if (srcPin && !upstreamNodes.includes(srcPin.ownerNodeId)) {
            upstreamNodes.push(srcPin.ownerNodeId);
          }
        }
      }
    }

    // Downstream: wires driven by selectedNode outputs
    for (const outPin of selectedNode.outputPins) {
      for (const wire of wiresList) {
        if (wire.sourcePinId === outPin.id) {
          const tgtPin = engine.pins.get(wire.targetPinId);
          if (tgtPin && !downstreamNodes.includes(tgtPin.ownerNodeId)) {
            downstreamNodes.push(tgtPin.ownerNodeId);
          }
        }
      }
    }
  }

  return (
    <div className="h-full bg-slate-950 p-4 md:p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <Glasses className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Innovation 5: X-Ray Circuit Inspection Mode</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-950 border border-sky-800 text-sky-300 font-mono">
                  Spatial Visualizer
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Reveal internal IC dependencies, trace upstream sources and downstream sinks, and scan for floating inputs.
              </p>
            </div>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {(['normal', 'transparent', 'signal_only'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setRenderMode(mode)}
                className={`px-3 py-1.5 rounded-lg capitalize font-medium transition ${
                  renderMode === mode
                    ? 'bg-sky-600 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Floating Pin Diagnostics Banner */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {floatingPins.length > 0 ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <div>
              <div className="text-xs font-bold text-slate-200">
                {floatingPins.length > 0
                  ? `Warning: ${floatingPins.length} Floating Input Pin(s) Detected!`
                  : 'All Gate Inputs Cleanly Terminated (Zero Floating Pins)'}
              </div>
              <div className="text-[11px] text-slate-400">
                {floatingPins.length > 0
                  ? 'High impedance inputs can capture stray noise in TTL/CMOS circuits and lead to indeterminacy.'
                  : 'Deterministic circuit state guaranteed.'}
              </div>
            </div>
          </div>

          {floatingPins.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {floatingPins.map(p => (
                <span key={p.id} className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-amber-300">
                  {p.ownerNodeId}::{p.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* X-Ray Circuit Graph Inspection Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#060a12] border border-slate-800 rounded-2xl p-6 min-h-[420px] relative overflow-hidden shadow-2xl flex flex-col justify-between">
            {/* View Mode Indicator */}
            <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-800/80 pb-2">
              <span className="font-mono text-sky-400 uppercase font-semibold">
                X-Ray Canvas: {renderMode.toUpperCase()}
              </span>
              <span>Click any node to trace upstream & downstream nets</span>
            </div>

            {/* Interactive SVG Diagram */}
            <div className="py-6 flex-1 flex items-center justify-center">
              <svg width="100%" height="280" viewBox="0 0 600 280">
                {/* Wires */}
                {wiresList.map(w => {
                  const srcPin = engine.pins.get(w.sourcePinId);
                  const tgtPin = engine.pins.get(w.targetPinId);
                  if (!srcPin || !tgtPin) return null;

                  const srcNode = engine.nodes.get(srcPin.ownerNodeId);
                  const tgtNode = engine.nodes.get(tgtPin.ownerNodeId);
                  if (!srcNode || !tgtNode) return null;

                  const isHigh = w.signalState === SignalState.High;
                  const isHighlighted =
                    selectedNodeId &&
                    (upstreamNodes.includes(srcNode.id) || downstreamNodes.includes(tgtNode.id));

                  return (
                    <line
                      key={w.id}
                      x1={srcNode.x + 80}
                      y1={srcNode.y + 30}
                      x2={tgtNode.x + 10}
                      y2={tgtNode.y + 30}
                      stroke={isHighlighted ? '#38bdf8' : (isHigh ? '#10b981' : '#0284c7')}
                      strokeWidth={isHighlighted ? '4' : '2'}
                      strokeDasharray={renderMode === 'transparent' ? '4,3' : undefined}
                      opacity={renderMode === 'signal_only' && !isHighlighted ? 0.2 : 0.8}
                    />
                  );
                })}

                {/* Nodes */}
                {nodesList.map(node => {
                  const isSelected = selectedNodeId === node.id;
                  const isUpstream = upstreamNodes.includes(node.id);
                  const isDownstream = downstreamNodes.includes(node.id);

                  let borderColor = '#334155';
                  let fillColor = '#1e293b';

                  if (isSelected) {
                    borderColor = '#38bdf8';
                    fillColor = '#0c4a6e';
                  } else if (isUpstream) {
                    borderColor = '#10b981';
                    fillColor = '#064e3b';
                  } else if (isDownstream) {
                    borderColor = '#f59e0b';
                    fillColor = '#78350f';
                  }

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="110"
                        height="55"
                        rx="8"
                        fill={renderMode === 'transparent' ? `${fillColor}99` : fillColor}
                        stroke={borderColor}
                        strokeWidth={isSelected ? '3' : '1.5'}
                      />
                      <text x="10" y="24" fill="#ffffff" fontSize="11" fontWeight="bold" fontFamily="monospace">
                        {node.label}
                      </text>
                      <text x="10" y="42" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                        ID: {node.id.substring(0, 10)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 font-mono">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-500" /> Selected</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Upstream Drivers</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500" /> Downstream Sinks</span>
            </div>
          </div>

          {/* Node Dependency Inspector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-2">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Causal Dependency Inspector
              </div>
              <div className="text-[11px] text-slate-400">
                {selectedNode ? `Node: ${selectedNode.label}` : 'Select a node in the diagram to inspect.'}
              </div>
            </div>

            {selectedNode ? (
              <div className="space-y-4 text-xs">
                {/* Upstream Drivers */}
                <div>
                  <div className="font-semibold text-emerald-400 flex items-center gap-1 mb-1.5">
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Upstream Drivers ({upstreamNodes.length}):</span>
                  </div>
                  <div className="space-y-1">
                    {upstreamNodes.length === 0 ? (
                      <div className="text-slate-500 italic text-[11px]">Primary input source (no upstream gates).</div>
                    ) : (
                      upstreamNodes.map(nid => (
                        <div key={nid} className="bg-slate-950 p-2 rounded border border-slate-800 font-mono text-slate-300">
                          {nid}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Downstream Sinks */}
                <div>
                  <div className="font-semibold text-amber-400 flex items-center gap-1 mb-1.5">
                    <ArrowDownRight className="w-4 h-4" />
                    <span>Downstream Sinks ({downstreamNodes.length}):</span>
                  </div>
                  <div className="space-y-1">
                    {downstreamNodes.length === 0 ? (
                      <div className="text-slate-500 italic text-[11px]">Terminal output node (no downstream gates).</div>
                    ) : (
                      downstreamNodes.map(nid => (
                        <div key={nid} className="bg-slate-950 p-2 rounded border border-slate-800 font-mono text-slate-300">
                          {nid}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic text-center py-10">
                Click any component in the X-Ray schematic to view its upstream driving sources and downstream consumers.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
