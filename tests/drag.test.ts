import { expect, test } from 'vitest';
import { dragHintFor, needsHold, touchActionFor } from '../src/ui/drag';

test.each([
  ['x', 'crop', 'pan-y'], // crop slides sideways → vertical swipes scroll the page
  ['y', 'crop', 'pan-y'], // crop slides up/down → a plain vertical swipe still scrolls; press and hold moves the crop
  [null, 'crop', 'auto'], // nothing to move → normal scrolling
  ['x', 'fit', 'auto'],
] as const)('axis %s in %s mode → %s', (axis, mode, expected) => expect(touchActionFor(axis, mode)).toBe(expected));

test.each([
  ['y', 'touch', true], // a finger on an up/down crop must hold first, or it could never scroll past
  ['x', 'touch', false], // sideways drags don't compete with page scrolling
  ['y', 'mouse', false],
  ['y', 'pen', false],
  [null, 'touch', false],
] as const)('axis %s with %s → hold first: %s', (axis, pointerType, expected) => expect(needsHold(axis, pointerType)).toBe(expected));

test.each([
  ['y', true, 'Press and hold, then drag to adjust'],
  ['y', false, 'Drag the picture to adjust'],
  ['x', true, 'Drag the picture to adjust'],
  ['x', false, 'Drag the picture to adjust'],
] as const)('hint for axis %s, touch screen %s → %s', (axis, coarse, expected) => expect(dragHintFor(axis, coarse)).toBe(expected));
