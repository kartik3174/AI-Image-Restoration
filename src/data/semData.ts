import { SEMSample } from "../types";

export const SAMPLE_SEM_DATASET: SEMSample[] = [
  {
    id: "sem-01",
    name: "Wafer Cross-Section (3nm Gate)",
    category: "Wafer Cross-Section",
    description: "High-resolution Transmission/Scanning Electron Microscopy (SEM) slice showing sub-3nm gate oxide layer boundaries and substrate stack.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 128.4,
    stdDev: 42.1,
    minVal: 12,
    maxVal: 248,
  },
  {
    id: "sem-02",
    name: "FinFET Nano-Fin Array (14nm Pitch)",
    category: "FinFET Gate Array",
    description: "Top-down SEM image of arrayed vertical silicon nano-fins prior to high-k metal gate dielectric deposition.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 115.8,
    stdDev: 51.3,
    minVal: 8,
    maxVal: 255,
  },
  {
    id: "sem-03",
    name: "Copper Dual-Damascene Wire Interconnects",
    category: "Copper Interconnect",
    description: "Critical dimension SEM (CD-SEM) scan of metal layer M1/M2 copper interconnect channels with line-edge roughness.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 142.0,
    stdDev: 38.6,
    minVal: 20,
    maxVal: 240,
  },
  {
    id: "sem-04",
    name: "Sub-micro Contact Vias Grid Array",
    category: "Contact Vias Grid",
    description: "Secondary electron detector scan of circular contact via holes filled with tungsten metallization.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 98.5,
    stdDev: 48.9,
    minVal: 5,
    maxVal: 250,
  },
  {
    id: "sem-05",
    name: "3D NAND Flash Memory Channel Array",
    category: "3D NAND Stack",
    description: "High aspect ratio memory hole cross-section of 128-layer 3D NAND cell stack under high magnification SEM.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 135.2,
    stdDev: 45.7,
    minVal: 15,
    maxVal: 245,
  },
  {
    id: "sem-06",
    name: "Wafer Defect: Particle Bridge Short-Circuit",
    category: "Defect Inspection",
    description: "Defect inspection SEM capturing an unwanted residual particle causing a nano-bridge short between parallel metal lines.",
    resolution: "512 x 512 px",
    width: 512,
    height: 512,
    bitDepth: "8-bit Grayscale (SEM)",
    fileSizeKB: 256,
    meanIntensity: 122.1,
    stdDev: 55.4,
    minVal: 0,
    maxVal: 255,
  }
];

/**
 * Draws realistic SEM inspection patterns onto HTML5 Canvas
 */
export function generateSEMPattern(canvas: HTMLCanvasElement, sampleId: string): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Clear canvas with dark gray SEM background
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const pixels = imgData.data;

  // Deterministic noise helper based on x, y
  function pseudoRandom(x: number, y: number, seed: number = 12345) {
    let n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453123;
    return n - Math.floor(n);
  }

  if (sampleId === "sem-01") {
    // Wafer Cross-Section
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        let val = 40; // silicon substrate base

        // Stratified semiconductor oxide / silicon layers
        if (y < h * 0.25) {
          val = 190 + Math.sin(x * 0.05) * 15; // oxide passivation
        } else if (y < h * 0.30) {
          val = 240; // metal gate contact line
        } else if (y < h * 0.45) {
          val = 70 + Math.cos(x * 0.08) * 20; // SiO2 barrier
        } else if (y < h * 0.55) {
          // Gate structures
          const gateX = (x % 64) - 32;
          if (Math.abs(gateX) < 18) {
            val = 220 - Math.abs(gateX) * 4;
          } else {
            val = 50;
          }
        } else if (y < h * 0.60) {
          val = 230; // Thin high-k dielectric band
        } else {
          val = 110 + (y / h) * 40; // Silicon bulk with doping gradient
        }

        // Add subtle SEM grain texture
        const grain = (pseudoRandom(x, y, 1) - 0.5) * 18;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  } else if (sampleId === "sem-02") {
    // FinFET Nano-Fin Array
    const finPeriod = 48;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const localX = x % finPeriod;
        let val = 30;

        // Vertical Nano-Fins
        if (localX >= 16 && localX <= 32) {
          // Top edge bright secondary electron halo
          if (localX === 16 || localX === 32) {
            val = 235;
          } else {
            val = 180 + Math.sin(y * 0.02) * 10;
          }
        } else {
          val = 45; // Trench insulation
        }

        // Line-edge roughness (LER) perturbation
        const ler = Math.sin(y * 0.1) * 3;
        if (Math.abs(localX - 24 + ler) < 8) {
          val += 20;
        }

        const grain = (pseudoRandom(x, y, 2) - 0.5) * 16;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  } else if (sampleId === "sem-03") {
    // Copper Damascene Interconnect
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        let val = 50;

        // Parallel copper interconnect tracks
        const lineY = y % 96;
        if (lineY >= 20 && lineY <= 76) {
          // Metal Cu grain texture
          const cuNoise = pseudoRandom(Math.floor(x / 4), Math.floor(y / 4), 3) * 60;
          val = 160 + cuNoise;
          // Edge bloom from SEM charge accumulation
          if (lineY < 24 || lineY > 72) {
            val = 245;
          }
        }

        const grain = (pseudoRandom(x, y, 3) - 0.5) * 14;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  } else if (sampleId === "sem-04") {
    // Sub-micro Contact Vias Grid Array
    const spacing = 64;
    const radius = 18;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const centerX = Math.floor(x / spacing) * spacing + spacing / 2;
        const centerY = Math.floor(y / spacing) * spacing + spacing / 2;
        const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);

        let val = 55; // Oxide matrix
        if (dist <= radius) {
          // Tungsten fill core
          if (dist >= radius - 2) {
            val = 240; // Bright halo edge
          } else {
            val = 175 + (1 - dist / radius) * 50;
          }
        }

        const grain = (pseudoRandom(x, y, 4) - 0.5) * 16;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  } else if (sampleId === "sem-05") {
    // 3D NAND Memory Stack
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        let val = 60;

        // Vertical channel hole pairs
        const channelX = Math.abs((x % 80) - 40);
        const layerY = Math.abs((y % 32) - 16);

        if (channelX < 14) {
          val = 210 - channelX * 5;
        } else {
          val = 40 + layerY * 3;
        }

        const grain = (pseudoRandom(x, y, 5) - 0.5) * 18;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  } else {
    // Defect Inspection: Particle Bridge Short
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        let val = 45;

        // Two horizontal conductive tracks
        const line1 = Math.abs(y - 180) < 30;
        const line2 = Math.abs(y - 330) < 30;

        if (line1 || line2) {
          val = 180;
        }

        // Particle Bridge short connecting line 1 and line 2 at x ~ 256
        const dx = x - 256;
        const dy = y - 255;
        const distToCenter = Math.sqrt(dx * dx + dy * dy);
        if (distToCenter < 55) {
          val = 230 - distToCenter * 1.5;
        }

        const grain = (pseudoRandom(x, y, 6) - 0.5) * 20;
        val = Math.min(255, Math.max(0, val + grain));

        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = val;
        pixels[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Overlay SEM scale bar & reticle legend in bottom corner
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(w - 140, h - 38, 130, 30);
  ctx.fillStyle = "#22c55e"; // Laser green SEM line
  ctx.fillRect(w - 130, h - 26, 60, 4);
  ctx.fillStyle = "#ffffff";
  ctx.font = "10px monospace";
  ctx.fillText("50 nm | 30.0 kV", w - 130, h - 12);
}
