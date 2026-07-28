import React, { useState, useEffect } from "react";
import { TrainingEpoch } from "../types";
import { PHASES_INFO } from "../data/phasesInfo";
import { Play, Pause, RotateCcw, Cpu, TrendingUp, Award, Terminal, ArrowRight, ShieldCheck } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface TrainingSimulatorProps {
  onProceedToNextPhase: () => void;
}

export const TrainingSimulator: React.FC<TrainingSimulatorProps> = ({ onProceedToNextPhase }) => {
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [epochsData, setEpochsData] = useState<TrainingEpoch[]>([]);
  const [logs, setLogs] = useState<string[]>([
    "[System] Initializing PyTorch CUDA device context...",
    "[Info] Detected NVIDIA CUDA GPU (A100 Tensor Core 80GB)",
    "[Model] Instantiated DnCNN(17 Layers, 558,401 params)",
    "[Optimizer] AdamW (lr=0.001, weight_decay=1e-4) with CosineAnnealingLR",
    "[Data] TrainLoader: 800 samples | ValLoader: 100 samples | Batch Size: 16",
    "[Ready] Click 'Start PyTorch Training Loop' to begin training."
  ]);

  const maxEpochs = 30;

  // Simulate training epoch step
  useEffect(() => {
    let interval: any = null;
    if (isTraining && currentEpoch < maxEpochs) {
      interval = setInterval(() => {
        setCurrentEpoch((prev) => {
          const nextEpoch = prev + 1;
          
          // Generate realistic loss & PSNR curves
          const progress = nextEpoch / maxEpochs;
          const trainLoss = parseFloat((0.08 * Math.exp(-progress * 3.5) + 0.002 + Math.random() * 0.001).toFixed(6));
          const valLoss = parseFloat((trainLoss * 1.1 + Math.random() * 0.0008).toFixed(6));
          const valPSNR = parseFloat((21.5 + 10.8 * (1 - Math.exp(-progress * 3.2)) + (Math.random() - 0.5) * 0.3).toFixed(2));
          const valSSIM = parseFloat((0.65 + 0.29 * (1 - Math.exp(-progress * 3.0))).toFixed(4));
          const learningRate = parseFloat((0.001 * 0.5 * (1 + Math.cos((Math.PI * nextEpoch) / maxEpochs))).toFixed(6));

          const newEpochData: TrainingEpoch = {
            epoch: nextEpoch,
            trainLoss,
            valLoss,
            valPSNR,
            valSSIM,
            learningRate,
          };

          setEpochsData((data) => [...data, newEpochData]);

          // Append log
          const timeMs = (800 + Math.random() * 200).toFixed(0);
          const newLog = `Epoch [${nextEpoch.toString().padStart(2, "0")}/${maxEpochs}] (${timeMs}ms) | Train Loss: ${trainLoss} | Val Loss: ${valLoss} | Val PSNR: ${valPSNR} dB | Val SSIM: ${valSSIM} | lr: ${learningRate}`;
          
          setLogs((prevLogs) => {
            const updated = [...prevLogs, newLog];
            if (nextEpoch === maxEpochs) {
              updated.push("[Completed] Training pipeline finished! Best checkpoint saved to weights/best_dncnn.pth (PSNR: " + valPSNR + " dB)");
            }
            return updated;
          });

          if (nextEpoch >= maxEpochs) {
            setIsTraining(false);
          }

          return nextEpoch;
        });
      }, 400);
    }
    return () => clearInterval(interval);
  }, [isTraining, currentEpoch]);

  const handleStartPause = () => {
    setIsTraining(!isTraining);
  };

  const handleReset = () => {
    setIsTraining(false);
    setCurrentEpoch(0);
    setEpochsData([]);
    setLogs([
      "[System] Training environment reset.",
      "[Ready] Click 'Start PyTorch Training Loop' to begin training."
    ]);
  };

  const currentMetrics = epochsData.length > 0 ? epochsData[epochsData.length - 1] : null;

  return (
    <div id="training-simulator-container" className="space-y-8 text-slate-200 pb-12">
      
      {/* Header Banner */}
      <div id="training-header-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs font-semibold uppercase tracking-wider mb-2">
          <Cpu className="w-4 h-4" />
          <span>Phase 5 • PyTorch Training Pipeline Simulation</span>
        </div>
        <h2 id="phase5-title" className="text-2xl font-bold text-white mb-2">
          Real-Time Mixed Precision Model Training Engine
        </h2>
        <p id="phase5-description" className="text-slate-400 text-sm max-w-3xl leading-relaxed">
          Watch PyTorch optimize DnCNN & SRCNN parameters in real-time. Features Automatic Mixed Precision (AMP), Cosine Annealing learning rate scheduling, validation PSNR/SSIM evaluation, and automated checkpoint saving.
        </p>
      </div>

      {/* Control Bar & Progress Metrics */}
      <div id="training-controls-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <button
              id="start-pause-training-btn"
              onClick={handleStartPause}
              disabled={currentEpoch >= maxEpochs}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-lg ${
                isTraining
                  ? "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/50"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/50"
              }`}
            >
              {isTraining ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isTraining ? "Pause Training" : currentEpoch > 0 ? "Resume Training" : "Start PyTorch Training Loop"}</span>
            </button>

            <button
              id="reset-training-btn"
              onClick={handleReset}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer border border-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center space-x-4 font-mono text-xs">
            <span className="text-slate-400">
              Epoch: <strong className="text-white">{currentEpoch}</strong> / {maxEpochs}
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-emerald-400 font-semibold">
              {currentMetrics ? `${currentMetrics.valPSNR} dB` : "-- dB"}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Training Epoch Progress</span>
            <span>{Math.round((currentEpoch / maxEpochs) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-full transition-all duration-300"
              style={{ width: `${(currentEpoch / maxEpochs) * 100}%` }}
            ></div>
          </div>
        </div>

      </div>

      {/* Live Charts Grid */}
      <div id="training-charts-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Loss Curve Chart */}
        <div id="loss-chart-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              MSE Loss Progression (Train vs Val)
            </span>
            <span className="text-xs font-mono text-slate-400">Lower is better</span>
          </h3>

          <div className="h-64 w-full pt-2">
            {epochsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={epochsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="epoch" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Line type="monotone" dataKey="trainLoss" stroke="#10b981" strokeWidth={2} dot={false} name="Train Loss" />
                  <Line type="monotone" dataKey="valLoss" stroke="#f59e0b" strokeWidth={2} dot={false} name="Val Loss" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs border border-dashed border-slate-800 rounded-lg">
                Click 'Start Training Loop' to plot live loss curve
              </div>
            )}
          </div>
        </div>

        {/* PSNR Improvement Curve Chart */}
        <div id="psnr-chart-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              Validation PSNR Curve (dB)
            </span>
            <span className="text-xs font-mono text-slate-400">Higher is better</span>
          </h3>

          <div className="h-64 w-full pt-2">
            {epochsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={epochsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="epoch" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[20, 35]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Line type="monotone" dataKey="valPSNR" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Val PSNR (dB)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs border border-dashed border-slate-800 rounded-lg">
                Validation PSNR curve will render during training
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Terminal Log Stream */}
      <div id="terminal-card" className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs text-slate-400 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            PyTorch Training Console Output Stream
          </span>
          <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
            AMP Autocast FP16
          </span>
        </div>

        <div className="h-40 overflow-y-auto text-xs space-y-1 text-slate-300 pr-2 scrollbar-thin">
          {logs.map((log, idx) => (
            <div key={idx} className="leading-relaxed">
              <span className="text-slate-600 select-none mr-2">&gt;</span>
              <span className={log.includes("Best Model Saved") ? "text-emerald-400 font-bold" : ""}>
                {log}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Proceed Button */}
      <div className="flex justify-end pt-2">
        <button
          id="proceed-to-phase6-btn"
          onClick={onProceedToNextPhase}
          className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
        >
          <span>Proceed to Phase 6, 7 & 8 (Interactive Restoration Studio & Metrics)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
