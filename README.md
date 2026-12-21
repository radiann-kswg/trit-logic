<a href="https://github.com/radiann-kswg/LustrousTechnica_Instrument"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/brand/LustrousTechnica-Instrument-light.svg"><img src="docs/brand/LustrousTechnica-Instrument.svg" alt="LustrousTechnica Instrument" width="64" align="right"></picture></a>

# Trit Logic

**`true`・`null`・`false` の 3 つの値で、論理演算（否定・連言・選言・含意など）を計算する、依存ライブラリなしの三値論理です。**

JavaScript・Python・Unity C#・.NET C#・Claude Code プラグインで使えます。四値論理の [quadit-logic](https://github.com/radiann-kswg/quadit-logic)、五値論理の [quint-logic](https://github.com/radiann-kswg/quint-logic)、六値論理の [sext-logic](https://github.com/radiann-kswg/sext-logic)、七値論理の [sept-logic](https://github.com/radiann-kswg/sept-logic)、平衡 n 進の算術の [balanced-radix](https://github.com/radiann-kswg/balanced-radix) の兄弟パッケージです。

## 3 つの値

| 値 | 読み方（解釈の一例） | 3 すくみの名前（解釈の一例） |
| --- | --- | --- |
| `true` | 真 | 水 `WATER`、パー `PAPER` |
| `null` | 中庸、未確定 | 草 `GRASS`、チョキ `SCISSORS` |
| `false` | 偽 | 火 `FIRE`、グー `ROCK` |

- 値は Python の `True`・`None`・`False`、JavaScript の `true`・`null`・`false`、C# の `bool?` そのもので、独自の型はありません。別名の定数は、3 すくみの読み方の `FIRE`・`GRASS`・`WATER` と、じゃんけんの `ROCK`・`SCISSORS`・`PAPER` だけです。
- `null` は真と偽の間に置いた 3 つめの値で、何を表すかは決めていません（中庸・未確定は、解釈の一例です）。[平衡三進数](https://en.wikipedia.org/wiki/Balanced_ternary) の `0` や電気的な Hi-Z ではありません。

## まず試す

[Python](#python) はリポジトリ直下で `python -m pip install .` を実行し、`import trit_logic` で使えます。

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.5.0
```

```js
import { not, and, or, implies, impliesLukasiewicz } from '@radiann-kswg/trit-logic';
not(null);                      // null
and(false, null);               // false: false が 1 つでもあれば false
or(false, null);                // null: どちらにも決まらない
implies(null, null);            // null: or(not(a), b)
impliesLukasiewicz(null, null); // true: ほかの体系の演算は、名前で選ぶ
```

Unity C#・.NET・Claude Code プラグインでの入れ方は、下の「使い方」にあります。

## 演算の早見表

既定の `not`・`and`・`or` は [Strong Kleene（K₃）](https://en.wikipedia.org/wiki/Three-valued_logic#Kleene_and_Priest_logics) です。ほかの三値論理の演算は、名前で選んで使います。体系の違いは、`null` が関わるマスの決め方です。

| 見方 | 決め手 | 演算 |
| --- | --- | --- |
| Strong Kleene（K₃）。既定 | `false < null < true` の小さい方・大きい方・折り返し | `not`・`and`・`or`・`nand`・`nor`・`xor`・`xnor`・`implies` |
| Łukasiewicz（Ł₃） | 両端で止まる足し算 | `impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz` |
| Gödel（G₃） | `a ≤ b` なら `true`、ほかは `b` | `impliesGodel`・`isFalse` |
| RM₃ | 否定・連言・選言は K₃ と同じで、含意が違う | `impliesRM3` |
| Bochvar（Weak Kleene） | `null` が 1 つでもあれば `null` | `andWeak`・`orWeak` |
| McCarthy | 左から順に決める | `andThen`・`orElse` |
| 値の判定 | 結果は `true` か `false` だけ | `isTrue`・`isNotFalse`・`isNull` |
| Post | 3 つの値を順に巡る | `cycleDown`・`cycleUp` |
| 真ん中の値 | 一致と、3 入力の多数決 | `consensus`・`median` |
| 3 すくみ（解釈の一例） | 火は草に、草は水に、水は火に勝つ。じゃんけんの名前でも書ける | `prevail`・`succumb` |

![3 つの値の印と、NOT・AND・OR の真理値表](docs/design/images/truth_tables.png)

1 つずつの式と内容は下の「演算の一覧」、すべての表と出典は [docs/OPERATIONS.md](docs/OPERATIONS.md) にあります。

## 詳しく

見出しを押すと開きます。

<details>
<summary><b>値の名前と予約語</b>　言語ごとの書き方、式評価で書ける語と記号、ほかの値</summary>

![値と名前の早見表。3 つの値それぞれの、JavaScript と C# での書き方、式評価で書ける語、3 すくみとじゃんけんの別名、読み方の一例。下に、同じ演算の 3 つの書き方と、式評価だけの語と記号](docs/design/images/names.png)

#### 値の名前

| | 値の書き方 | 型 | 3 すくみの名前（別名） |
| --- | --- | --- | --- |
| JavaScript | `true`・`null`・`false` | 値そのもの。独自の型は足していない | `WATER`・`GRASS`・`FIRE`、`PAPER`・`SCISSORS`・`ROCK` |
| C# | `true`・`null`・`false` | `bool?` | `TritElement.Water`・`Grass`・`Fire`、`TritHand.Paper`・`Scissors`・`Rock` |
| 式評価 | `true`・`null`・`false` | 語。大文字でも小文字でもよい | `water`・`grass`・`fire`、`paper`・`scissors`・`rock` |

- どの言語でも同じ 3 つの語で書きます。保存形式も足していません。
- 3 すくみの名前は同じ値の別名で、解釈の一例です（`FIRE === false`、`ROCK === FIRE`）。値の語と混ぜて書けます。
- 式評価は、大文字と小文字を区別しません。値の語（別名を含む）と `not`・`and`・`or` は変数の名前に使えないので、変数には a・b・c などを使います。

![書き方の落とし穴と、式評価の読み方。JavaScript の && と || と ! の表と K₃ の表で、結果が違う 3 つのマス（null && false、null || false、!null）。式評価の結び付き（not、and、or の順に強い）と、括弧を省いた式の読み。JavaScript・C#・式評価がそれぞれ受け付ける値と、ほかの値を渡したときの結果](docs/design/images/syntax.png)

#### 演算の書き方

| | 書き方 | 例 |
| --- | --- | --- |
| JavaScript | 関数 | `and(false, null)` |
| C# | `bool?` の拡張メソッド。名前は JavaScript の関数名の先頭を大文字にしたもの | `bool? a = false;` に続けて `a.And(null)` |
| 式評価 | 関数。`not`・`and`・`or` は、語や記号でも書ける | `and(false, null)`、`false and null`、`false & null` |

式評価だけで使える語と記号は、次のとおりです。値の決まっていない変数は、6 つまで総当たりにして表で出します。

| 演算（結び付きの強い順） | 語と記号 |
| --- | --- |
| `not` | `not a`・`!a`・`¬a` |
| `and` | `a and b`・`a & b`・`a && b`・`a ∧ b` |
| `or` | `a or b`・`a \| b`・`a \|\| b`・`a ∨ b` |

- `and`・`or` は、間に書く形（`a and b`）でも、関数の形（`and(a, b)`）でも書けます。記号は間に書く形だけです。
- ほかの演算は `nand(a, b)`・`impliesLukasiewicz(a, b)`・`median(a, b, c)` のように、関数の名前で書きます。
- C# の `IsTrue`・`IsNotFalse`・`IsNull`・`IsFalse` は `bool` を返し、ほかは `bool?` を返します。

#### JavaScript の `&&`・`||`・`!` とは結果が違う

JavaScript の演算子は `null` を偽として扱うので、K₃ にはなりません。三値として扱う値には、このパッケージの関数を使います。関数なので、引数はどちらも先に評価されます。

| 式 | JavaScript の演算子 | K₃（このパッケージ） |
| --- | --- | --- |
| `null && false` | `null` | `and(null, false)` は `false` |
| `null \|\| false` | `false` | `or(null, false)` は `null` |
| `!null` | `true` | `not(null)` は `null` |

C# の `bool?` に対する `&`・`|`・`!` は、言語仕様で K₃ と同じ結果になります。拡張メソッド `Not`・`And`・`Or` は、意図を読みやすくするためのものです。

#### ほかの値を渡したとき

| 場合 | JavaScript | C# | 式評価 |
| --- | --- | --- | --- |
| `true`・`null`・`false` 以外（`undefined`、数、文字列） | `TypeError` | `bool?` でないので、コンパイルできない | 数と知らない記号はエラー。ほかの語は変数として読む |

</details>

<details>
<summary><b>既定の NOT・AND・OR</b>　覚え方、成り立つ法則と成り立たない法則</summary>

AND は `false` が 1 つでもあれば `false`、OR は `true` が 1 つでもあれば `true`、どちらにも決まらなければ `null` です。表は、上の「演算の早見表」の図にあります。

![既定の NOT・AND・OR で成り立つ法則（交換律・結合律・分配律・ド・モルガンの法則・二重否定）と、成り立たない排中律・矛盾律の表、覚え方](docs/design/images/laws.png)

```js
import { not, and, or } from '@radiann-kswg/trit-logic';
not(null);        // null
and(false, null); // false
and(true, null);  // null
or(true, null);   // true
or(false, null);  // null
```

次のことは、`null` をどう読んでも変わりません。

- 成り立つもの: 交換律、結合律、分配律、ド・モルガンの法則、二重否定。
- 成り立たないもの: 二値論理の排中律（`a OR NOT a` は常に真）と矛盾律（`a AND NOT a` は常に偽）。どちらの式も、`a` が `null` のとき `null` になります。

```js
or(null, not(null));  // null: 排中律は成り立たない
and(null, not(null)); // null: 矛盾律も成り立たない
```

</details>

<details>
<summary><b>K₃ から作る演算</b>　<code>nand</code>・<code>nor</code>・<code>xor</code>・<code>xnor</code>・<code>implies</code></summary>

NAND・NOR・XOR・XNOR・含意は、既定の NOT・AND・OR を組み合わせて作ります。`true` と `false` だけを入れると、どれも二値論理と同じ結果になります。XOR と XNOR は、`null` が 1 つでもあれば `null` です。

![nand・nor・xor・xnor・implies の真理値表と、NOT・AND・OR での作り方](docs/design/images/derived.png)

```js
import { nand, xor, implies } from '@radiann-kswg/trit-logic';
nand(true, null);    // null
xor(true, null);     // null
implies(null, null); // null
```

</details>

<details>
<summary><b>含意の決め方</b>　K₃・Łukasiewicz・Gödel・RM₃ の 4 つ</summary>

含意は 4 つあり、`true` と `false` だけなら 4 つとも同じ結果になります。食い違うのは `true → null`・`null → null`・`null → false` の 3 マスだけです。たとえば `null → null` は、K₃ と RM₃ では `null`、Łukasiewicz と Gödel では `true` です。

![含意の 4 つの決め方。implies・impliesLukasiewicz・impliesGodel・impliesRM3 の表と、食い違う 3 つのマス](docs/design/images/implications.png)

```js
import { implies, impliesLukasiewicz, impliesGodel, impliesRM3 } from '@radiann-kswg/trit-logic';
implies(null, null);            // null
impliesLukasiewicz(null, null); // true
impliesGodel(null, null);       // true
impliesRM3(null, null);         // null
```

</details>

<details>
<summary><b>AND と OR の決め方</b>　K₃・Łukasiewicz・Bochvar・McCarthy の 4 つ</summary>

連言も 4 つあります。食い違うのは、`null` どうしと、`null` と `false` を合わせる 3 マスだけです。`andThen` は左から順に決めるので、左と右を入れ替えると結果が変わります。

![AND の 4 つの決め方。and・andLukasiewicz・andWeak・andThen の表と、食い違う 3 つのマス](docs/design/images/conjunctions.png)

```js
import { and, andLukasiewicz, andWeak, andThen } from '@radiann-kswg/trit-logic';
and(null, false);           // false
andLukasiewicz(null, null); // false
andWeak(null, false);       // null
andThen(null, false);       // null
andThen(false, null);       // false
```

OR の仲間（`or`・`orLukasiewicz`・`orWeak`・`orElse`）は、それぞれの AND を NOT で裏返した形です。

</details>

<details>
<summary><b>1 つの値を見る演算と、真ん中があるからこその演算</b>　値の判定、巡回、<code>consensus</code>・<code>median</code></summary>

`isTrue`・`isNotFalse`・`isNull`・`isFalse` は値を判定し、結果は `true` か `false` だけです。`cycleDown` と `cycleUp` は 3 つの値を順に巡ります。`consensus` と `median` は、真と偽の間に 3 つめの値があることを使う演算です。

![1 入力の演算（not・cycleDown・cycleUp・値の判定）の表と、consensus・median](docs/design/images/unary_middle.png)

```js
import { isNotFalse, cycleDown, consensus, median } from '@radiann-kswg/trit-logic';
isNotFalse(null);          // true
cycleDown(true);           // null
consensus(true, false);    // null
median(true, null, false); // null
```

`cycleDown` と `and` の 2 つを組み合わせると、3 つの値の上のどんな関数も作れます。`not`・`and`・`or` だけでは作れない関数があります（`true` と `false` だけを入れて `null` を返す関数など）。

</details>

<details>
<summary><b>先行する三値論理との対応</b>　Kleene・Priest・Łukasiewicz・Gödel・RM₃・Bochvar・McCarthy・Post</summary>

それぞれの体系の否定・連言・選言・含意と、「成り立つ」とみなす値の判定は、下の図の関数にあたります。体系ごとの表と出典は [docs/OPERATIONS.md](docs/OPERATIONS.md) にあり、実装がその表と同じ結果を返すことをテストで確かめています。

![先行する三値論理との対応。体系ごとの否定・連言と選言・含意・「成り立つ」値にあたる関数の表と、否定の 3 通り、「成り立つ」値の 2 通り、SQL と Verilog での書き方](docs/design/images/prior.png)

- Priest の LP は表が K₃ と同じで、「成り立つ」とみなす値に `null` を含める点だけが違います。
- SQL の `NULL` に対する `AND`・`OR`・`NOT` と、Verilog のビット演算 `&`・`|`・`~` に `0`・`1`・`x`（不定）だけを入れたときも、既定の 3 つの演算と同じ表になります。
- mod 3 の和と積、平衡三進数の桁の演算は入れていません。`null` を数の 0 と決めることになるためです。

</details>

<details>
<summary><b>値の読み方（解釈の一例）</b>　<code>null</code> を中庸と読む、未確定と読む</summary>

真理値表は `null` の意味までは決めません。ここでは 2 つの読み方を、解釈の一例として挙げます。使う場面に合う方で読めばよく、表と食い違わない限り、別の読み方を当ててもかまいません。どの読み方でも、演算の結果は同じ表になります。

#### 解釈の一例: 中庸

「真と偽の間に中庸がある」という読み方です。`null` は、真でも偽でもなく、どちらにも寄っていない値です。3 つの値を 真・中庸・偽 と一列に並べると、3 つの演算はこの並びの上の動きとして読めます。

- NOT は中庸を軸に折り返します。真と偽が入れ替わり、中庸は中庸のままです。
- AND は 2 つの値のうち偽に近い方を取ります。
- OR は 2 つの値のうち真に近い方を取ります。

![解釈の一例「中庸」。真・中庸・偽の並びと、その上での NOT・AND・OR の動き](docs/design/images/middle.png)

quint-logic は、木・金・火・水（東西南北）の 4 つの属性と、その間の基底に位置する土用（中央）という読み方ができる五値論理です。この読み方で三値の NOT が中庸を動かさないのと同じように、五値の `not` は真ん中の値（土）を動かしません。

#### 解釈の一例: 未確定

「真か偽のどちらかだが、まだ決まっていない」という読み方です。`null` を `true` と `false` の両方に置き換えてみて、どちらでも結果が同じならその値に決まり、結果が分かれるなら `null` のままです。

![解釈の一例「未確定」。AND(false, null) は false に決まり、AND(true, null) は null のままになる](docs/design/images/null_reasoning.png)

この決め方は演算 1 つごとに行います。式全体をまとめて置き換えるのではないので、`a OR NOT a` は、`a` が `null` のとき `null` のままです（`NOT null` が `null` になり、`OR(null, null)` は `null`）。

</details>

<details>
<summary><b>3 すくみ（火・草・水の名前による読み方）</b>　<code>prevail</code>・<code>succumb</code></summary>

3 つの値を `false → null → true → false` と輪に並べ、どの値も 1 つ先の値に勝つと決めた演算です。論理の体系ではなく、値の読み方の一例です。名前は、火が草に、草が水に、水が火に勝つ 3 すくみから借りています。

![解釈の一例の 3 すくみ。火（false）・草（null）・水（true）の輪と勝つ向き、じゃんけんの名前との対応、定数と式評価の語、prevail と succumb の表、and・or と違う 2 マス](docs/design/images/three_way.png)

`prevail(a, b)` は勝った方、`succumb(a, b)` は負けた方を返します。同じ値どうしは、その値です。

```js
import { FIRE, GRASS, WATER, ROCK, SCISSORS, PAPER, prevail, succumb, cycleUp, not } from '@radiann-kswg/trit-logic';
prevail(FIRE, GRASS);      // false: 火は草に勝つ
prevail(GRASS, WATER);     // null: 草は水に勝つ
prevail(WATER, FIRE);      // true: 水は火に勝つ
succumb(WATER, FIRE);      // false: 負けた方
prevail(GRASS, GRASS);     // null: 同じ値どうしは、その値
cycleUp(FIRE);             // null: 火が勝つ相手（草）
not(prevail(FIRE, GRASS)); // true: not は勝と負を入れ替える（succumb(WATER, GRASS) と同じ）
prevail(ROCK, SCISSORS);   // false: グーはチョキに勝つ（ROCK は FIRE と同じ値）
prevail(PAPER, ROCK);      // true: パーはグーに勝つ
```

- どの値も 1 つに勝ち、1 つに負けます。じゃんけんと同じ形なので、グー・チョキ・パーの名前（`ROCK`・`SCISSORS`・`PAPER`）も同じ値の別名として使えます。立てる指の数（0 本・2 本・5 本）の順が、`false`・`null`・`true` の並びにあたります。
- 勝つ相手は `cycleUp(a)`、負ける相手は `cycleDown(a)` です。
- K₃ との違いは 1 組だけです。`null` を含む組では `prevail` は `and` と同じで、`true` と `false` の組だけ `or` と同じになります。
- 交換律は成り立ちますが、結合律は成り立ちません。いちばん強い値が無いので、3 つの値に続けて使うと、順番で結果が変わります。
- 割り当て（火・グー = `false`、草・チョキ = `null`、水・パー = `true`）は設計上の約束です。兄弟パッケージの勝・負は、quint-logic（2 勝 2 敗）と sept-logic（3 勝 3 敗）の `prevail`、sext-logic（2 つに有利、2 つに不利、1 つと互角）の `advantage` にあります。

</details>

<details>
<summary><b>演算の一覧</b>　すべての演算の式と内容</summary>

式は、`false < null < true` を `0 < 1 < 2` と数えたときのものです。これは計算のための並びで、読み方を決めるものではありません。

![演算の地図。Strong Kleene・Łukasiewicz・Gödel・RM₃・Bochvar・McCarthy・値の判定・Post・真ん中の値・3 すくみの 10 の見方ごとに、決め手と関数の名前、代表の演算の表。K₃ の and か implies と結果が違うマスに輪郭](docs/design/images/operations_map.png)

| 演算 | 式 | 内容 |
| --- | --- | --- |
| `not` | `2 − a` | K₃ の否定。`null` を軸に `true` と `false` を入れ替える |
| `and`／`or` | `min(a, b)`／`max(a, b)` | K₃ の連言・選言 |
| `nand`／`nor` | | `not(and(a, b))`／`not(or(a, b))` |
| `xor`／`xnor` | | `and(or(a, b), nand(a, b))`／`not(xor(a, b))` |
| `implies` | `max(2 − a, b)` | K₃ の含意。`or(not(a), b)` |
| `impliesLukasiewicz` | `min(2, 2 − a + b)` | Łukasiewicz（Ł₃）の含意。`null → null` は `true` |
| `andLukasiewicz`／`orLukasiewicz` | `max(0, a + b − 2)`／`min(2, a + b)` | Ł₃ の強い連言・選言。両端で止まる足し算 |
| `impliesGodel` | `a ≤ b` なら 2、ほかは `b` | Gödel（G₃）・here-and-there の含意 |
| `impliesRM3` | `a ≤ b` なら `max(2 − a, b)`、ほかは `min(2 − a, b)` | RM₃ の含意 |
| `andWeak`／`orWeak` | | Bochvar（Weak Kleene）。`null` が 1 つでもあれば `null`、無ければ二値と同じ |
| `andThen`／`orElse` | | McCarthy。左から順に決めるので、交換律は成り立たない |
| `isTrue`／`isNotFalse`／`isNull` | | 値の判定。結果は `true` か `false` だけ |
| `isFalse` | | Gödel の否定。結果は `true` か `false` だけ |
| `cycleDown`／`cycleUp` | `a + 2`／`a + 1`（3 で割った余り） | Post の巡回否定（`true → null → false → true`）と、その逆 |
| `consensus` | | 一致。同じ値ならその値、違えば `null` |
| `median` | | 3 入力の多数決。3 つの値の真ん中 |
| `prevail`／`succumb` | `b = a` か `b = a + 1`（3 で割った余り）なら `a`、ほかは `b`／選ばれなかった方 | 3 すくみの勝・負（解釈の一例）。火は草に、草は水に、水は火に勝つ |

`and`・`or` は並びの小さい方・大きい方で、quint-logic と同じです。quadit-logic の `and`・`or` は桁ごとの演算で、意味が違います。

表の正本は [docs/OPERATIONS.md](docs/OPERATIONS.md) です。

</details>

<details>
<summary><b>使い方</b>　JavaScript／Python／Unity C#／.NET／Claude Code プラグイン</summary>

実装は JavaScript・Python・C# の 3 ファイルです。Unity と .NET は同じ C# ファイルを使い、Claude Code のスキルは JavaScript の実装で式を評価します。

![3 つの実装ファイルと、JavaScript・Claude Code プラグイン・Python・Unity・.NET の対応](docs/design/images/packages.png)

#### Python

Python 3.10 以上で、リポジトリ直下から `python -m pip install .` で導入します。[実装](python/trit_logic.py)の実行には標準ライブラリだけを使います。

```python
import trit_logic as L

assert L.and_(None, False) is False
assert L.and_weak(None, False) is None
```

値は `False`・`None`・`True`。整数の 0・1 は `TypeError` です。Python の `and`・`or`・`not` は K₃ の演算には使えません。

| 項目 | Python での扱い |
| --- | --- |
| 論理演算の予約語 | `and_`・`or_`・`not_` |
| 関数名 | snake_case（`impliesRM3 → implies_rm3`） |

リポジトリ直下で `python -m unittest discover -s tests` を実行します。Node.js があるときは、JavaScript の全公開関数について値の全組み合わせも照合します。[位取りの例](cheatsheat/examples/radix.py)はパッケージに含めません。

#### JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/trit-logic.git#v0.5.0
```

```js
import { not, and, or, nand, implies, impliesLukasiewicz, consensus, isNotFalse } from '@radiann-kswg/trit-logic';
not(null);                      // null
and(false, null);               // false
or(false, null);                // null
nand(true, null);               // null
implies(null, null);            // null
impliesLukasiewicz(null, null); // true
consensus(true, false);         // null
isNotFalse(null);               // true
```

#### Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/trit-logic.git?path=/unity#v0.5.0
```

```csharp
using RadianN.Logic;

bool? a = false;
bool? result = a.And(null);                  // false
bool? luk = result.ImpliesLukasiewicz(null); // true
bool ok = luk.IsNotFalse();                  // true
```

演算は `bool?` の拡張メソッドで、名前は JavaScript の関数名の先頭を大文字にしたものです（`impliesGodel` → `ImpliesGodel`）。
名前空間は 0.3.0 で `Radiann.Logic` から `RadianN.Logic` に改めました。前の版から上げるときは `using` を書き換えてください。

#### C# (.NET)

`dotnet/RadianN.TritLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/TritLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package RadianN.TritLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/RadianN.TritLogic.csproj` を参照しても使えます。

#### Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。真理値表、三値の式の評価、JavaScript・Python・C# での使い方をまとめたスキル `trit-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/trit-logic
/plugin install trit-logic@trit-logic
```

Claude Code 2.1.275 以降なら、`/plugin install trit-logic --marketplace radiann-kswg/trit-logic` の 1 行でも入ります。入れた後は、式を渡すと真理値表を出します。式の評価には、同梱の `skills/trit-logic/scripts/trit-eval.mjs`（Node.js 18 以上）を使います。

```text
/trit-logic:trit-logic a and not b
/trit-logic:trit-logic nand(a, null)
/trit-logic:trit-logic impliesLukasiewicz(a, b)
```

</details>

<details>
<summary><b>応用例（3 進の桁）</b>　定数での割り算、多重集合、Gray・Morton、先読み加算</summary>

[cheatsheat/](cheatsheat/README.md) に、3 進の桁 0・1・2 で書ける 6 つの計算を、二値 CPU 上の JavaScript・Python・C#（[csharp/TritRadix.cs](cheatsheat/csharp/TritRadix.cs)、Unity・.NET 両用）で書いた例があります。パッケージの一部ではなく、公開 API にも入っていません。

![3 進の桁で書く 6 つの計算。定数で割る、多重集合、ワード内並列、Gray・Morton（範囲検索で 4 マスの番号 8〜36 の 29 個のうち 25 個が範囲外）、記号列とトライ、先読み加算の例と照合の件数、比較表での資料の分類。下に、多重集合の共通と補が本体の and と not と同じ表になること](docs/design/images/applied.png)

- ここでの 0・1・2 は位取りの桁で、本体の値とは別の計算です。並び `false < null < true` を 0 < 1 < 2 に置くと（解釈の一例）、多重集合の「共通」は `and`、「補」は `not` と同じ表になります。
- 3 値の物理信号で動く回路と、処理の速度は確かめていません。各系統の資料と分類（式・案・実装・報告）は [cheatsheat/README.md](cheatsheat/README.md) にあります。
- 2〜7 進の比較は、兄弟リポジトリ bit-logic-cheatsheat の [docs/radix.md](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) にあります。

[桁和 2 を保つ 6 通りの配分](cheatsheat/README.md#fixed-sum)を、`002` から `200` まで 1 単位ずつ移す順に並べます。先頭へ戻すと 2 単位が動くので、末尾で止めます。

[Morton 順で地図の 4 マスを探す例](cheatsheat/README.md#morton-range)では、3 進の区画の角をまたぐと、両隅の番号を含む 29 個のうち 25 個が範囲外になります。

```sh
node cheatsheat/examples/demo.mjs
node --test cheatsheat/tests/radix.test.mjs
```

</details>

<details>
<summary><b>テストと図</b>　確かめ方、図の作り方</summary>

![何をどこで確かめるか。テストのファイル 8 本それぞれの確かめることと件数、npm test・unittest・Test-TritLogic.ps1・dotnet run のどれで走るか](docs/design/images/tests_map.png)

- テスト: `npm test`（式評価スクリプトと、この README の例の確認を含む）と、Windows で `powershell -NoProfile -File tests/Test-TritLogic.ps1` を実行します。応用例（[cheatsheat/](cheatsheat/README.md)）の全数テストは、JavaScript 版が `npm test` に、C# 版が `.ps1` に入っています。それだけを走らせるときは `node --test cheatsheat/tests/radix.test.mjs` と `powershell -NoProfile -File cheatsheat/tests/Test-TritRadix.ps1` です。
- PDF: この README などの Markdown は、作業場所のスクリプト（`docs/design/work/pdf.mjs`、Git 管理外）で 1 本ずつ PDF にできます。畳んだ章も開いて印刷します。
- 図: Claude Design で作図し、PNG に書き出したものです。真理値表のマスは `js/trit.js` の実行結果です。図の一覧、対応する正本、印と色の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。

![図と文書ができるまで。正本（js/trit.js など）、作業場所のスクリプトで描いて確かめる、キャンバスと PNG に書き出す、README に載せて PDF を組む、の 4 段](docs/design/images/figures_flow.png)

</details>

## ライセンス

[MIT License](LICENSE)。`SOUL.md`（開発時の会話のペルソナ）だけは MIT License の対象外で、条件は [ROLEPLAY-LICENSE.md](ROLEPLAY-LICENSE.md) にあります。

ラストラステクニカ・インストゥルメントのロゴ（[`docs/brand/`](docs/brand/README.md)）はこのリポジトリの MIT License の対象に含まず、[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) で提供します。
