import type { FormatSpec } from '../formats';
import { frameLayout, freeAxis, softInfo, type Axis, type Framing, type Mode } from '../geometry';
import type { LoadedPhoto } from '../load';
import { canShareFiles } from '../export';
import { drawFrame } from '../render';
import { attachDrag, dragHintFor, needsHold, touchActionFor } from './drag';
import { createPhoneViews } from './phone-views';

export interface CardCallbacks {
  onModeChange(mode: Mode): void;
  onDrag(dxCss: number, dyCss: number): void;
  onDownload(): void;
  onShare(): void;
}

export interface CardHandle {
  element: HTMLElement;
  previewWrap: HTMLElement;
  canvas: HTMLCanvasElement;
  update(photo: LoadedPhoto, framing: Framing): void;
  /** Disables the file buttons while a file is being made. */
  setBusy(busy: boolean): void;
  setShareLabel(label: string): void;
  setActionError(message: string | null): void;
}

const MAX_PREVIEW_DPR = 2;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function createCard(format: FormatSpec, callbacks: CardCallbacks): CardHandle {
  const ownFraming = format.framingFrom === format.id;
  const element = el('article', `card card-${format.id}`);

  const head = el('header', 'card-head');
  head.append(
    el('h2', undefined, format.label),
    el('p', 'card-size', `${format.output.width} × ${format.output.height} px`),
  );
  element.append(head);

  const modeButtons = new Map<Mode, HTMLButtonElement>();
  if (ownFraming) {
    const switcher = el('div', 'segmented');
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Framing');
    for (const [mode, label] of [['crop', 'Crop'], ['fit', 'Fit']] as const) {
      const button = el('button', undefined, label);
      button.type = 'button';
      button.addEventListener('click', () => callbacks.onModeChange(mode));
      modeButtons.set(mode, button);
      switcher.append(button);
    }
    element.append(switcher);
  } else {
    element.append(el('p', 'card-note', 'Same framing as Stories & Reels'));
  }

  const phoneViews = format.phoneViews ? createPhoneViews() : null;
  if (phoneViews) element.append(phoneViews.switcher);

  const previewWrap = el('div', 'preview');
  previewWrap.style.aspectRatio = `${format.ratio[0]} / ${format.ratio[1]}`;
  const canvas = el('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${format.label} preview`);
  previewWrap.append(canvas);
  if (phoneViews) previewWrap.append(phoneViews.overlay);
  element.append(previewWrap);

  const fitHint = el('p', 'card-hint', 'Product in the shaded area? Try Fit.');
  fitHint.hidden = true;
  if (phoneViews) element.append(fitHint);

  const dragHint = el('p', 'card-hint', 'Drag the picture to adjust');
  dragHint.hidden = true;
  element.append(dragHint);
  let dragEnabled = false;
  let dragAxis: Axis = null;
  if (ownFraming) attachDrag(
    canvas,
    (dx, dy) => {
      if (dragEnabled) callbacks.onDrag(dx, dy);
    },
    (event) => needsHold(dragAxis, event.pointerType),
  );

  const warning = el('div', 'warning');
  warning.hidden = true;
  const warningText = el(
    'p',
    undefined,
    'This photo is small for this size and may look soft on phones. Use a larger original if you have one.',
  );
  const warningNumbers = el('p', 'warning-numbers');
  warning.append(warningText, warningNumbers);
  element.append(warning);

  const actions = el('div', 'actions');
  const downloadButton = el('button', 'primary', 'Download');
  downloadButton.type = 'button';
  downloadButton.addEventListener('click', () => callbacks.onDownload());
  actions.append(downloadButton);
  const shareButton = el('button', undefined, 'Share');
  shareButton.type = 'button';
  shareButton.addEventListener('click', () => callbacks.onShare());
  if (canShareFiles()) actions.append(shareButton);
  const actionError = el('p', 'error action-error');
  actionError.setAttribute('role', 'alert');
  actionError.hidden = true;
  element.append(actions, actionError);

  let last: { photo: LoadedPhoto; framing: Framing } | null = null;

  function draw(): void {
    if (!last) return;
    const { photo, framing } = last;
    const cssWidth = previewWrap.clientWidth;
    if (!cssWidth) return; // not laid out yet; the ResizeObserver will call back
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_PREVIEW_DPR);
    const width = Math.round(cssWidth * dpr);
    const height = Math.round((width * format.ratio[1]) / format.ratio[0]);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    drawFrame(ctx, photo.preview, photo.previewScale, frameLayout(photo.original, format, framing), format, { width, height });
  }

  function update(photo: LoadedPhoto, framing: Framing): void {
    last = { photo, framing };
    for (const [mode, button] of modeButtons) button.setAttribute('aria-pressed', String(mode === framing.mode));
    const axis = ownFraming ? freeAxis(photo.original, framing.crop) : null;
    dragAxis = axis;
    dragEnabled = framing.mode === 'crop' && axis !== null;
    canvas.style.touchAction = touchActionFor(axis, framing.mode);
    canvas.classList.toggle('draggable', dragEnabled);
    dragHint.hidden = !dragEnabled;
    dragHint.textContent = dragHintFor(axis, window.matchMedia('(pointer: coarse)').matches);
    fitHint.hidden = framing.mode !== 'crop';
    const soft = softInfo(photo.original, format, framing, photo.sourceScale);
    warning.hidden = !soft.soft;
    warningNumbers.textContent = `Photo area: ${soft.sourceWidth} px wide · needs about ${soft.neededWidth}`;
    draw();
  }

  new ResizeObserver(draw).observe(previewWrap);

  function setBusy(busy: boolean): void {
    downloadButton.disabled = busy;
    shareButton.disabled = busy;
  }

  function setShareLabel(label: string): void {
    shareButton.textContent = label;
  }

  function setActionError(message: string | null): void {
    actionError.textContent = message ?? '';
    actionError.hidden = !message;
  }

  return { element, previewWrap, canvas, update, setBusy, setShareLabel, setActionError };
}
