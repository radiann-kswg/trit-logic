import { deepEqual, throws } from 'node:assert/strict';
import { test } from 'node:test';
import { and, not, or } from '@radiann-kswg/trit-logic';

const states = [true, null, false];
test('Strong Kleene truth tables (21 cases)', () => {
  deepEqual(states.map(not), [false, null, true]);
  deepEqual(states.map(a => states.map(b => and(a, b))), [
    [true, null, false], [null, null, false], [false, false, false],
  ]);
  deepEqual(states.map(a => states.map(b => or(a, b))), [
    [true, true, true], [true, null, null], [true, null, false],
  ]);
});
test('rejects non-trits, including in decisive binary cases', () => {
  for (const input of [undefined, 0, 1, '', 'false', NaN, {}, []]) {
    throws(() => not(input), TypeError);
    throws(() => and(false, input), TypeError);
    throws(() => or(true, input), TypeError);
    throws(() => and(input, false), TypeError);
    throws(() => or(input, true), TypeError);
  }
});
