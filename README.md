# Trit Logic

**`true`・`null`（未確定）・`false` の 3 つの値で、「まだ分からない」を残したまま論理演算をする、依存ライブラリなしの三値論理です。**

JavaScript、Unity C#、.NET C# で使えます。
複数ある三値論理のうち [Strong Kleene（K₃）](https://en.wikipedia.org/wiki/Three-valued_logic#Kleene_and_Priest_logics) を採用しています。`null` は[平衡三進数](https://en.wikipedia.org/wiki/Balanced_ternary) の `0` や電気的な Hi-Z ではありません。

## 3 つの値と 3 つの演算

演算は NOT・AND・OR の 3 つです。AND は `false` が 1 つでもあれば `false`、OR は `true` が 1 つでもあれば `true`、どちらにも決まらなければ `null` になります。

![図1　3 つの値の印と、NOT・AND・OR の真理値表](docs/design/images/truth_tables.png)

- `NOT(null) = null`
- `AND(false, null) = false` / `AND(true, null) = null`
- `OR(true, null) = true` / `OR(false, null) = null`

## null は「まだ分からない」

`null` を「`true` か `false` のどちらかだが、まだ分からない値」と読むと、表のどのマスも同じ決め方で説明できます。`null` を `true` と `false` の両方に置き換えてみて、どちらでも結果が同じならその値に決まり、結果が分かれるなら `null` のままです。

![図2　AND(false, null) は false に決まり、AND(true, null) は null のままになる](docs/design/images/null_reasoning.png)

この決め方は演算 1 つごとに行います。そのため `a OR NOT a` は、`a` が `null` のとき `null` です（`NOT null` が `null` になり、`OR(null, null)` は `null`）。二値論理の排中律と矛盾律は成り立ちません。交換律、結合律、分配律、ド・モルガンの法則、二重否定は成り立ちます。

### JavaScript の `&&`・`||`・`!` とは結果が違う

JavaScript の演算子は `null` を偽として扱うので、K₃ にはなりません。三値として扱う値には、このパッケージの関数を使います。

| 式 | JavaScript の演算子 | K₃（このパッケージ） |
| --- | --- | --- |
| `null && false` | `null` | `and(null, false)` は `false` |
| `null \|\| false` | `false` | `or(null, false)` は `null` |
| `!null` | `true` | `not(null)` は `null` |

C# の `bool?` に対する `&`・`|`・`!` は、言語仕様で K₃ と同じ結果になります。拡張メソッド `Not`・`And`・`Or` は、意図を読みやすくするためのものです。

## 使い方

実装は JavaScript と C# の 2 ファイルです。Unity と .NET は同じ C# ファイルを使い、Claude Code のスキルは JavaScript の実装で式を評価します。

![図3　2 つの実装ファイルと、JavaScript・Claude Code プラグイン・Unity・.NET の対応](docs/design/images/packages.png)

### JavaScript (ES modules)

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

### Unity C#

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

### C# (.NET)

`dotnet/Radiann.TritLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/TritLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package Radiann.TritLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/Radiann.TritLogic.csproj` を参照しても使えます。

### Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。真理値表、三値の式の評価、上記3言語での使い方をまとめたスキル `trit-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/trit-logic
/plugin install trit-logic@trit-logic
```

Claude Code 2.1.275 以降なら `/plugin install trit-logic --marketplace radiann-kswg/trit-logic` の1行でも入ります。入れた後は `/trit-logic:trit-logic a AND NOT b` のように式を渡すと、真理値表を出します。式の評価には同梱の `skills/trit-logic/scripts/trit-eval.mjs`（Node.js 18 以上）を使います。

## テスト

`npm test`（式評価スクリプトのテストを含む）、および Windows で `powershell -NoProfile -File tests/Test-TritLogic.ps1` を実行します。

## 図について

図は Claude Design で作図し、PNG に書き出したものです。図の一覧、対応する正本、印と色の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。

[MIT License](LICENSE)
