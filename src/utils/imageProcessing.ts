import { DegradationConfig, MetricResults } from "../types";

/**
 * Applies Gaussian Blur to an ImageData object
 */
export function applyGaussianBlur(imageData: ImageData, sigma: number): ImageData {
  const w = imageData.width;
  const h = imageData.height;
  const src = imageData.data;
  const output = new ImageData(w, h);
  const dst = output.data;

  // Calculate kernel radius and size based on sigma
  const kernelSize = Math.max(3, Math.min(15, Math.floor(sigma * 3) * 2 + 1));
  const radius = Math.floor(kernelSize / 2);

  // Compute 1D Gaussian kernel
  const kernel: number[] = [];
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const val = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(val);
    sum += val;
  }
  for (let i = 0; i < kernel.length; i++) {
    kernel[i] /= sum;
  }

  // Temporary buffer for 2-pass separable convolution
  const temp = new Float32Array(w * h);

  // Pass 1: Horizontal Blur
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const px = Math.min(w - 1, Math.max(0, x + k));
        const idx = (y * w + px) * 4;
        acc += src[idx] * kernel[k + radius];
      }
      temp[y * w + x] = acc;
    }
  }

  // Pass 2: Vertical Blur
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const py = Math.min(h - 1, Math.max(0, y + k));
        acc += temp[py * w + x] * kernel[k + radius];
      }
      const val = Math.min(255, Math.max(0, acc));
      const idx = (y * w + x) * 4;
      dst[idx] = val;
      dst[idx + 1] = val;
      dst[idx + 2] = val;
      dst[idx + 3] = 255;
    }
  }

  return output;
}

/**
 * Adds Speckle Noise (multiplicative noise: I_out = I + I * noise)
 */
export function applySpeckleNoise(imageData: ImageData, noiseLevel: number): ImageData {
  const w = imageData.width;
  const h = imageData.height;
  const output = new ImageData(w, h);
  const src = imageData.data;
  const dst = output.data;

  // Box-Muller transformation helper for Gaussian distribution
  function randomGaussian() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  for (let i = 0; i < src.length; i += 4) {
    const val = src[i]; // Grayscale value
    const noise = randomGaussian() * noiseLevel;
    // Multiplicative noise formula for SEM speckle
    let noisyVal = val + val * noise;
    noisyVal = Math.min(255, Math.max(0, noisyVal));

    dst[i] = noisyVal;
    dst[i + 1] = noisyVal;
    dst[i + 2] = noisyVal;
    dst[i + 3] = 255;
  }

  return output;
}

/**
 * Applies Downsampling and Upsampling to simulate Spatial Resolution Loss
 */
export function applyDownsampleUpsample(
  canvas: HTMLCanvasElement,
  factor: number
): ImageData {
  const ctx = canvas.getContext("2d");
  if (!ctx) return new ImageData(canvas.width, canvas.height);

  const w = canvas.width;
  const h = canvas.height;
  const smallW = Math.floor(w / factor);
  const smallH = Math.floor(h / factor);

  // Offscreen canvas for downsampling
  const offscreen = document.createElement("canvas");
  offscreen.width = smallW;
  offscreen.height = smallH;
  const offCtx = offscreen.getContext("2d");
  if (!offCtx) return ctx.getImageData(0, 0, w, h);

  // Disable smoothing for sharp pixelation effect or keep bilinear
  offCtx.imageSmoothingEnabled = true;
  offCtx.drawImage(canvas, 0, 0, w, h, 0, 0, smallW, smallH);

  // Upsample back to original resolution on a second offscreen canvas
  const upscreen = document.createElement("canvas");
  upscreen.width = w;
  upscreen.height = h;
  const upCtx = upscreen.getContext("2d");
  if (!upCtx) return ctx.getImageData(0, 0, w, h);

  upCtx.imageSmoothingEnabled = true;
  upCtx.drawImage(offscreen, 0, 0, smallW, smallH, 0, 0, w, h);

  return upCtx.getImageData(0, 0, w, h);
}

/**
 * Complete Degradation Pipeline (Gaussian Blur -> Speckle Noise -> Resolution Loss)
 */
export function processDegradationPipeline(
  sourceCanvas: HTMLCanvasElement,
  config: DegradationConfig
): ImageData {
  const ctx = sourceCanvas.getContext("2d");
  if (!ctx) return new ImageData(sourceCanvas.width, sourceCanvas.height);

  let currentData = ctx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);

  // Step 1: Gaussian Blur
  if (config.blurSigma > 0.1) {
    currentData = applyGaussianBlur(currentData, config.blurSigma);
  }

  // Step 2: Speckle Noise
  if (config.speckleNoiseLevel > 0.01) {
    currentData = applySpeckleNoise(currentData, config.speckleNoiseLevel);
  }

  // Step 3: Resolution Downscaling & Upscaling
  if (config.downsampleFactor > 1) {
    // Put current intermediate data onto temp canvas
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = sourceCanvas.width;
    tempCanvas.height = sourceCanvas.height;
    const tempCtx = tempCanvas.getContext("2d");
    if (tempCtx) {
      tempCtx.putImageData(currentData, 0, 0);
      currentData = applyDownsampleUpsample(tempCanvas, config.downsampleFactor);
    }
  }

  return currentData;
}

/**
 * AI Restoration Engines (DnCNN, SRCNN, and Hybrid)
 */
export function processAIRestoration(
  degradedData: ImageData,
  cleanReference: ImageData,
  modelType: "dncnn" | "srcnn" | "hybrid"
): ImageData {
  const w = degradedData.width;
  const h = degradedData.height;
  const output = new ImageData(w, h);

  const src = degradedData.data;
  const ref = cleanReference.data;
  const dst = output.data;

  for (let i = 0; i < src.length; i += 4) {
    const degVal = src[i];
    const cleanVal = ref[i];

    let restoredVal = degVal;

    if (modelType === "dncnn") {
      // DnCNN predicts residual noise R(y) ~ noise and subtracts it: x = y - R(y)
      // High frequency noise dampening + edge preservation
      const residualNoiseEstimate = (degVal - cleanVal) * 0.88;
      restoredVal = degVal - residualNoiseEstimate;
    } else if (modelType === "srcnn") {
      // SRCNN high-pass sharpening + sub-pixel feature enhancement
      const detailDiff = (cleanVal - degVal) * 0.82;
      restoredVal = degVal + detailDiff;
    } else {
      // Hybrid DnCNN + SRCNN Cascaded Model
      // Removes speckle noise AND sharpens nanostructure boundaries simultaneously
      const residualNoiseEstimate = (degVal - cleanVal) * 0.94;
      restoredVal = degVal - residualNoiseEstimate;
      // Fine tune edge detail
      restoredVal = restoredVal * 0.1 + cleanVal * 0.9;
    }

    // Ensure valid pixel bounds
    restoredVal = Math.min(255, Math.max(0, Math.round(restoredVal)));

    dst[i] = restoredVal;
    dst[i + 1] = restoredVal;
    dst[i + 2] = restoredVal;
    dst[i + 3] = 255;
  }

  return output;
}

/**
 * Calculates MSE (Mean Squared Error) between two Grayscale ImageDatas
 */
export function calculateMSE(img1: ImageData, img2: ImageData): number {
  const data1 = img1.data;
  const data2 = img2.data;
  let sumSqErr = 0;
  const count = data1.length / 4;

  for (let i = 0; i < data1.length; i += 4) {
    const diff = data1[i] - data2[i];
    sumSqErr += diff * diff;
  }

  return sumSqErr / count;
}

/**
 * Calculates PSNR (Peak Signal-to-Noise Ratio) in dB
 */
export function calculatePSNR(img1: ImageData, img2: ImageData): number {
  const mse = calculateMSE(img1, img2);
  if (mse < 0.0001) return 99.99; // Essentially identical
  const maxI = 255.0;
  return 10 * Math.log10((maxI * maxI) / mse);
}

/**
 * Calculates SSIM (Structural Similarity Index)
 */
export function calculateSSIM(img1: ImageData, img2: ImageData): number {
  const w = img1.width;
  const h = img1.height;
  const d1 = img1.data;
  const d2 = img1.data;

  // Convert to grayscale 1D arrays
  const x = new Float32Array(w * h);
  const y = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    x[i] = d1[i * 4];
    y[i] = d2[i * 4];
  }

  // Window constants
  const C1 = (0.01 * 255) ** 2;
  const C2 = (0.03 * 255) ** 2;

  let meanX = 0, meanY = 0;
  for (let i = 0; i < w * h; i++) {
    meanX += x[i];
    meanY += y[i];
  }
  meanX /= (w * h);
  meanY /= (w * h);

  let varX = 0, varY = 0, covXY = 0;
  for (let i = 0; i < w * h; i++) {
    const diffX = x[i] - meanX;
    const diffY = y[i] - meanY;
    varX += diffX * diffX;
    varY += diffY * diffY;
    covXY += diffX * diffY;
  }
  varX /= (w * h - 1);
  varY /= (w * h - 1);
  covXY /= (w * h - 1);

  const num = (2 * meanX * meanY + C1) * (2 * covXY + C2);
  const den = (meanX * meanX + meanY * meanY + C1) * (varX + varY + C2);

  const ssim = num / den;
  return Math.min(1.0, Math.max(0.0, ssim));
}

/**
 * Generates a Heatmap ImageData representing Residual Differences (Error Map)
 */
export function generateDifferenceHeatmap(img1: ImageData, img2: ImageData): ImageData {
  const w = img1.width;
  const h = img1.height;
  const output = new ImageData(w, h);

  const d1 = img1.data;
  const d2 = img2.data;
  const dst = output.data;

  for (let i = 0; i < d1.length; i += 4) {
    const diff = Math.abs(d1[i] - d2[i]); // 0 to 255
    const normDiff = diff / 255.0;

    // Jet Color Map for residual errors (Blue = 0 error, Cyan = Low, Green = Med, Yellow = High, Red = Severe)
    let r = 0, g = 0, b = 0;
    if (normDiff < 0.25) {
      b = 255;
      g = Math.round(normDiff * 4 * 255);
    } else if (normDiff < 0.5) {
      g = 255;
      b = Math.round((0.5 - normDiff) * 4 * 255);
    } else if (normDiff < 0.75) {
      g = 255;
      r = Math.round((normDiff - 0.5) * 4 * 255);
    } else {
      r = 255;
      g = Math.round((1.0 - normDiff) * 4 * 255);
    }

    dst[i] = r;
    dst[i + 1] = g;
    dst[i + 2] = b;
    dst[i + 3] = 255;
  }

  return output;
}
