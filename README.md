# Trit Logic

**真と偽の間に 3 つめの値 `null` を置き、`true`・`null`・`false` の 3 つの値で論理演算をする、依存ライブラリなしの三値論理です。**

JavaScript、Unity C#、.NET C# で使えます。
既定の NOT・AND・OR は [Strong Kleene（K₃）](https://en.wikipedia.org/wiki/Three-valued_logic#Kleene_and_Priest_logics) です。NAND・NOR・XOR・含意と、Łukasiewicz・Gödel・RM₃・Bochvar・McCarthy・Post といったほかの三値論理の演算も、名前で選んで使えます。

`null` が何を表すかは、このパッケージでは 1 つに決めていません。「中庸」（真と偽の間にあり、どちらにも寄らない）や「未確定」（真か偽かがまだ決まっていない）は、どちらも解釈の一例です。どの解釈で読んでも、演算の結果は同じ表になります。ただし、`null` は[平衡三進数](https://en.wikipedia.org/wiki/Balanced_ternary) の `0` や電気的な Hi-Z ではありません。

## 3 つの値と 3 つの演算

パッケージが定めているのは、NOT・AND・OR の 3 つの演算の結果です。AND は `false` が 1 つでもあれば `false`、OR は `true` が 1 つでもあれば `true`、どちらにも決まらなければ `null` です。

![図1　3 つの値の印と、NOT・AND・OR の真理値表](docs/design/images/truth_tables.png)

- `NOT(null) = null`
- `AND(false, null) = false` / `AND(true, null) = null`
- `OR(true, null) = true` / `OR(false, null) = null`

## null の読み方（解釈の一例）

真理値表は `null` の意味までは決めません。ここでは 2 つの読み方を、解釈の一例として挙げます。使う場面に合う方で読めばよく、表と食い違わない限り、別の読み方を当ててもかまいません。

### 解釈の一例: 中庸

「真と偽の間に中庸がある」という読み方です。`null` は、真でも偽でもなく、どちらにも寄っていない値です。3 つの値を 真・中庸・偽 と一列に並べると、3 つの演算はこの並びの上の動きとして読めます。

- NOT は中庸を軸に折り返します。真と偽が入れ替わり、中庸は中庸のままです。
- AND は 2 つの値のうち偽に近い方を取ります。
- OR は 2 つの値のうち真に近い方を取ります。

![図2　解釈の一例「中庸」。真・中庸・偽の並びと、その上での NOT・AND・OR の動き](docs/design/images/middle.png)

対になる [quint-logic](https://github.com/radiann-kswg/quint-logic) は、木・金・火・水（東西南北）の 4 つの属性と、その間の基底に位置する土用（中央）という考え方に立つ五値論理です。この読み方で三値の NOT が中庸を動かさないのと同じように、五行の鏡映は土を動かしません。

### 解釈の一例: 未確定

「真か偽のどちらかだが、まだ決まっていない」という読み方です。`null` を `true` と `false` の両方に置き換えてみて、どちらでも結果が同じならその値に決まり、結果が分かれるなら `null` のままです。SQL の `NULL` に対する `AND`・`OR`・`NOT` も同じ振る舞いをします。Verilog のビット演算 `&`・`|`・`~` に `0`・`1`・`x`（不定）だけを入れたときも、同じ表になります。

![図3　解釈の一例「未確定」。AND(false, null) は false に決まり、AND(true, null) は null のままになる](docs/design/images/null_reasoning.png)

この決め方は演算 1 つごとに行います。式全体をまとめて置き換えるのではないので、`a OR NOT a` は、`a` が `null` のとき `null` のままです（`NOT null` が `null` になり、`OR(null, null)` は `null`）。

## 性質

次のことは、`null` をどう読んでも変わりません。

- 成り立たないもの: 二値論理の排中律（`a OR NOT a` は常に真）と矛盾律（`a AND NOT a` は常に偽）。どちらの式も、`a` が `null` のとき `null` になります。
- 成り立つもの: 交換律、結合律、分配律、ド・モルガンの法則、二重否定。

### JavaScript の `&&`・`||`・`!` とは結果が違う

JavaScript の演算子は `null` を偽として扱うので、K₃ にはなりません。三値として扱う値には、このパッケージの関数を使います。

| 式 | JavaScript の演算子 | K₃（このパッケージ） |
| --- | --- | --- |
| `null && false` | `null` | `and(null, false)` は `false` |
| `null \|\| false` | `false` | `or(null, false)` は `null` |
| `!null` | `true` | `not(null)` は `null` |

C# の `bool?` に対する `&`・`|`・`!` は、言語仕様で K₃ と同じ結果になります。拡張メソッド `Not`・`And`・`Or` は、意図を読みやすくするためのものです。

## ほかの演算

NOT・AND・OR のほかに、次の演算があります。どれも表で定めた関数で、既定の 3 つの結果は変わりません。すべての表と、体系ごとの組み合わせは [docs/OPERATIONS.md](docs/OPERATIONS.md) にあります。

| 関数 | 内容 | 図 |
| --- | --- | --- |
| `nand`・`nor`・`xor`・`xnor`・`implies` | K₃ の派生。`implies(a, b)` は `or(not(a), b)` | 図 4 |
| `impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz` | Łukasiewicz（Ł₃）。`null → null` が `true` になる含意と、両端で止まる足し算にあたる連言・選言 | 図 5・図 6 |
| `impliesGodel`・`isFalse` | Gödel（G₃）・here-and-there の含意と否定 | 図 5・図 7 |
| `impliesRM3` | RM₃ の含意 | 図 5 |
| `andWeak`・`orWeak` | Bochvar の内部論理（Weak Kleene）。`null` が 1 つでもあれば `null` | 図 6 |
| `andThen`・`orElse` | McCarthy。左から順に決めるので、交換律は成り立たない | 図 6 |
| `isTrue`・`isNotFalse`・`isNull` | 値の判定。結果は `true` か `false` だけ | 図 7 |
| `cycleDown`・`cycleUp` | Post の巡回否定（`true → null → false → true`）と、その逆 | 図 7 |
| `consensus`・`median` | 一致（同じ値ならその値、違えば `null`）と、3 入力の多数決 | 図 7 |

### K₃ から作る演算

NAND・NOR・XOR・XNOR・含意は、既定の NOT・AND・OR を組み合わせて作ります。`true` と `false` だけを入れると、どれも二値論理と同じ結果になります。XOR と XNOR は、`null` が 1 つでもあれば `null` です。

![図4　nand・nor・xor・xnor・implies の真理値表と、NOT・AND・OR での作り方](docs/design/images/derived.png)

### 含意の決め方

体系の違いは、多くの場合「`null` が関わるマスをどう決めるか」の違いです。含意は 4 つあり、`true` と `false` だけなら 4 つとも同じ結果になります。食い違うのは `true → null`・`null → null`・`null → false` の 3 マスだけです。たとえば `null → null` は、K₃ と RM₃ では `null`、Łukasiewicz と Gödel では `true` です。

![図5　含意の 4 つの決め方。implies・impliesLukasiewicz・impliesGodel・impliesRM3 の表と、食い違う 3 つのマス](docs/design/images/implications.png)

Priest の LP は表が K₃ と同じで、「成り立つ」とみなす値に `null` を含める点だけが違います（`isNotFalse` で判定します）。

### AND と OR の決め方

連言も 4 つあります。食い違うのは、`null` どうしと、`null` と `false` を合わせる 3 マスだけです。`andThen` は左から順に決めるので、`andThen(null, false)` は `null`、`andThen(false, null)` は `false` になります。

![図6　AND の 4 つの決め方。and・andLukasiewicz・andWeak・andThen の表と、食い違う 3 つのマス](docs/design/images/conjunctions.png)

OR の仲間（`or`・`orLukasiewicz`・`orWeak`・`orElse`）は、それぞれの AND を NOT で裏返した形です。

### 1 つの値を見る演算と、真ん中があるからこその演算

`isTrue`・`isNotFalse`・`isNull`・`isFalse` は値を判定し、結果は `true` か `false` だけです。`cycleDown` と `cycleUp` は 3 つの値を順に巡ります。`consensus` と `median` は、真と偽の間に 3 つめの値があることを使う演算です。

![図7　1 入力の演算（not・cycleDown・cycleUp・値の判定）の表と、consensus・median](docs/design/images/unary_middle.png)

`cycleDown` と `and` の 2 つを組み合わせると、3 つの値の上のどんな関数も作れます。`not`・`and`・`or` だけでは作れない関数があります（`true` と `false` だけを入れて `null` を返す関数など）。

## 使い方

実装は JavaScript と C# の 2 ファイルです。Unity と .NET は同じ C# ファイルを使い、Claude Code のスキルは JavaScript の実装で式を評価します。

![図8　2 つの実装ファイルと、JavaScript・Claude Code プラグイン・Unity・.NET の対応](docs/design/images/packages.png)

### JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.2.0
```

```js
import { not, and, or } from '@radiann-kswg/trit-logic';
and(false, null); // false
or(false, null);  // null
not(null);       // null
```

`undefined`、数値、文字列などは `TypeError` になります。JavaScript の `&&` / `||` を上書きせず、関数の引数は通常どおり先に評価されます。

ほかの演算も同じモジュールから読み込みます。

```js
import { nand, implies, impliesLukasiewicz, consensus, isNotFalse } from '@radiann-kswg/trit-logic';
nand(true, null);               // null
implies(null, null);            // null
impliesLukasiewicz(null, null); // true
consensus(true, false);         // null
isNotFalse(null);               // true
```

### Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/trit-logic.git?path=/unity#v0.2.0
```

```csharp
using Radiann.Logic;

bool? unknown = null;
bool? result = unknown.And(false); // false
```

`bool?` の拡張メソッドとして、`Not` / `And` / `Or` と、`Nand`・`Implies`・`ImpliesLukasiewicz`・`Consensus` などのほかの演算を用意しています（名前は JavaScript の関数の先頭を大文字にしたもの）。`IsTrue`・`IsNotFalse`・`IsNull`・`IsFalse` は `bool` を返します。独自の型や保存形式は追加しません。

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

Claude Code 2.1.275 以降なら `/plugin install trit-logic --marketplace radiann-kswg/trit-logic` の1行でも入ります。入れた後は `/trit-logic:trit-logic a AND NOT b` のように式を渡すと、真理値表を出します。ほかの演算は `nand(a, b)` や `impliesLukasiewicz(a, b)` のように関数の形で書けます。式の評価には同梱の `skills/trit-logic/scripts/trit-eval.mjs`（Node.js 18 以上）を使います。

## テスト

`npm test`（式評価スクリプトのテストを含む）、および Windows で `powershell -NoProfile -File tests/Test-TritLogic.ps1` を実行します。

## 図について

図は Claude Design で作図し、PNG に書き出したものです。図の一覧、対応する正本、印と色の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。

[MIT License](LICENSE)。`SOUL.md`（開発時の会話のペルソナ）だけは MIT License の対象外で、条件は [ROLEPLAY-LICENSE.md](ROLEPLAY-LICENSE.md) にあります。
