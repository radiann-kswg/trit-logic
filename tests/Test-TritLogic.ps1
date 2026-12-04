# Run from the repository root: powershell -NoProfile -File tests/Test-TritLogic.ps1
$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot '../unity/Runtime/TritLogic.cs')
Add-Type -TypeDefinition ($source + @'
namespace Radiann.Logic
{
    public static class TritLogicTests
    {
        public static void Run()
        {
            bool?[] states = { true, null, false };
            bool?[] not = { false, null, true };
            bool?[,] and = {
                { true, null, false },
                { null, null, false },
                { false, false, false }
            };
            bool?[,] or = {
                { true, true, true },
                { true, null, null },
                { true, null, false }
            };
            for (int i = 0; i < states.Length; i++)
            {
                Check("NOT", i, -1, states[i].Not(), not[i]);
                for (int j = 0; j < states.Length; j++)
                {
                    Check("AND", i, j, states[i].And(states[j]), and[i, j]);
                    Check("OR", i, j, states[i].Or(states[j]), or[i, j]);
                }
            }
        }

        private static void Check(string op, int i, int j, bool? actual, bool? expected)
        {
            if (actual != expected)
                throw new System.Exception(string.Format("{0} failed at [{1},{2}]", op, i, j));
        }
    }
}
'@) -Language CSharp
[Radiann.Logic.TritLogicTests]::Run()
Write-Output 'Passed all 21 trit cases.'
