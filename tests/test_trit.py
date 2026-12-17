import re
import json
import shutil
import subprocess
import unittest
from pathlib import Path

from python import trit_logic as L


def operation(name):
    snake = re.sub(r"(?<=[a-z])(?=[A-Z])", "_", name).lower()
    return getattr(L, snake + "_" if snake in ("and", "or", "not") else snake)


class LogicTests(unittest.TestCase):
    def test_middle(self):
        self.assertIs(L.and_(None, False), False)
        self.assertIs(L.and_weak(None, False), None)
        self.assertIs(L.or_(False, None), None)
        self.assertIs(L.not_(None), None)
        self.assertIs(L.implies_rm3(None, None), None)
        self.assertIs(L.implies_lukasiewicz(None, None), True)
        self.assertIs(L.prevail(L.ROCK, L.SCISSORS), L.ROCK)
        for bad in (0, 1, 0.0, "false", []):
            with self.assertRaises(TypeError):
                L.and_(False, bad)

    @unittest.skipUnless(shutil.which("node"), "Node.js がないため JavaScript との照合を省略")
    def test_all_javascript_exports(self):
        # 関数の引数の数に合わせて、すべての組を列挙する。
        script = """
        import * as L from './js/trit.js';
        const values = [false, null, true];
        const rows = [];
        for (const [name, fn] of Object.entries(L)) {
            if (typeof fn !== 'function') {
                rows.push([name, null, fn]);
                continue;
            }
            function visit(args) {
                if (args.length < fn.length) return values.forEach(v => visit([...args, v]));
                try { rows.push([name, args, fn(...args)]); }
                catch (e) {
                    if (!(e instanceof RangeError)) throw e;
                    rows.push([name, args, '!zero']);
                }
            }
            visit([]);
        }
        console.log(JSON.stringify(rows));
        """
        data = subprocess.check_output(["node", "--input-type=module", "-e", script],
                                       cwd=Path(__file__).resolve().parents[1])
        for name, args, expected in json.loads(data):
            if expected == "!zero":
                with self.assertRaises(ZeroDivisionError):
                    operation(name)(*args)
            else:
                actual = getattr(L, name) if args is None else operation(name)(*args)
                self.assertIs(type(actual), type(expected), name)
                self.assertEqual(actual, expected, (name, args))
