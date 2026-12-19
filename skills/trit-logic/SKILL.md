---
name: trit-logic
description: Three-valued logic over true / null / false, where null may be read as e.g. unknown (未確定) or the middle (中庸). NOT / AND / OR are Strong Kleene (K3); NAND, NOR, XOR, XNOR, implication and the connectives of Łukasiewicz, Gödel, RM3, Bochvar (weak Kleene), McCarthy, Post and LP are available by name. Use when evaluating or explaining 3値論理・三値論理・trit・Kleene logic, nullable boolean (bool?) AND/OR/NOT/NAND/NOR/XOR/含意, building truth tables, or writing Python / JavaScript / Unity C# / .NET C# code with the @radiann-kswg/trit-logic npm package, the com.radiann-kswg.trit-logic Unity package or the RadianN.TritLogic NuGet package.
argument-hint: "[expression] [name=true|null|false ...]"
---

# Trit Logic（Strong Kleene / K₃ と、ほかの三値論理の演算）

このプラグインは `true`・`null`・`false` の三値論理を扱います。既定の NOT・AND・OR は Strong Kleene（K₃）で、ほかの体系の演算は名前で選びます（「ほかの演算」）。`null` は真でも偽でもない 3 つめの値で、何を表すかは 1 つに決めていません。「未確定」（真か偽かがまだ決まっていない）や「中庸」（真と偽の間にあり、どちらにも寄らない）は解釈の一例で、どちらで読んでも真理値表は同じです。説明するときは、相手が使っている読み方に合わせます。平衡三進数の `0` や、電気的なハイインピーダンス（Hi-Z）ではありません。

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

覚え方: AND は `false` が 1 つでもあれば `false`、OR は `true` が 1 つでもあれば `true`。決まらなければ `null`。

「中庸」と読むときは、`false` < `null` < `true` の並びで、AND は小さい方、OR は大きい方、NOT は `null` を軸にした折り返しと説明できる。「未確定」と読むときは、`null` を `true` と `false` の両方に置き換えて、結果が同じならその値、分かれるなら `null` と説明できる（演算 1 つごとに行う）。

## 性質（説明するときの注意）

- 成り立つもの: 交換律、結合律、分配律、ド・モルガンの法則、二重否定 `NOT NOT a = a`。
- 成り立たないもの: 排中律と矛盾律。`a OR NOT a` も `a AND NOT a` も、`a = null` のとき `null` になる。K₃ にはトートロジー（常に true の式）が存在しない。
- K₃ の派生演算（関数として入っている）
  - 含意 `implies(a, b)` = `OR(NOT a, b)`
  - 排他的論理和 `xor(a, b)` = `AND(OR(a, b), NOT AND(a, b))`
  - 同値 `xnor(a, b)` = `NOT (a XOR b)`
  - `nand(a, b)` = `NOT (a AND b)`、`nor(a, b)` = `NOT (a OR b)`
- SQL の `NULL` に対する `AND` / `OR` / `NOT` も同じ K₃ の振る舞いをする。

## ほかの演算

既定の NOT・AND・OR のほかに、次の関数がある。すべての表は、リポジトリの `docs/OPERATIONS.md` が正本。説明するときは、手元で表を作らず、下の式評価スクリプトで確かめる。

| 関数 | 体系 | 決まり（`false < null < true` を 0・1・2 と数える） |
| --- | --- | --- |
| `nand` `nor` `xor` `xnor` `implies` | K₃ の派生 | `xor`・`xnor` は `null` が 1 つでもあれば `null`。`implies(null, null)` は `null` |
| `impliesLukasiewicz` | Łukasiewicz（Ł₃） | `min(2, 2 − a + b)`。`null → null` は `true` |
| `andLukasiewicz` `orLukasiewicz` | Ł₃ の強い連言・選言 | `max(0, a + b − 2)`・`min(2, a + b)`。`null` どうしは連言が `false`、選言が `true` |
| `impliesGodel` | Gödel（G₃）・here-and-there | `a ≤ b` なら `true`、そうでなければ `b`。否定は `isFalse` |
| `impliesRM3` | RM₃ | `null → null` は `null`、`null → false` と `true → null` は `false` |
| `andWeak` `orWeak` | Bochvar（Weak Kleene） | `null` が 1 つでもあれば `null` |
| `andThen` `orElse` | McCarthy | 左から決める。`andThen(false, null)` は `false`、`andThen(null, false)` は `null` |
| `isTrue` `isNotFalse` `isNull` `isFalse` | Ł₃ の L・M・I、Gödel の否定 | 結果は `true` か `false` だけ |
| `cycleDown` `cycleUp` | Post の巡回否定とその逆 | `true → null → false → true`／逆向き |
| `consensus` | 一致 | 同じ値ならその値、違えば `null` |
| `median` | 3 入力の多数決 | 3 つの値の真ん中。3 つめが `false`・`true`・`null` なら `and`・`or`・`consensus` |
| `prevail` `succumb` | 3 すくみ（読み方の一例） | 火（`false`）は草（`null`）に、草は水（`true`）に、水は火に勝つ。`prevail` は勝った方、`succumb` は負けた方。同じ値どうしはその値 |

- どの体系も、`true` と `false` だけを入れれば二値論理と同じ結果になる。違いは `null` が関わるマスにある。
- Priest の LP は表が K₃ と同じで、「成り立つ」とみなす値が `true` と `null`（`isNotFalse`）になるだけ。K₃ では `isTrue`。
- `cycleDown` と `and` の 2 つで、3 つの値の上のどんな関数も作れる。`not`・`and`・`or` だけでは作れない関数がある。
- 3 すくみの名前は値の別名で、解釈の一例。JavaScript は定数 `FIRE`・`GRASS`・`WATER`、C# は `TritElement.Fire`・`Grass`・`Water`、式評価は語 `fire`・`grass`・`water`。じゃんけんの名前（グー = 火、チョキ = 草、パー = 水）も同じ値の別名で、`ROCK`・`SCISSORS`・`PAPER`、`TritHand.Rock`・`Scissors`・`Paper`、語 `rock`・`scissors`・`paper`。論理の体系として説明しない。
- mod 3 の和・積と、Belnap の四値論理は入っていない。

## 式を評価するとき

手計算せず、同梱スクリプトで評価してから答える（ライブラリ本体の関数を使うので、パッケージと同じ結果になる）。Node.js 18 以上が必要。

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "<式>" [name=true|null|false ...] [--json]
```

- 演算子: `NOT` `!` `¬` / `AND` `&` `&&` `∧` / `OR` `|` `||` `∨` / 括弧。キーワードは大文字小文字を区別しない。
- 優先順位: `NOT` > `AND` > `OR`。
- ほかの演算は関数の形で書く: `nand(a, b)`、`impliesLukasiewicz(a, b)`、`isTrue(a)`、`median(a, b, c)` など。関数名は大文字小文字を区別しない。`and`・`or` は `and(a, b)` のように関数の形でも書ける（記号は中置だけ）。
- 値を与えた変数はその値で評価し、値を与えなかった変数は `true, null, false` の順に総当たりして Markdown の真理値表を出す（未割り当ての変数は 6 個まで）。
- `--json` を付けると `{ expression, assigned, variables, rows }` を JSON で出す。
- 値の語は `true`・`null`・`false` と、別名の `water`・`grass`・`fire`、`paper`・`scissors`・`rock`。代入にも使える（`a=fire`）。
- 構文エラーや不正な代入（`a=1` など）、長すぎる式や括弧の深すぎる式は終了コード 2。

例:

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "a AND NOT b"
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "a OR b" a=false b=null   # => null
node "${CLAUDE_PLUGIN_ROOT}/skills/trit-logic/scripts/trit-eval.mjs" "impliesLukasiewicz(a, b) AND NOT consensus(a, b)"
```

`/trit-logic:trit-logic a AND NOT b` のように、スキル呼び出しの引数（ARGUMENTS）として式と代入が渡された場合は、それをそのままこのスクリプトに渡して評価し、結果を示す。

## コードを書くとき

### Python

Python 3.10 以上。リポジトリ直下で `python -m pip install .`。関数は snake_case（impliesRM3 → implies_rm3）。予約語には `_` を付ける。値は `False`・`None`・`True`。整数の 0・1 は `TypeError` です。Python の `and`・`or`・`not` は K₃ の演算には使えません。

```python
import trit_logic as L

assert L.and_(None, False) is False
assert L.and_weak(None, False) is None
```

符号なしの位取りは [cheatsheat/examples/radix.py](../../cheatsheat/examples/radix.py) の例を参照する。本体の公開 API には含めない。

### JavaScript（ES modules）

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.5.0
```

```js
import { not, and, or } from '@radiann-kswg/trit-logic';
and(false, null); // false
or(false, null);  // null
not(null);        // null
```

ほかの演算も同じモジュールにある（`import { nand, implies, impliesLukasiewicz, consensus, isNotFalse } from '@radiann-kswg/trit-logic';`）。

- 引数は `true` / `null` / `false` のみ。`undefined`、数値、文字列などは `TypeError`。
- JavaScript の `&&` / `||` / `!` は K₃ にならないので、三値として扱う値には使わない。例: `null && false` は `null`（K₃ では `false`）、`null || false` は `false`（K₃ では `null`）、`!null` は `true`（K₃ では `null`）。
- 関数なので短絡評価はしない。引数は通常どおり先に評価される。

### C#（Unity / .NET 共通）

Unity と素の .NET は同じソース `unity/Runtime/TritLogic.cs` を使う。名前空間は `RadianN.Logic`。

```csharp
using RadianN.Logic;

bool? unknown = null;
bool? result = unknown.And(false); // false
```

- `bool?` の拡張メソッド `Not` / `And` / `Or` と、ほかの演算（`Nand`・`Implies`・`ImpliesLukasiewicz`・`AndWeak`・`Consensus`・`Median` など。JavaScript の関数名の先頭を大文字にしたもの）を提供する。`IsTrue`・`IsNotFalse`・`IsNull`・`IsFalse` は `bool` を返す。独自の型や保存形式は追加しない。
- C# の `bool?` に対する `^` は `Xor` と同じ結果になる。`AndThen`・`OrElse` も関数なので、右の引数は先に評価される。
- C# の `bool?` に対する `&` `|` `!` は言語仕様で既に K₃ と同じ結果になる。拡張メソッドは意図を読みやすくするためのもの。
- `bool?` には `&&` / `||` を使えない（コンパイルエラー）。`if (x)` も書けないので、`x == true` のように比較する。
- `==` は三値論理の演算ではない（`null == null` は `true`）。

導入方法:

- **Unity**: Package Manager の **Install package from git URL** に `https://github.com/radiann-kswg/trit-logic.git?path=/unity#v0.5.0` を入力する。アセンブリ定義は `RadianN.TritLogic`（`noEngineReferences: true`）。
- **.NET（C#）**: `dotnet/RadianN.TritLogic.csproj`（.NET Standard 2.0、PackageId `RadianN.TritLogic`）を使う。リポジトリを手元に置いて `ProjectReference` で参照するか、`dotnet pack dotnet -c Release -o artifacts` で作った `.nupkg` をローカルソースとして `dotnet add package RadianN.TritLogic --source ./artifacts` で追加する。nuget.org への公開は、所有者が行うまでは前提にしない。

## 桁和を保って 1 単位ずつ移す

[3 桁の配分と反射 Gray 順](../../cheatsheat/README.md#fixed-sum)を開き、リポジトリ直下で `node cheatsheat/examples/demo.mjs` を実行する。整数の桁和 2 を保つ 6 語では、各移動で 2 桁が +1 と −1 になる。`200 → 002` は L1 が 4 なので周回させない。

## 固定値で割る・積の下位桁から余りを求める

符号なし 3 進の質問では、[定数で割る例と反例](../../cheatsheat/README.md#fixed-divmod)を開く。三値の `null` や平衡桁とは区別する。
`SKILL.md` の 2 階層上（Claude Code では `${CLAUDE_PLUGIN_ROOT}`）で `node cheatsheat/examples/demo.mjs` を実行する。教材がない場合は[ソース一式](https://github.com/radiann-kswg/trit-logic/tree/main/cheatsheat)を参照する。

最初の積の上位が商。下位 k 桁に除数を掛け、二度目の積の上位が余り。`Ne < B` を先に確かめ、等号を含め条件を外れたら直接法は使わない。商は合うのに直接余りが外れる例（除数 11、入力 25）も示す。

## テスト

Python はリポジトリ直下で `python -m unittest discover -s tests`。

リポジトリのルートで `npm test`。Windows では `powershell -NoProfile -File tests/Test-TritLogic.ps1` で C# 側の 234 ケースも確認できる。
