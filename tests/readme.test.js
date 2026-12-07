// Runs the JavaScript examples of README.md and compares each result with the value
// written in the comment beside it, and checks that every linked file exists.
import { ok, strictEqual } from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as trit from '../js/trit.js';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const VALUES = { true: true, null: null, false: false };

test('README examples give the results written beside them', () => {
  const lines = [...readme.matchAll(/```js\r?\n([\s\S]*?)```/g)].flatMap(block => block[1].split(/\r?\n/));
  let checked = 0;
  for (const line of lines) {
    const example = /^(.+?);\s*\/\/ (true|null|false)\b/.exec(line);
    if (!example) continue;
    strictEqual(new Function(...Object.keys(trit), `return ${example[1]}`)(...Object.values(trit)), VALUES[example[2]], line);
    checked++;
  }
  ok(checked >= 30, `only ${checked} examples found`);
});

test('README links to files that exist', () => {
  const targets = [...readme.matchAll(/\]\((?!https?:)([^)#]+)/g)].map(link => link[1]);
  ok(targets.length >= 10);
  for (const target of targets) ok(existsSync(new URL(`../${target}`, import.meta.url)), target);
});
