// Every number the app takes from Meta's guidance lives here, so updating the
// guidance later means editing only this file.

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export type FormatId = 'feed' | 'story-reel' | 'whatsapp';
export type OwnFramingId = 'feed' | 'story-reel';

export interface FormatSpec {
  id: FormatId;
  label: string;
  ratio: readonly [number, number];
  output: Size;
  /** Fit mode contains the photo in the safe area instead of the full canvas. */
  safeZone: boolean;
  /** The card shows the Safe zone / Story / Reel / Clean switch. */
  phoneViews: boolean;
  /** Which format's crop/fit choice this file uses. */
  framingFrom: OwnFramingId;
  fileSuffix: string;
}

export const FORMATS: readonly FormatSpec[] = [
  {
    id: 'feed',
    label: 'Meta Feed (4:5)',
    ratio: [4, 5],
    output: { width: 1440, height: 1800 },
    safeZone: false,
    phoneViews: false,
    framingFrom: 'feed',
    fileSuffix: 'meta-feed_4x5',
  },
  {
    id: 'story-reel',
    label: 'Meta Stories & Reels (9:16)',
    ratio: [9, 16],
    output: { width: 1440, height: 2560 },
    safeZone: true,
    phoneViews: true,
    framingFrom: 'story-reel',
    fileSuffix: 'meta-stories-reels_9x16',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Status (9:16)',
    ratio: [9, 16],
    output: { width: 1080, height: 1920 },
    safeZone: true,
    phoneViews: false,
    framingFrom: 'story-reel',
    fileSuffix: 'whatsapp-status_9x16',
  },
];

export function getFormat(id: FormatId): FormatSpec {
  const format = FORMATS.find((f) => f.id === id);
  if (!format) throw new Error(`Unknown format: ${id}`);
  return format;
}

export function aspect(format: FormatSpec): number {
  return format.ratio[0] / format.ratio[1];
}

/** Fractions of a 9:16 canvas covered by Meta's Stories and Reels interface. */
export const SAFE_ZONE = { top: 0.14, bottom: 0.35, left: 0.06, right: 0.06 } as const;

export const SOFT_THRESHOLD = 1.34;
export const SOFT_NEEDED_FRACTION = 0.75;
export const JPEG_QUALITY = 0.92;
export const MAX_CANVAS_PIXELS = 16_000_000;
export const PREVIEW_MAX_SIDE = 2048;

export const LAST_CHECKED = '5 Dec 2026';
export const SOURCES: readonly { label: string; url: string }[] = [
  { label: 'Facebook Feed image specs', url: 'https://www.facebook.com/business/ads-guide/update/image/facebook-feed' },
  { label: 'Instagram Feed image specs', url: 'https://www.facebook.com/business/ads-guide/update/image/instagram-feed' },
  { label: 'Facebook Stories image specs', url: 'https://www.facebook.com/business/ads-guide/update/image/facebook-story' },
  { label: 'Instagram Stories image specs', url: 'https://www.facebook.com/business/ads-guide/update/image/instagram-story' },
  { label: 'Instagram Reels image specs', url: 'https://www.facebook.com/business/ads-guide/update/image/instagram-reels' },
];
