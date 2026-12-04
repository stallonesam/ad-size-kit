import { inject } from '@vercel/analytics';
import sampleUrl from './assets/sample-product.jpg';
import { FORMATS, aspect, getFormat, type FormatId, type FormatSpec, type OwnFramingId } from './formats';
import { downloadBlob, renderBlob, shareBlob, zipFiles } from './export';
import { cropFromSuggestion, dragCrop, framingFor, type Framings, type Mode } from './geometry';
import { loadPhoto, releasePhoto, UnsupportedImageError, type LoadedPhoto } from './load';
import { fileNameFor, zipName } from './naming';
import { suggestCrop } from './smart';
import { createCard, type CardHandle } from './ui/card';

if (import.meta.env.PROD) inject({ mode: 'production' });

const UNSUPPORTED_MESSAGE = "This photo type isn't supported here. Save it as JPG and try again.";
const FILE_ERROR_MESSAGE = "Couldn't make this file. Try again.";
const ZIP_ERROR_MESSAGE = "Couldn't make the zip. Try again.";
const SAMPLE_ERROR_MESSAGE = "Couldn't load the sample photo. Try again.";
const SAMPLE_FILE_NAME = 'sample-product.jpg';
const SHARE_LABEL = 'Share';
const SHARE_AGAIN_LABEL = 'Tap again to share';

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node as T;
}

const picker = byId<HTMLElement>('picker');
const fileInput = byId<HTMLInputElement>('file');
const statusText = byId<HTMLElement>('status');
const errorText = byId<HTMLElement>('error');
const results = byId<HTMLElement>('results');
const cardsContainer = byId<HTMLElement>('cards');
const downloadAllButton = byId<HTMLButtonElement>('download-all');

let photo: LoadedPhoto | null = null;
let framings: Framings | null = null;
let loadToken = 0;
/** A file kept after the browser refused to share it, ready for the next tap. */
const keptForShare = new Map<FormatId, Blob>();

const cards = new Map<FormatId, CardHandle>();
for (const format of FORMATS) {
  const card = createCard(format, {
    onModeChange: (mode) => setMode(format.framingFrom, mode),
    onDrag: (dx, dy) => drag(format.framingFrom, card.canvas, dx, dy),
    onDownload: () => void download(format),
    onShare: () => void share(format),
  });
  cards.set(format.id, card);
  cardsContainer.append(card.element);
}

/** Redraws every card, or only those that use the given framing. */
function refresh(only?: OwnFramingId): void {
  if (!photo || !framings) return;
  for (const format of FORMATS) {
    if (only && format.framingFrom !== only) continue;
    const card = cards.get(format.id);
    if (!card) continue;
    if (keptForShare.delete(format.id)) card.setShareLabel(SHARE_LABEL); // the framing changed
    card.setActionError(null);
    card.update(photo, framingFor(framings, format));
  }
}

function setMode(id: OwnFramingId, mode: Mode): void {
  if (!framings) return;
  framings[id] = { ...framings[id], mode };
  refresh(id);
}

const pendingRedraw = new Set<OwnFramingId>();

/** Moves the crop so the picture follows the finger, redrawing at most once per frame. */
function drag(id: OwnFramingId, canvas: HTMLCanvasElement, dxCss: number, dyCss: number): void {
  if (!photo || !framings || framings[id].mode !== 'crop' || !canvas.clientWidth) return;
  const framing = framings[id];
  const k = framing.crop.width / canvas.clientWidth; // original px per CSS px
  framings[id] = { ...framing, crop: dragCrop(photo.original, framing.crop, -dxCss * k, -dyCss * k) };
  if (pendingRedraw.size === 0) {
    requestAnimationFrame(() => {
      for (const pending of pendingRedraw) refresh(pending);
      pendingRedraw.clear();
    });
  }
  pendingRedraw.add(id);
}

async function download(format: FormatSpec): Promise<void> {
  const card = cards.get(format.id);
  if (!photo || !framings || !card) return;
  card.setBusy(true);
  card.setActionError(null);
  try {
    const blob = await renderBlob(photo, format, framingFor(framings, format));
    downloadBlob(blob, fileNameFor(photo.baseName, format));
  } catch (error) {
    console.error(error);
    card.setActionError(FILE_ERROR_MESSAGE);
  } finally {
    card.setBusy(false);
  }
}

async function share(format: FormatSpec): Promise<void> {
  const card = cards.get(format.id);
  if (!photo || !framings || !card) return;
  const fileName = fileNameFor(photo.baseName, format);
  card.setActionError(null);
  try {
    let blob = keptForShare.get(format.id);
    if (!blob) {
      card.setBusy(true);
      blob = await renderBlob(photo, format, framingFor(framings, format));
      card.setBusy(false);
    }
    const result = await shareBlob(blob, fileName);
    if (result === 'blocked') {
      keptForShare.set(format.id, blob);
      card.setShareLabel(SHARE_AGAIN_LABEL);
    } else {
      keptForShare.delete(format.id);
      card.setShareLabel(SHARE_LABEL);
    }
  } catch (error) {
    console.error(error);
    keptForShare.delete(format.id);
    card.setShareLabel(SHARE_LABEL);
    card.setActionError(FILE_ERROR_MESSAGE);
  } finally {
    card.setBusy(false);
  }
}

/** Makes the three files one at a time, so only one full-size canvas exists at once. */
async function downloadAll(): Promise<void> {
  if (!photo || !framings) return;
  const current = photo;
  const currentFramings = { ...framings };
  const label = downloadAllButton.textContent;
  downloadAllButton.disabled = true;
  downloadAllButton.textContent = 'Preparing…';
  showError(null);
  try {
    const files: { name: string; data: Uint8Array }[] = [];
    for (const format of FORMATS) {
      if (photo !== current) return; // a new photo replaced this one
      const blob = await renderBlob(current, format, framingFor(currentFramings, format));
      files.push({ name: fileNameFor(current.baseName, format), data: new Uint8Array(await blob.arrayBuffer()) });
    }
    const zip = zipFiles(files);
    downloadBlob(new Blob([zip as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), zipName(current.baseName));
  } catch (error) {
    console.error(error);
    showError(ZIP_ERROR_MESSAGE);
  } finally {
    downloadAllButton.disabled = false;
    downloadAllButton.textContent = label;
  }
}

function showError(message: string | null): void {
  errorText.textContent = message ?? '';
  errorText.hidden = !message;
}

async function choose(file: File): Promise<void> {
  const token = ++loadToken;
  statusText.textContent = 'Preparing your photo…';
  try {
    const next = await loadPhoto(file);
    const feed = getFormat('feed');
    const story = getFormat('story-reel');
    const [feedSuggestion, storySuggestion] = await Promise.all([suggestCrop(next, feed), suggestCrop(next, story)]);
    if (token !== loadToken) {
      releasePhoto(next); // a newer choice is on its way
      return;
    }
    if (photo) releasePhoto(photo);
    photo = next;
    framings = {
      feed: { mode: 'crop', crop: cropFromSuggestion(next.original, aspect(feed), feedSuggestion) },
      'story-reel': { mode: 'crop', crop: cropFromSuggestion(next.original, aspect(story), storySuggestion) },
    };
    showError(null);
    statusText.textContent = '';
    picker.classList.add('has-photo');
    results.hidden = false;
    refresh();
  } catch (error) {
    if (token !== loadToken) return;
    statusText.textContent = '';
    showError(UNSUPPORTED_MESSAGE);
    if (!(error instanceof UnsupportedImageError)) console.error(error);
  }
}

/** Loads the bundled sample as if the user had chosen it. It comes from this site; nothing is sent anywhere. */
async function chooseSample(): Promise<void> {
  const token = loadToken;
  showError(null);
  statusText.textContent = 'Preparing your photo…';
  try {
    const response = await fetch(sampleUrl);
    if (!response.ok) throw new Error(`Sample photo: HTTP ${response.status}`);
    const blob = await response.blob();
    if (token !== loadToken) return; // the user chose a photo meanwhile
    await choose(new File([blob], SAMPLE_FILE_NAME, { type: 'image/jpeg' }));
  } catch (error) {
    if (token !== loadToken) return;
    console.error(error);
    statusText.textContent = '';
    showError(SAMPLE_ERROR_MESSAGE);
  }
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  fileInput.value = ''; // so choosing the same file again still fires
  if (file) void choose(file);
});

byId<HTMLButtonElement>('another').addEventListener('click', () => fileInput.click());
byId<HTMLButtonElement>('sample').addEventListener('click', () => void chooseSample());
downloadAllButton.addEventListener('click', () => void downloadAll());

document.addEventListener('dragover', (event) => event.preventDefault());
document.addEventListener('drop', (event) => {
  event.preventDefault();
  const file = event.dataTransfer?.files[0];
  if (file) void choose(file);
});
