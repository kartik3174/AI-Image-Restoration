import React, { useState, useEffect, useRef } from "react";
import { SEMSample, DegradationConfig } from "../types";
import { SAMPLE_SEM_DATASET, generateSEMPattern } from "../data/semData";
import { processDegradationPipeline } from "../utils/imageProcessing";
import { PHASES_INFO } from "../data/phasesInfo";
import { Database, Sliders, Activity, Info, RefreshCw, Eye, ArrowRight, BarChart3, ShieldAlert, Check } from "lucide-react";

interface DatasetExplorerProps {
  onProceedToNextPhase: () => void;
}

export const DatasetExplorer: React.FC<DatasetExplorerProps> = ({ onProceedToNextPhase }) => {
  const [selectedSample, setSelectedSample] = useState<SEMSample>(SAMPLE_SEM_DATASET[0]);
  const [degradationConfig, setDegradationConfig] = useState<DegradationConfig>({
    blurKernelSize: 5,
    blurSigma: 1.5,
    speckleNoiseLevel: 0.15,
    gaussianNoiseLevel: 0.05,
    downsampleFactor: 2,
    upsampleMethod: "bicubic",
  });

  const cleanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const degradedCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render clean pattern when sample changes
  useEffect(() => {
    if (cleanCanvasRef.current) {
      cleanCanvasRef.current.width = 512;
      cleanCanvasRef.current.height = 512;
      generateSEMPattern(cleanCanvasRef.current, selectedSample.id);
      updateDegradedCanvas();
    }
  }, [selectedSample]);

  // Update degraded canvas when parameters change
  const updateDegradedCanvas = () => {
    if (cleanCanvasRef.current && degradedCanvasRef.current) {
      degradedCanvasRef.current.width = 512;
      degradedCanvasRef.current.height = 512;
      const degradedData = processDegradationPipeline(cleanCanvasRef.current, degradationConfig);
      const ctx = degradedCanvasRef.current.getContext("2d");
      if (ctx) {
        ctx.putImageData(degradedData, 0, 0);
      }
    }
  };

  useEffect(() => {
    updateDegradedCanvas();
  }, [degradationConfig]);

  const phase1Info = PHASES_INFO[0];
  const phase2Info = PHASES_INFO[1];

  return (
    <div id="dataset-explorer-container" className="space-y-8 text-slate-200 pb-12">
      
      {/* Header Banner */}
      <div id="dataset-header-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div id="bg-glow" className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider mb-2">
            <Database className="w-4 h-4" />
            <span>Phases 1 & 2 • Dataset Exploration & Degradation Engine</span>
          </div>
          <h2 id="phase1-title" className="text-2xl font-bold text-white mb-2">
            Carinthia Semiconductor SEM Inspection Dataset
          </h2>
          <p id="phase1-description" className="text-slate-400 text-sm max-w-3xl leading-relaxed">
            Semiconductor manufacturing inspection requires scanning electron microscopy (SEM) images to detect nanometer-scale defects, critical dimension (CD) variations, and line-edge roughness.
          </p>
        </div>
      </div>

      {/* Dataset Explorer Grid */}
      <div id="dataset-main-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Sample Selector & Dataset Stats */}
        <div id="dataset-left-sidebar" className="lg:col-span-4 space-y-6">
          
          {/* Sample Picker */}
          <div id="sample-picker-card" className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg">
            <h3 id="sample-picker-heading" className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
              <Eye className="w-4 h-4 text-emerald-400" />
              Select SEM Inspection Sample
            </h3>
            <div id="sample-picker-list" className="space-y-2 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
              {SAMPLE_SEM_DATASET.map((sample) => {
                const isSelected = sample.id === selectedSample.id;
                return (
                  <button
                    key={sample.id}
                    id={`sample-item-btn-${sample.id}`}
                    onClick={() => setSelectedSample(sample)}
                    className={`w-full text-left p-3 rounded-lg text-xs transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-emerald-950/80 border-emerald-500/60 text-emerald-200 font-medium shadow-md shadow-emerald-950/40"
                        : "bg-slate-950/50 border-slate-800/80 text-slate-300 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold">{sample.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {sample.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{sample.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dataset Statistics */}
          <div id="dataset-stats-card" className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <h3 id="dataset-stats-heading" className="text-sm font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Image Metadata & Statistics
            </h3>
            <div id="stats-grid" className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-slate-500 text-[10px] block">Resolution</span>
                <span className="text-slate-200 font-bold">{selectedSample.resolution}</span>
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-slate-500 text-[10px] block">Format / Depth</span>
                <span className="text-slate-200 font-bold">{selectedSample.bitDepth}</span>
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-slate-500 text-[10px] block">Mean Intensity</span>
                <span className="text-emerald-400 font-bold">{selectedSample.meanIntensity}</span>
              </div>
              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-slate-500 text-[10px] block">Std Dev</span>
                <span className="text-indigo-400 font-bold">{selectedSample.stdDev}</span>
              </div>
            </div>
            
            {/* Split Breakdown */}
            <div id="dataset-split-card" className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 space-y-2">
              <span className="text-[11px] font-medium text-slate-400 block">Dataset Partitioning Split</span>
              <div className="flex h-3 rounded-full overflow-hidden text-[9px] font-bold text-center">
                <div className="bg-emerald-600 w-[80%] flex items-center justify-center text-white" title="Training Set (80%)">Train 80%</div>
                <div className="bg-amber-600 w-[10%] flex items-center justify-center text-white" title="Validation Set (10%)">10</div>
                <div className="bg-indigo-600 w-[10%] flex items-center justify-center text-white" title="Testing Set (10%)">10</div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Visual Comparison & Degradation Sliders */}
        <div id="dataset-right-workspace" className="lg:col-span-8 space-y-6">
          
          {/* Visual Comparison Stage */}
          <div id="visual-stage-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="visual-stage-heading" className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Live Preprocessing & Degradation Pipeline
              </h3>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded">
                Real-Time Canvas Simulation
              </span>
            </div>

            <div id="canvases-comparison-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Clean Ground Truth Canvas */}
              <div id="clean-canvas-box" className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Clean Ground Truth
                  </span>
                  <span className="font-mono text-slate-500 text-[10px]">512 x 512</span>
                </div>
                <div className="relative bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center aspect-square shadow-inner">
                  <canvas ref={cleanCanvasRef} className="w-full h-full object-contain" />
                </div>
              </div>

              {/* Synthetic Degraded Canvas */}
              <div id="degraded-canvas-box" className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-amber-400 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Degraded Input (Model Input)
                  </span>
                  <span className="font-mono text-slate-500 text-[10px]">Blur + Speckle + Downsample</span>
                </div>
                <div className="relative bg-slate-950 border border-amber-900/40 rounded-lg overflow-hidden flex items-center justify-center aspect-square shadow-inner">
                  <canvas ref={degradedCanvasRef} className="w-full h-full object-contain" />
                </div>
              </div>

            </div>
          </div>

          {/* Degradation Pipeline Controls */}
          <div id="degradation-controls-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 id="degradation-controls-heading" className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Adjust Synthetic Degradation Parameters (Phase 2)
            </h3>

            <div id="sliders-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              
              {/* Gaussian Blur Sigma */}
              <div className="space-y-2 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-slate-300">
                  <span>Gaussian Blur (&sigma;)</span>
                  <span className="font-mono font-bold text-emerald-400">{degradationConfig.blurSigma.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.5"
                  step="0.1"
                  value={degradationConfig.blurSigma}
                  onChange={(e) =>
                    setDegradationConfig({ ...degradationConfig, blurSigma: parseFloat(e.target.value) })
                  }
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">Simulates electron optics defocus.</p>
              </div>

              {/* Speckle Noise Level */}
              <div className="space-y-2 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-slate-300">
                  <span>Speckle Noise (&sigma;<sub>s</sub>)</span>
                  <span className="font-mono font-bold text-amber-400">{degradationConfig.speckleNoiseLevel.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.00"
                  max="0.40"
                  step="0.02"
                  value={degradationConfig.speckleNoiseLevel}
                  onChange={(e) =>
                    setDegradationConfig({ ...degradationConfig, speckleNoiseLevel: parseFloat(e.target.value) })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">Multiplicative electron beam noise.</p>
              </div>

              {/* Downsampling Factor */}
              <div className="space-y-2 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-slate-300">
                  <span>Downsample Factor</span>
                  <span className="font-mono font-bold text-indigo-400">{degradationConfig.downsampleFactor}x</span>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 4, 8].map((factor) => (
                    <button
                      key={factor}
                      onClick={() => setDegradationConfig({ ...degradationConfig, downsampleFactor: factor })}
                      className={`flex-1 py-1 rounded text-xs font-mono font-semibold transition-all cursor-pointer ${
                        degradationConfig.downsampleFactor === factor
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                      }`}
                    >
                      {factor}x
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500">Spatial resolution downscaling.</p>
              </div>

            </div>
          </div>

          {/* Action to proceed to next phase */}
          <div className="flex justify-end pt-2">
            <button
              id="proceed-to-phase3-btn"
              onClick={onProceedToNextPhase}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
            >
              <span>Proceed to Phase 3 & 4 (PyTorch Dataset & Model Architectures)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
