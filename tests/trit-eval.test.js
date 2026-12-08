import { deepEqual, equal, throws } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { TritSyntaxError, evaluate, parse, truthTable } from '../skills/trit-logic/scripts/trit-eval.mjs';

const script = fileURLToPath(new URL('../skills/trit-logic/scripts/trit-eval.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('evaluates constants with NOT > AND > OR precedence', () => {
  equal(evaluate(parse('false AND null')), false);
  equal(evaluate(parse('true & null')), null);
  equal(evaluate(parse('true || null')), true);
  equal(evaluate(parse('!null')), null);
  equal(evaluate(parse('true OR null AND false')), true);
  equal(evaluate(parse('NOT (true ∧ null) ∨ false')), null);
});

test('enumerates unassigned variables over true, null, false', () => {
  const { variables, rows } = truthTable('a AND b', { a: null });
  deepEqual(variables, ['b']);
  deepEqual(rows.map(row => row.result), [null, null, false]);
  equal(truthTable('x OR NOT x').rows.length, 3);
});

test('imported evaluators reject invalid assignment values', () => {
  throws(() => evaluate(parse('a'), { a: 0 }), TritSyntaxError);
  throws(() => truthTable('NOT a', { a: 'false' }), TritSyntaxError);
  throws(() => truthTable('true', { a: undefined }), TritSyntaxError);
});

test('rejects malformed input', () => {
  for (const source of ['', 'a &&', '(a', 'a b', 'a ^ b']) {
    throws(() => truthTable(source), TritSyntaxError);
  }
  throws(() => truthTable('a&b&c&d&e&f&g'), TritSyntaxError);
});

test('CLI prints a result, a table, JSON and exit codes', () => {
  equal(run('false and null').stdout.trim(), 'false');
  const table = run('a | b', 'b=null').stdout.trim().split(/\r?\n/);
  deepEqual(table, ['| a | a \\| b |', '| --- | --- |', '| true | true |', '| null | null |', '| false | null |']);
  deepEqual(JSON.parse(run('NOT a', 'a=true', '--json').stdout).rows, [{ inputs: { a: true }, result: false }]);
  equal(run('a &&').status, 2);
  equal(run('a', 'a=1').status, 2);
});

test('treats Object.prototype property names as ordinary variables', () => {
  for (const name of ['constructor', '__proto__', 'toString', 'valueOf', 'hasOwnProperty']) {
    throws(() => evaluate(parse(name)), { name: 'Error', message: `Variable ${name} has no value` });
    const table = truthTable(`NOT ${name}`);
    deepEqual(table.variables, [name]);
    deepEqual(table.rows.map(row => [row.inputs[name], row.result]), [[true, false], [null, null], [false, true]]);
    const assigned = truthTable(`${name} OR a`, { a: false, [name]: null });
    deepEqual(assigned.variables, []);
    equal(assigned.rows[0].result, null);
    equal(run(name, `${name}=false`).stdout.trim(), 'false');
    equal(run(`${name} & a`, 'a=true', '--json').status, 0);
  }
  for (const value of ['constructor', '__proto__', 'toString']) {
    const result = run('a', `a=${value}`);
    equal(result.status, 2);
    equal(result.stderr.trim(), `trit-eval: Invalid assignment "a=${value}" (use name=true|null|false)`);
  }
});

test('calls the other functions of the package by name', () => {
  equal(evaluate(parse('nand(true, null)')), null);
  equal(evaluate(parse('ImpliesLukasiewicz(null, null)')), true);
  equal(evaluate(parse('implies(null, null) OR isNull(null)')), true);
  equal(evaluate(parse('median(true, null, false)')), null);
  equal(evaluate(parse('NOT consensus(a, true) AND cycleUp(a)'), { a: false }), null);
  deepEqual(truthTable('andThen(a, b)', { b: false }).rows.map(row => row.result), [false, null, false]);
  deepEqual(truthTable('xor(a, b)').variables, ['a', 'b']);
  for (const source of ['nand(a)', 'median(a, b)', 'isTrue()', 'foo(a)', 'constructor(a)', 'nand(a, b']) {
    throws(() => truthTable(source), TritSyntaxError);
  }
  equal(run('impliesGodel(a, b)', 'a=null', 'b=false').stdout.trim(), 'false');
});

test('fire / grass / water are other names of false / null / true', () => {
  deepEqual(['fire', 'Grass', 'WATER'].map(word => evaluate(parse(word))), [false, null, true]);
  equal(evaluate(parse('prevail(fire, grass)')), false);
  equal(evaluate(parse('prevail(water, fire)')), true);
  equal(evaluate(parse('succumb(grass, water)')), true);
  deepEqual(truthTable('prevail(a, fire)').rows.map(row => row.result), [true, false, false]);
  deepEqual(truthTable('grass and x').variables, ['x']);
  equal(run('prevail(a, b)', 'a=grass', 'b=water').stdout.trim(), 'null');
  for (const source of ['fire(a)', 'FIRE()', 'prevail(a)']) throws(() => parse(source), TritSyntaxError);
  equal(run('a', 'fire=true').status, 2);
  deepEqual(['rock', 'Scissors', 'PAPER'].map(word => evaluate(parse(word))), [false, null, true]);
  equal(evaluate(parse('prevail(rock, scissors)')), false);
  equal(evaluate(parse('prevail(paper, rock)')), true);
  equal(run('prevail(a, b)', 'a=scissors', 'b=paper').stdout.trim(), 'null');
  equal(run('a', 'rock=true').status, 2);
});

test('and / or can be written as calls as well as infix', () => {
  equal(evaluate(parse('and(false, null)')), false);
  equal(evaluate(parse('OR(false, null)')), null);
  equal(evaluate(parse('not(and(true, null))')), null);
  const results = source => truthTable(source).rows.map(row => row.result);
  deepEqual(results('and(a, b)'), results('a and b'));
  deepEqual(results('or(a, b)'), results('a or b'));
  deepEqual(results('or(a, not b) and c'), results('(a or not b) and c'));
  deepEqual(results('a and (b)'), results('a and b'));
  for (const source of ['&(a, b)', '||(a, b)', 'and(a)', 'and(a, b, c)', 'or()', 'and a', 'not(a, b)']) {
    throws(() => parse(source), TritSyntaxError);
  }
  equal(run('and(a, b)', 'a=true', 'b=null').stdout.trim(), 'null');
});

test('CLI: a line break in the expression does not break the table', () => {
  equal(run('a\n| b').stdout.split(/\r?\n/)[0], '| a | b | a \\| b |');
  equal(JSON.parse(run('a\n| b', '--json').stdout).expression, 'a\n| b'); // JSON は入力のまま
});

test('CLI: an expression too long or nested too deep for the stack is an input error', () => {
  const deep = run('('.repeat(15000) + 'true' + ')'.repeat(15000));
  deepEqual([deep.status, /too long or nested too deep/.test(deep.stderr)], [2, true]);
  // 長い連鎖は、正しい値か入力エラーのどちらか（スタックあふれを「値が無い」と読まない）
  for (const n of [3000, 4500]) {
    const r = run(Array(n).fill('true').join('|'));
    if (r.status === 0) equal(r.stdout.trim(), 'true', `${n} terms`);
    else deepEqual([r.status, /too long or nested too deep/.test(r.stderr)], [2, true], `${n} terms`);
  }
});
