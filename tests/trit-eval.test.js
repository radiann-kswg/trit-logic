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
