# 閲覧用の図

三値の演算（既定の NOT・AND・OR と、ほかの体系の演算）、`null` の読み方の例、3 すくみ、パッケージの構成、3 進の桁で書く応用例、演算の地図と図の作り方を人が読み取るための図です。Claude Design のキャンバス「trit-logic README 図解」で作図し、PNG に書き出しました（図 1〜12 は、2026-12-14 に分ける前の「リポジトリ README 図解」の頁「trit-logic」で作り、そのまま写してあります）。

![図と文書ができるまで。正本（js/trit.js・docs/OPERATIONS.md・cheatsheat/examples/radix.mjs）を、作業場所のスクリプトが実行して描いて照合し、キャンバスのアートボードと PNG に書き出し、README などに載せる。PDF は pdf.mjs が Markdown から組む](figures_flow.png)

- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図を直すときは、この PNG を画像編集で直しません。図 4〜7 と図 9〜12 は生成スクリプト（`lib.mjs`・`build.mjs`・`trit.mjs`）を直して `node build.mjs trit` で、図 13・14 は `cheat.mjs` を直して `node build.mjs cheat` で、図 15〜18 は `docs.mjs` を直して `node build.mjs docs` で、PNG とアートボードを出し直します（1 枚だけなら `node build.mjs trit TritNames` のようにアートボードの名前を足します）。図 1〜3 と図 8 はキャンバスのアートボード（`.dc.html`）を直してから、`node shoot.mjs <アートボード> <出力.png>` で書き出し直します。どちらのスクリプトもこのリポジトリには含めていません。写しはキャンバスの `project/work/` にあります。アートボードは HTML の文字と表、インラインの SVG でできていて、画像の埋め込みはありません。2026-12-07 に、キャンバスから読み戻したソースを描いて、ここの PNG と 1 画素ずつ一致することを確かめました。
- 真理値表の各マスと図の中の演算結果は、作図時に `js/trit.js` の `not`・`and`・`or` を実行して得た値です。「中庸」の読み方（偽 < 中庸 < 真 の順で、AND は小さい方、OR は大きい方、NOT は折り返し）が 9 通りすべてで実装と一致することも、作図時に確かめています。
- 0.2.0 で足した 4 枚（`derived.png`・`implications.png`・`conjunctions.png`・`unary_middle.png`）は、表のマスを `js/trit.js` の関数の実行結果から生成しました。図に書いた言い換え（`nand = not(and(a, b))` などの作り方、含意と AND が食い違うのは輪郭の 3 マスだけであること、OR の仲間が AND を NOT で裏返した形であること、`median` の 3 つめを固定した結果）も、作図時に 9 通りすべてで実装と照合しています。
- 図 9（`names.png`）は、README を「冒頭に要点、残りは折りたたみ」の構成にしたときに足しました。図に書いた語と式（値の語、C# の拡張メソッドの名前、式評価の語と記号、結び付きの強さ、`and`・`or` を `and(a, b)` の形でも書けること、ほかの値で `TypeError` になること）は、作図時に `js/trit.js`・`unity/Runtime/TritLogic.cs`・`skills/trit-logic/scripts/trit-eval.mjs` と照合しています。
- 図 10〜12（`three_way.png`・`laws.png`・`prior.png`）は、3 すくみ（火・草・水、じゃんけん）を足したときと、README の「詳しく」の章に図を足したときに作りました。表のマスは `js/trit.js` の実行結果です。図に書いた文（`prevail`・`succumb` が `and`・`or` と違うのは 2 マスだけであること、勝つ相手が `cycleUp`、`not` が勝と負を入れ替えること、結合律が成り立たないこと、法則の総当たり、体系ごとの関数の名前、別名の定数と語）は、作図時に `js/trit.js`・`unity/Runtime/TritLogic.cs`・`skills/trit-logic/scripts/trit-eval.mjs` と照合しています。図 9 には、同じときに 3 すくみとじゃんけんの別名の列を足しました。
- 図 13・14（`high_digits.png`・`applied.png`）は、cheatsheat/ の応用例のために作りました。桁と例の値は `cheatsheat/examples/radix.mjs` の実行結果、本体との対応（共通 = `and`、補 = `not`）は `js/trit.js` の実行結果で、作図のスクリプトが値を照合してから描きます。生成スクリプトは図 4〜7 と同じ `lib.mjs` の部品を使う `cheat.mjs` です。位取りの桁は真理値ではないので、真理値の印（丸）を使わず、四角の桁で描きます。
- 図 15・16（`operations_map.png`・`figures_flow.png`）は、`docs/OPERATIONS.md` とこの README に図を足したときに作りました。図 15 の表のマスは `js/trit.js` の実行結果で、文に書いた決め手（Ł₃ で null と null の and が false、McCarthy で左が null なら null、Bochvar で null が 1 つでもあれば null、値の判定の結果が真偽値だけ、など）は作図のスクリプトが実装と照合してから描きます。表は場所を取らないよう、値の語を省いて印だけにしました。図 16 は作業の流れの説明で、演算の値は描いていません。
- 図 17・18（`syntax.png`・`tests_map.png`）は、README の「詳しく」で文が中心だった節に図を足したときに作りました。図 17 の JavaScript の演算子の表は作図のスクリプトがその場で `&&`・`||`・`!` を評価した結果で、K₃ と違うマスが README の表の 3 つだけであることを照合してから描きます。括弧を省いた式の入れ子は `trit-eval.mjs` の `parse` の結果をそのまま描き、受け付けない値が `TypeError`・構文エラーになることも照合します。C# の `bool?` の `&`・`|`・`!` が K₃ と同じことは、Windows PowerShell の Add-Type で 12 通りを確かめました（図には文で書いています）。図 18 の件数は、作図のときに `node --test`・`tests/Test-TritLogic.ps1`・`dotnet run` を走らせて数えるので、Windows で組みます。
- 図の番号は作った順です。README に出てくる順ではありません（README で最初に出るのは、「演算の早見表」の `truth_tables.png` です）。README の画像の代替文には番号を書いていません。

| 図 | ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|---|
| 1 | `truth_tables.png` | Main | 3 つの値の印と、NOT・AND・OR の真理値表 | `README.md`「演算の早見表」「既定の NOT・AND・OR」、`js/trit.js`、`skills/trit-logic/SKILL.md`「真理値表」 |
| 2 | `middle.png` | TritMiddle | 解釈の一例「中庸」。真・中庸・偽の並びと、その上での NOT（中庸を軸に折り返す）・AND（偽に近い方）・OR（真に近い方）の動き | `README.md`「解釈の一例: 中庸」、`js/trit.js` |
| 3 | `null_reasoning.png` | TritNull | 解釈の一例「未確定」。`AND(false, null)` が false に決まり、`AND(true, null)` が null のままになる理由 | `README.md`「解釈の一例: 未確定」 |
| 4 | `derived.png` | TritDerived | `nand`・`nor`・`xor`・`xnor`・`implies` の真理値表と、NOT・AND・OR での作り方 | `README.md`「K₃ から作る演算」、`docs/OPERATIONS.md`、`js/trit.js` |
| 5 | `implications.png` | TritImplies | 含意の 4 つの決め方（K₃・Łukasiewicz・Gödel・RM₃）と、食い違う 3 つのマス | `README.md`「含意の決め方」、`docs/OPERATIONS.md`、`js/trit.js` |
| 6 | `conjunctions.png` | TritConjunctions | AND の 4 つの決め方（K₃・Łukasiewicz・Bochvar・McCarthy）と、食い違う 3 つのマス | `README.md`「AND と OR の決め方」、`docs/OPERATIONS.md`、`js/trit.js` |
| 7 | `unary_middle.png` | TritUnary | 1 入力の演算（`not`・`cycleDown`・`cycleUp`・値の判定）の表と、`consensus`・`median` | `README.md`「1 つの値を見る演算と、真ん中があるからこその演算」、`docs/OPERATIONS.md`、`js/trit.js` |
| 8 | `packages.png` | TritPackages | 2 つの実装ファイルと、JavaScript・Claude Code プラグイン・Unity・.NET の対応 | `README.md`「使い方」、`package.json`、`unity/package.json`、`dotnet/RadianN.TritLogic.csproj` |
| 9 | `names.png` | TritNames | 値と名前の早見表。値ごとの JavaScript・C# での書き方と式評価で書ける語、3 すくみとじゃんけんの別名、読み方の一例、同じ演算の 3 つの書き方（JavaScript・C#・式評価）、式評価だけの語と記号 | `README.md`「値の名前と予約語」、`js/trit.js`、`unity/Runtime/TritLogic.cs`、`skills/trit-logic/scripts/trit-eval.mjs` |
| 10 | `three_way.png` | TritCycle | 解釈の一例の 3 すくみ。火・草・水の輪と勝つ向き、じゃんけん（グー・チョキ・パー）の名前との対応、定数と式評価の語、`prevail`・`succumb` の表と、`and`・`or` と違う 2 マス | `README.md`「3 すくみ（火・草・水の名前による読み方）」、`docs/OPERATIONS.md`、`js/trit.js`、`unity/Runtime/TritLogic.cs` |
| 11 | `laws.png` | TritLaws | 既定の NOT・AND・OR で成り立つ法則と、成り立たない排中律・矛盾律、覚え方 | `README.md`「既定の NOT・AND・OR」、`docs/OPERATIONS.md`、`js/trit.js` |
| 12 | `prior.png` | TritPrior | 先行する三値論理の体系ごとに、否定・連言と選言・含意・「成り立つ」値にあたる関数。否定の 3 通り、「成り立つ」値の 2 通り、SQL・Verilog での書き方 | `README.md`「先行する三値論理との対応」、`docs/OPERATIONS.md`、`js/trit.js` |
| 13 | `high_digits.png` | TritHighDigits | 3 進 3 桁の n に 112₃ を掛け、積の上位 3 桁が 2 で割った商になること。商が変わる行、合う理由、外れる例 | `cheatsheat/README.md`「1. 2 で割る商を、積の左 3 桁から読む」、`cheatsheat/examples/radix.mjs` |
| 14 | `applied.png` | TritApplied | 3 進の桁で書く 6 つの計算の例と照合の件数、比較表での資料の分類。多重集合の共通と補が本体の `and`・`not` と同じ表になること | `README.md`「応用例（3 進の桁）」、`cheatsheat/README.md`、`cheatsheat/examples/radix.mjs`、`js/trit.js` |
| 15 | `operations_map.png` | TritMap | 演算の地図。10 の見方ごとに決め手、関数の名前、代表の演算の表（印だけ）。K₃ の `and` か `implies` と結果が違うマスに輪郭 | `docs/OPERATIONS.md` の冒頭、`README.md`「演算の早見表」、`js/trit.js` |
| 16 | `figures_flow.png` | TritFlow | 図と文書ができるまで。正本、作業場所のスクリプト（描いて確かめる）、キャンバスと PNG、README と PDF | この README、`README.md`「テストと図」、`AGENTS.md`「仕様書と図」 |
| 17 | `syntax.png` | TritSyntax | 書き方の落とし穴と、式評価の読み方。JavaScript の `&&`・`\|\|`・`!` と K₃ の表（違うマスに輪郭）、式評価の結び付き、括弧を省いた式の入れ子、言語ごとに受け付ける値 | `README.md`「値の名前と予約語」、`js/trit.js`、`skills/trit-logic/scripts/trit-eval.mjs` |
| 18 | `tests_map.png` | TritTests | 何をどこで確かめるか。テストのファイルごとの確かめること・件数と、`npm test`・`Test-TritLogic.ps1`・`dotnet run` のどれで走るか | `README.md`「テストと図」、`AGENTS.md`「検証」 |

書き出し: 2026-12-07。v0.4.0 に対応。図 9 は同じ日に足し、図 10〜12 を足したときに描き直しました。図 13・14 は 2026-12-14 に、cheatsheat/ の応用例を足したときに作りました。図 15・16 も同じ日に、`docs/OPERATIONS.md` とこの README に図を足したときに、図 17・18 も同じ日に、README の「詳しく」に図を足したときに作りました。

## 図の約束

- 値は色だけでなく印の形と語で分けます。true = 塗りつぶした丸（青 `#1e4f8f`）、null = 点線の輪（灰 `#7d858d`）、false = 実線の輪（赤 `#c43a2f`）。どの図でも同じです。
- 値は true・null・false の順に並べ、`null` を真ん中に置きます。
- 真理値表は行が a、列が b です。太い輪郭のマスは、並べた表どうしで結果が食い違うマスです。
- `null` の意味は図でも 1 つに決めません。「中庸」「未確定」と、3 すくみ（火・草・水、じゃんけん）は解釈の一例として、図の題か副題に「解釈の一例」と書きます。
- 実線の矢印は「左のものを右が使う」「上の式を下に置き換える」向きです。`middle.png` では、NOT が値を移す先と、AND・OR が取る側を指します。
- 文字は図の幅 1128 px に対して 13 px 以上です。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
