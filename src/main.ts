import { inject } from '@vercel/analytics';
import { FORMATS, aspect, getFormat, type FormatId, type OwnFramingId } from './formats';
import { cropFromSuggestion, dragCrop, framingFor, type Framings, type Mode } from './geometry';
import { loadPhoto, releasePhoto, UnsupportedImageError, type LoadedPhoto } from './load';
import { suggestCrop } from './smart';
import { createCard, type CardHandle } from './ui/card';

if (import.meta.env.PROD) inject({ mode: 'production' });

const UNSUPPORTED_MESSAGE = "This photo type isn't supported here. Save it as JPG and try again.";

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

let photo: LoadedPhoto | null = null;
let framings: Framings | null = null;
let loadToken = 0;

const cards = new Map<FormatId, CardHandle>();
for (const format of FORMATS) {
  const card = createCard(format, {
    onModeChange: (mode) => setMode(format.framingFrom, mode),
    onDrag: (dx, dy) => drag(format.framingFrom, card.canvas, dx, dy),
  });
  cards.set(format.id, card);
  cardsContainer.append(card.element);
}

/** Redraws every card, or only those that use the given framing. */
function refresh(only?: OwnFramingId): void {
  if (!photo || !framings) return;
  for (const format of FORMATS) {
    if (only && format.framingFrom !== only) continue;
    cards.get(format.id)?.update(photo, framingFor(framings, format));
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

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  fileInput.value = ''; // so choosing the same file again still fires
  if (file) void choose(file);
});

byId<HTMLButtonElement>('another').addEventListener('click', () => fileInput.click());

document.addEventListener('dragover', (event) => event.preventDefault());
document.addEventListener('drop', (event) => {
  event.preventDefault();
  const file = event.dataTransfer?.files[0];
  if (file) void choose(file);
});
