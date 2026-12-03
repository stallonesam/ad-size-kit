import smartcrop from 'smartcrop';
import type { FormatSpec, Rect } from './formats';
import type { LoadedPhoto } from './load';

/** Where smartcrop would put the crop for this format, in original-photo pixels. Null if it fails. */
export async function suggestCrop(photo: LoadedPhoto, format: FormatSpec): Promise<Rect | null> {
  try {
    const { topCrop } = await smartcrop.crop(photo.preview, {
      width: format.ratio[0],
      height: format.ratio[1],
      minScale: 1,
    });
    const s = photo.previewScale;
    return { x: topCrop.x / s, y: topCrop.y / s, width: topCrop.width / s, height: topCrop.height / s };
  } catch {
    return null;
  }
}
