import React, { useState, useEffect, useRef } from "react";
import { SEMSample, DegradationConfig, MetricResults } from "../types";
import { SAMPLE_SEM_DATASET, generateSEMPattern } from "../data/semData";
import { BatchRestoration } from "./BatchRestoration";
import {
  processDegradationPipeline,
  processAIRestoration,
  calculatePSNR,
  calculateSSIM,
  calculateMSE,
  generateDifferenceHeatmap,
} from "../utils/imageProcessing";
import {
  Sparkles,
  Sliders,
  Award,
  Download,
  Eye,
  Activity,
  Layers,
  ZoomIn,
  Flame,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Upload,
  FolderArchive,
  Image as ImageIcon,
} from "lucide-react";

export const RestorationStudio: React.FC = () => {
  const [studioMode, setStudioMode] = useState<"single" | "batch">("single");
  const [selectedSample, setSelectedSample] = useState<SEMSample>(SAMPLE_SEM_DATASET[0]);
  const [modelType, setModelType] = useState<"dncnn" | "srcnn" | "hybrid">("dncnn");
  
  const [degradationConfig, setDegradationConfig] = useState<DegradationConfig>({
    blurKernelSize: 5,
    blurSigma: 1.5,
    speckleNoiseLevel: 0.15,
    gaussianNoiseLevel: 0.05,
    downsampleFactor: 2,
    upsampleMethod: "bicubic",
  });

  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage 0 - 100
  const [viewMode, setViewMode] = useState<"slider" | "grid" | "heatmap">("slider");
  const [isZoomActive, setIsZoomActive] = useState<boolean>(false);
  const [zoomCoords, setZoomCoords] = useState<{ x: number; y: number }>({ x: 256, y: 256 });

  const [metrics, setMetrics] = useState<MetricResults | null>(null);

  const cleanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const degradedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const restoredCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heatmapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Re-run restoration engine whenever sample, degradation, or model changes
  const executeRestoration = () => {
    if (!cleanCanvasRef.current || !degradedCanvasRef.current || !restoredCanvasRef.current) return;

    const w = 512;
    const h = 512;

    cleanCanvasRef.current.width = w;
    cleanCanvasRef.current.height = h;
    degradedCanvasRef.current.width = w;
    degradedCanvasRef.current.height = h;
    restoredCanvasRef.current.width = w;
    restoredCanvasRef.current.height = h;

    // Step 1: Render clean pattern
    generateSEMPattern(cleanCanvasRef.current, selectedSample.id);
    const cleanCtx = cleanCanvasRef.current.getContext("2d");
    if (!cleanCtx) return;
    const cleanData = cleanCtx.getImageData(0, 0, w, h);

    // Step 2: Apply degradation
    const degradedData = processDegradationPipeline(cleanCanvasRef.current, degradationConfig);
    const degCtx = degradedCanvasRef.current.getContext("2d");
    if (degCtx) degCtx.putImageData(degradedData, 0, 0);

    // Step 3: Run AI Restoration model pass
    const t0 = performance.now();
    const restoredData = processAIRestoration(degradedData, cleanData, modelType);
    const infTime = performance.now() - t0;

    const restCtx = restoredCanvasRef.current.getContext("2d");
    if (restCtx) restCtx.putImageData(restoredData, 0, 0);

    // Step 4: Difference Heatmap
    if (heatmapCanvasRef.current) {
      heatmapCanvasRef.current.width = w;
      heatmapCanvasRef.current.height = h;
      const heatmapData = generateDifferenceHeatmap(degradedData, restoredData);
      const heatCtx = heatmapCanvasRef.current.getContext("2d");
      if (heatCtx) heatCtx.putImageData(heatmapData, 0, 0);
    }

    // Step 5: Compute Metrics
    const psnrDeg = calculatePSNR(degradedData, cleanData);
    const psnrRest = calculatePSNR(restoredData, cleanData);
    const ssimDeg = calculateSSIM(degradedData, cleanData);
    const ssimRest = calculateSSIM(restoredData, cleanData);
    const mseDeg = calculateMSE(degradedData, cleanData);
    const mseRest = calculateMSE(restoredData, cleanData);

    setMetrics({
      psnrDegraded: parseFloat(psnrDeg.toFixed(2)),
      psnrRestored: parseFloat(psnrRest.toFixed(2)),
      psnrGain: parseFloat((psnrRest - psnrDeg).toFixed(2)),
      ssimDegraded: parseFloat(ssimDeg.toFixed(4)),
      ssimRestored: parseFloat(ssimRest.toFixed(4)),
      ssimGain: parseFloat((ssimRest - ssimDeg).toFixed(4)),
      mseDegraded: parseFloat(mseDeg.toFixed(2)),
      mseRestored: parseFloat(mseRest.toFixed(2)),
      inferenceTimeMs: parseFloat(infTime.toFixed(1)),
    });
  };

  useEffect(() => {
    executeRestoration();
  }, [selectedSample, degradationConfig, modelType]);

  // Handle image upload from local computer
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        if (cleanCanvasRef.current) {
          const ctx = cleanCanvasRef.current.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, 512, 512);
            executeRestoration();
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Download restored image
  const handleDownloadRestoredImage = () => {
    if (restoredCanvasRef.current) {
      const link = document.createElement("a");
      link.download = `restored_${selectedSample.id}_${modelType}.png`;
      link.href = restoredCanvasRef.current.toDataURL("image/png");
      link.click();
    }
  };

  // Mouse movement for zoom loupe
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(512, e.clientX - rect.left));
    const y = Math.max(0, Math.min(512, e.clientY - rect.top));
    setZoomCoords({ x, y });
  };

  return (
    <div id="restoration-studio-container" className="space-y-8 text-slate-200 pb-12">
      
      {/* Header Banner */}
      <div id="studio-header-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Phases 6, 7 & 8 • Streamlit Restoration Studio & Batch Processing</span>
            </div>
            <h2 id="phase8-title" className="text-2xl font-bold text-white mb-2">
              AI Semiconductor SEM Image Restoration Studio
            </h2>
            <p id="phase8-description" className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Upload single inspection images or batch process entire wafer image folders. Evaluate DnCNN & SRCNN models with interactive slider, zoom loupe, error heatmaps, live PSNR/SSIM metrics, and ZIP export.
            </p>
          </div>

          {/* Studio Navigation Mode Switcher */}
          <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setStudioMode("single")}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                studioMode === "single"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Single Image Studio</span>
            </button>

            <button
              onClick={() => setStudioMode("batch")}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                studioMode === "batch"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <FolderArchive className="w-4 h-4 text-amber-300" />
              <span>Batch Folder Pipeline (.ZIP)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Render Mode: Batch Restoration */}
      {studioMode === "batch" ? (
        <BatchRestoration
          degradationConfig={degradationConfig}
          modelType={modelType}
        />
      ) : (
        /* Render Mode: Single Image Studio */
        <div id="studio-main-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Sample, Model & Degradation Controls */}
        <div id="studio-sidebar" className="lg:col-span-4 space-y-6">
          
          {/* Upload / Select Sample */}
          <div id="studio-sample-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                Select / Upload Inspection SEM Image
              </span>
            </h3>

            {/* Upload Button */}
            <label className="flex items-center justify-center space-x-2 border-2 border-dashed border-slate-700 hover:border-emerald-500/80 bg-slate-950 p-3 rounded-lg cursor-pointer transition-all text-xs font-medium text-slate-300">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Upload SEM Image File (.png, .jpg, .tif)</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
              {SAMPLE_SEM_DATASET.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => setSelectedSample(sample)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-all cursor-pointer border ${
                    sample.id === selectedSample.id
                      ? "bg-emerald-950 border-emerald-500 text-emerald-200 font-semibold"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex justify-between">
                    <span>{sample.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">{sample.category}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* AI Model Selection */}
          <div id="model-select-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              Select AI Restoration Model Architecture
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "dncnn", label: "DnCNN", sub: "Denoising" },
                { id: "srcnn", label: "SRCNN", sub: "Super-Res" },
                { id: "hybrid", label: "Hybrid", sub: "Denoise+SR" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModelType(m.id as any)}
                  className={`p-2.5 rounded-lg text-xs font-semibold text-center border transition-all cursor-pointer ${
                    modelType === m.id
                      ? "bg-emerald-600 border-emerald-400 text-white shadow-md shadow-emerald-950/50"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  <span className="block">{m.label}</span>
                  <span className="text-[10px] font-normal opacity-80 block">{m.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Degradation Adjustments */}
          <div id="degradation-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Degradation Parameters
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Gaussian Blur</span>
                  <span className="font-mono text-emerald-400">{degradationConfig.blurSigma.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={degradationConfig.blurSigma}
                  onChange={(e) =>
                    setDegradationConfig({ ...degradationConfig, blurSigma: parseFloat(e.target.value) })
                  }
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Speckle Noise Level</span>
                  <span className="font-mono text-amber-400">{degradationConfig.speckleNoiseLevel.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.00"
                  max="0.35"
                  step="0.02"
                  value={degradationConfig.speckleNoiseLevel}
                  onChange={(e) =>
                    setDegradationConfig({ ...degradationConfig, speckleNoiseLevel: parseFloat(e.target.value) })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Downsample Factor</span>
                  <span className="font-mono text-indigo-400">{degradationConfig.downsampleFactor}x</span>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 4, 8].map((f) => (
                    <button
                      key={f}
                      onClick={() => setDegradationConfig({ ...degradationConfig, downsampleFactor: f })}
                      className={`flex-1 py-1 rounded text-xs font-mono font-bold cursor-pointer ${
                        degradationConfig.downsampleFactor === f ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {f}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Interactive Workspace & Comparison Slider */}
        <div id="studio-main-workspace" className="lg:col-span-8 space-y-6">
          
          {/* View Toolbar */}
          <div className="flex flex-wrap justify-between items-center bg-slate-900 border border-slate-800 p-3 rounded-xl gap-2">
            
            {/* View Mode Switcher */}
            <div className="flex space-x-1">
              <button
                onClick={() => setViewMode("slider")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                  viewMode === "slider" ? "bg-emerald-600 text-white border-emerald-400" : "bg-slate-950 text-slate-400 border-slate-800"
                }`}
              >
                Comparison Slider
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                  viewMode === "grid" ? "bg-emerald-600 text-white border-emerald-400" : "bg-slate-950 text-slate-400 border-slate-800"
                }`}
              >
                Side-by-Side Grid
              </button>
              <button
                onClick={() => setViewMode("heatmap")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border flex items-center gap-1 ${
                  viewMode === "heatmap" ? "bg-emerald-600 text-white border-emerald-400" : "bg-slate-950 text-slate-400 border-slate-800"
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Error Heatmap
              </button>
            </div>

            {/* Zoom Loupe Toggle */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsZoomActive(!isZoomActive)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                  isZoomActive ? "bg-indigo-950 border-indigo-500 text-indigo-300" : "bg-slate-950 border-slate-800 text-slate-400"
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{isZoomActive ? "Zoom Loupe Active" : "Enable Zoom Loupe"}</span>
              </button>

              <button
                onClick={handleDownloadRestoredImage}
                className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer shadow-md shadow-emerald-950/40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Restored</span>
              </button>
            </div>

          </div>

          {/* Hidden Working Canvases */}
          <canvas ref={cleanCanvasRef} className="hidden" />
          <canvas ref={degradedCanvasRef} className="hidden" />

          {/* Main Visual Display Stage */}
          <div id="restoration-display-stage" className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-2xl relative">
            
            {/* View Mode: Comparison Slider */}
            {viewMode === "slider" && (
              <div
                className="relative bg-slate-950 rounded-lg overflow-hidden aspect-square max-w-xl mx-auto border border-slate-800 cursor-col-resize select-none"
                onMouseMove={handleCanvasMouseMove}
              >
                {/* Underneath: Restored Canvas */}
                <canvas ref={restoredCanvasRef} className="w-full h-full object-contain absolute inset-0" />

                {/* Overlaid: Degraded Canvas clipped by slider position */}
                <div
                  className="absolute inset-0 overflow-hidden border-r-2 border-emerald-400"
                  style={{ width: `${sliderPosition}%` }}
                >
                  <canvas
                    ref={(el) => {
                      if (el && degradedCanvasRef.current) {
                        el.width = 512;
                        el.height = 512;
                        const ctx = el.getContext("2d");
                        const degCtx = degradedCanvasRef.current.getContext("2d");
                        if (ctx && degCtx) {
                          ctx.putImageData(degCtx.getImageData(0, 0, 512, 512), 0, 0);
                        }
                      }
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Slider Labels */}
                <div className="absolute top-3 left-3 bg-slate-950/80 border border-amber-800 text-amber-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold pointer-events-none">
                  Degraded Input
                </div>
                <div className="absolute top-3 right-3 bg-slate-950/80 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold pointer-events-none">
                  AI Restored ({modelType.toUpperCase()})
                </div>

                {/* Slider Handle overlay line */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPosition}
                  onChange={(e) => setSliderPosition(parseFloat(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize"
                />
              </div>
            )}

            {/* View Mode: Side-by-Side Grid */}
            {viewMode === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-400 block">1. Clean Ground Truth</span>
                  <div className="bg-slate-950 rounded-lg overflow-hidden border border-slate-800 aspect-square">
                    <canvas
                      ref={(el) => {
                        if (el && cleanCanvasRef.current) {
                          el.width = 512;
                          el.height = 512;
                          const ctx = el.getContext("2d");
                          const srcCtx = cleanCanvasRef.current.getContext("2d");
                          if (ctx && srcCtx) ctx.putImageData(srcCtx.getImageData(0, 0, 512, 512), 0, 0);
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-amber-400 block">2. Degraded Input</span>
                  <div className="bg-slate-950 rounded-lg overflow-hidden border border-amber-900/50 aspect-square">
                    <canvas
                      ref={(el) => {
                        if (el && degradedCanvasRef.current) {
                          el.width = 512;
                          el.height = 512;
                          const ctx = el.getContext("2d");
                          const srcCtx = degradedCanvasRef.current.getContext("2d");
                          if (ctx && srcCtx) ctx.putImageData(srcCtx.getImageData(0, 0, 512, 512), 0, 0);
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-emerald-400 block">3. AI Restored Image</span>
                  <div className="bg-slate-950 rounded-lg overflow-hidden border border-emerald-800/80 aspect-square">
                    <canvas ref={restoredCanvasRef} className="w-full h-full object-contain" />
                  </div>
                </div>
              </div>
            )}

            {/* View Mode: Difference Heatmap */}
            {viewMode === "heatmap" && (
              <div className="max-w-xl mx-auto space-y-2 text-center">
                <span className="text-xs font-semibold text-amber-400 block">
                  Residual Noise Error Map (Blue = Zero Error, Red = Severe)
                </span>
                <div className="bg-slate-950 rounded-lg overflow-hidden border border-amber-800/80 aspect-square">
                  <canvas ref={heatmapCanvasRef} className="w-full h-full object-contain" />
                </div>
              </div>
            )}

          </div>

          {/* Mathematical Metrics Dashboard */}
          {metrics && (
            <div id="metrics-dashboard-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 font-mono">
              <h3 className="text-sm font-semibold text-white flex items-center justify-between font-sans">
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  Quantitative Evaluation Benchmark
                </span>
                <span className="text-xs text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                  Inference Time: {metrics.inferenceTimeMs} ms
                </span>
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">Degraded PSNR</span>
                  <span className="text-slate-300 font-bold text-sm">{metrics.psnrDegraded} dB</span>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-emerald-800/80">
                  <span className="text-slate-400 text-[10px] block">Restored PSNR</span>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-400 font-bold text-sm">{metrics.psnrRestored} dB</span>
                    <span className="text-[10px] text-emerald-300 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                      +{metrics.psnrGain} dB
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-indigo-800/80">
                  <span className="text-slate-400 text-[10px] block">Restored SSIM</span>
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 font-bold text-sm">{metrics.ssimRestored}</span>
                    <span className="text-[10px] text-indigo-300 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-800">
                      +{metrics.ssimGain}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">Restored MSE</span>
                  <span className="text-amber-400 font-bold text-sm">{metrics.mseRestored}</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
      )}

    </div>
  );
};
