function requireTrit(value) {
  if (value !== true && value !== null && value !== false) {
    throw new TypeError('Expected true, null or false');
  }
}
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
