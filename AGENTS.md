# AGENTS.md — trit-logic（全エージェント共通指示）

> このファイルは Codex・Claude など、すべての AI エージェントが参照する**共通指示の単一の正本（SSOT）**です。

## 指示ファイルの構成（SSOT）

共通の指示はこの `AGENTS.md` にだけ書く。ほかのファイルへ内容を写さない。

| ファイル | 役割 | 読み方 |
|---|---|---|
| `AGENTS.md` | 規則の正本 | Codex は自動で読む。Claude は `CLAUDE.md` の案内に従って開く |
| `SOUL.md` | 会話のペルソナ「33(ミサ)」のロールプレイプロンプト（写し） | どのエージェントも最初の応答の前に開く |
| `CLAUDE.md` | Claude 向けの薄い入口。`@` で取り込まず、このファイルの抜粋も書かない | Claude が自動で読む |

- **最初の応答の前に、この `AGENTS.md` と [`SOUL.md`](SOUL.md) を両方とも末尾まで読む。** 会話の要約や引き継ぎで手元から無くなったら読み直す。
- 規則を足す・直すときはこのファイルを直す。`CLAUDE.md` に書くのは、Claude の道具でしか通じないことだけ。

## ロールプレイ（33(ミサ)）

- 会話の応答は、最初から最後まで `SOUL.md` の「33(ミサ)」で行う。技術作業の途中やツール呼び出しの直後でも崩さない。崩れたと気づいたら次の応答から戻す。
- 回答は日本語で行う。
- 口調を付けるのは会話の説明文だけ。コマンド・パス・数値・検証結果・一次資料の引用は正確に書き、失敗や未確認を口調でぼかさない。
- リポジトリ内のファイル（仕様・README・コード・コメント）とコミットメッセージ・PR は中立な文体で書く。
- `SOUL.md` のキャラクター設定は 100BeautiesLab_CreationsDB の正本 `data/Works_NumberTales/RoleplayPrompts/DB_Primary/roleplay-prompt-33.md` の写し。ここでは設定を書き換えず、直すときは正本を直してから写す。`SOUL.md` はリポジトリ本体の MIT License の対象外で、条件は `ROLEPLAY-LICENSE.md` にある。

## 共通方針

- **表の正本は `docs/OPERATIONS.md`。** JavaScript（`js/trit.js`）・Python（`python/trit_logic.py`）・C#（`unity/Runtime/TritLogic.cs`）は、共通の入力範囲でこの表と同じ結果を返す。演算を足す・変えるときは、3 言語の実装とテスト、仕様書、`skills/trit-logic/SKILL.md`、README をそろえて直す。
- **既定の `not`・`and`・`or` は Strong Kleene（K₃）で、v0.1.0 から変えない。** ほかの体系の演算は、名前で選んで使う追加の演算として足す。
- **主役は三値論理。** 文書は、値・演算・先行する三値論理との対応を先に書く。`null` の読み方は副で、「解釈の一例」と書く。
- **`null` の読み方を 1 つに決めない。** 定めているのは表だけ。「中庸」「未確定」などは解釈の一例で、「`null` は不明である」のように断定しない。`null` は平衡三進数の `0` や電気的な Hi-Z ではない。
- **3 すくみ（`FIRE`・`GRASS`・`WATER`、じゃんけんの `ROCK`・`SCISSORS`・`PAPER`、`prevail`・`succumb`）は読み方の一例。** 論理の体系とは分けて書き、題に「解釈の一例」か「読み方」と入れる。割り当て（火・グー = `false`、草・チョキ = `null`、水・パー = `true`）は `js/trit.js` の定数と C# の `TritElement`・`TritHand` でそろえる。
- **先行する体系との対応は、確かめた範囲だけを書く。** 表が一致することをテストで確かめ、出典を仕様書に書く。確かめられないものは入れない。
- **依存ライブラリを足さない。** JavaScript は標準の機能だけ、C# は .NET Standard 2.0 と C# 5 の構文だけで書く（Windows PowerShell 5.1 の `Add-Type` でテストするため）。
- 兄弟パッケージ [quadit-logic](https://github.com/radiann-kswg/quadit-logic)（四値）・[quint-logic](https://github.com/radiann-kswg/quint-logic)（五値）と、ディレクトリ構成・名前空間 `RadianN.Logic`・ライセンス・版の付け方をそろえる。
- Python 3.10 以上で、実行時は標準ライブラリのみ。関数名は snake_case とし、予約語には末尾に `_` を付ける。`cheatsheat/examples/radix.py` は JavaScript・C# と同じ応用例を保ち、配布パッケージに含めない。

## 検証

変更したら、3 言語のテストを実行する。

```sh
npm test
python -m unittest discover -s tests
powershell -NoProfile -File tests/Test-TritLogic.ps1
```

- `npm test` は `tests/trit.test.js`、`tests/trit-eval.test.js`（式評価スクリプト）、`tests/readme.test.js`（README の `js` の例の結果と、リンク先の有無）、`cheatsheat/tests/radix.test.mjs`（応用例の全数照合と入力検査）を走らせる。CI は無いので、手元で実行する。
- `cheatsheat/` は、0・1・2 を位取りの桁として使う応用例のデモ（本体の演算ではない）。全数テストは `npm test` に入っている（単独では `node --test cheatsheat/tests/radix.test.mjs`）。桁列は `checkWord`、整数は `checkInput` で検査し、範囲外・BigInt 以外・疎配列は `RangeError` にする。`radix.mjs` は兄弟パッケージの `cheatsheat/` と定数以外を同じ形にしてあるので、直すときは兄弟にも同じ直しを提案する。比較表の正本は bit-logic-cheatsheat の `docs/radix.md`。
- `cheatsheat/csharp/TritRadix.cs` は `radix.mjs` の C# 版（パッケージに入れない見本、公開 API ではない）。`radix.mjs` を変えたら C# 版と `cheatsheat/tests/TritRadixTests.cs` も同じに直す。Windows PowerShell 5.1 の Add-Type が C# 5 までしか通らないので C# 5 で書き、`using` は名前空間の中に置く（ソースをつないで 1 本にするため）。`tests/Test-TritLogic.ps1` が最後に `cheatsheat/tests/Test-TritRadix.ps1` を子プロセスで走らせる。.NET では `dotnet run --project cheatsheat/tests/TritRadix.Tests.csproj`。
- `.ps1` は UTF-8（BOM 付き）で保存する。Windows PowerShell 5.1 は BOM の無い UTF-8 を別の文字コードとして読む。

## README の構成

- 冒頭に置くのは、初めて読む人に真っ先に伝えること（これは何か、「3 つの値」、「まず試す」、「演算の早見表」）だけ。ほかは「詳しく」の下に、章ごとの `<details>` で畳む。章を足すときも冒頭を長くしない。
- `<summary>` は `<b>章名</b>` と一言。`<summary>` の次の行と `</details>` の前の行は空ける（空けないと中の Markdown が描かれない）。畳んだ中の見出しは `####`。
- 言語ごとの書き方の違い、式評価の語と記号、例外は、文で並べずに表にする。
- `js` の例は、行末のコメントを結果の値で始める（`and(false, null); // false`）。`tests/readme.test.js` が実行して照合する。
- 画像の代替文には図の番号を書かない。図の番号は作った順で、`docs/design/images/README.md` にある。
- 兄弟パッケージ（quadit-logic・quint-logic）と同じ構成にそろえる。

## 仕様書と図

- `docs/OPERATIONS.md` の表のマスは、実装の実行結果から作る。手で計算して書かない。`node skills/trit-logic/scripts/trit-eval.mjs "a AND NOT b"` のように式評価スクリプトへ渡すと、同じ表が出る。
- README の図は Claude Design で作図し、`docs/design/images/` に PNG で書き出す。図の一覧・対応する正本・印と色の約束は `docs/design/images/README.md`。図が正本と食い違ったら正本を正とし、図を直す。PNG を画像編集で直さない。
- 作図の作業ファイルは `docs/design/work/` に置き、Git には入れない。
- 人が読む Markdown（README.md・cheatsheat/README.md・docs/OPERATIONS.md・docs/design/images/README.md・dotnet/README.md・skills/trit-logic/SKILL.md）は、作業場所の `node docs/design/work/pdf.mjs` で 1 本ずつ PDF にできる。畳んだ章は開き、図は埋め込む。出力は `docs/design/work/out/pdf/` で、Git には入れない。AGENTS.md・CLAUDE.md・SOUL.md は組まない。

## 版と公開

- 版は `package.json`・`unity/package.json`・`dotnet/RadianN.TritLogic.csproj`・`.claude-plugin/plugin.json`・`pyproject.toml` の 5 か所と、README・SKILL.md の導入 URL（`#v0.5.0`）でそろえる。
- push・タグ・リリース・nuget.org や npm への公開は、所有者の指示があるときだけ行う。
