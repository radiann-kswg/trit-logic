# Run from the repository root: powershell -NoProfile -File cheatsheat/tests/Test-TritRadix.ps1
# The C# version of cheatsheat/tests/radix.test.mjs. The same test source also runs on .NET:
#   dotnet run --project cheatsheat/tests/TritRadix.Tests.csproj
$ErrorActionPreference = 'Stop'
# The README table check looks for cheatsheat/README.md from the current directory.
[Environment]::CurrentDirectory = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$files = '../../unity/Runtime/TritLogic.cs', '../csharp/TritRadix.cs', 'TritRadixTests.cs'
$sources = $files | ForEach-Object { Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot $_) }
Add-Type -TypeDefinition ($sources -join "`n") -ReferencedAssemblies System.Numerics, System.Core
[RadianN.Cheatsheat.TritRadixTests]::Run()
