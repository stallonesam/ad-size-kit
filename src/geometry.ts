// Pure layout maths. No DOM or canvas here, so all of it runs under Vitest.
import {
  FORMATS, SAFE_ZONE, SOFT_THRESHOLD, SOFT_NEEDED_FRACTION, MAX_CANVAS_PIXELS, aspect,
  type FormatSpec, type OwnFramingId, type Rect, type Size,
} from './formats';

export type Mode = 'crop' | 'fit';
/** `crop` is in original-photo pixels and is kept while in Fit mode, so switching back restores it. */
export interface Framing { mode: Mode; crop: Rect }
export type Framings = Record<OwnFramingId, Framing>;
export type Axis = 'x' | 'y' | null;
export type Layout =
  | { mode: 'crop'; crop: Rect }
  | { mode: 'fit'; photo: Rect; background: Rect };
export interface SoftInfo { factor: number; sourceWidth: number; neededWidth: number; soft: boolean }

const AXIS_SLACK = 0.5;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** The largest rectangle of the given aspect (width / height) that fits in the source, centred. */
export function largestCrop(source: Size, aspectRatio: number): Rect {
  const width = source.width / source.height > aspectRatio ? source.height * aspectRatio : source.width;
  const height = width / aspectRatio;
  return { x: (source.width - width) / 2, y: (source.height - height) / 2, width, height };
}

function clampCrop(source: Size, crop: Rect): Rect {
  return {
    ...crop,
    x: clamp(crop.x, 0, source.width - crop.width),
    y: clamp(crop.y, 0, source.height - crop.height),
  };
}

export function cropFromSuggestion(source: Size, aspectRatio: number, suggestion: Rect | null): Rect {
  const crop = largestCrop(source, aspectRatio);
  if (!suggestion) return crop;
  const cx = suggestion.x + suggestion.width / 2;
  const cy = suggestion.y + suggestion.height / 2;
  return clampCrop(source, { ...crop, x: cx - crop.width / 2, y: cy - crop.height / 2 });
}

export function dragCrop(source: Size, crop: Rect, dx: number, dy: number): Rect {
  return clampCrop(source, { ...crop, x: crop.x + dx, y: crop.y + dy });
}

export function freeAxis(source: Size, crop: Rect): Axis {
  if (source.width - crop.width > AXIS_SLACK) return 'x';
  if (source.height - crop.height > AXIS_SLACK) return 'y';
  return null;
}

export function safeRect(canvas: Size): Rect {
  return {
    x: canvas.width * SAFE_ZONE.left,
    y: canvas.height * SAFE_ZONE.top,
    width: canvas.width * (1 - SAFE_ZONE.left - SAFE_ZONE.right),
    height: canvas.height * (1 - SAFE_ZONE.top - SAFE_ZONE.bottom),
  };
}

function scaledCentred(source: Size, box: Rect, scale: number): Rect {
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

export function containIn(source: Size, box: Rect): Rect {
  return scaledCentred(source, box, Math.min(box.width / source.width, box.height / source.height));
}

export function coverIn(source: Size, canvas: Size): Rect {
  const scale = Math.max(canvas.width / source.width, canvas.height / source.height);
  return scaledCentred(source, { x: 0, y: 0, ...canvas }, scale);
}

export function framingFor(framings: Framings, format: FormatSpec): Framing {
  return framings[format.framingFrom];
}

export function frameLayout(original: Size, format: FormatSpec, framing: Framing): Layout {
  if (framing.mode === 'crop') return { mode: 'crop', crop: framing.crop };
  const box = format.safeZone ? safeRect(format.output) : { x: 0, y: 0, ...format.output };
  return { mode: 'fit', photo: containIn(original, box), background: coverIn(original, format.output) };
}

/**
 * `sourceScale` is the share of the photo's pixels the exports keep (see exportScale).
 * A huge photo is shrunk to the canvas cap, so it can be soft even though the original is large.
 */
export function softInfo(original: Size, format: FormatSpec, framing: Framing, sourceScale: number): SoftInfo {
  const layout = frameLayout(original, format, framing);
  const sourceWidth = (layout.mode === 'crop' ? layout.crop.width : original.width) * sourceScale;
  const drawn = layout.mode === 'crop' ? format.output.width : layout.photo.width;
  const factor = drawn / sourceWidth;
  return {
    factor,
    sourceWidth: Math.round(sourceWidth),
    neededWidth: Math.round(drawn * SOFT_NEEDED_FRACTION),
    soft: factor > SOFT_THRESHOLD,
  };
}

/** How much to shrink the photo when decoding: enough pixels for the largest output, never enlarged, never over the canvas cap. */
export function exportScale(original: Size): number {
  const needed = Math.max(...FORMATS.map((f) => f.output.width / largestCrop(original, aspect(f)).width));
  const cap = Math.sqrt(MAX_CANVAS_PIXELS / (original.width * original.height));
  return Math.min(1, needed, cap);
}

/**
 * Intermediate sizes for shrinking `from` to `to`. Canvas drawImage samples
 * rather than averages when it shrinks by more than 2×, which drops fine
 * detail, so each step halves until the final draw shrinks by less than 2×.
 */
export function halvingSteps(from: Size, to: Size): Size[] {
  const steps: Size[] = [];
  let { width, height } = from;
  while (width / 2 >= to.width && height / 2 >= to.height) {
    width = Math.round(width / 2);
    height = Math.round(height / 2);
    steps.push({ width, height });
  }
  return steps;
}
