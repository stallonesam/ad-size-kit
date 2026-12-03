import { expect, test } from 'vitest';
import { safeZoneCssVars } from '../src/ui/phone-views';

test('overlay bands come from SAFE_ZONE, without float noise', () => {
  expect(safeZoneCssVars()).toEqual({ '--safe-top': '14%', '--safe-bottom': '35%', '--safe-side': '6%' });
});
