export interface SEMSample {
  id: string;
  name: string;
  category: "Wafer Cross-Section" | "FinFET Gate Array" | "Copper Interconnect" | "Contact Vias Grid" | "3D NAND Stack" | "Defect Inspection";
  description: string;
  resolution: string;
  width: number;
  height: number;
  bitDepth: string;
  fileSizeKB: number;
  meanIntensity: number;
  stdDev: number;
  minVal: number;
  maxVal: number;
  dataUrl?: string; // canvas generated or SVG data
}

export interface DegradationConfig {
  blurKernelSize: number; // e.g., 3, 5, 7, 9
  blurSigma: number;      // e.g., 0.5 to 3.5
  speckleNoiseLevel: number; // e.g., 0.0 to 0.4
  gaussianNoiseLevel: number; // e.g., 0.0 to 0.2
  downsampleFactor: number; // e.g., 2, 4, 8
  upsampleMethod: "bicubic" | "bilinear" | "nearest";
}

export interface MetricResults {
  psnrDegraded: number;
  psnrRestored: number;
  psnrGain: number;
  ssimDegraded: number;
  ssimRestored: number;
  ssimGain: number;
  mseDegraded: number;
  mseRestored: number;
  inferenceTimeMs: number;
}

export interface BatchItem {
  id: string;
  filename: string;
  cleanDataUrl: string;
  degradedDataUrl?: string;
  restoredDataUrl?: string;
  status: "pending" | "processing" | "completed" | "error";
  metrics?: MetricResults;
}

export interface TrainingEpoch {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  valPSNR: number;
  valSSIM: number;
  learningRate: number;
}

export interface ModelArchitectureInfo {
  id: "dncnn" | "srcnn" | "hybrid";
  name: string;
  tagline: string;
  description: string;
  parameters: number;
  receptiveField: string;
  layersCount: number;
  layers: {
    name: string;
    type: string;
    inputShape: string;
    outputShape: string;
    kernelSize: string;
    description: string;
  }[];
}

export interface CodeFile {
  path: string;
  name: string;
  language: "python" | "markdown" | "json" | "plaintext";
  content: string;
  description: string;
}

export type PhaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface PhaseInfo {
  id: PhaseId;
  title: string;
  subtitle: string;
  whyNeeded: string;
  howItWorks: string;
  expectedOutput: string;
  possibleErrors: string[];
  howToFix: string[];
}
