import React from "react";
import { Cpu, Download, Sparkles, Layers, ShieldCheck, Terminal, Award } from "lucide-react";

interface HeaderProps {
  activePhase: number;
  onOpenGeminiModal: () => void;
  onDownloadZip: () => void;
  isDownloadingZip: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activePhase,
  onOpenGeminiModal,
  onDownloadZip,
  isDownloadingZip,
}) => {
  return (
    <header id="header-container" className="bg-slate-950 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl backdrop-blur-md bg-opacity-95">
      <div id="header-content-wrapper" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Project Title */}
        <div id="brand-logo-section" className="flex items-center space-x-3">
          <div id="logo-icon-badge" className="p-2 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <Cpu className="w-5 h-5 text-emerald-400 animate-pulse" />
          </div>
          <div>
            <div id="hackathon-badge" className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/90 border border-emerald-800/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Award className="w-3 h-3 text-emerald-400" /> Applied Materials AI Hackathon
              </span>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                Phase {activePhase}/10
              </span>
            </div>
            <h1 id="project-main-title" className="text-sm sm:text-base font-bold tracking-tight text-white flex items-center gap-2">
              Semiconductor SEM Image Restoration
              <span className="text-xs font-normal text-slate-400 hidden lg:inline">| DnCNN & SRCNN Architecture</span>
            </h1>
          </div>
        </div>

        {/* Right Action Bar */}
        <div id="header-actions" className="flex items-center space-x-2 sm:space-x-3">
          {/* GPU Hardware Status Badge */}
          <div id="gpu-status-badge" className="hidden md:flex items-center space-x-2 bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-emerald-400 font-semibold">CUDA GPU</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">FP16 AMP Active</span>
          </div>

          {/* Gemini AI Copilot Button */}
          <button
            id="gemini-copilot-btn"
            onClick={onOpenGeminiModal}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-900/80 to-purple-900/80 hover:from-indigo-800 hover:to-purple-800 text-indigo-200 border border-indigo-500/40 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shadow-md hover:shadow-indigo-950/50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span className="hidden sm:inline">AI Expert Copilot</span>
          </button>

          {/* Download Complete Project Repository ZIP */}
          <button
            id="download-project-zip-btn"
            onClick={onDownloadZip}
            disabled={isDownloadingZip}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/30 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-lg shadow-emerald-950/50 cursor-pointer disabled:opacity-50"
          >
            <Download className={`w-3.5 h-3.5 ${isDownloadingZip ? "animate-bounce" : ""}`} />
            <span>{isDownloadingZip ? "Exporting..." : "Export Repo (.zip)"}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
