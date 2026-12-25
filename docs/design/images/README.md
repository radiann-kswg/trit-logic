# 閲覧用の図

三値の演算（既定の NOT・AND・OR と、ほかの体系の演算）、`null` の読み方の例、3 すくみ、パッケージの構成、3 進の桁で書く応用例、演算の地図と図の作り方を人が読み取るための図です。Claude Design のキャンバス「trit-logic README 図解」で作図し、PNG に書き出しました。

| 図 | ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|---|
| 1 | `truth_tables.png` | Main | 3 つの値の印と、NOT・AND・OR の真理値表 | `README.md`「演算の早見表」「既定の NOT・AND・OR」、`js/trit.js`、`skills/trit-logic/SKILL.md`「真理値表」 |
| 2 | `middle.png` | TritMiddle | 解釈の一例「中庸」。真・中庸・偽の並びと、その上での NOT（中庸を軸に折り返す）・AND（偽に近い方）・OR（真に近い方）の動き | `README.md`「解釈の一例: 中庸」、`js/trit.js` |
| 3 | `null_reasoning.png` | TritNull | 解釈の一例「未確定」。`AND(false, null)` が false に決まり、`AND(true, null)` が null のままになる理由 | `README.md`「解釈の一例: 未確定」 |
| 4 | `derived.png` | TritDerived | `nand`・`nor`・`xor`・`xnor`・`implies` の真理値表と、NOT・AND・OR での作り方 | `README.md`「K₃ から作る演算」、`js/trit.js` |
| 5 | `implications.png` | TritImplies | 含意の 4 つの決め方（K₃・Łukasiewicz・Gödel・RM₃）と、食い違う 3 つのマス | `README.md`「含意の決め方」、`docs/OPERATIONS.md`、`js/trit.js` |
| 6 | `conjunctions.png` | TritConjunctions | AND の 4 つの決め方（K₃・Łukasiewicz・Bochvar・McCarthy）と、食い違う 3 つのマス | `README.md`「AND と OR の決め方」、`docs/OPERATIONS.md`、`js/trit.js` |
| 7 | `unary_middle.png` | TritUnary | 1 入力の演算（`not`・`cycleDown`・`cycleUp`・値の判定）の表と、`consensus`・`median` | `README.md`「1 つの値を見る演算と、真ん中があるからこその演算」、`docs/OPERATIONS.md`、`js/trit.js` |
| 8 | `packages.png` | TritPackages | 3 つの実装ファイル（JavaScript・Python・C#）と、JavaScript・Claude Code プラグイン・Python・Unity・.NET の対応、言語ごとのテストのコマンド | `README.md`「使い方」、`package.json`、`pyproject.toml`、`unity/package.json`、`dotnet/RadianN.TritLogic.csproj` |
| 9 | `names.png` | TritNames | 値と名前の早見表。値ごとの JavaScript・C# での書き方と式評価で書ける語、3 すくみとじゃんけんの別名、読み方の一例、同じ演算の 3 つの書き方（JavaScript・C#・式評価）、式評価だけの語と記号 | `README.md`「値の名前と予約語」、`js/trit.js`、`unity/Runtime/TritLogic.cs`、`skills/trit-logic/scripts/trit-eval.mjs` |
| 10 | `three_way.png` | TritCycle | 解釈の一例の 3 すくみ。火・草・水の輪と勝つ向き、じゃんけん（グー・チョキ・パー）の名前との対応、定数と式評価の語、`prevail`・`succumb` の表と、`and`・`or` と違う 2 マス | `README.md`「3 すくみ（火・草・水の名前による読み方）」、`docs/OPERATIONS.md`、`js/trit.js`、`unity/Runtime/TritLogic.cs` |
| 11 | `laws.png` | TritLaws | 既定の NOT・AND・OR で成り立つ法則と、成り立たない排中律・矛盾律、覚え方 | `README.md`「既定の NOT・AND・OR」、`docs/OPERATIONS.md`、`js/trit.js` |
| 12 | `prior.png` | TritPrior | 先行する三値論理の体系ごとに、否定・連言と選言・含意・「成り立つ」値にあたる関数。否定の 3 通り、「成り立つ」値の 2 通り、SQL・Verilog での書き方 | `README.md`「先行する三値論理との対応」、`docs/OPERATIONS.md`、`js/trit.js` |
| 13 | `high_digits.png` | TritHighDigits | 3 進 3 桁の n に 112₃ を掛け、一度目の積の左 3 桁が 2 で割った商、右 3 桁が余りの材料 L になること。L だけを 2 倍した二度目の積の左 3 桁が余り（n = 3 の流れと表、商＝紺・L＝淡い琥珀・余り＝濃い琥珀）。合う理由（N·e < B は厳密）、商が外れる例、商が合っても余りが外れる例（11 で割る、n = 25） | `cheatsheat/README.md`「1. 定数で割る」、`cheatsheat/examples/radix.mjs` |
| 14 | `applied.png` | TritApplied | 3 進の桁で書く 6 つの計算の例と照合の件数（Gray・Morton の札に範囲検索の要点）、比較表での資料の分類。多重集合の共通と補が本体の `and`・`not` と同じ表になること | `README.md`「応用例（3 進の桁）」、`cheatsheat/README.md`、`cheatsheat/examples/radix.mjs`、`js/trit.js` |
| 15 | `operations_map.png` | TritMap | 演算の地図。10 の見方ごとに決め手、関数の名前、代表の演算の表（印だけ）。K₃ の `and` か `implies` と結果が違うマスに輪郭 | `docs/OPERATIONS.md` の冒頭、`README.md`「演算の一覧」、`js/trit.js` |
| 16 | `figures_flow.png` | TritFlow | 図と文書ができるまで。正本、作業場所のスクリプト（描いて確かめる）、キャンバスと PNG、README と PDF | この README、`README.md`「テストと図」、`AGENTS.md`「仕様書と図」 |
| 17 | `syntax.png` | TritSyntax | 書き方の落とし穴と、式評価の読み方。JavaScript の `&&`・`\|\|`・`!` と K₃ の表（違うマスに輪郭）、式評価の結び付き、括弧を省いた式の入れ子、言語ごとに受け付ける値 | `README.md`「値の名前と予約語」、`js/trit.js`、`skills/trit-logic/scripts/trit-eval.mjs` |
| 18 | `tests_map.png` | TritTests | 何をどこで確かめるか。テストのファイルごとの確かめること・件数と、`npm test`・`python -m unittest`・`Test-TritLogic.ps1`・`dotnet run` のどれで走るか | `README.md`「テストと図」、`AGENTS.md`「検証」 |
| 19 | `morton_range.png` | TritMorton | Morton 順の範囲検索。9×9 の地図で x・y が 2〜3 の 4 マス（キー 8・15・29・36）が別々の区画に入ること、キー 8〜36 の 29 個のうち範囲外の 25 個（9〜14・16〜28・30〜35）、`mortonRanges(2n, 2n, 3n, 3n)` の 4 区間 | `cheatsheat/README.md`「Morton 順で地図の 4 マスを探す」、`cheatsheat/examples/radix.mjs` |
| 20 | `fixed_sum.png` | TritFixedSum | 桁和 2 の 6 語を三角形に並べる。5 回の移動と、折返しの L1 距離 4 | `cheatsheat/README.md`「多重集合と反射 Gray」、`cheatsheat/examples/radix.mjs` |

図 20 は 2026-12-19 に書き出し、キャンバスの応用例の頁にも置いた。作業場所の `docs/design/work/` で `node build.mjs fixed-sum` を実行し、`out/fixed-sum/fixed_sum.png` を `../images/` に写す。作図スクリプトは Git 管理外。

書き出し: 図 1〜12 は 2026-12-07、図 13〜18 は 2026-12-14、図 19 は 2026-12-15 に作りました。2026-12-14 に、文字の下限を 16 px に上げて全 18 枚を描き直しました。2026-12-15 に、図 14 に範囲検索の要点を足し、図 18 の件数を数え直しました。2026-12-17 に、図 8・18 に Python 版（`python/trit_logic.py`・`tests/test_*.py`）を足しました。2026-12-25 に、図 18 の照合の回数を数え直しました（桁和の照合が加わったぶん）。v0.5.0 に対応。

## 作り方と照合

![図と文書ができるまで。正本（js/trit.js・docs/OPERATIONS.md・cheatsheat/examples/radix.mjs）を、作業場所のスクリプトが実行して描いて照合し、キャンバスのアートボードと PNG に書き出し、README などに載せる。PDF は pdf.mjs が Markdown から組む](figures_flow.png)

- 正本ではありません。内容の正本は上の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- PNG を画像編集で直しません。図 4〜7・9〜12 は `node build.mjs trit`、図 13・14・19 は `node build.mjs cheat`、図 15〜18 は `node build.mjs docs`、図 20 は `node build.mjs fixed-sum` で、PNG とアートボードを出し直します（1 枚だけなら `node build.mjs trit TritNames` のようにアートボードの名前を足します）。図 1〜3・8 はキャンバスのアートボード（`.dc.html`）を直して、`node shoot.mjs <アートボード> <出力.png>` で書き出します。スクリプトはこのリポジトリに含めず、写しをキャンバスの `project/work/` に置いています。
- 表のマスと図の中の演算結果は、作図のスクリプトが `js/trit.js` を実行して得た値です。図に書いた言い換えや文（作り方、食い違うマス、法則、関数と語の名前）も、作図時に `js/trit.js`・`unity/Runtime/TritLogic.cs`・`skills/trit-logic/scripts/trit-eval.mjs` と照合してから描きます。
- 図 13・14・19 の桁と値は `cheatsheat/examples/radix.mjs` の実行結果です。図 19 のキーと区間は `morton`・`split`・`mortonRanges` を実行し、全 81 点を `split` で座標に戻して選んだ結果と一致することを作図時に確かめます。位取りの桁は真理値ではないので、丸ではなく四角の桁で描きます。
- 図 17 の JavaScript の演算子の表は、その場で `&&`・`||`・`!` を評価した結果です。式の入れ子は `trit-eval.mjs` の `parse` の結果をそのまま描きます。C# の `bool?` の `&`・`|`・`!` が K₃ と同じことは、Windows PowerShell の Add-Type で 12 通りを確かめました。図 18 の件数は作図のときに `node --test`・`python -m unittest`・`tests/Test-TritLogic.ps1`・`dotnet run` を走らせて数えるので、Windows で組みます。
- 図の番号は作った順です。README に出てくる順ではありません。README の画像の代替文には番号を書いていません。

## 図の約束

- 値は色だけでなく印の形と語で分けます。true = 塗りつぶした丸（青 `#1e4f8f`）、null = 点線の輪（灰 `#7d858d`）、false = 実線の輪（赤 `#c43a2f`）。どの図でも同じです。
- 値は true・null・false の順に並べ、`null` を真ん中に置きます。
- 真理値表は行が a、列が b です。太い輪郭のマスは、並べた表どうしで結果が食い違うマスです。
- `null` の意味は図でも 1 つに決めません。「中庸」「未確定」と、3 すくみ（火・草・水、じゃんけん）は解釈の一例として、図の題か副題に「解釈の一例」と書きます。
- 実線の矢印は「左のものを右が使う」「上の式を下に置き換える」向きです。`middle.png` では、NOT が値を移す先と、AND・OR が取る側を指します。
- 文字は図の幅 1128 px に対して 16 px 以上です。GitHub の README の本文幅（約 830 px）に縮んで表示されても、12 px 前後を保つためです。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
