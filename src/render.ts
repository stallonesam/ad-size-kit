import type { FormatSpec, Rect, Size } from './formats';
import { halvingSteps, type Layout } from './geometry';

const BLUR_DIVISOR = 24;
const BACKGROUND_SHADE = 'rgba(0, 0, 0, 0.25)';

/**
 * Draws one format's framing onto `ctx`, filling `out`.
 * `imageScale` is image pixels per original-photo pixel, so the same code
 * draws previews (from the preview copy) and exports (from the source copy).
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  imageScale: number,
  layout: Layout,
  format: FormatSpec,
  out: Size,
): void {
  if (layout.mode === 'crop') {
    const c = layout.crop;
    const from = { x: c.x * imageScale, y: c.y * imageScale, width: c.width * imageScale, height: c.height * imageScale };
    drawScaled(ctx, image, from, { x: 0, y: 0, ...out });
    return;
  }

  // Layout rects are in output pixels; `out` may be a smaller preview.
  const k = out.width / format.output.width;
  const whole = { x: 0, y: 0, width: image.width, height: image.height };
  drawBlurredBackground(ctx, image, whole, scaleRect(layout.background, k), out);
  ctx.fillStyle = BACKGROUND_SHADE;
  ctx.fillRect(0, 0, out.width, out.height);
  drawScaled(ctx, image, whole, scaleRect(layout.photo, k));
}

function scaleRect(r: Rect, k: number): Rect {
  return { x: r.x * k, y: r.y * k, width: r.width * k, height: r.height * k };
}

/** drawImage that keeps fine detail when shrinking a lot, by halving in steps first. */
function drawScaled(ctx: CanvasRenderingContext2D, image: CanvasImageSource, from: Rect, to: Rect): void {
  let current: CanvasImageSource = image;
  let region = from;
  let previous: HTMLCanvasElement | null = null;
  for (const step of halvingSteps(from, to)) {
    const next = document.createElement('canvas');
    next.width = step.width;
    next.height = step.height;
    const nctx = next.getContext('2d');
    if (!nctx) break;
    nctx.imageSmoothingQuality = 'high';
    nctx.drawImage(current, region.x, region.y, region.width, region.height, 0, 0, step.width, step.height);
    if (previous) release(previous);
    previous = next;
    current = next;
    region = { x: 0, y: 0, ...step };
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(current, region.x, region.y, region.width, region.height, to.x, to.y, to.width, to.height);
  if (previous) release(previous);
}

// Blur by shrinking a lot and scaling back up. Works everywhere, unlike ctx.filter on iOS Safari.
function drawBlurredBackground(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  whole: Rect,
  background: Rect,
  out: Size,
): void {
  const tiny = document.createElement('canvas');
  tiny.width = Math.max(1, Math.ceil(out.width / BLUR_DIVISOR));
  tiny.height = Math.max(1, Math.ceil(out.height / BLUR_DIVISOR));
  const tctx = tiny.getContext('2d');
  if (!tctx) return;
  drawScaled(tctx, image, whole, scaleRect(background, 1 / BLUR_DIVISOR));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tiny, 0, 0, out.width, out.height);
  release(tiny);
}

function release(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}
