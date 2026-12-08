#!/usr/bin/env node
// Evaluate a three-valued expression with the package's own functions.
// Usage: node trit-eval.mjs "<expression>" [name=true|null|false ...] [--json]
// NOT / AND / OR are Strong Kleene (K3) operators, written infix (a and b) or as calls
// (and(a, b)); every other function of the package is called by name, e.g. nand(a, b).
// fire / grass / water and rock / scissors / paper are other names of false / null / true
// (one example reading, used by prevail).
// Variables left unassigned are enumerated as a truth table (true, null, false).
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as trit from '../../../js/trit.js';

const { and, not, or } = trit;

const MAX_FREE_VARIABLES = 6;
const STATES = [true, null, false];
// Null prototypes and Object.hasOwn keep names such as "constructor" or "toString"
// from resolving to inherited Object.prototype members.
const VALUES = { __proto__: null, true: true, null: null, false: false, fire: trit.FIRE, grass: trit.GRASS, water: trit.WATER, rock: trit.ROCK, scissors: trit.SCISSORS, paper: trit.PAPER };
const KEYWORDS = { __proto__: null, not: 'NOT', and: 'AND', or: 'OR' };
// Function names are matched case-insensitively. and / or are infix keywords too.
const FUNCTIONS = { __proto__: null };
for (const [name, fn] of Object.entries(trit)) if (typeof fn === 'function') FUNCTIONS[name.toLowerCase()] = fn;
const SYMBOLS = [
  ['&&', 'AND'], ['||', 'OR'], ['&', 'AND'], ['|', 'OR'], ['!', 'NOT'],
  ['∧', 'AND'], ['∨', 'OR'], ['¬', 'NOT'], ['(', '('], [')', ')'], [',', ','],
];

export class TritSyntaxError extends Error {}
// V8 reports a stack overflow as a RangeError. An expression too long or nested too deep for the stack
// is an input error: it must not be read as a row without a value, nor end as a crash.
const tooDeep = error => error instanceof RangeError && /call stack/i.test(error.message);

function tokenize(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    if (/\s/.test(source[i])) { i++; continue; }
    const symbol = SYMBOLS.find(([text]) => source.startsWith(text, i));
    if (symbol) { tokens.push({ type: symbol[1] }); i += symbol[0].length; continue; }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i));
    if (!word) throw new TritSyntaxError(`Unexpected character "${source[i]}" at ${i}`);
    const lower = word[0].toLowerCase();
    if (lower in KEYWORDS) tokens.push({ type: KEYWORDS[lower], name: word[0] });
    else if (lower in VALUES) tokens.push({ type: 'VALUE', value: VALUES[lower] });
    else tokens.push({ type: 'VAR', name: word[0] });
    i += word[0].length;
  }
  return tokens;
}

// Grammar (lowest to highest precedence): or := and (OR and)*, and := unary (AND unary)*,
// unary := NOT unary | VALUE | VAR | NAME "(" or ("," or)* ")" | "(" or ")"
// NAME is a VAR or the word and / or: where an operand is expected, "and(" can only be a call.
export function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;
  const peek = () => tokens[pos]?.type;
  const expect = type => {
    if (peek() !== type) throw new TritSyntaxError(`Expected ${type} but found ${peek() ?? 'end of input'}`);
    return tokens[pos++];
  };
  const binary = (type, next) => () => {
    let node = next();
    while (peek() === type) { pos++; node = { op: type, left: node, right: next() }; }
    return node;
  };
  const unary = () => {
    const token = tokens[pos];
    if (!token) throw new TritSyntaxError('Unexpected end of input');
    pos++;
    if (token.type === 'NOT') return { op: 'NOT', operand: unary() };
    if (token.type === 'VALUE') return { value: token.value };
    if (token.name && peek() === '(') {
      const fn = FUNCTIONS[token.name.toLowerCase()];
      if (!fn) throw new TritSyntaxError(`Unknown function ${token.name}`);
      const args = [];
      do { pos++; args.push(orExpr()); } while (peek() === ',');
      expect(')');
      if (args.length !== fn.length) throw new TritSyntaxError(`${token.name} takes ${fn.length} argument(s)`);
      return { fn, args };
    }
    if (token.type === 'VAR') return { name: token.name };
    if (token.type === '(') { const inner = orExpr(); expect(')'); return inner; }
    throw new TritSyntaxError(`Unexpected ${token.type}`);
  };
  const andExpr = binary('AND', unary);
  const orExpr = binary('OR', andExpr);
  const tree = orExpr();
  if (pos < tokens.length) throw new TritSyntaxError(`Unexpected ${peek()} after expression`);
  return tree;
}

export function variables(tree, found = new Set()) {
  if ('name' in tree) found.add(tree.name);
  if (tree.operand) variables(tree.operand, found);
  if (tree.left) { variables(tree.left, found); variables(tree.right, found); }
  for (const arg of tree.args ?? []) variables(arg, found);
  return [...found];
}

function requireAssignedValue(name, value) {
  if (!STATES.includes(value)) throw new TritSyntaxError(`Invalid assignment for ${name}: expected true, null or false`);
}

export function evaluate(tree, env = {}) {
  if ('value' in tree) return tree.value;
  if ('name' in tree) {
    if (!Object.hasOwn(env, tree.name)) throw new TritSyntaxError(`Variable ${tree.name} has no value`);
    const value = env[tree.name];
    requireAssignedValue(tree.name, value);
    return value;
  }
  if (tree.fn) return tree.fn(...tree.args.map(arg => evaluate(arg, env)));
  if (tree.op === 'NOT') return not(evaluate(tree.operand, env));
  const left = evaluate(tree.left, env);
  const right = evaluate(tree.right, env);
  return tree.op === 'AND' ? and(left, right) : or(left, right);
}

export function truthTable(source, assigned = {}) {
  const tree = parse(source);
  const free = variables(tree).filter(name => !Object.hasOwn(assigned, name));
  if (free.length > MAX_FREE_VARIABLES) {
    throw new TritSyntaxError(`Too many unassigned variables (${free.length} > ${MAX_FREE_VARIABLES})`);
  }
  const inputs = { ...assigned };
  for (const [name, value] of Object.entries(inputs)) requireAssignedValue(name, value);
  const rows = [];
  const walk = (index, env) => {
    if (index === free.length) { rows.push({ inputs: { ...env }, result: evaluate(tree, env) }); return; }
    for (const state of STATES) walk(index + 1, { ...env, [free[index]]: state });
  };
  walk(0, inputs);
  return { variables: free, rows };
}

function parseAssignment(text) {
  const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(text);
  const value = match?.[2].toLowerCase();
  if (!match || !(value in VALUES) || match[1].toLowerCase() in KEYWORDS || match[1].toLowerCase() in VALUES) {
    throw new TritSyntaxError(`Invalid assignment "${text}" (use name=true|null|false)`);
  }
  return [match[1], VALUES[value]];
}

function main(argv) {
  const json = argv.includes('--json');
  const args = argv.filter(arg => arg !== '--json');
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('Usage: node trit-eval.mjs "<expression>" [name=true|null|false ...] [--json]');
    console.log('Operators: NOT ! ¬ / AND & && ∧ / OR | || ∨ / parentheses. Precedence: NOT > AND > OR.');
    console.log(`Functions: ${Object.keys(trit).filter(name => typeof trit[name] === 'function').join(', ')}.`);
    console.log('Values: true, null, false. Other names (one example reading): water, grass, fire / paper, scissors, rock.');
    return args.length === 0 ? 2 : 0;
  }
  try {
    const assigned = Object.fromEntries(args.slice(1).map(parseAssignment));
    const table = truthTable(args[0], assigned);
    if (json) {
      console.log(JSON.stringify({ expression: args[0], assigned, ...table }));
    } else if (table.variables.length === 0) {
      console.log(String(table.rows[0].result));
    } else {
      // A line break in the expression would break the table.
      const header = [...table.variables, args[0].replace(/\s*[\r\n]+\s*/g, ' ').replace(/\|/g, '\\|')];
      console.log(`| ${header.join(' | ')} |`);
      console.log(`|${header.map(() => ' --- |').join('')}`);
      for (const row of table.rows) {
        const cells = [...table.variables.map(name => row.inputs[name]), row.result];
        console.log(`| ${cells.map(String).join(' | ')} |`);
      }
    }
    return 0;
  } catch (error) {
    if (tooDeep(error)) error = new TritSyntaxError('The expression is too long or nested too deep');
    if (!(error instanceof TritSyntaxError)) throw error;
    console.error(`trit-eval: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
