import { zipSync } from 'fflate';
import { JPEG_QUALITY, type FormatSpec } from './formats';
import { frameLayout, type Framing } from './geometry';
import type { LoadedPhoto } from './load';
import { drawFrame } from './render';

/** Renders one format at full output size from the full-resolution source. */
export function renderBlob(photo: LoadedPhoto, format: FormatSpec, framing: Framing): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = format.output.width;
  canvas.height = format.output.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('Canvas is not available'));
  drawFrame(ctx, photo.source, photo.sourceScale, frameLayout(photo.original, format, framing), format, format.output);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        canvas.width = 0; // free the memory now, not at the next garbage collection
        canvas.height = 0;
        if (blob) resolve(blob);
        else reject(new Error('Could not encode the image'));
      },
      'image/jpeg',
      JPEG_QUALITY,
    );
  });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function canShareFiles(): boolean {
  const probe = new File([new Uint8Array(1)], 'x.jpg', { type: 'image/jpeg' });
  return navigator.canShare?.({ files: [probe] }) === true;
}

/**
 * Opens the phone's share sheet with the file. 'blocked' means the browser
 * refused because the tap that started it has expired (iOS Safari does this
 * if making the JPEG took too long); a second tap with the file ready works.
 */
export async function shareBlob(blob: Blob, fileName: string): Promise<'shared' | 'cancelled' | 'blocked'> {
  try {
    await navigator.share({ files: [new File([blob], fileName, { type: 'image/jpeg' })] });
    return 'shared';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
    if (error instanceof DOMException && error.name === 'NotAllowedError') return 'blocked';
    throw error;
  }
}

/** Stores the JPEGs as they are: they are already compressed. */
export function zipFiles(files: { name: string; data: Uint8Array }[]): Uint8Array {
  return zipSync(Object.fromEntries(files.map((f) => [f.name, [f.data, { level: 0 }]])));
}
