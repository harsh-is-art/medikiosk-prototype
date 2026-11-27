/**
 * Plain Canvas-based Image Preprocessing Pipeline for Prescription & Lab Slip OCR
 * No heavy external dependencies — uses native HTML5 Canvas API and WebAssembly-friendly algorithms:
 * 1. Smart Upscaling (1.5x–2.0x for low-res or photographed images)
 * 2. Grayscale conversion with ITU-R BT.601 luma weights
 * 3. Histogram contrast stretching (2nd to 98th percentile)
 * 4. Adaptive Binarization (Integral Image local window thresholding)
 * 5. Horizontal Projection Profile Skew Detection and Deskew Rotation
 */

/**
 * Loads an image from various source types (File, Blob, string URL, data URL) into an HTMLImageElement.
 */
export function loadImage(source) {
  return new Promise((resolve, reject) => {
    if (source instanceof HTMLImageElement) {
      if (source.complete) return resolve(source);
      source.onload = () => resolve(source);
      source.onerror = reject;
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error('Failed to load image for preprocessing: ' + (err?.message || err)));

    if (source instanceof Blob || source instanceof File) {
      img.src = URL.createObjectURL(source);
    } else if (typeof source === 'string') {
      img.src = source;
    } else {
      reject(new Error('Unsupported image source type'));
    }
  });
}

/**
 * Calculates skew angle in degrees using Horizontal Projection Profile variance.
 * Text lines create distinct horizontal bands (peaks and valleys of black pixels).
 * When aligned horizontally, variance of row black pixel counts is maximized.
 */
export function detectSkewAngle(binaryData, width, height, maxAngle = 12, step = 0.5) {
  // Downsample coordinates for fast computation (~30-50ms)
  const sampleStep = Math.max(2, Math.floor(Math.min(width, height) / 400));
  const blackPoints = [];

  for (let y = 0; y < height; y += sampleStep) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += sampleStep) {
      // In binary image, black ink pixels have 0 luminance (R=0)
      if (binaryData[rowOffset + x * 4] === 0) {
        blackPoints.push({ x, y });
      }
    }
  }

  // If too few ink points detected, assume no skew
  if (blackPoints.length < 50) return 0;

  let maxVariance = -1;
  let bestAngle = 0;
  const radFactor = Math.PI / 180;
  const numBuckets = Math.floor(height / sampleStep);

  for (let angle = -maxAngle; angle <= maxAngle; angle += step) {
    const rad = angle * radFactor;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);

    const buckets = new Float32Array(numBuckets);

    // Rotate points and accumulate row projection
    for (let i = 0; i < blackPoints.length; i++) {
      const p = blackPoints[i];
      // Rotated Y coordinate
      const rotY = -p.x * sin + p.y * cos;
      const bucketIdx = Math.floor(rotY / sampleStep);
      if (bucketIdx >= 0 && bucketIdx < numBuckets) {
        buckets[bucketIdx]++;
      }
    }

    // Compute variance of row projections
    let sum = 0;
    let sumSq = 0;
    for (let b = 0; b < numBuckets; b++) {
      const val = buckets[b];
      sum += val;
      sumSq += val * val;
    }
    const mean = sum / numBuckets;
    const variance = (sumSq / numBuckets) - (mean * mean);

    if (variance > maxVariance) {
      maxVariance = variance;
      bestAngle = angle;
    }
  }

  return bestAngle;
}

/**
 * Adaptive Binarization using an Integral Image (Bradley-Roth style).
 * Highly effective for removing uneven shadows, colored paper backgrounds, and folds.
 * @param {Uint8ClampedArray} data - RGBA image data
 * @param {number} width
 * @param {number} height
 * @param {number} windowRatio - Window size relative to image width (default ~1/35)
 * @param {number} thresholdPercentage - Sensitivity offset (default 12%)
 */
export function applyAdaptiveThreshold(data, width, height, windowRatio = 0.03, thresholdPercentage = 12) {
  const pixelCount = width * height;
  const gray = new Uint8Array(pixelCount);

  // 1. Convert to grayscale
  for (let i = 0; i < pixelCount; i++) {
    const idx = i * 4;
    // Standard ITU-R BT.601 luma weights
    gray[i] = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
  }

  // 2. Build 2D Integral Image (Summed Area Table)
  // Use Float64Array to prevent 32-bit overflow on large images
  const integral = new Float64Array(pixelCount);

  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    const yOffset = y * width;
    for (let x = 0; x < width; x++) {
      rowSum += gray[yOffset + x];
      if (y === 0) {
        integral[yOffset + x] = rowSum;
      } else {
        integral[yOffset + x] = integral[(y - 1) * width + x] + rowSum;
      }
    }
  }

  // 3. Local adaptive thresholding based on integral image local mean
  const s = Math.max(7, Math.floor(width * windowRatio));
  const sHalf = Math.floor(s / 2);
  const factor = (100 - thresholdPercentage) / 100;

  for (let y = 0; y < height; y++) {
    const y1 = Math.max(0, y - sHalf);
    const y2 = Math.min(height - 1, y + sHalf);
    const yOffset = y * width;

    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - sHalf);
      const x2 = Math.min(width - 1, x + sHalf);
      const count = (x2 - x1 + 1) * (y2 - y1 + 1);

      // Sum of rectangular region via 4 integral table lookups in O(1)
      const A = (y1 > 0 && x1 > 0) ? integral[(y1 - 1) * width + (x1 - 1)] : 0;
      const B = (y1 > 0) ? integral[(y1 - 1) * width + x2] : 0;
      const C = (x1 > 0) ? integral[y2 * width + (x1 - 1)] : 0;
      const D = integral[y2 * width + x2];
      const sum = D - B - C + A;

      const idx = (yOffset + x) * 4;
      const pixelVal = gray[yOffset + x];

      // If pixel is darker than local area threshold, it is ink (black: 0), else paper (white: 255)
      if (pixelVal * count <= sum * factor) {
        data[idx] = 0;     // R
        data[idx + 1] = 0; // G
        data[idx + 2] = 0; // B
      } else {
        data[idx] = 255;   // R
        data[idx + 1] = 255; // G
        data[idx + 2] = 255; // B
      }
      data[idx + 3] = 255; // Alpha
    }
  }
}

/**
 * Normalizes contrast across the image by stretching 2nd to 98th percentile luminance.
 */
export function applyContrastStretching(data, width, height) {
  const pixelCount = width * height;
  const hist = new Int32Array(256);

  for (let i = 0; i < pixelCount; i++) {
    const idx = i * 4;
    const luma = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
    hist[luma]++;
  }

  // Find 2nd percentile (low) and 98th percentile (high)
  const lowCutoff = Math.floor(pixelCount * 0.02);
  const highCutoff = Math.floor(pixelCount * 0.98);

  let low = 0;
  let count = 0;
  while (low < 255 && count < lowCutoff) {
    count += hist[low++];
  }

  let high = 255;
  count = 0;
  while (high > 0 && count < (pixelCount - highCutoff)) {
    count += hist[high--];
  }

  if (high <= low) high = low + 1;
  const range = high - low;

  for (let i = 0; i < pixelCount; i++) {
    const idx = i * 4;
    const luma = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
    const stretched = Math.min(255, Math.max(0, Math.round(((luma - low) / range) * 255)));
    data[idx] = stretched;
    data[idx + 1] = stretched;
    data[idx + 2] = stretched;
  }
}

/**
 * Main Preprocessing Pipeline:
 * - Loads source image
 * - Computes smart upscale factor (1.5x–2.0x for low-res photos < 1600px)
 * - Renders to primary canvas
 * - Grayscale & Contrast stretching
 * - Adaptive integral binarization
 * - Detects skew angle and rotates canvas if necessary
 * - Exports both original and preprocessed data URLs
 */
export async function preprocessPrescriptionImage(source, options = {}) {
  const {
    targetMinDimension = 1500,
    maxUpscale = 2.0,
    enableDeskew = true,
    enableBinarization = true
  } = options;

  const img = await loadImage(source);
  const originalWidth = img.naturalWidth || img.width;
  const originalHeight = img.naturalHeight || img.height;

  // Calculate smart scaling factor (1.0x to 2.0x)
  const maxDim = Math.max(originalWidth, originalHeight);
  let scale = 1.0;
  if (maxDim < targetMinDimension) {
    scale = Math.min(maxUpscale, targetMinDimension / maxDim);
  }

  const scaledWidth = Math.round(originalWidth * scale);
  const scaledHeight = Math.round(originalHeight * scale);

  // 1. Off-screen canvas for rendering source image
  const canvas = document.createElement('canvas');
  canvas.width = scaledWidth;
  canvas.height = scaledHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Use high-quality bicubic/bilinear smoothing when upscaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);

  // Capture original scaled view
  const originalDataUrl = canvas.toDataURL('image/jpeg', 0.9);

  // 2. Extract ImageData
  const imgData = ctx.getImageData(0, 0, scaledWidth, scaledHeight);

  // 3. Contrast stretch
  applyContrastStretching(imgData.data, scaledWidth, scaledHeight);

  // 4. Adaptive Binarization (Black & White with shadow suppression)
  if (enableBinarization) {
    applyAdaptiveThreshold(imgData.data, scaledWidth, scaledHeight, 0.035, 12);
  }

  // Put binarized pixels back
  ctx.putImageData(imgData, 0, 0);

  // 5. Skew Detection & Correction
  let detectedAngle = 0;
  if (enableDeskew) {
    detectedAngle = detectSkewAngle(imgData.data, scaledWidth, scaledHeight, 14, 0.5);

    // If skew angle is significant (> 0.5 degrees), deskew by rotating canvas
    if (Math.abs(detectedAngle) >= 0.5) {
      const deskewCanvas = document.createElement('canvas');
      deskewCanvas.width = scaledWidth;
      deskewCanvas.height = scaledHeight;
      const deskewCtx = deskewCanvas.getContext('2d', { willReadFrequently: true });

      deskewCtx.fillStyle = '#FFFFFF';
      deskewCtx.fillRect(0, 0, scaledWidth, scaledHeight);

      // Rotate around image center
      deskewCtx.translate(scaledWidth / 2, scaledHeight / 2);
      // Deskew requires rotating in the opposite direction (-angle)
      deskewCtx.rotate((-detectedAngle * Math.PI) / 180);
      deskewCtx.drawImage(canvas, -scaledWidth / 2, -scaledHeight / 2);

      // Copy back to main canvas
      ctx.clearRect(0, 0, scaledWidth, scaledHeight);
      ctx.drawImage(deskewCanvas, 0, 0);
    }
  }

  const processedDataUrl = canvas.toDataURL('image/png');

  return {
    originalDataUrl,
    processedDataUrl,
    processedCanvas: canvas,
    width: scaledWidth,
    height: scaledHeight,
    originalWidth,
    originalHeight,
    scaleFactor: Number(scale.toFixed(2)),
    deskewAngle: Number(detectedAngle.toFixed(1))
  };
}
