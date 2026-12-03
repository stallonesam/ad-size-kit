import { expect, test } from 'vitest';
import { unzipSync } from 'fflate';
import { zipFiles } from '../src/export';

test('zips files under their placement names, bytes unchanged', () => {
  const a = new Uint8Array([1, 2, 3]), b = new Uint8Array([4, 5]);
  const out = unzipSync(zipFiles([
    { name: 'x_meta-feed_4x5.jpg', data: a },
    { name: 'x_whatsapp-status_9x16.jpg', data: b },
  ]));
  expect(Object.keys(out)).toEqual(['x_meta-feed_4x5.jpg', 'x_whatsapp-status_9x16.jpg']);
  expect(out['x_meta-feed_4x5.jpg']).toEqual(a);
  expect(out['x_whatsapp-status_9x16.jpg']).toEqual(b);
});
