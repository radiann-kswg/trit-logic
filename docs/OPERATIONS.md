# 演算の仕様

trit-logic が持つすべての演算の表です。値は `true`・`null`・`false` の 3 つで、このファイルの表が演算の正本です。JavaScript（`js/trit.js`）と C#（`unity/Runtime/TritLogic.cs`）は、どちらもこの表と同じ結果を返します。

- 3 つの値が何を表すかは決めていません。「中庸」「未確定」「真でも偽でもある」などは、どれも読み方の一例です。定めているのは表だけです。火・草・水の 3 すくみ（`prevail`・`succumb`）も読み方の一例で、「3 すくみ（火・草・水の名前による読み方）」の節にまとめています。
- 既定の演算 `not`・`and`・`or` は Strong Kleene（K₃）で、v0.1.0 から変えていません。ほかの演算は、名前で選んで使う追加の演算です。
- 式を書くときは、`false < null < true` の並びを `0 < 1 < 2` として数えます。これは計算のための並びで、読み方を決めるものではありません。
- 2 入力の表は、行が a（左）、列が b（右）です。

![演算の地図。Strong Kleene・Łukasiewicz・Gödel・RM₃・Bochvar・McCarthy・値の判定・Post・真ん中の値・3 すくみの 10 の見方ごとに、決め手、関数の名前、代表の演算の表。K₃ の and か implies と結果が違うマスに輪郭](design/images/operations_map.png)

## 一覧

| 関数 | 体系・出どころ | 式（0・1・2 で数えたとき） |
| --- | --- | --- |
| `not` | K₃・Ł₃・LP・RM₃ の否定 | `2 − a` |
| `and`／`or` | K₃ の連言・選言（Ł₃ の弱い連言・選言、G₃、LP、RM₃ も同じ表） | `min(a, b)`／`max(a, b)` |
| `nand`／`nor` | K₃ の派生 | `2 − min(a, b)`／`2 − max(a, b)` |
| `xor`／`xnor` | K₃ の派生 | `and(or(a, b), nand(a, b))`／その否定 |
| `implies` | K₃ の含意（実質含意） | `max(2 − a, b)` |
| `impliesLukasiewicz` | Łukasiewicz（Ł₃）の含意 | `min(2, 2 − a + b)` |
| `andLukasiewicz`／`orLukasiewicz` | Ł₃ の強い連言 ⊗・強い選言 ⊕ | `max(0, a + b − 2)`／`min(2, a + b)` |
| `impliesGodel` | Gödel（G₃）・here-and-there（HT）の含意 | `a ≤ b` なら 2、そうでなければ `b` |
| `impliesRM3` | RM₃（Sobociński）の含意 | `a ≤ b` なら `max(2 − a, b)`、そうでなければ `min(2 − a, b)` |
| `andWeak`／`orWeak` | Bochvar の内部論理（B₃）・Weak Kleene | `null` が 1 つでもあれば `null`、無ければ二値と同じ |
| `andThen`／`orElse` | McCarthy | 左から順に決める。左で決まれば右の値は使わない（`andThen` は左が `true`、`orElse` は左が `false` のときだけ右の値） |
| `isTrue`／`isNotFalse`／`isNull` | Ł₃ の L・M・I（Bochvar の外部演算） | 結果は `true` か `false` だけ |
| `isFalse` | Gödel（G₃）・HT の否定 | 結果は `true` か `false` だけ |
| `cycleDown`／`cycleUp` | Post の巡回否定／その逆 | `a + 2 (mod 3)`／`a + 1 (mod 3)` |
| `consensus` | 一致 | 同じ値ならその値、違えば `null` |
| `median` | 3 入力の多数決 | 3 つの値の真ん中 |
| `prevail`／`succumb` | 3 すくみの勝・負（読み方の一例） | `b = a` か `b = a + 1 (mod 3)` なら `a`、そうでなければ `b`／選ばれなかった方 |

C# では `Not`・`And`・`ImpliesLukasiewicz` のように先頭を大文字にした `bool?` の拡張メソッドです。`IsTrue`・`IsNotFalse`・`IsNull`・`IsFalse` は `bool` を返し、ほかは `bool?` を返します。3 すくみの名前の定数は、JavaScript では `FIRE`・`GRASS`・`WATER`、C# では `TritElement.Fire`・`Grass`・`Water` です。じゃんけんの名前の定数は、JavaScript では `ROCK`・`SCISSORS`・`PAPER`、C# では `TritHand.Rock`・`Scissors`・`Paper` です。

## 1 入力の演算

![1 入力の演算（not・cycleDown・cycleUp・値の判定）の表と、consensus・median](design/images/unary_middle.png)

| a | `not` | `isTrue` | `isNotFalse` | `isNull` | `isFalse` | `cycleUp` | `cycleDown` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| true | false | true | true | false | false | false | null |
| null | null | false | true | true | false | true | false |
| false | true | false | false | false | true | null | true |

- `isTrue`・`isNotFalse`・`isNull` は、Ł₃ の上で定義される L・M・I にあたります（Tarski によるものとされています）。`isNotFalse(a) = impliesLukasiewicz(not(a), a)`、`isTrue(a) = not(isNotFalse(not(a)))`、`isNull(a) = and(isNotFalse(a), not(isTrue(a)))` です。
- `isFalse` は Gödel の否定で、`impliesGodel(a, false)` と同じです。`not` と違い、2 回行っても元に戻りません（`isFalse(isFalse(null))` は `true`）。
- `cycleDown` は Post の巡回否定で、`true → null → false → true` と巡ります。3 回で元に戻ります。`cycleUp` はその逆です。

## Strong Kleene（K₃）とその派生

![3 つの値の印と、NOT・AND・OR の真理値表](design/images/truth_tables.png)

![nand・nor・xor・xnor・implies の真理値表と、NOT・AND・OR での作り方](design/images/derived.png)

![既定の NOT・AND・OR で成り立つ法則（交換律・結合律・分配律・ド・モルガンの法則・二重否定）と、成り立たない排中律・矛盾律の表、覚え方](design/images/laws.png)

| `and(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | null | false |
| **false** | false | false | false |

| `or(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | true | true |
| **null** | true | null | null |
| **false** | true | null | false |

| `nand(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | false | null | true |
| **null** | null | null | true |
| **false** | true | true | true |

| `nor(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | false | false | false |
| **null** | false | null | null |
| **false** | false | null | true |

| `xor(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | false | null | true |
| **null** | null | null | null |
| **false** | true | null | false |

| `xnor(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | null | null |
| **false** | false | null | true |

| `implies(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | true | null | null |
| **false** | true | true | true |

- `nand(a, b) = not(and(a, b))`、`nor(a, b) = not(or(a, b))`、`xnor(a, b) = not(xor(a, b))`、`implies(a, b) = or(not(a), b)` です。
- ド・モルガンの法則が成り立つので、`nand(a, b) = or(not(a), not(b))`、`nor(a, b) = and(not(a), not(b))` でもあります。
- `xor` と `xnor` は、`null` が 1 つでもあれば `null` です。どちらも交換律と結合律を満たします。
- `implies(null, null)` は `null` です。K₃ には、常に `true` になる式がありません。

## Łukasiewicz（Ł₃）

| `impliesLukasiewicz(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | true | true | null |
| **false** | true | true | true |

| `andLukasiewicz(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | false | false |
| **false** | false | false | false |

| `orLukasiewicz(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | true | true |
| **null** | true | true | null |
| **false** | true | null | false |

- K₃ との違いは含意だけです。`impliesLukasiewicz(null, null)` は `true` で、`a → a` が常に `true` になります。
- `or(a, b) = impliesLukasiewicz(impliesLukasiewicz(a, b), b)` なので、Ł₃ では含意と `not` からほかの結合子を作れます。
- 強い連言 `andLukasiewicz` と強い選言 `orLukasiewicz` は、`0・1・2` の足し算を両端で止めたものです。`null` どうしの連言は `false`、選言は `true` になります。このため `orLukasiewicz(a, not(a))` は常に `true`、`andLukasiewicz(a, not(a))` は常に `false` です。交換律と結合律を満たしますが、冪等ではありません。

## Gödel（G₃）・here-and-there

| `impliesGodel(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | true | true | false |
| **false** | true | true | true |

`and`・`or` は K₃ と同じ表で、否定に `isFalse`、含意に `impliesGodel` を使います。`null` は「偽ではない」値として扱われ、対偶（`a → b` と `¬b → ¬a` が同じ）は成り立ちません。

## RM₃

| `impliesRM3(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | false | false |
| **null** | true | null | false |
| **false** | true | true | true |

`not`・`and`・`or` は K₃ と同じ表です。「成り立つ」とみなす値を `true` と `null` の 2 つ（`isNotFalse`）にして使う体系で、`a → a` と前件肯定は保たれますが、`a → (b → a)` は保たれません（`a` が `null`、`b` が `true` のとき `false`）。

## Bochvar の内部論理・Weak Kleene

| `andWeak(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | null | null |
| **false** | false | null | false |

| `orWeak(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | true |
| **null** | null | null | null |
| **false** | true | null | false |

`null` が 1 つでもあれば結果が `null` になります（K₃ では `and(false, null)` が `false`、こちらでは `andWeak(false, null)` が `null`）。否定は `not` と同じで、含意は `orWeak(not(a), b)` です。交換律・結合律・分配律・ド・モルガンの法則は成り立ち、吸収律は成り立ちません。Bochvar の外部演算は `isTrue` などの 1 入力の演算にあたります。

## McCarthy

| `andThen(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | false |
| **null** | null | null | null |
| **false** | false | false | false |

| `orElse(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | true | true |
| **null** | null | null | null |
| **false** | true | null | false |

左の値から順に決めます。`andThen` は、左が `false` なら `false`、左が `null` なら `null`、左が `true` なら右の値です。`andThen(false, null)` は `false` ですが、`andThen(null, false)` は `null` で、交換律は成り立ちません。結合律とド・モルガンの法則（`not(andThen(a, b)) = orElse(not(a), not(b))`）は成り立ちます。

関数なので、2 つの引数は呼び出す前にどちらも評価されます。右の式の評価そのものを省くわけではありません。

## 真ん中の値があるからこその演算

| `consensus(a, b)` | true | null | false |
| --- | --- | --- | --- |
| **true** | true | null | null |
| **null** | null | null | null |
| **false** | null | null | false |

- `consensus` は、2 つの値が同じならその値、違えば `null` を返します。`not` と入れ替えても同じ結果になります（`not(consensus(a, b)) = consensus(not(a), not(b))`）。二値には、この性質を持ち、2 つの入力を対等に扱う冪等な演算がありません。真ん中の値があって初めて作れます。
- `median(a, b, c)` は 3 つの値の真ん中（`false < null < true` の順で 2 番目）を返します。3 つめを定数にすると、`median(a, b, false) = and(a, b)`、`median(a, b, true) = or(a, b)`、`median(a, b, null) = consensus(a, b)` になります。

## 体系ごとの組み合わせ

![先行する三値論理との対応。体系ごとの否定・連言と選言・含意・「成り立つ」値にあたる関数の表と、否定の 3 通り、「成り立つ」値の 2 通り、SQL と Verilog での書き方](design/images/prior.png)

![含意の 4 つの決め方。implies・impliesLukasiewicz・impliesGodel・impliesRM3 の表と、食い違う 3 つのマス](design/images/implications.png)

![AND の 4 つの決め方。and・andLukasiewicz・andWeak・andThen の表と、食い違う 3 つのマス](design/images/conjunctions.png)

| 体系 | 否定 | 連言・選言 | 含意 | 「成り立つ」値 |
| --- | --- | --- | --- | --- |
| Strong Kleene（K₃） | `not` | `and`・`or` | `implies` | `isTrue` |
| Priest の LP | `not` | `and`・`or` | `implies` | `isNotFalse` |
| Łukasiewicz（Ł₃） | `not` | `and`・`or`、`andLukasiewicz`・`orLukasiewicz` | `impliesLukasiewicz` | `isTrue` |
| Gödel（G₃）・HT | `isFalse` | `and`・`or` | `impliesGodel` | `isTrue` |
| RM₃ | `not` | `and`・`or` | `impliesRM3` | `isNotFalse` |
| Bochvar 内部（B₃）・Weak Kleene | `not` | `andWeak`・`orWeak` | `orWeak(not(a), b)` | `isTrue` |
| McCarthy | `not` | `andThen`・`orElse` | `orElse(not(a), b)` | `isTrue` |
| Post（P₃） | `cycleDown` | `and`・`or` | | |

- LP は K₃ と表が同じで、違いは「成り立つ」とみなす値だけです。LP では `or(a, not(a))` が常に成り立ちます（`isNotFalse` が `true`）。その代わり、`implies` では前件肯定が保たれません。
- `cycleDown` と `and` の 2 つだけで、3 つの値の上のどんな関数も作れます（Post の定理。1 入力の関数 27 個は `tests/trit.test.js` で総当たりしています）。`not`・`and`・`or` だけでは、`true` と `false` だけを入れたときに `null` を返す関数を作れません。

## 3 すくみ（火・草・水の名前による読み方）

3 つの値を `false → null → true → false` と輪に並べ、どの値も 1 つ先の値に勝つと決めた演算です。論理の体系ではなく、値の読み方の一例です。名前は、火が草に、草が水に、水が火に勝つ 3 すくみから借りています。じゃんけん（グー・チョキ・パー）と同じ形なので、その名前も同じ値の別名として置いています。

![解釈の一例の 3 すくみ。火（false）・草（null）・水（true）の輪と勝つ向き、じゃんけんの名前との対応、定数と式評価の語、prevail と succumb の表、and・or と違う 2 マス](design/images/three_way.png)

| 値 | 並び（計算用） | 名前 | 定数（JavaScript） | 定数（C#） | 式評価の語 | 勝つ相手 | 負ける相手 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `true` | 2 | 水 | `WATER` | `TritElement.Water` | `water` | false（火） | null（草） |
| `null` | 1 | 草 | `GRASS` | `TritElement.Grass` | `grass` | true（水） | false（火） |
| `false` | 0 | 火 | `FIRE` | `TritElement.Fire` | `fire` | null（草） | true（水） |

| 値 | じゃんけん | 立てる指 | 定数（JavaScript） | 定数（C#） | 式評価の語 | 勝つ相手 | 負ける相手 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `true` | パー | 5 本 | `PAPER` | `TritHand.Paper` | `paper` | false（グー） | null（チョキ） |
| `null` | チョキ | 2 本 | `SCISSORS` | `TritHand.Scissors` | `scissors` | true（パー） | false（グー） |
| `false` | グー | 0 本 | `ROCK` | `TritHand.Rock` | `rock` | null（チョキ） | true（パー） |

| `prevail(a, b)` | true（水） | null（草） | false（火） |
| --- | --- | --- | --- |
| **true（水）** | true | null | true |
| **null（草）** | null | null | false |
| **false（火）** | true | false | false |

| `succumb(a, b)` | true（水） | null（草） | false（火） |
| --- | --- | --- | --- |
| **true（水）** | true | true | false |
| **null（草）** | true | null | null |
| **false（火）** | false | null | false |

- 定数は同じ値の別名です（`FIRE === false`、`ROCK === FIRE`）。型は足していません。割り当ては設計上の約束で、表が同じなら、別の名前を当てて読んでもかまいません。
- じゃんけんの割り当ては、グーがチョキに、チョキがパーに、パーがグーに勝つ向きを 3 すくみに合わせたものです（グー = 火、チョキ = 草、パー = 水）。立てる指の数の順（0 本・2 本・5 本）が、`false`・`null`・`true` の並びにあたります。
- `prevail(a, b)` は勝った方、`succumb(a, b)` は負けた方です。同じ値どうしは、どちらもその値です。
- 勝つ相手は `cycleUp(a)`、負ける相手は `cycleDown(a)` です。どの値も 1 つに勝ち、1 つに負けます。引き分けの無い総当たりで全員の勝ち数がそろうのは、値の数が奇数のときだけです（quint-logic は 2 勝 2 敗、sept-logic は 3 勝 3 敗）。
- 輪を回しても勝敗は変わりません: `cycleUp(prevail(a, b))` は `prevail(cycleUp(a), cycleUp(b))` です。
- `not` は勝と負を入れ替えます: `not(prevail(a, b))` は `succumb(not(a), not(b))` です。`not` は火と水を入れ替え、草を動かしません。
- K₃ との違いは 1 組だけです。`null` を含む組では `prevail` は `and`（小さい方）と同じで、`true` と `false` の組だけ `or`（大きい方）と同じになります。`succumb` はその逆です。
- 交換律・冪等律・吸収律（`prevail(a, succumb(a, b)) = a`）を満たしますが、結合律は満たしません。`prevail(prevail(FIRE, GRASS), WATER)` は `true`（水）、`prevail(FIRE, prevail(GRASS, WATER))` は `false`（火）です。いちばん強い値が無いので、3 つの値に続けて使うと、順番で結果が変わります。

## 採用していないもの

- mod 3 の和と積、平衡三進数の桁の演算。`null` を数の 0 と決めることになり、README の方針（`null` は平衡三進数の `0` ではない）と食い違うためです。
- Belnap の四値論理（真・偽・両方・どちらでもない）。値が 4 つ必要です。

## 参考

- [Three-valued logic](https://en.wikipedia.org/wiki/Three-valued_logic)（Wikipedia）: K₃、LP、Ł₃ と L・M・I、HT（G₃）、RM₃、Bochvar、Post の表
- [Many-valued logic](https://en.wikipedia.org/wiki/Many-valued_logic)（Wikipedia）: Łukasiewicz、Gödel、Post の一般の式
- J. McCarthy, "A basis for a mathematical theory of computation", 1963: 左から順に決める連言・選言

対になる五値のパッケージ [quint-logic](https://github.com/radiann-kswg/quint-logic) では、数の並びの両端と真ん中（木・土・水）だけを使うと、`and`・`or`・`not`・`xor`・含意がここの表と同じになります。
