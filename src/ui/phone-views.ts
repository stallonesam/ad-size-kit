import { SAFE_ZONE } from '../formats';

export type PhoneView = 'safe' | 'story' | 'reel' | 'clean';

const VIEWS: readonly [PhoneView, string][] = [
  ['safe', 'Safe zone'],
  ['story', 'Story'],
  ['reel', 'Reel'],
  ['clean', 'Clean'],
];

const percent = (fraction: number) => `${+(fraction * 100).toFixed(4)}%`;

/** The overlay's band sizes, taken from the same constants the Fit layout uses. */
export function safeZoneCssVars(): { '--safe-top': string; '--safe-bottom': string; '--safe-side': string } {
  return {
    '--safe-top': percent(SAFE_ZONE.top),
    '--safe-bottom': percent(SAFE_ZONE.bottom),
    '--safe-side': percent(SAFE_ZONE.left),
  };
}

// Original, generic icons: no platform logos or trademarked glyphs.
const ICONS = [
  '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="2"/>',
  '<path d="M5 6h14v9H10l-4 3v-3H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  '<path d="M5 12h11M12 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
];

const OVERLAY_HTML = `
  <div class="pv pv-safe">
    <div class="band band-top"><span>May be covered by name and progress bar</span></div>
    <div class="band band-left"></div>
    <div class="band band-right"></div>
    <div class="band band-bottom"><span>May be covered by caption and button</span></div>
    <div class="safe-outline"></div>
  </div>
  <div class="pv pv-story">
    <div class="mock-top">
      <div class="mock-progress"><i></i></div>
      <div class="mock-who"><span class="mock-avatar"></span><span>Your brand · Sponsored</span></div>
    </div>
    <div class="mock-story-bottom"><span class="mock-cta">Shop now</span></div>
  </div>
  <div class="pv pv-reel">
    <div class="mock-actions">${ICONS.map((d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`).join('')}</div>
    <div class="mock-reel-bottom">
      <span class="mock-brand">Your brand</span>
      <span class="mock-line"></span>
      <span class="mock-line mock-line-short"></span>
      <span class="mock-cta">Shop now</span>
    </div>
  </div>`;

export function createPhoneViews(): { switcher: HTMLElement; overlay: HTMLElement; setView(view: PhoneView): void } {
  const overlay = document.createElement('div');
  overlay.className = 'phone-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  for (const [name, value] of Object.entries(safeZoneCssVars())) overlay.style.setProperty(name, value);
  overlay.innerHTML = OVERLAY_HTML;

  const switcher = document.createElement('div');
  switcher.className = 'segmented segmented-views';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Preview');
  const buttons = new Map<PhoneView, HTMLButtonElement>();
  for (const [view, label] of VIEWS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => setView(view));
    buttons.set(view, button);
    switcher.append(button);
  }

  function setView(view: PhoneView): void {
    overlay.dataset.view = view;
    for (const [v, button] of buttons) button.setAttribute('aria-pressed', String(v === view));
  }
  setView('safe');

  return { switcher, overlay, setView };
}
