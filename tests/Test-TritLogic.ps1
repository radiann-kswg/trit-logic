# Run from the repository root: powershell -NoProfile -File tests/Test-TritLogic.ps1
$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot '../unity/Runtime/TritLogic.cs')
Add-Type -TypeDefinition ($source + @'
namespace RadianN.Logic
{
    public static class TritLogicTests
    {
        private static readonly bool?[] States = { true, null, false };
        private static readonly bool? T = true, N = null, F = false;
        private static int count;

        // Rows are the left value, columns the right value, both in the order true, null, false.
        public static int Run()
        {
            bool?[] not = { F, N, T };
            for (int i = 0; i < 3; i++) Check("NOT", i, -1, States[i].Not(), not[i]);
            Binary("AND", TritLogic.And, new bool?[,] { { T, N, F }, { N, N, F }, { F, F, F } });
            Binary("OR", TritLogic.Or, new bool?[,] { { T, T, T }, { T, N, N }, { T, N, F } });
            Binary("NAND", TritLogic.Nand, new bool?[,] { { F, N, T }, { N, N, T }, { T, T, T } });
            Binary("NOR", TritLogic.Nor, new bool?[,] { { F, F, F }, { F, N, N }, { F, N, T } });
            Binary("XOR", TritLogic.Xor, new bool?[,] { { F, N, T }, { N, N, N }, { T, N, F } });
            Binary("XNOR", TritLogic.Xnor, new bool?[,] { { T, N, F }, { N, N, N }, { F, N, T } });
            Binary("Implies", TritLogic.Implies, new bool?[,] { { T, N, F }, { T, N, N }, { T, T, T } });
            Binary("ImpliesLukasiewicz", TritLogic.ImpliesLukasiewicz, new bool?[,] { { T, N, F }, { T, T, N }, { T, T, T } });
            Binary("ImpliesGodel", TritLogic.ImpliesGodel, new bool?[,] { { T, N, F }, { T, T, F }, { T, T, T } });
            Binary("ImpliesRM3", TritLogic.ImpliesRM3, new bool?[,] { { T, F, F }, { T, N, F }, { T, T, T } });
            Binary("AndLukasiewicz", TritLogic.AndLukasiewicz, new bool?[,] { { T, N, F }, { N, F, F }, { F, F, F } });
            Binary("OrLukasiewicz", TritLogic.OrLukasiewicz, new bool?[,] { { T, T, T }, { T, T, N }, { T, N, F } });
            Binary("AndWeak", TritLogic.AndWeak, new bool?[,] { { T, N, F }, { N, N, N }, { F, N, F } });
            Binary("OrWeak", TritLogic.OrWeak, new bool?[,] { { T, N, T }, { N, N, N }, { T, N, F } });
            Binary("AndThen", TritLogic.AndThen, new bool?[,] { { T, N, F }, { N, N, N }, { F, F, F } });
            Binary("OrElse", TritLogic.OrElse, new bool?[,] { { T, T, T }, { N, N, N }, { T, N, F } });
            Binary("Consensus", TritLogic.Consensus, new bool?[,] { { T, N, N }, { N, N, N }, { N, N, F } });
            // Three-way cycle: fire (false) beats grass (null), grass beats water (true), water beats fire.
            Binary("Prevail", TritLogic.Prevail, new bool?[,] { { T, N, T }, { N, N, F }, { T, F, F } });
            Binary("Succumb", TritLogic.Succumb, new bool?[,] { { T, T, F }, { T, N, N }, { F, N, F } });
            Check("TritElement.Fire", 0, -1, TritElement.Fire, F);
            Check("TritElement.Grass", 1, -1, TritElement.Grass, N);
            Check("TritElement.Water", 2, -1, TritElement.Water, T);
            Check("TritHand.Rock", 0, -1, TritHand.Rock, F);
            Check("TritHand.Scissors", 1, -1, TritHand.Scissors, N);
            Check("TritHand.Paper", 2, -1, TritHand.Paper, T);
            Unary("IsTrue", delegate(bool? x) { return x.IsTrue(); }, new bool?[] { T, F, F });
            Unary("IsNotFalse", delegate(bool? x) { return x.IsNotFalse(); }, new bool?[] { T, T, F });
            Unary("IsNull", delegate(bool? x) { return x.IsNull(); }, new bool?[] { F, T, F });
            Unary("IsFalse", delegate(bool? x) { return x.IsFalse(); }, new bool?[] { F, F, T });
            Unary("CycleUp", TritLogic.CycleUp, new bool?[] { F, T, N });
            Unary("CycleDown", TritLogic.CycleDown, new bool?[] { N, F, T });
            // Median: the middle of three. With a constant third value it is AND, OR or Consensus.
            for (int i = 0; i < 3; i++)
                for (int j = 0; j < 3; j++)
                {
                    bool? a = States[i], b = States[j];
                    Check("Median F", i, j, a.Median(b, F), a.And(b));
                    Check("Median T", i, j, a.Median(b, T), a.Or(b));
                    Check("Median N", i, j, a.Median(b, N), a.Consensus(b));
                    Check("Median order", i, j, a.Median(F, b), a.And(b));
                }
            return count;
        }

        private static void Binary(string op, System.Func<bool?, bool?, bool?> f, bool?[,] expected)
        {
            for (int i = 0; i < 3; i++)
                for (int j = 0; j < 3; j++)
                    Check(op, i, j, f(States[i], States[j]), expected[i, j]);
        }

        private static void Unary(string op, System.Func<bool?, bool?> f, bool?[] expected)
        {
            for (int i = 0; i < 3; i++) Check(op, i, -1, f(States[i]), expected[i]);
        }

        private static void Check(string op, int i, int j, bool? actual, bool? expected)
        {
            count++;
            if (actual != expected)
                throw new System.Exception(string.Format("{0} failed at [{1},{2}]", op, i, j));
        }
    }
}
'@) -Language CSharp
$count = [RadianN.Logic.TritLogicTests]::Run()
Write-Output "Passed all $count trit cases."
# The cheatsheat examples (C#) in a child process: they load TritLogic.cs again, which Add-Type can't do twice in one session.
powershell -NoProfile -File (Join-Path $PSScriptRoot '../cheatsheat/tests/Test-TritRadix.ps1')
if ($LASTEXITCODE -ne 0) { throw 'cheatsheat C# tests failed' }
