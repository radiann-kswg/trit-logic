import { deepEqual, equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import {
  and, not, or,
  andLukasiewicz, andThen, andWeak, consensus, cycleDown, cycleUp, implies, impliesGodel, impliesLukasiewicz,
  impliesRM3, isFalse, isNotFalse, isNull, isTrue, median, nand, nor, orElse, orLukasiewicz, orWeak, xnor, xor,
  FIRE, GRASS, WATER, ROCK, SCISSORS, PAPER, prevail, succumb,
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
  prevail: [prevail, [[T, N, T], [N, N, F], [T, F, F]]],
  succumb: [succumb, [[T, T, F], [T, N, N], [F, N, F]]],
};
const unaryTables = {
  isTrue: [isTrue, [T, F, F]],
  isNotFalse: [isNotFalse, [T, T, F]],
  isNull: [isNull, [F, T, F]],
  isFalse: [isFalse, [F, F, T]],
  cycleUp: [cycleUp, [F, T, N]],
  cycleDown: [cycleDown, [N, F, T]],
};

test('binary tables of the other connectives (153 cases)', () => {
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

// 3 すくみ: 火は草に、草は水に、水は火に勝つ（解釈の一例）
test('prevail and succumb form a three-way cycle', () => {
  deepEqual([FIRE, GRASS, WATER], [F, N, T]);
  deepEqual([prevail(FIRE, GRASS), prevail(GRASS, WATER), prevail(WATER, FIRE)], [FIRE, GRASS, WATER]);
  // じゃんけんの名前は同じ値の別名: グーはチョキに、チョキはパーに、パーはグーに勝つ
  deepEqual([ROCK, SCISSORS, PAPER], [FIRE, GRASS, WATER]);
  deepEqual([prevail(ROCK, SCISSORS), prevail(SCISSORS, PAPER), prevail(PAPER, ROCK)], [ROCK, SCISSORS, PAPER]);
  for (const a of states) {
    equal(prevail(a, a), a);
    equal(prevail(a, cycleUp(a)), a);                                // 並びの 1 つ先に勝つ
    equal(prevail(a, cycleDown(a)), cycleDown(a));                   // 1 つ手前には負ける
    equal(states.filter(b => b !== a && prevail(a, b) === a).length, 1); // どの値も 1 勝 1 敗
    for (const b of states) {
      equal(prevail(a, b), prevail(b, a));                           // 交換律
      deepEqual([prevail(a, b), succumb(a, b)].sort(), [a, b].sort()); // 勝と負で 2 つの値を分ける
      equal(prevail(a, succumb(a, b)), a);                           // 吸収律
      equal(cycleUp(prevail(a, b)), prevail(cycleUp(a), cycleUp(b))); // 輪を回しても勝敗は同じ
      equal(not(prevail(a, b)), succumb(not(a), not(b)));            // not は勝と負を入れ替える
      // 隣どうし（null を含む組）は and、両端どうし（true と false）は or と同じ
      equal(prevail(a, b), a === N || b === N ? and(a, b) : or(a, b));
    }
  }
  equal(prevail(prevail(FIRE, GRASS), WATER), WATER);                // 結合律は成り立たない
  equal(prevail(FIRE, prevail(GRASS, WATER)), FIRE);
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
