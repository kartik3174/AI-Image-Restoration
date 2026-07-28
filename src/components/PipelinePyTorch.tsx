import React, { useState } from "react";
import { ModelArchitectureInfo } from "../types";
import { Layers, Cpu, Code2, ArrowRight, CheckCircle2, Box, Sparkles, BookOpen, ChevronRight } from "lucide-react";

interface PipelinePyTorchProps {
  onProceedToNextPhase: () => void;
}

const MODEL_ARCHITECTURES: ModelArchitectureInfo[] = [
  {
    id: "dncnn",
    name: "DnCNN (Denoising CNN)",
    tagline: "17-Layer Residual Learning Network for SEM Speckle Noise Subtraction",
    description: "DnCNN predicts the residual noise map R(y) ~ y - x rather than the clean image directly. Subtraction removes high-frequency electron beam scattering noise while preserving nanometer-scale feature edges.",
    parameters: 558401,
    receptiveField: "35 x 35 pixels",
    layersCount: 17,
    layers: [
      {
        name: "Layer 1: Input Conv + ReLU",
        type: "Conv2d(1, 64, kernel_size=3, padding=1)",
        inputShape: "[B, 1, 512, 512]",
        outputShape: "[B, 64, 512, 512]",
        kernelSize: "3 x 3",
        description: "Extracts 64 initial low-level spatial features from single-channel grayscale SEM image."
      },
      {
        name: "Layers 2–16: Conv + BatchNorm + ReLU (15 Blocks)",
        type: "Conv2d(64, 64, k=3) + BatchNorm2d(64) + ReLU",
        inputShape: "[B, 64, 512, 512]",
        outputShape: "[B, 64, 512, 512]",
        kernelSize: "3 x 3",
        description: "Deep non-linear feature transformation with batch normalization preventing internal covariate shift."
      },
      {
        name: "Layer 17: Output Conv (Residual Map)",
        type: "Conv2d(64, 1, kernel_size=3, padding=1)",
        inputShape: "[B, 64, 512, 512]",
        outputShape: "[B, 1, 512, 512]",
        kernelSize: "3 x 3",
        description: "Reconstructs single-channel residual noise map R(y). Clean output = x_hat = y - R(y)."
      }
    ]
  },
  {
    id: "srcnn",
    name: "SRCNN (Super-Resolution CNN)",
    tagline: "3-Layer End-to-End Super-Resolution Network for Edge Reconstruction",
    description: "SRCNN maps low-resolution blurry SEM images to high-resolution structural representations through 3 stages: Feature extraction, non-linear mapping, and sub-pixel reconstruction.",
    parameters: 57184,
    receptiveField: "13 x 13 pixels",
    layersCount: 3,
    layers: [
      {
        name: "Stage 1: Feature Extraction & Representation",
        type: "Conv2d(1, 64, kernel_size=9, padding=4) + ReLU",
        inputShape: "[B, 1, 512, 512]",
        outputShape: "[B, 64, 512, 512]",
        kernelSize: "9 x 9",
        description: "Extracts overlapping 9x9 spatial feature patches from the input SEM image."
      },
      {
        name: "Stage 2: Non-Linear Mapping",
        type: "Conv2d(64, 32, kernel_size=5, padding=2) + ReLU",
        inputShape: "[B, 64, 512, 512]",
        outputShape: "[B, 32, 512, 512]",
        kernelSize: "5 x 5",
        description: "Non-linearly maps high-dimensional feature vectors to high-resolution feature representations."
      },
      {
        name: "Stage 3: High-Resolution Reconstruction",
        type: "Conv2d(32, 1, kernel_size=5, padding=2)",
        inputShape: "[B, 32, 512, 512]",
        outputShape: "[B, 1, 512, 512]",
        kernelSize: "5 x 5",
        description: "Aggregates localized high-resolution patch representations to generate restored image."
      }
    ]
  },
  {
    id: "hybrid",
    name: "Hybrid Dual-Stage Network",
    tagline: "Cascaded DnCNN + SRCNN Architecture with Feature Fusion Gate",
    description: "Combines DnCNN speckle noise subtraction in Stage 1 with SRCNN sub-pixel edge sharpening in Stage 2, gated by an adaptive feature weighting parameter.",
    parameters: 615585,
    receptiveField: "45 x 45 pixels",
    layersCount: 20,
    layers: [
      {
        name: "Stage 1: DnCNN Denoising Engine",
        type: "DnCNN(12 Layers)",
        inputShape: "[B, 1, 512, 512]",
        outputShape: "[B, 1, 512, 512]",
        kernelSize: "3 x 3",
        description: "Sub-network dedicated to eliminating speckle noise variance."
      },
      {
        name: "Stage 2: SRCNN Super-Resolution Engine",
        type: "SRCNN(3 Layers)",
        inputShape: "[B, 1, 512, 512]",
        outputShape: "[B, 1, 512, 512]",
        kernelSize: "9x9, 5x5",
        description: "Sub-network dedicated to sharpening nanoscale boundaries."
      },
      {
        name: "Stage 3: Adaptive Feature Fusion Gate",
        type: "fused = sigmoid(w) * denoised + (1 - sigmoid(w)) * super_resolved",
        inputShape: "[B, 1, 512, 512]",
        outputShape: "[B, 1, 512, 512]",
        kernelSize: "1 x 1",
        description: "Learns optimal weighting between noise suppression and edge enhancement."
      }
    ]
  }
];

export const PipelinePyTorch: React.FC<PipelinePyTorchProps> = ({ onProceedToNextPhase }) => {
  const [selectedModel, setSelectedModel] = useState<ModelArchitectureInfo>(MODEL_ARCHITECTURES[0]);

  return (
    <div id="pipeline-pytorch-container" className="space-y-8 text-slate-200 pb-12">
      
      {/* Header Card */}
      <div id="pytorch-header-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-semibold uppercase tracking-wider mb-2">
          <Code2 className="w-4 h-4" />
          <span>Phases 3 & 4 • PyTorch Custom Dataset & Neural Architectures</span>
        </div>
        <h2 id="phase3-title" className="text-2xl font-bold text-white mb-2">
          Custom PyTorch Dataset & Modular Model Inspector
        </h2>
        <p id="phase3-description" className="text-slate-400 text-sm max-w-3xl leading-relaxed">
          Deep neural networks require optimized data pipelines and clean, modular architectures. Explore how our PyTorch <code className="text-emerald-400 font-mono">SemiconductorDataset</code> streams tensors and how <code className="text-emerald-400 font-mono">DnCNN</code> and <code className="text-emerald-400 font-mono">SRCNN</code> process SEM inspection features layer-by-layer.
        </p>
      </div>

      {/* Grid: Dataset Class Specs & Model Architectures */}
      <div id="pytorch-main-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col: Phase 3 Dataset & DataLoader Spec */}
        <div id="pytorch-dataset-spec" className="lg:col-span-5 space-y-6">
          <div id="dataset-code-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 id="dataset-code-heading" className="text-sm font-semibold text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-emerald-400" />
              Phase 3: Custom PyTorch Dataset Pipeline
            </h3>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 font-mono space-y-1">
                <span className="text-slate-500 text-[10px] block uppercase">Data Transformations & Augmentations</span>
                <p className="text-emerald-400 font-semibold">• Random Horizontal / Vertical Flips (p=0.5)</p>
                <p className="text-emerald-400 font-semibold">• Dynamic Degradation Simulation on-the-fly</p>
                <p className="text-emerald-400 font-semibold">• Tensor Normalization [0.0, 1.0]</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 font-mono space-y-1">
                <span className="text-slate-500 text-[10px] block uppercase">DataLoader Configuration</span>
                <p className="text-slate-300">batch_size: <span className="text-indigo-400 font-bold">16</span></p>
                <p className="text-slate-300">num_workers: <span className="text-indigo-400 font-bold">4</span></p>
                <p className="text-slate-300">pin_memory: <span className="text-emerald-400 font-bold">True (CUDA Fast Streaming)</span></p>
                <p className="text-slate-300">tensor_shape: <span className="text-amber-400 font-bold">[16, 1, 512, 512]</span></p>
              </div>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-800/60 p-3 rounded-lg text-xs space-y-1 text-emerald-200">
              <span className="font-bold flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Memory Efficiency Guaranteed
              </span>
              <p className="text-[11px] text-emerald-300/80">
                On-the-fly degradation avoids storing heavy paired image files on disk, saving gigabytes of storage during multi-epoch GPU training.
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Phase 4 Model Selector & Layer-by-Layer Inspector */}
        <div id="pytorch-model-inspector" className="lg:col-span-7 space-y-6">
          <div id="model-inspector-card" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
            
            {/* Model Tab Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
              {MODEL_ARCHITECTURES.map((model) => {
                const isSelected = model.id === selectedModel.id;
                return (
                  <button
                    key={model.id}
                    id={`model-tab-btn-${model.id}`}
                    onClick={() => setSelectedModel(model)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-emerald-950 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/40"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800"
                    }`}
                  >
                    {model.name}
                  </button>
                );
              })}
            </div>

            {/* Model Summary */}
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {selectedModel.name}
                  </h3>
                  <p className="text-xs text-emerald-400 font-mono mt-0.5">{selectedModel.tagline}</p>
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="text-slate-400 text-[10px] block">Trainable Params</span>
                  <span className="text-indigo-400 font-bold">{selectedModel.parameters.toLocaleString()}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                {selectedModel.description}
              </p>
            </div>

            {/* Layer-by-Layer Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                Layer Breakdown & PyTorch Specs
              </h4>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                {selectedModel.layers.map((layer, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-xs space-y-1.5 hover:border-slate-700 transition-all"
                  >
                    <div className="flex justify-between items-center font-mono">
                      <span className="font-bold text-white">{layer.name}</span>
                      <span className="text-amber-400 text-[10px] bg-amber-950/80 border border-amber-800 px-2 py-0.5 rounded">
                        Kernel: {layer.kernelSize}
                      </span>
                    </div>
                    <p className="font-mono text-emerald-400 text-[11px] bg-slate-900/90 p-1.5 rounded border border-slate-800">
                      {layer.type}
                    </p>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>In: {layer.inputShape}</span>
                      <span>Out: {layer.outputShape}</span>
                    </div>
                    <p className="text-slate-400 text-[11px] pt-1">{layer.description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Action to proceed */}
          <div className="flex justify-end pt-2">
            <button
              id="proceed-to-phase5-btn"
              onClick={onProceedToNextPhase}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
            >
              <span>Proceed to Phase 5 (Training Pipeline & Real-Time Loop)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
