import { PREVIEW_MAX_SIDE, type Size } from './formats';
import { exportScale } from './geometry';
import { baseName } from './naming';

export interface LoadedPhoto {
  baseName: string;
  /** Size as displayed, with EXIF orientation applied by the browser. */
  original: Size;
  /** Flattened on white, scaled by exportScale(original). Exports draw from this. */
  source: HTMLCanvasElement;
  /** Source pixels per original pixel. */
  sourceScale: number;
  /** Long side at most PREVIEW_MAX_SIDE, drawn from source. Previews and smartcrop use this. */
  preview: HTMLCanvasElement;
  /** Preview pixels per original pixel. */
  previewScale: number;
}

export class UnsupportedImageError extends Error {}

function canvasOf(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  return ctx;
}

async function decode(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    throw new UnsupportedImageError(file.name);
  } finally {
    URL.revokeObjectURL(url);
  }
  if (!img.naturalWidth || !img.naturalHeight) throw new UnsupportedImageError(file.name);
  return img;
}

export async function loadPhoto(file: File): Promise<LoadedPhoto> {
  const img = await decode(file);
  const original = { width: img.naturalWidth, height: img.naturalHeight };

  // Draw straight to the smallest size the outputs need, so only the browser's
  // own decoded copy is ever full size, and only briefly.
  const sourceScale = exportScale(original);
  const source = canvasOf(original.width * sourceScale, original.height * sourceScale);
  const sctx = context2d(source);
  sctx.fillStyle = '#fff'; // JPEG has no transparency: cut-outs sit on white
  sctx.fillRect(0, 0, source.width, source.height);
  sctx.drawImage(img, 0, 0, source.width, source.height);
  img.src = '';

  const previewFactor = Math.min(1, PREVIEW_MAX_SIDE / Math.max(source.width, source.height));
  const preview = canvasOf(source.width * previewFactor, source.height * previewFactor);
  const pctx = context2d(preview);
  pctx.imageSmoothingQuality = 'high';
  pctx.drawImage(source, 0, 0, preview.width, preview.height);

  return {
    baseName: baseName(file.name),
    original,
    source,
    sourceScale: source.width / original.width,
    preview,
    previewScale: preview.width / original.width,
  };
}

/** Frees the canvas memory now rather than whenever the garbage collector runs. */
export function releasePhoto(photo: LoadedPhoto): void {
  for (const canvas of [photo.source, photo.preview]) {
    canvas.width = 0;
    canvas.height = 0;
  }
}
