import { expect, test } from 'vitest';
import { touchActionFor } from '../src/ui/drag';

test.each([
  ['x', 'crop', 'pan-y'], // crop slides sideways → vertical swipes scroll the page
  ['y', 'crop', 'pan-x'],
  [null, 'crop', 'auto'], // nothing to move → normal scrolling
  ['x', 'fit', 'auto'],
] as const)('axis %s in %s mode → %s', (axis, mode, expected) => expect(touchActionFor(axis, mode)).toBe(expected));
