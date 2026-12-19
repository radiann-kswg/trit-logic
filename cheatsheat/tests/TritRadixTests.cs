// cheatsheat/tests/radix.test.mjs と同じ全数照合の C# 版。C# 5 で書く（Windows PowerShell 5.1 の Add-Type でも通す）。
// 実行: powershell -NoProfile -File cheatsheat/tests/Test-TritRadix.ps1 か、dotnet run --project cheatsheat/tests/TritRadix.Tests.csproj

namespace RadianN.Cheatsheat
{
    using System;
    using System.Collections.Generic;
    using System.IO;
    using System.Linq;
    using System.Numerics;
    using System.Text.RegularExpressions;
    using RadianN.Logic;
    using R = RadianN.Cheatsheat.TritRadix;

    public static class TritRadixTests
    {
        private static int checks;
        private static readonly BigInteger b = R.B;
        private static readonly BigInteger[] symbols = Enumerable.Range(0, (int)R.B).Select(i => new BigInteger(i)).ToArray();

        public static int Main()
        {
            try
            {
                Console.WriteLine(Run());
                return 0;
            }
            catch (Exception e)
            {
                Console.Error.WriteLine(e.Message);
                return 1;
            }
        }

        /// <summary>全テストを実行し、結果の 1 行を返す。失敗すると例外を投げる。</summary>
        public static string Run()
        {
            checks = 0;
            Action[] tests = { HighDigits, ReadmeTable, SearchK, Multiset, Lanes, GrayOrder, MortonOrder, RankSelectAll, TrieAll, PrefixAll, ConditionLimit, InputChecks, BodyOperations, BagMatchesBody };
            foreach (Action t in tests) t();
            return string.Format("Passed all {0} trit radix tests ({1} checks).", tests.Length, checks);
        }

        private static void Ok(bool condition, string what)
        {
            checks++;
            if (!condition) throw new Exception("failed: " + what);
        }

        private static void Eq<T>(T actual, T expected, string what)
        {
            Ok(EqualityComparer<T>.Default.Equals(actual, expected), what + ": " + actual + " != " + expected);
        }

        private static void Same(BigInteger[] actual, BigInteger[] expected, string what)
        {
            Ok(actual.SequenceEqual(expected), what + ": [" + string.Join(",", actual) + "] != [" + string.Join(",", expected) + "]");
        }

        private static void Throws<E>(Action call, string what) where E : Exception
        {
            try { call(); }
            catch (E) { checks++; return; }
            throw new Exception("no " + typeof(E).Name + ": " + what);
        }

        private static BigInteger Value(BigInteger[] word)
        {
            BigInteger n = 0;
            foreach (BigInteger a in word) n = n * b + a;
            return n;
        }

        // B 進の数字の列。0 は空文字列（呼ぶ側で桁をそろえる）。
        private static string ToBase(BigInteger v)
        {
            string s = "";
            for (; v > 0; v /= b) s = (v % b).ToString() + s;
            return s;
        }

        private static List<BigInteger[]> Words(int width)
        {
            if (width == 0) return new List<BigInteger[]> { new BigInteger[0] };
            List<BigInteger[]> tails = Words(width - 1);
            return symbols.SelectMany(a => tails.Select(t => new[] { a }.Concat(t).ToArray())).ToList();
        }

        private static readonly List<BigInteger[]> triples = Words(3);

        private static void HighDigits()
        {
            BigInteger B = BigInteger.Pow(b, R.K);
            Ok(R.B == 3 && R.Digits == 3 && R.Y == 2 && R.X == 14 && R.K == 3 && R.W == 6 && R.N == 26, "constants");
            Eq(R.X, (B + R.Y - 1) / R.Y, "x = ceil(B / y)");
            Ok(R.N * (R.X * R.Y - B) < B, "N e < B");
            string[] boundary = { "000│112", "001│001", "001│120" };
            for (BigInteger n = 0; n <= R.N; n++)
            {
                HighResult h = R.High(n);
                Eq(h.Q, n / R.Y, "q " + n);
                Eq(h.R, n % R.Y, "r " + n);
                Eq(R.Direct(n), n % R.Y, "direct " + n);
                BigInteger low = 0;
                foreach (char digit in h.Low) low = low * b + (digit - '0');
                Ok(low * R.Y < BigInteger.Pow(b, 4), "second width " + n);
                Eq(low * R.Y / B, n % R.Y, "low digits " + n);
                if (n >= R.Y - 1 && n <= R.Y + 1)
                    Eq(h.Top + "│" + h.Low, boundary[(int)(n - R.Y + 1)], "boundary " + n);
                Eq(R.Nearest(n), (2 * n + R.Y) / (2 * R.Y), "nearest " + n);
                Eq(R.ShiftAdd(n), (b + 1) * n, "shiftAdd " + n);
                // 右から割り出し、文字列で切り出した積の全桁と独立に比較。
                BigInteger p = n * R.X;
                string expected = "";
                for (int i = 0; i < R.W; i++)
                {
                    expected = (p % b).ToString() + expected;
                    p /= b;
                }
                Eq(p, BigInteger.Zero, "product fits " + n);
                Eq(h.Top.Length, R.W - R.K, "top length");
                Eq(h.Low.Length, R.K, "low length");
                Eq(h.Top + h.Low, expected, "digits " + n);
            }
            foreach (BigInteger bad in new BigInteger[] { -1, R.N + 1 })
                Throws<ArgumentOutOfRangeException>(() => R.High(bad), "high " + bad);
            foreach (BigInteger bad in new BigInteger[] { -1, R.N + 1 })
                Throws<ArgumentOutOfRangeException>(() => R.ShiftAdd(bad), "shiftAdd " + bad);
            // 3 桁の入力を 11（3 進）倍すると 5 桁になる。幅 3 桁のままではあふれる。
            Eq(ToBase(R.ShiftAdd(R.N)), "10212", "shiftAdd N");
            // 範囲外で最初に外れる n と、得た商・正解（README の数値）。
            foreach (BigInteger[] row in new[] { new[] { B, 27, 14, 13 }, new[] { B / b, 9, 5, 4 } })
            {
                BigInteger scale = row[0], first = row[1], m = (scale + R.Y - 1) / R.Y;
                for (BigInteger n = 0; n < first; n++) Eq(n * m / scale, n / R.Y, "scale " + scale + " n " + n);
                Eq(first * m / scale, row[2], "first failure " + first);
                Eq(first / R.Y, row[3], "want " + first);
            }
        }

        // cheatsheat/README.md の 27 行の表は High() の結果と一致する。
        private static void ReadmeTable()
        {
            string readme = File.ReadAllText(FindReadme());
            MatchCollection rows = Regex.Matches(readme, @"^\| (\d+) \| `(\d+) \u00D7 (\d+) = (\d+)\u2502(\d+)` \| (\d+) \| (\d+) \|\r?$", RegexOptions.Multiline);
            Eq(rows.Count, (int)R.N + 1, "readme rows");
            foreach (Match row in rows)
            {
                BigInteger n = BigInteger.Parse(row.Groups[1].Value);
                HighResult h = R.High(n);
                Eq(row.Groups[2].Value, ToBase(n).PadLeft(R.Digits, '0'), "readme input " + n);
                Eq(row.Groups[3].Value, ToBase(R.X), "readme multiplier " + n);
                Eq(row.Groups[4].Value, h.Top, "readme top " + n);
                Eq(row.Groups[5].Value, h.Low, "readme low " + n);
                Eq(row.Groups[6].Value, h.Q.ToString(), "readme q " + n);
                Eq(row.Groups[7].Value, h.R.ToString(), "readme r " + n);
            }
        }

        // 作業ディレクトリか実行ファイルの場所から上へたどって cheatsheat/README.md を探す。
        private static string FindReadme()
        {
            foreach (string start in new[] { Environment.CurrentDirectory, AppDomain.CurrentDomain.BaseDirectory })
            {
                for (DirectoryInfo dir = new DirectoryInfo(start); dir != null; dir = dir.Parent)
                {
                    string path = Path.Combine(Path.Combine(dir.FullName, "cheatsheat"), "README.md");
                    if (File.Exists(path)) return path;
                }
            }
            throw new FileNotFoundException("cheatsheat/README.md");
        }

        private static void SearchK()
        {
            for (int j = 0; j <= 5; j++)
            {
                BigInteger scale = BigInteger.Pow(b, j), m = (scale + 4) / 5;
                bool ok = true;
                for (BigInteger n = 0; n <= R.N; n++) if (n * m / scale != n / 5) ok = false;
                Eq(ok, j == 5, "divisor 5, k = " + j);
                if (ok)
                {
                    Eq(m, new BigInteger(49), "m");
                    Eq(ToBase(R.N * m).Length, 7, "W");
                }
            }
        }

        private static void Multiset()
        {
            BigInteger[] slots = symbols.Skip(1).ToArray();
            foreach (BigInteger[] counts in triples)
                Eq(R.Total(counts), counts.Aggregate(BigInteger.Zero, (s, a) => s + a), "total");
            foreach (BigInteger a in symbols) foreach (BigInteger c in symbols)
            {
                BigInteger[] A = slots.Where(i => i <= a).ToArray(), C = slots.Where(i => i <= c).ToArray();
                BagResult bag = R.Bag(a, c);
                Eq(bag.Common, new BigInteger(A.Count(i => C.Contains(i))), "common");
                Eq(bag.Left, new BigInteger(A.Count(i => !C.Contains(i))), "left");
                Eq(bag.Complement, new BigInteger(slots.Count(i => !A.Contains(i))), "complement");
            }
        }

        private static void Lanes()
        {
            foreach (BigInteger[] A in triples)
            {
                Eq(R.Nonzero(A), A.Count(a => a != 0), "nonzero");
                foreach (BigInteger[] C in triples)
                {
                    BigInteger expected = 0;
                    for (int i = 0; i < 3; i++) if (A[i] >= C[i]) expected |= BigInteger.One << ((2 - i) * (R.Bits + 1));
                    Eq(R.Compare(A, C), expected, "compare");
                }
            }
            for (BigInteger bad = b; bad <= (BigInteger.One << R.Bits); bad++)
            {
                BigInteger v = bad;
                Throws<ArgumentOutOfRangeException>(() => R.Compare(new[] { v }, new BigInteger[] { 0 }), "compare left " + v);
                Throws<ArgumentOutOfRangeException>(() => R.Compare(new BigInteger[] { 0 }, new[] { v }), "compare right " + v);
            }
            Throws<ArgumentException>(() => R.Compare(new BigInteger[] { 0 }, new BigInteger[0]), "length");
            Throws<ArgumentOutOfRangeException>(() => R.Nonzero(new BigInteger[] { -1 }), "nonzero -1");
        }

        private static List<BigInteger[]> Reflected(int d)
        {
            if (d == 0) return new List<BigInteger[]> { new BigInteger[0] };
            List<BigInteger[]> tails = Reflected(d - 1);
            return symbols.SelectMany(a => (a.IsEven ? tails : Enumerable.Reverse(tails)).Select(t => new[] { a }.Concat(t).ToArray())).ToList();
        }

        private static BigInteger[] Distance(BigInteger[] A, BigInteger[] C)
        {
            BigInteger[] steps = A.Select((a, i) => BigInteger.Abs(a - C[i])).ToArray();
            return new[] { new BigInteger(steps.Count(s => s != 0)), steps.Aggregate(BigInteger.Zero, (s, v) => s + v) };
        }

        private static void GrayOrder()
        {
            List<BigInteger[]> codes = triples.Select(t => R.Gray(t)).ToList(), reflected = Reflected(3);
            for (int i = 0; i < codes.Count; i++)
            {
                Same(codes[i], reflected[i], "reflected order " + i);
                Same(R.Gray(codes[i], true), triples[i], "inverse " + i);
                if (i > 0) Same(Distance(codes[i - 1], codes[i]), new BigInteger[] { 1, 1 }, "adjacent " + i);
            }
            CheckFixedSum(reflected);
            int changes = b.IsEven ? 1 : 3;
            Same(Distance(codes[codes.Count - 1], codes[0]), new BigInteger[] { changes, changes * (b - 1) }, "cycle end");
        }

        private static void CheckFixedSum(List<BigInteger[]> reflected)
        {
            BigInteger end = b - 1;
            for (BigInteger sum = -1; sum <= 3 * end + 1; sum++)
            {
                Func<BigInteger[], bool> matches = t => t[0] + t[1] + t[2] == sum;
                var path = R.FixedSum(sum);
                var order = reflected.Where(matches).ToArray();
                Eq(path.Length, order.Length, "fixed sum count");
                Ok(path.Select(Value).OrderBy(n => n).SequenceEqual(triples.Where(matches).Select(Value)), "fixed sum set");
                for (int i = 0; i < path.Length; i++)
                {
                    Same(path[i], order[i], "fixed sum order");
                    if (i == 0) continue;
                    var delta = path[i].Select((a, j) => a - path[i - 1][j]);
                    Same(delta.OrderBy(v => v).ToArray(), new BigInteger[] { -1, 0, 1 }, "one unit");
                }
            }
            var words = R.FixedSum(end);
            Eq(new BigInteger(words.Length), b * (b + 1) / 2, "triangle");
            Same(words.First(), new BigInteger[] { 0, 0, end }, "first");
            Same(words.Last(), new BigInteger[] { end, 0, 0 }, "last");
            Same(Distance(words.Last(), words.First()), new BigInteger[] { 2, 2 * end }, "no wrap");
        }

        private static void MortonOrder()
        {
            List<BigInteger[]> grid = Words(2);
            foreach (BigInteger[] X in grid) foreach (BigInteger[] Y in grid)
            {
                BigInteger[] code = R.Morton(X, Y);
                BigInteger[][] axes = R.Split(code);
                Same(axes[0], X, "split x");
                Same(axes[1], Y, "split y");
                Eq(Value(code), (X[0] + b * Y[0]) * b * b + X[1] + b * Y[1], "morton value");
            }
            Throws<ArgumentException>(() => R.Split(new BigInteger[] { 0 }), "split odd");
            Same(R.MortonRanges(2, 2, 3, 3).SelectMany(pair => pair).ToArray(),
                new BigInteger[] { 8, 8, 15, 15, 29, 29, 36, 36 }, "Morton 2x2");

            // キー順に全点を復号し、範囲内が連続する部分を照合する。
            var points = Words(4).Select(w => R.Split(w).Select(Value).ToArray()).ToArray();
            BigInteger end = b * b - 1;
            var ends = b == 3 ? grid.Select(Value).ToArray() : new BigInteger[] { 0, b - 1, b, end };
            foreach (BigInteger x0 in ends) foreach (BigInteger x1 in ends) if (x0 <= x1)
                foreach (BigInteger y0 in ends) foreach (BigInteger y1 in ends) if (y0 <= y1)
                    CheckRectangle(points, x0, y0, x1, y1);
            for (BigInteger i = 0; i < end; i++) for (BigInteger j = 0; j < end; j++)
                CheckRectangle(points, i, j, i + 1, j + 1);
            Throws<ArgumentOutOfRangeException>(() => R.MortonRanges(-1, 0, 0, 0), "negative");
            Throws<ArgumentOutOfRangeException>(() => R.MortonRanges(0, 0, end + 1, 0), "x width");
            Throws<ArgumentOutOfRangeException>(() => R.MortonRanges(0, 0, 0, end + 1), "y width");
            Throws<ArgumentOutOfRangeException>(() => R.MortonRanges(1, 0, 0, 0), "x reversed");
            Throws<ArgumentOutOfRangeException>(() => R.MortonRanges(0, 1, 0, 0), "y reversed");
        }

        private static void CheckRectangle(BigInteger[][] points, BigInteger x0, BigInteger y0, BigInteger x1, BigInteger y1)
        {
            var hits = points.Select(p => x0 <= p[0] && p[0] <= x1 && y0 <= p[1] && p[1] <= y1).ToArray();
            var ranges = R.MortonRanges(x0, y0, x1, y1);
            int count = 0;
            for (int z = 0; z < hits.Length; z++)
            {
                if (!hits[z]) continue;
                int first = z;
                while (z + 1 < hits.Length && hits[z + 1]) z++;
                Same(ranges[count++], new BigInteger[] { first, z }, "Morton range");
            }
            Eq(ranges.Length, count, "Morton range count");
        }

        private static void RankSelectAll()
        {
            foreach (BigInteger[] t in new[] { new BigInteger[0] }.Concat(triples))
            {
                RankSelect data = R.Index(t);
                foreach (BigInteger a in symbols)
                {
                    List<int> found = new List<int>();
                    for (int i = 0; i <= t.Length; i++)
                    {
                        Eq(data.Rank(a, i), found.Count, "rank");
                        if (i < t.Length && t[i] == a) found.Add(i);
                    }
                    for (int j = 0; j <= t.Length; j++) Eq(data.Select(a, j), j < found.Count ? found[j] : -1, "select");
                }
                Throws<ArgumentOutOfRangeException>(() => data.Rank(0, t.Length + 1), "rank end");
                Throws<ArgumentOutOfRangeException>(() => data.Select(0, -1), "select -1");
            }
        }

        private static void TrieAll()
        {
            List<BigInteger[]> sample = new List<BigInteger[]> { new BigInteger[] { 0, 1 }, new BigInteger[] { 0, 1 }, new BigInteger[] { 0, 2 }, new BigInteger[] { 1, 0 } };
            foreach (List<BigInteger[]> data in new[] { sample, triples })
            {
                Func<BigInteger[], int> count = R.Trie(data);
                for (int length = 0; length <= 3; length++) foreach (BigInteger[] pre in Words(length))
                {
                    int expected = data.Count(t => pre.Select((a, i) => i < t.Length && a == t[i]).All(x => x));
                    Eq(count(pre), expected, "trie");
                }
                Throws<ArgumentOutOfRangeException>(() => count(new[] { b }), "trie digit");
            }
        }

        private static BigInteger[] Ripple(BigInteger[] A, BigInteger[] C, BigInteger carry)
        {
            BigInteger[] result = new BigInteger[A.Length + 1];
            for (int i = A.Length - 1; i >= 0; i--)
            {
                BigInteger sum = A[i] + C[i] + carry;
                result[i + 1] = sum % b;
                carry = sum / b;
            }
            result[0] = carry;
            return result;
        }

        private static void PrefixAll()
        {
            foreach (BigInteger[] A in triples) foreach (BigInteger[] C in triples) foreach (BigInteger cin in new BigInteger[] { 0, 1 })
            {
                BigInteger[] sum = R.Prefix(A, C, cin);
                Same(sum, Ripple(A, C, cin), "ripple");
                Eq(Value(sum), Value(A) + Value(C) + cin, "integer sum");
            }
        }

        // Ne < B を満たさなくても商が合い、直接余りだけが破れる例。
        private static void ConditionLimit()
        {
            BigInteger max = 26, divisor = 11, scale = BigInteger.Pow(b, 5), m = 23;
            Eq(m, (scale + divisor - 1) / divisor, "m");
            Ok(max * (m * divisor - scale) >= scale, "N e >= B");
            for (BigInteger n = 0; n <= max; n++) Eq(n * m / scale, n / divisor, "quotient " + n);
            BigInteger wrong = (25 * m % scale) * divisor / scale;
            Eq(wrong, new BigInteger(4), "wrong remainder");
            Eq(new BigInteger(25) % divisor, new BigInteger(3), "true remainder");
        }

        // JS 版の「範囲外・BigInt 以外・疎配列・配列以外」に当たるもの。型で防げない範囲外と null を確かめる。
        private static void InputChecks()
        {
            foreach (BigInteger bad in new BigInteger[] { -1, R.N + 1 })
            {
                BigInteger v = bad;
                Throws<ArgumentOutOfRangeException>(() => R.Direct(v), "direct " + v);
                Throws<ArgumentOutOfRangeException>(() => R.ShiftAdd(v), "shiftAdd " + v);
                Throws<ArgumentOutOfRangeException>(() => R.Nearest(v), "nearest " + v);
            }
            BigInteger[] word = { 0, 0, 1 };
            Action[] nulls =
            {
                () => R.Total(null), () => R.Compare(null, word), () => R.Compare(word, null), () => R.Nonzero(null),
                () => R.Gray(null), () => R.Morton(null, word), () => R.Split(null), () => R.Index(null),
                () => R.Trie(null), () => R.Trie(new[] { (BigInteger[])null }), () => R.Trie(new[] { word })(null),
                () => R.Prefix(null, word, 0), () => R.Prefix(word, null, 0),
            };
            foreach (Action call in nulls) Throws<ArgumentNullException>(call, "null");
            Throws<ArgumentOutOfRangeException>(() => R.Total(new BigInteger[] { 3 }), "total 3");
            Throws<ArgumentOutOfRangeException>(() => R.Gray(new BigInteger[] { -1 }), "gray -1");
            Throws<ArgumentOutOfRangeException>(() => R.Prefix(word, word, 2), "cin 2");
            Throws<ArgumentOutOfRangeException>(() => R.Bag(0, 3), "bag 3");
        }

        // 本体の演算（null・true の and は null）と位取り演算の区別。
        private static void BodyOperations()
        {
            bool? unknown = null;
            Eq(unknown.And(true), (bool?)null, "body and(null, true)");
            Eq(R.High(1).Q, BigInteger.Zero, "integer 1 / 2");
        }

        // 並び false・null・true を 0・1・2 に置くと、多重集合の共通は and、補は not と同じ表になる。
        private static void BagMatchesBody()
        {
            bool?[] order = { false, null, true };
            foreach (BigInteger a in symbols)
            {
                Eq(order[(int)R.Bag(a, 0).Complement], order[(int)a].Not(), "complement = not " + a);
                foreach (BigInteger c in symbols)
                    Eq(order[(int)R.Bag(a, c).Common], order[(int)a].And(order[(int)c]), "common = and " + a + " " + c);
            }
        }
    }
}
