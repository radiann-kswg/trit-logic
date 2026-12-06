# Trit Logic

JavaScript、Unity C#、.NET C# で `true`・`null`（未確定）・`false` を扱う、依存ライブラリなしの三値論理です。
複数ある三値論理のうち [Strong Kleene（K₃）](https://en.wikipedia.org/wiki/Three-valued_logic#Kleene_and_Priest_logics) を採用しています。`null` は[平衡三進数](https://en.wikipedia.org/wiki/Balanced_ternary) の `0` や電気的な Hi-Z ではありません。

- `NOT(null) = null`
- `AND(false, null) = false` / `AND(true, null) = null`
- `OR(true, null) = true` / `OR(false, null) = null`

## JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.1.0
```

```js
import { not, and, or } from '@radiann-kswg/trit-logic';
and(false, null); // false
or(false, null);  // null
not(null);       // null
```

`undefined`、数値、文字列などは `TypeError` になります。JavaScript の `&&` / `||` を上書きせず、関数の引数は通常どおり先に評価されます。

## Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/trit-logic.git?path=/unity#v0.1.0
```

```csharp
using Radiann.Logic;

bool? unknown = null;
bool? result = unknown.And(false); // false
```

`bool?` 向けに `Not` / `And` / `Or` を用意しています。独自の型や保存形式は追加しません。

## C# (.NET)

`dotnet/Radiann.TritLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/TritLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package Radiann.TritLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/Radiann.TritLogic.csproj` を参照しても使えます。

## Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。真理値表、三値の式の評価、上記3言語での使い方をまとめたスキル `trit-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/trit-logic
/plugin install trit-logic@trit-logic
```

Claude Code 2.1.275 以降なら `/plugin install trit-logic --marketplace radiann-kswg/trit-logic` の1行でも入ります。入れた後は `/trit-logic:trit-logic a AND NOT b` のように式を渡すと、真理値表を出します。式の評価には同梱の `skills/trit-logic/scripts/trit-eval.mjs`（Node.js 18 以上）を使います。

## テスト

`npm test`（式評価スクリプトのテストを含む）、および Windows で `powershell -NoProfile -File tests/Test-TritLogic.ps1` を実行します。

[MIT License](LICENSE)
