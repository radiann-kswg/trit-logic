---
name: trit-logic
description: Strong Kleene (K3) three-valued logic over true / null / false, where null may be read as e.g. unknown (未確定) or the middle (中庸). Use when evaluating or explaining 3値論理・三値論理・trit・Kleene logic, nullable boolean (bool?) AND/OR/NOT, building truth tables, or writing JavaScript / Unity C# / .NET C# code with the @radiann-kswg/trit-logic npm package, the com.radiann-kswg.trit-logic Unity package or the Radiann.TritLogic NuGet package.
argument-hint: "[expression] [name=true|null|false ...]"
---

# Trit Logic（Strong Kleene / K₃）

このプラグインは `true`・`null`・`false` の三値論理を扱います。採用している体系は Strong Kleene（K₃）です。`null` は真でも偽でもない 3 つめの値で、何を表すかは 1 つに決めていません。「未確定」（真か偽かがまだ決まっていない）や「中庸」（真と偽の間にあり、どちらにも寄らない）は解釈の一例で、どちらで読んでも真理値表は同じです。説明するときは、相手が使っている読み方に合わせます。平衡三進数の `0` や、電気的なハイインピーダンス（Hi-Z）ではありません。

## 真理値表

| a | NOT a |
| --- | --- |
| true | false |
| null | null |
| false | true |

| AND | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | null | false |
| **false** | false | false | false |

| OR | true | null | false |
| --- | --- | --- | --- |
| **true** | true | true | true |
| **null** | true | null | null |
| **false** | true | null | false |

覚え方：AND は `false` が1つでもあれば `false`、OR は `true` が1つでもあれば `true`。決まらなければ `null`。

「中庸」と読むときは、`false` < `null` < `true` の並びで、AND は小さい方、OR は大きい方、NOT は `null` を軸にした折り返しと説明できる。「未確定」と読むときは、`null` を `true` と `false` の両方に置き換えて、結果が同じならその値、分かれるなら `null` と説明できる（演算1つごとに行う）。

## 性質（説明するときの注意）

- 成り立つもの：交換律、結合律、分配律、ド・モルガンの法則、二重否定 `NOT NOT a = a`。
- 成り立たないもの：排中律と矛盾律。`a OR NOT a` も `a AND NOT a` も、`a = null` のとき `null` になる。K₃ にはトートロジー（常に true の式）が存在しない。
- 派生演算（このパッケージには入っていない。必要なら基本3演算で組む）
  - 含意 `a → b` = `OR(NOT a, b)`
  - 排他的論理和 `a XOR b` = `AND(OR(a, b), NOT AND(a, b))`
  - 同値 `a ↔ b` = `NOT (a XOR b)`
- SQL の `NULL` に対する `AND` / `OR` / `NOT` も同じ K₃ の振る舞いをする。

## 式を評価するとき

手計算せず、同梱スクリプトで評価してから答える（ライブラリ本体の `not` / `and` / `or` を使うので、パッケージと同じ結果になる）。Node.js 18 以上が必要。

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "<式>" [name=true|null|false ...] [--json]
```

- 演算子：`NOT` `!` `¬` / `AND` `&` `&&` `∧` / `OR` `|` `||` `∨` / 括弧。キーワードは大文字小文字を区別しない。
- 優先順位：`NOT` > `AND` > `OR`。
- 値を与えた変数はその値で評価し、値を与えなかった変数は `true, null, false` の順に総当たりして Markdown の真理値表を出す（未割り当ての変数は6個まで）。
- `--json` を付けると `{ expression, assigned, variables, rows }` を JSON で出す。
- 構文エラーや不正な代入（`a=1` など）は終了コード 2。

例：

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "a AND NOT b"
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "a OR b" a=false b=null   # => null
```

`/trit-logic:trit-logic a AND NOT b` のように、スキル呼び出しの引数（ARGUMENTS）として式と代入が渡された場合は、それをそのままこのスクリプトに渡して評価し、結果を示す。

## コードを書くとき

### JavaScript（ES modules）

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.1.0
```

```js
import { not, and, or } from '@radiann-kswg/trit-logic';
and(false, null); // false
or(false, null);  // null
not(null);        // null
```

- 引数は `true` / `null` / `false` のみ。`undefined`、数値、文字列などは `TypeError`。
- JavaScript の `&&` / `||` / `!` は K₃ にならないので、三値として扱う値には使わない。例：`null && false` は `null`（K₃ では `false`）、`null || false` は `false`（K₃ では `null`）、`!null` は `true`（K₃ では `null`）。
- 関数なので短絡評価はしない。引数は通常どおり先に評価される。

### C#（Unity / .NET 共通）

Unity と素の .NET は同じソース `unity/Runtime/TritLogic.cs` を使う。名前空間は `Radiann.Logic`。

```csharp
using Radiann.Logic;

bool? unknown = null;
bool? result = unknown.And(false); // false
```

- `bool?` の拡張メソッド `Not` / `And` / `Or` を提供する。独自の型や保存形式は追加しない。
- C# の `bool?` に対する `&` `|` `!` は言語仕様で既に K₃ と同じ結果になる。拡張メソッドは意図を読みやすくするためのもの。
- `bool?` には `&&` / `||` を使えない（コンパイルエラー）。`if (x)` も書けないので、`x == true` のように比較する。
- `==` は三値論理の演算ではない（`null == null` は `true`）。

導入方法：

- **Unity**：Package Manager の **Install package from git URL** に `https://github.com/radiann-kswg/trit-logic.git?path=/unity#v0.1.0` を入力する。アセンブリ定義は `Radiann.TritLogic`（`noEngineReferences: true`）。
- **.NET（C#）**：`dotnet/Radiann.TritLogic.csproj`（.NET Standard 2.0、PackageId `Radiann.TritLogic`）を使う。リポジトリを手元に置いて `ProjectReference` で参照するか、`dotnet pack dotnet -c Release -o artifacts` で作った `.nupkg` をローカルソースとして `dotnet add package Radiann.TritLogic --source ./artifacts` で追加する。nuget.org への公開は、所有者が行うまでは前提にしない。

## テスト

リポジトリのルートで `npm test`。Windows では `powershell -NoProfile -File tests/Test-TritLogic.ps1` で C# 側の21ケースも確認できる。
