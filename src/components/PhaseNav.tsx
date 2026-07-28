import React from "react";
import { PhaseId } from "../types";
import { PHASES_INFO } from "../data/phasesInfo";
import { CheckCircle2, ChevronRight, Layers } from "lucide-react";

interface PhaseNavProps {
  activePhase: PhaseId;
  onSelectPhase: (phase: PhaseId) => void;
  completedPhases: PhaseId[];
}

export const PhaseNav: React.FC<PhaseNavProps> = ({
  activePhase,
  onSelectPhase,
  completedPhases,
}) => {
  return (
    <nav id="phase-nav-container" className="bg-slate-900/90 border-b border-slate-800 text-slate-300 py-2.5 px-4 overflow-x-auto scrollbar-thin">
      <div id="phase-nav-stepper-wrapper" className="max-w-7xl mx-auto flex items-center space-x-1 min-w-max">
        {PHASES_INFO.map((phase) => {
          const isActive = phase.id === activePhase;
          const isCompleted = completedPhases.includes(phase.id);

          return (
            <button
              key={phase.id}
              id={`phase-nav-btn-${phase.id}`}
              onClick={() => onSelectPhase(phase.id)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 shadow-md shadow-emerald-950/30"
                  : isCompleted
                  ? "bg-slate-800/80 text-slate-200 border border-slate-700/60 hover:bg-slate-800"
                  : "bg-slate-900/40 text-slate-400 border border-slate-800/60 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
            >
              <div id={`phase-icon-container-${phase.id}`} className="flex items-center justify-center">
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold font-mono ${
                      isActive ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {phase.id}
                  </span>
                )}
              </div>
              <span id={`phase-title-text-${phase.id}`}>{phase.title.replace(`Phase ${phase.id}: `, "")}</span>
              {phase.id < 10 && <ChevronRight className="w-3 h-3 text-slate-600 ml-1" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
