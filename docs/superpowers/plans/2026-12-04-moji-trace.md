# 知育ゲーム 7 本目「もじなぞり」`moji-trace` 小さな計画

> **実装する人へ:** 実装は `superpowers:executing-plans`（ネイティブ）か `superpowers:subagent-driven-development`。手順は `- [ ]` を上から順に進める。

**Goal:** 絵を 1 つ出し、その名前の最初の 1 字（いぬ →「い」）を、お手本の薄い字の上から指でなぞるゲームを作って公開する。書き順どおりに 1 画ずつなぞれたら字を読み上げ、絵と名前を出す。

**Architecture:** ひな形（`templates/chiiku-game/`）をそのまま使い、遊びは `src/game/` だけに書く（見本は word-picture-match。5 問の区切りを使う）。共通部分（`src/common/`）には何も足さない。新しく要るのは、**筆順データ**（KanjiVG から 16 字分を折れ線にしたもの。ゲームのリポジトリだけに置く）と、**声**（「なぞってね」と、16 字の読み。ankardo の共通素材に足す）。判定は、画面に依らない関数（`judge.ts`）に切り出し、テストで確かめる。

**Tech Stack:** Vite + TypeScript + vitest + biome（ひな形のまま）。筆順は KanjiVG（CC BY-SA 3.0）。声は VOICEVOX（話者 ID 3、ずんだもん）。画像は作らない（お金はかからない）。

**Spec:** `docs/superpowers/specs/2026-11-24-chiiku-games-design.md` の 6 章 9 番（もじなぞり）と 3.7 章（クレジット）。1 本ごとの流れは `docs/superpowers/plans/2026-11-26-chiiku-games-step3-template.md` の「残りの 8 本」。見本は word-picture-match（ブランチ `docs/moji-to-e-plan`・各リポジトリの `src/game/`・`CLAUDE.md`）と、クレジットのページを持つ animal-voice-quiz（`src/game/credits.ts`・`public/credits.html`）。

## 下調べで分かったこと（2026-12-04）

- 21 種類の最初の字は **16 字**: い・う・き・す・ぞ・ち・て・と・な・に・ね・ば・ぱ・ふ・ぶ・り。濁音（ば・ぶ・ぞ）のほかに**半濁音（ぱ）**がある（設計書は濁音だけを書いていた）。いは 3 種類（いぬ・いるか・いちご）、とは 3 種類、には 2 種類の絵がある
- KanjiVG（コミット `9b39713b8901dbd8ac7fc69d27935168e3e44553`、2026-11-28）には 16 字とも入っている。画数: て 1、い・う・す・ち・と・ね・り 2、に・ぞ 3、き・な・ふ・ぱ 4、ば 5、ぶ 6。**濁点は 2 画、半濁点は 1 画**で、別の画として入っている。パスは `M` と `c`（相対の 3 次ベジェ）だけ
- KanjiVG は CC BY-SA 3.0（帰属表示と、改変したものを同じ条件で配ること）。ゲームのリポジトリは公開なので、取り込んだ筆順データは、鳴き声（`cry/`）と同じく、画面のクレジットと詳細ページ（`public/credits.html`）が要る。**KanjiVG の加工物は、使わないゲームに配らない**ため、共通素材（`shared-assets/chiiku/`）には入れず、このゲームのリポジトリだけに置く

## Global Constraints

- 種類は 21（どうぶつ 6・むし 3・みずのいきもの 3・やさい 4・たべもの 5）。**なぞる字は、`items.json` の `kana` の最初の 1 字**（`label`・`reading` は使わない）。字の一覧はゲームに書き写さず、`items.json` から作る。筆順データに無い字があれば、その字と絵を名指しして止める
- 鳴き声は使わない。`copy-assets.sh chiiku <フォルダ> --no-cry`。クレジットは 3 行（`VOICEVOX:ずんだもん`・`筆順: KanjiVG（CC BY-SA 3.0）`・詳細ページへのリンク）
- 1 回 5 問（`ROUND_SIZE`）。1 回の 5 問は、**字が重ならない**ように選ぶ。時間制限・ゲームオーバー・点数は付けない。記録は残さない（`localStorage` も使わない）。字を出すのは、お手本の字（なぞる対象）・題・クレジット・「？」の説明だけ
- 知育ゲームの決まり（`CLAUDE.md` の「守ること」: はじめるのタッチの中で `audio.unlock()`・⏏ は長押し 1.5 秒・`attachActivate`・消音スイッチを無視しない）を、word-picture-match から引き継ぐ。なぞる操作は `attachActivate` に当てはまらない（指を動かす操作）ので、`src/game/` に、ポインターを受ける部分を新しく書く。画面の別の場所の指（2 本目）は無視する
- 声は VOICEVOX:ずんだもん。足す声は試聴で依頼者が選ぶ

## 依頼者に確かめること（承認のときに）

下は、私が決めた案。違えば、承認のときに直す。

1. **題など**: 画面の題とカタログの題は `もじなぞり`（設計書の名前）、slug は `moji-trace`。`ageRange` は `4歳〜`、`difficulty` は `ふつう`、`devices` は `["pc", "mobile-landscape"]`（1〜6 本目と同じ）
2. **1 問**: 絵（名前の最初の字が分かる絵）が左に出る。右に、なぞる字の枠（正方形）。お手本の字を薄く出し、**今なぞる画だけ、書き始めの印（大きな丸）と矢印、書き順の番号**を付ける。ほかの画は薄いまま。声は「なぞってね」を問題が出るたびに 1 回（🔊 で聞き直せる）
3. **なぞる**: 書き順どおり、1 画ずつ。印の近くから指を置いて、お手本の線に沿って動かし、離したときに判定する。**今の画だけ判定し、ほかの画に触れても何も起きない**。2 本目の指は無視する
4. **判定（ゆるめ）**: 指の跡を、KanjiVG の枠（109×109）の座標にそろえて見る。(a) 始めの点が、お手本の始まりの近く（半径 16）、(b) 跡のどの点も、お手本の線から 14 以内、(c) お手本の線の 7 割以上の長さを辿っている、(d) 向きが逆でない（終わりが、始まりよりお手本の終わりに近い）。濁点・半濁点のような短い画（長さ 24 未満）は、(a) と (b) と「終わりが始まりから離れていない」だけを見る。数値は、手書きに見立てたテスト（ぶれ・ずれ・逆向き・途中まで）で決め、決まった値を `CLAUDE.md` に書く。外れても、不正解の音は鳴らさず、跡がすっと消えて、書き始めの印が揺れる（何度でもやり直せる。ヒント・飛ばすボタンは入れない）
5. **正解のとき**: 全部の画をなぞれたら、字がお手本の濃い色になってはね、**字の読み上げ → 絵がはねて名前を言う**（既にある `voice/<id>.wav`）→ 少し待って次の問題。点は 1 つ灯る（`createProgressDots`）。5 問の後は `showRoundEnd`（つづける／やめる）
6. **新しい声（2 種類）**: 「なぞってね」（`single.trace`）と、16 字の読み（`kana-<コードポイント 16 進>`。い は `kana-3044`）。字 1 つの読み方は、試聴ページで、いくつかの書き方（「い」「いー」「いぬの い」など）を聞き比べて、依頼者が選ぶ。ankardo の PR（`feat/moji-trace-voices`）で入れる（共通素材に入れてよいのは声だけ。筆順データは入れない）
7. **筆順データ**: 取り込みは、ゲームのリポジトリの `scripts/build-strokes.mjs`（KanjiVG の SVG のフォルダと、元のコミットを引数に、`src/game/strokes.json` を作る。16 字は `gh api` で取り、スクリプトはネットワークを使わない）。パスは折れ線（2 単位ごとの点の並び）に変えて保存する。実行時に SVG の幾何を使わないので、テスト（jsdom）で動く。`strokes.json` には元の `id`・コミット・ライセンスを書く
8. **見た目**: お手本の字は灰色の薄い線（太さは枠の 8% ほど）、なぞった跡は濃い色、完成した画は濃い色で残す。枠の大きさは、横向きのスマホ（高さ 360px）で 250px 前後。実際の見た目は、遊びができてから、**16 字すべての「お手本・番号・書き始めの印」の一覧**（筆順データが正しいかを目で確かめる）と、画面の画像を見せて承認をもらう

## 共通部分に足すもの

なし（ひな形の PR は出さない）。ISSUES.md の 5〜12 は、ひな形を次に直すときにまとめて入れる。

## 取りこぼしやすい入力（レビューで見る）

1. **短い画**: 濁点（2 画。互いに 8 単位ほどしか離れていない）・半濁点（円。1 画で閉じている）は、長さ 10〜25 単位しかない。(c)(d) をそのまま当てると正解できない。長さで判定を分ける（4 の最後の文）。円の半濁点は、始めと終わりが近いので「終わりが始まりより遠い」を使わない
2. **書き順の画が 1 つ多い字**: ぶ（6 画）・ば（5 画）は、4 歳には長い。判定はゆるめでも、1 字に時間がかかり過ぎないか、画面で確かめる（画数の多い字が続かないようにするかは、遊んでから決める）
3. **押せる範囲**: 横向きのスマホで、書き始めの印は直径 44px 以上。枠の外から指を始めても、枠の中へ入ったら跡を取り始める（ポインターを `setPointerCapture` で枠が受ける）
4. **二重の反応**: 最後の画を離した瞬間の連打・2 本目の指で、字の読み上げと名前を二重に鳴らさない。正解の後の待ちで、次の問題へ進むのが 2 回起きない。⏏ の長押しで終えたら、声の途中でも、待ちの間でも、次の問題へ進まない
5. **字が重なる**: 「い」の絵は 3 つ（いぬ・いるか・いちご）、「と」も 3 つ。1 回の 5 問の中で、同じ字を 2 度出さない。絵は、その字の絵のうち 1 つをランダムに選ぶ
6. **合成された濁点の字**: `items.json` の `kana` は、1 つの文字（NFC。ぱ = U+3071）。結合文字（NFD）で入ったときに、最初の 1 字が「は」になって、ぱ・ば・ぶ・ぞが違う字をなぞらせないよう、読み込みで形を確かめる

## 手順（1 本ごとの流れに沿う）

### Task 1: 声（ankardo。ブランチ `feat/moji-trace-voices`）

**Files:** `shared-assets/tools/phrases.json`・`shared-assets/chiiku/voice/trace.wav`・`kana-<コード>.wav` 16 個・`manifest.json`・`shared-assets/tools/tests/test_voice.py`・`README.md`（「共通素材」の `voice/` の行）

- [ ] **Step 1: 失敗するテストを書く。** `items.json` の全項目について、`kana` の最初の 1 字の読み（`kana-<コード>`）が、`load_phrases` の結果に入っていることを確かめるテストと、`trace`（「なぞってね」）が作られるテスト（`test_real_phrases_make_the_peekaboo_phrase` に倣う）。落ちること
- [ ] **Step 2: 試聴ページ（Artifact）で言い方を決める。** Engine を起動し、字 1 つの読みを、「い」・「いー」・「いぬの い」などの書き方で話者 3 で作る（ぞ・ぱ・ぶ・ふ・す のように読みが難しいものを含む）。wav を data URI で埋め込んだ Artifact で、依頼者に選んでもらう（Read・Markdown の画像では見せない）。「なぞってね」の高さの付け方も聞く。**選ぶまで、コミットしない**
- [ ] **Step 3: 文を足す。** `phrases.json` の `single` に、`trace` と 16 の `kana-<コード>`（必要なら `contour`・`text`）を足す。テストが通ること
- [ ] **Step 4: 声を作る。** `python3 shared-assets/tools/voice.py --speaker 3`。17 個以外は作り直されないことを `git status shared-assets/chiiku/voice` で確かめる。README を直す
- [ ] **Step 5:** コミット（`feat: もじなぞりの声（なぞってね・16 字の読み）を足す`）。push し、PR（→ main）を出す。マージは依頼者

### Task 2: リポジトリを作って写す

- [ ] **Step 1:** 依頼者が GitHub に空の `moji-trace` を作る（Claude が `gh repo create` で作ってよいかは、そのとき聞く）。`scripts/setup-game-secrets.sh` で Cloudflare の秘密の値を入れる
- [ ] **Step 2:** Task 1 の PR がマージされた main で、`./scripts/copy-template.sh chiiku-game moji-trace 'もじなぞり' <フォルダ>` → `./scripts/copy-assets.sh chiiku <フォルダ> --no-cry`。`public/chiiku/voice/trace.wav`・`kana-3044.wav` があることを確かめる。空リポジトリに `main` が無ければ、空コミットで作ってから作業ブランチを切る（`.claude/skills/new-game/SKILL.md`）
- [ ] **Step 3:** `package-lock.json` はひな形のものをそのまま使う（依存を足さない）。`npx npm@10 ci` が通ること
- [ ] **Step 4:** `CLAUDE.md` に「このゲームの遊びの決まり」の節を、上の 2〜5 と判定の決まった数値で足す。クレジット 3 行と、筆順データを共通素材に入れないこと（CC BY-SA の加工物を、使わないゲームに配らないため）を書く

### Task 3: 筆順データ（`scripts/build-strokes.mjs`・`src/game/strokes.json`・`src/game/strokes.ts`）

**Interfaces（Task 4・5・6 が使う）:**

```ts
export type Point = { x: number; y: number }; // KanjiVG の枠（0〜109）の座標
export type Stroke = { points: Point[] }; // 折れ線。書き順の 1 画
export type KanaStrokes = { id: string; strokes: Stroke[] }; // id は KanjiVG の id（例 'kvg:03044'）
export const BOX = 109;
export type StrokeData = { source: { commit: string; license: string }; kana: Record<string, KanaStrokes> }; // キーは 1 字（'い'）
export function parseStrokes(data: unknown): StrokeData; // 形が違えば、どの項目かを示して投げる
export function strokeLength(stroke: Stroke): number;
```

- [ ] **Step 1: 失敗するテストを書く**（`strokes.test.ts`・`build-strokes.test.mjs`）:
  - `parses the real strokes.json`: 16 字が入り、画数が上の下調べと同じ（て 1・い 2・ぶ 6 …）、すべての点が枠（0〜109）の中
  - `rejects a broken file naming the item`（`kana.い.strokes[0].points[3]` のように）
  - build: 小さな SVG（`M` と `c` だけ）から、始点・終点が元のパスと一致し、点の間が 2 単位以下の折れ線ができる。`M` と `c` 以外のコマンドは、字と画を名指しして止める
- [ ] **Step 2:** 失敗を確かめる。**Step 3:** 実装する（`gh api` で 16 字を取るコマンドは README に書く。スクリプトはネットワークを使わない）。**Step 4:** 通ることを確かめる
- [ ] **Step 5:** `strokes.json` を作る（元のコミット `9b39713b8901dbd8ac7fc69d27935168e3e44553`）。コミット（`feat: もじなぞりの筆順データを取り込む`）

### Task 4: 判定（`src/game/judge.ts`）

**Interfaces:**

```ts
export type Judge = { ok: true } | { ok: false; reason: 'start' | 'off' | 'short' | 'reverse' | 'tooFew' };
export const START_RADIUS = 16; // 4 の (a)
export const TOLERANCE = 14; // 4 の (b)
export const COVER = 0.7; // 4 の (c)
export const SHORT_STROKE = 24; // これ未満の画は (a)(b) と「終わりが始まりから離れていない」だけを見る
/** trace は指の跡（KanjiVG の枠の座標）。stroke はお手本の 1 画 */
export function judgeStroke(trace: Point[], stroke: Stroke): Judge;
```

- [ ] **Step 1: 失敗するテストを書く**（実物の `strokes.json`。手書きに見立てて、お手本の点を ±5 単位ずらし、10 回ずつ。乱数は種から）:
  - `accepts a shaky trace of every stroke of every kana`（16 字・全画・±5 のぶれ）
  - `accepts a trace started a little before the start and ending a little short`
  - `rejects a trace shifted 25 units away`（`off`）、`rejects a reversed trace`（`reverse`）、`rejects a trace that covers only half`（`short`）、`rejects a trace that starts far from the start`（`start`）、`rejects a single point`（`tooFew`）
  - `accepts a small tap near the dakuten and the handakuten`（短い画。半濁点の円は、円をなぞっても、ちょんと触れても通る）
- [ ] **Step 2:** 失敗を確かめる。**Step 3:** 実装する。**Step 4:** 通ることを確かめる。決めた値を `CLAUDE.md` に書き、コミット（`feat: もじなぞりの判定を作る`）

### Task 5: 問題（`src/game/questions.ts`）

**Interfaces:** `export type Question = { item: Item; kana: string; strokes: Stroke[] }`、`export function buildQuestions(file: ItemsFile, data: StrokeData, random?: () => number): Question[]`（`ROUND_SIZE` 問。字が重ならない。1 字に複数の絵があれば、その中から 1 つ）。`export function firstKana(item: Item): string`（NFC の 1 字。結合文字が入っていれば投げる）。

- [ ] **Step 1: 失敗するテストを書く**（実物の `items.json`・`strokes.json`。乱数は 200 通り）:
  - `makes 5 questions with 5 different kana`、`every question's item starts with its kana`
  - `can use every one of the 16 kana over many rounds`、`picks different pictures for kana that have several`（い・と・に）
  - `throws an error naming the item whose first kana has no strokes`
  - `throws an error for a decomposed kana`（`'ば'`）
- [ ] **Step 2〜4:** 失敗 → 実装 → 通る。コミット（`feat: もじなぞりの問題を作る`）

### Task 6: 遊び（`src/game/game.ts`・`src/game/credits.ts`・`public/credits.html`・`src/style.css`）

**Interfaces:** `startGame(root, deps)`（`GameDeps` は word-picture-match と同じ: `file`・`strokes`・`audio`・`onExit`・`random?`）。クレジットは `creditLines(base)`（3 行）。声は `assetUrl('voice/trace.wav')`・`assetUrl('voice/kana-<コード>.wav')`・`assetUrl('voice/<id>.wav')`。

- [ ] **Step 1: 失敗するテストを書く**（`game.test.ts`。ポインターの跡は、`pointerdown`・`pointermove`・`pointerup` を、枠の座標から作って送る。見本は word-picture-match の `game.test.ts`）:
  - 場面: 絵 1 つ・字の枠・今の画の書き始めの印と番号 1・⏏・？・🔊・5 つの点が出る。「なぞってね」が 1 回鳴る
  - お手本をなぞる（正しい跡）→ 画が濃くなり、次の画の印に移る。最後の画で、字の読み上げ → 絵のはね → 名前の順に鳴り、点が 1 つ灯る。待ってから次の問題
  - 外れた跡（ずれ・逆向き・短い）→ 画は進まず、跡が消え、印が揺れる。不正解の音は鳴らさない
  - 今の画でない場所を触る・2 本目の指 → 何も起きない
  - 二重の反応が無い: 最後の画を離した直後の連打・2 本目の指で、読み上げを 1 回だけ鳴らす。次の問題への切り替えは 1 回
  - 5 問のあとは `showRoundEnd`。「つづける」で新しい 5 問（字が替わる）。「やめる」で `onExit` を 1 回
  - ⏏ の長押しで終えたら、声の途中でも、待ちの間でも、次の問題へ進まない
  - 声や音が読み込めなくても止まらない。画面に失敗の字は出さない
  - クレジットが 3 行で、3 行目が `credits.html` へのリンク
- [ ] **Step 2:** 失敗を確かめる
- [ ] **Step 3:** `game.ts`・`credits.ts`・`credits.html`・`style.css` を書く（上の 2〜5・8。`credits.html` は animal-voice-quiz の形に、KanjiVG の帰属表示（作者・サイトの URL・CC BY-SA 3.0 へのリンク）と、加工の内容（折れ線に変換）を書く）。SVG の跡は、ポインターの座標を枠の座標（109）に変える関数を 1 つ持ち、画面の大きさを `getBoundingClientRect` から取る
- [ ] **Step 4:** `npx vitest run && npx biome check . && npm run build`
- [ ] **Step 5: 見た目の確認。** 横向きのスマホ（640×360）・PC（1280×720）・縦向き（390×780）で、問題の画面・途中まで・できあがりを、実ブラウザで確かめる。実際の指に見立てて、実ブラウザで 16 字を最後までなぞれるか確かめる（playwright で、お手本の点を ±5 ずらして）。**16 字すべての「お手本・番号・書き始めの印」の一覧**を作り、画像を Artifact のページで依頼者に見せ、承認をもらってから PR にする
- [ ] **Step 6:** コミット（`feat: もじなぞりの遊びを作る`）

### Task 7: 公開まで

- [ ] **Step 1: 最初の PR（→ `main`）。** 依頼者がマージする（保護ルールが無いので、マージで本番に出る）。本番の deploy の成功を確かめる
- [ ] **Step 2: ankardo のカタログ登録の PR。** `site/content/games/moji-trace.json`（上の 1）・`site/public/_redirects`・スクリーンショット `/screenshots/moji-trace/01.png`（1280×720、300KB 以内）。`site` の `npx vitest run` が通ること
- [ ] **Step 3: `develop` を作り、プレビューを確かめる。** プレビューが Access の後ろにあることは、依頼者が確かめる。personal-work-hub のリンク集に足す PR（`src/links.ts`・`test/links.test.ts`・`README.md` の本数。slug の昇順）
- [ ] **Step 4: 進捗を直す。** ankardo の `HANDOVER.md` の `## 進捗`（段階は「実装（8 本中 7 本）」）と、`moji-trace` の `HANDOVER.md` を、PR を作らず main へ直接 push する

## 依頼者の手作業

| 順 | 作業 |
|---|---|
| 1 | この計画の承認（上の 8 つ。特に 4 の判定の考え方と、7 の KanjiVG の扱い） |
| 2 | 字の読み方（Task 1 の Step 2）を、試聴ページで選ぶ |
| 3 | ankardo の声の PR のマージ |
| 4 | GitHub にリポジトリを作る／Cloudflare の秘密の値を入れる |
| 5 | 見た目の承認（Task 6 の Step 5）と、ゲームの最初の PR（→ `main`）のマージ |
| 6 | カタログ登録・personal-work-hub のリンクの PR のマージ。本番とプレビューの受付の確認 |

## 自己点検

- 設計書 6 章 9 番の要素（最初の 1 字・お手本の薄い字・書き順の番号と書き始めの印・1 画ずつ書き順どおり・ゆるめの判定・正解で字を読み上げ絵と名前を出す・KanjiVG のクレジット・濁点も 1 画ずつ）は、2〜5 と Task 3〜6 が受け持つ。「半濁音（ぱ）」は設計書に無かったので、下調べに書いて、同じ扱いにした
- 型の名前は Task 3 の Interfaces と Task 4〜6 で同じ（`Point`・`Stroke`・`StrokeData`・`judgeStroke`・`buildQuestions`・`Question`）
- 設計書にない決め（判定の数値・短い画の扱い・外れたときの動き・字が重ならない選び方・声の置き場と名前の付け方・筆順データの置き場）は、上の 3・4・6・7 に出した
