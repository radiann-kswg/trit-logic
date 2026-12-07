function requireTrit(value) {
  if (value !== true && value !== null && value !== false) {
    throw new TypeError('Expected true, null or false');
  }
}
// Strong Kleene (K3)
export function not(value) {
  requireTrit(value);
  return value === null ? null : !value;
}
export function and(left, right) {
  requireTrit(left);
  requireTrit(right);
  if (left === false || right === false) return false;
  return left === null || right === null ? null : true;
}
export function or(left, right) {
  requireTrit(left);
  requireTrit(right);
  if (left === true || right === true) return true;
  return left === null || right === null ? null : false;
}

// 以下は false < null < true の並びを 0 < 1 < 2 として計算する。表の正本は docs/OPERATIONS.md。
const TRITS = [false, null, true];
function rank(value) {
  requireTrit(value);
  return value === null ? 1 : value ? 2 : 0;
}
const binary = fn => (left, right) => TRITS[fn(rank(left), rank(right))];

// K3 の派生
export const nand = binary((a, b) => 2 - Math.min(a, b));
export const nor = binary((a, b) => 2 - Math.max(a, b));
export const xor = binary((a, b) => Math.max(Math.min(a, 2 - b), Math.min(2 - a, b)));
export const xnor = binary((a, b) => Math.min(Math.max(a, 2 - b), Math.max(2 - a, b)));
export const implies = binary((a, b) => Math.max(2 - a, b));

// Łukasiewicz (Ł3): 含意、強い連言 ⊗、強い選言 ⊕
export const impliesLukasiewicz = binary((a, b) => Math.min(2, 2 - a + b));
export const andLukasiewicz = binary((a, b) => Math.max(0, a + b - 2));
export const orLukasiewicz = binary((a, b) => Math.min(2, a + b));
// Gödel (G3) / here-and-there
export const impliesGodel = binary((a, b) => (a <= b ? 2 : b));
// RM3 (Sobociński)
export const impliesRM3 = binary((a, b) => (a <= b ? Math.max(2 - a, b) : Math.min(2 - a, b)));
// Bochvar internal / Weak Kleene: null が 1 つでもあれば null
export const andWeak = binary((a, b) => (a === 1 || b === 1 ? 1 : Math.min(a, b)));
export const orWeak = binary((a, b) => (a === 1 || b === 1 ? 1 : Math.max(a, b)));
// McCarthy: 左から順に決める。左で決まらなければ右は見ない（交換律は成り立たない）
export const andThen = binary((a, b) => (a === 2 ? b : a));
export const orElse = binary((a, b) => (a === 0 ? b : a));

// 1 入力。is* は true か false だけを返す
export function isTrue(value) { return rank(value) === 2; }      // Tarski の L、Bochvar の外部主張
export function isNotFalse(value) { return rank(value) !== 0; }  // Tarski の M、LP で「成り立つ」値
export function isNull(value) { return rank(value) === 1; }      // Tarski の I
export function isFalse(value) { return rank(value) === 0; }     // Gödel の否定
// Post の巡回否定は cycleDown（true → null → false → true）。cycleUp はその逆
export function cycleUp(value) { return TRITS[(rank(value) + 1) % 3]; }
export function cycleDown(value) { return TRITS[(rank(value) + 2) % 3]; }

// 真ん中の値があるからこその演算
export function consensus(left, right) {
  requireTrit(left);
  requireTrit(right);
  return left === right ? left : null;
}
export function median(a, b, c) {
  return TRITS[[rank(a), rank(b), rank(c)].sort()[1]];
}

// 3 すくみ（火・草・水の名前による読み方。解釈の一例）。名前は同じ 3 つの値の別名
export const FIRE = false, GRASS = null, WATER = true;
// じゃんけんの名前でも同じ値。グーはチョキに、チョキはパーに、パーはグーに勝つ
export const ROCK = FIRE, SCISSORS = GRASS, PAPER = WATER;
// 火は草に、草は水に、水は火に勝つ。並びでは 1 つ先（cycleUp）に勝つ
const BEATS = new Map([[FIRE, GRASS], [GRASS, WATER], [WATER, FIRE]]);
export function prevail(left, right) {
  requireTrit(left);
  requireTrit(right);
  return BEATS.get(right) === left ? right : left;
}
export function succumb(left, right) {
  requireTrit(left);
  requireTrit(right);
  return BEATS.get(right) === left ? left : right;
}
