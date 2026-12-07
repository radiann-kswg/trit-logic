# 閲覧用の図

三値の演算、`null` の読み方の例、パッケージの構成を人が読み取るための図です。Claude Design のキャンバス「リポジトリ README 図解」の頁「trit-logic」で作図し、PNG に書き出しました。

- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図を直すときは、キャンバスのアートボードを直してから書き出し直します。この PNG を画像編集で直しません。
- 真理値表の各マスと図の中の演算結果は、作図時に `js/trit.js` の `not`・`and`・`or` を実行して得た値です。「中庸」の読み方（偽 < 中庸 < 真 の順で、AND は小さい方、OR は大きい方、NOT は折り返し）が 9 通りすべてで実装と一致することも、作図時に確かめています。

| ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|
| `truth_tables.png` | Main | 3 つの値の印と、NOT・AND・OR の真理値表 | `README.md`「3 つの値と 3 つの演算」、`js/trit.js`、`skills/trit-logic/SKILL.md`「真理値表」 |
| `middle.png` | TritMiddle | 解釈の一例「中庸」。真・中庸・偽の並びと、その上での NOT（中庸を軸に折り返す）・AND（偽に近い方）・OR（真に近い方）の動き | `README.md`「解釈の一例: 中庸」、`js/trit.js` |
| `null_reasoning.png` | TritNull | 解釈の一例「未確定」。`AND(false, null)` が false に決まり、`AND(true, null)` が null のままになる理由 | `README.md`「解釈の一例: 未確定」 |
| `packages.png` | TritPackages | 2 つの実装ファイルと、JavaScript・Claude Code プラグイン・Unity・.NET の対応 | `README.md`「使い方」、`package.json`、`unity/package.json`、`dotnet/Radiann.TritLogic.csproj` |

書き出し: 2026-12-07。v0.1.0 に対応。

## 図の約束

- 値は色だけでなく印の形と語で分けます。true = 塗りつぶした丸（青 `#1e4f8f`）、null = 点線の輪（灰 `#7d858d`）、false = 実線の輪（赤 `#c43a2f`）。どの図でも同じです。
- 値は true・null・false の順に並べ、`null` を真ん中に置きます。
- `null` の意味は図でも 1 つに決めません。「中庸」「未確定」は解釈の一例として、図の題に「解釈の一例」と書きます。
- 実線の矢印は「左のものを右が使う」「上の式を下に置き換える」向きです。`middle.png` では、NOT が値を移す先と、AND・OR が取る側を指します。
- 文字は図の幅 1128 px に対して 13 px 以上です。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
