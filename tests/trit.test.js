import { deepEqual, equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import {
  and, not, or,
  andLukasiewicz, andThen, andWeak, consensus, cycleDown, cycleUp, implies, impliesGodel, impliesLukasiewicz,
  impliesRM3, isFalse, isNotFalse, isNull, isTrue, median, nand, nor, orElse, orLukasiewicz, orWeak, xnor, xor,
} from '@radiann-kswg/trit-logic';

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

// 以下の表は docs/OPERATIONS.md の表を手で写したもの（行が a、列が b、どちらも true, null, false の順）
const T = true, N = null, F = false;
const table = op => states.map(a => states.map(b => op(a, b)));
const binaryTables = {
  nand: [nand, [[F, N, T], [N, N, T], [T, T, T]]],
  nor: [nor, [[F, F, F], [F, N, N], [F, N, T]]],
  xor: [xor, [[F, N, T], [N, N, N], [T, N, F]]],
  xnor: [xnor, [[T, N, F], [N, N, N], [F, N, T]]],
  implies: [implies, [[T, N, F], [T, N, N], [T, T, T]]],
  impliesLukasiewicz: [impliesLukasiewicz, [[T, N, F], [T, T, N], [T, T, T]]],
  impliesGodel: [impliesGodel, [[T, N, F], [T, T, F], [T, T, T]]],
  impliesRM3: [impliesRM3, [[T, F, F], [T, N, F], [T, T, T]]],
  andLukasiewicz: [andLukasiewicz, [[T, N, F], [N, F, F], [F, F, F]]],
  orLukasiewicz: [orLukasiewicz, [[T, T, T], [T, T, N], [T, N, F]]],
  andWeak: [andWeak, [[T, N, F], [N, N, N], [F, N, F]]],
  orWeak: [orWeak, [[T, N, T], [N, N, N], [T, N, F]]],
  andThen: [andThen, [[T, N, F], [N, N, N], [F, F, F]]],
  orElse: [orElse, [[T, T, T], [N, N, N], [T, N, F]]],
  consensus: [consensus, [[T, N, N], [N, N, N], [N, N, F]]],
};
const unaryTables = {
  isTrue: [isTrue, [T, F, F]],
  isNotFalse: [isNotFalse, [T, T, F]],
  isNull: [isNull, [F, T, F]],
  isFalse: [isFalse, [F, F, T]],
  cycleUp: [cycleUp, [F, T, N]],
  cycleDown: [cycleDown, [N, F, T]],
};

test('binary tables of the other connectives (135 cases)', () => {
  for (const [name, [op, expected]] of Object.entries(binaryTables)) deepEqual(table(op), expected, name);
});

test('unary tables (18 cases)', () => {
  for (const [name, [op, expected]] of Object.entries(unaryTables)) deepEqual(states.map(op), expected, name);
});

test('median is the middle of three values (27 cases)', () => {
  const order = [F, N, T];
  for (const a of states) for (const b of states) for (const c of states) {
    equal(median(a, b, c), order[[a, b, c].map(x => order.indexOf(x)).sort()[1]]);
  }
});

test('identities between the connectives', () => {
  for (const a of states) {
    equal(isNotFalse(a), impliesLukasiewicz(not(a), a));             // Tarski: M a = ¬a → a
    equal(isTrue(a), not(isNotFalse(not(a))));                       // L a = ¬M¬a
    equal(isNull(a), and(isNotFalse(a), not(isTrue(a))));            // I a = M a ∧ ¬L a
    equal(isFalse(a), impliesGodel(a, F));                           // Gödel の否定
    equal(cycleUp(cycleDown(a)), a);
    equal(cycleDown(cycleDown(cycleDown(a))), a);
    for (const b of states) {
      equal(nand(a, b), not(and(a, b)));
      equal(nor(a, b), not(or(a, b)));
      equal(xor(a, b), and(or(a, b), nand(a, b)));
      equal(xnor(a, b), not(xor(a, b)));
      equal(implies(a, b), or(not(a), b));
      equal(or(a, b), impliesLukasiewicz(impliesLukasiewicz(a, b), b)); // Ł3: a ∨ b = (a → b) → b
      equal(andLukasiewicz(a, b), not(impliesLukasiewicz(a, not(b))));
      equal(orLukasiewicz(a, b), impliesLukasiewicz(not(a), b));
      equal(andWeak(a, b), a === N || b === N ? N : and(a, b));
      equal(not(andWeak(a, b)), orWeak(not(a), not(b)));
      equal(not(andThen(a, b)), orElse(not(a), not(b)));
      equal(consensus(a, b), median(a, b, N));
      equal(and(a, b), median(a, b, F));
      equal(or(a, b), median(a, b, T));
      equal(not(consensus(a, b)), consensus(not(a), not(b)));        // 自己双対
      if (a !== N && b !== N) {                                      // true と false だけなら二値論理と同じ
        for (const op of [implies, impliesLukasiewicz, impliesGodel, impliesRM3]) equal(op(a, b), !a || b);
        for (const op of [andLukasiewicz, andWeak, andThen]) equal(op(a, b), a && b);
        for (const op of [orLukasiewicz, orWeak, orElse]) equal(op(a, b), a || b);
        equal(xor(a, b), a !== b);
      }
    }
  }
  equal(andThen(F, N), F);                                           // McCarthy は交換律を満たさない
  equal(andThen(N, F), N);
});

test('the added functions reject non-trits', () => {
  for (const input of [undefined, 0, 1, '', 'false', NaN, {}, []]) {
    for (const [op] of Object.values(binaryTables)) {
      throws(() => op(F, input), TypeError);
      throws(() => op(input, T), TypeError);
    }
    for (const [op] of Object.values(unaryTables)) throws(() => op(input), TypeError);
    throws(() => median(T, T, input), TypeError);
  }
});

// Post の定理: cycleDown と and から、1 入力の関数 3^3 = 27 個がすべて作れる
test('cycleDown and and build every unary function', () => {
  const closure = (unary, binary) => {
    const seen = new Map([[states.join(), states]]);
    const queue = [states];
    const add = f => { const key = f.join(); if (!seen.has(key)) { seen.set(key, f); queue.push(f); } };
    while (queue.length) {
      const f = queue.pop();
      add(f.map(unary));
      for (const g of [...seen.values()]) add(f.map((x, i) => binary(x, g[i])));
    }
    return seen;
  };
  equal(closure(cycleDown, and).size, 3 ** 3);
  const kleene = closure(not, and);
  equal(kleene.size, 4);
  equal(kleene.has([N, N, N].join()), false); // not と and だけでは「常に null」を作れない
});
