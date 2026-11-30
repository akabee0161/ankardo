# 知育ゲーム 4 本目「なかまさがし」`nakama-match` 小さな計画

> **実装する人へ:** 実装は `superpowers:executing-plans`（ネイティブ）か `superpowers:subagent-driven-development`。手順は `- [ ]` を上から順に進める。

**Goal:** お手本の絵を 1 つ出し、4 枚の絵から「おなじ なかま」を選ぶゲームを作って公開する。最初はお手本と同じ絵を選ぶ問題、慣れたら同じ種類の別の絵を選ぶ問題にする。

**Architecture:** ひな形（`templates/chiiku-game/`）をそのまま使い、遊びは `src/game/` だけに書く（見本は which-one-of-four）。共通部分（`src/common/`）には何も足さない。新しく要るのは、決まり文句 1 つの声（ankardo の `shared-assets/` に足す）だけ。

**Tech Stack:** Vite + TypeScript + vitest + biome（ひな形のまま）。声は VOICEVOX（話者 ID 3、ずんだもん）。

**Spec:** `docs/superpowers/specs/2026-11-24-chiiku-games-design.md` の 6 章 7 番（なかまさがし）と 3.6 章。1 本ごとの流れは `docs/superpowers/plans/2026-11-26-chiiku-games-step3-template.md` の「残りの 8 本」。見本は `which-one-of-two`・`which-one-of-four`・`animal-voice-quiz` の `src/game/` と `CLAUDE.md`。

## Global Constraints

- 種類は 21（どうぶつ 6・むし 3・みずのいきもの 3・やさい 4・たべもの 5）。種類キーは `animal`・`insect`・`sea`・`vegetable`・`food`（`sea` は「みずのいきもの」。設計書の `fish`・「うみ」は読み替える）。**一覧は `items.json` が正**で、ゲームに書き写さない
- 「やさい」と「たべもの（その他）」を見分けさせる問題は作らない（2〜4 歳には境目が分かりにくい）
- 鳴き声は使わない。`copy-assets.sh chiiku <フォルダ> --no-cry`。クレジットは `VOICEVOX:ずんだもん` の 1 行だけ（`creditLines` は文字列 1 つ。詳細クレジットのページは持たない）
- 1 回 5 問（`ROUND_SIZE`）。記録は残さない（`localStorage` も使わない）。字を出すのは題・クレジット・「？」の説明だけ
- 知育ゲームの決まり（`CLAUDE.md` の「守ること」: はじめるのタッチの中で `audio.unlock()`・⏏ は長押し 1.5 秒・`attachActivate`・消音スイッチを無視しない）を、which-one-of-four から引き継ぐ

## 依頼者に確かめること（承認のときに）

下は、私が決めた案。違えば、承認のときに直す。

1. **題など**: 画面の題とカタログの題は `なかまさがし`（設計書の名前）、slug は `nakama-match`。`ageRange` は `3歳〜`、`difficulty` は `ふつう`、`devices` は `["pc", "mobile-landscape"]`（1〜3 本目と同じ）
2. **4 枚の選び方**: 21 種類を 4 つの「なかま」に分ける。どうぶつ・むし・みずのいきもの・たべもの（**やさいと、その他のたべものを 1 つにまとめる**）。4 枚には、4 つのなかまから**必ず 1 枚ずつ**入れる。これで、やさいとたべものが同じ 4 枚に並ぶことがなく、「見分けさせない」を守れる。代わりに、4 枚の顔ぶれの型が毎回同じ（絵は毎回変わる）になる
3. **問題の 2 種類**:
   - **おなじ絵の問題**: お手本と同じ絵が 4 枚の中に 1 枚あり、それが答え。ほかの 3 枚は、お手本と別のなかま
   - **なかまの問題**: お手本と同じ種類（`category`。やさいなら、やさいだけ）の**別の絵**が答え。お手本そのものは 4 枚に出さない。たとえば、お手本がトマトなら、答えはにんじん・なす・とうもろこしのどれか
4. **切り替え**: 「はじめる」から遊んでいる間に、**正解した数が 3 になるまでは、おなじ絵の問題**。4 つ目の正解からは、なかまの問題。1 回目の 5 問は「おなじ絵 3 問 → なかま 2 問」、「つづける」で遊ぶ 2 回目からは全部なかまの問題。間違いは数えない（正解しないと進まないので、実質は「3 問目まで」）。⏏ かやめるでタイトル画面に戻ると最初に戻る。記録は残さない。3 という数が違えば直す
5. **声**: 新しい声は 1 つだけ、「おなじ なかまは どれ？」（`voice/nakama.wav`）。問題が出るたびに自動で 1 回鳴らし、🔊 で聞き直せる（2〜4 本目と同じ）。**どちらの問題でも同じ声**。声のアクセントは、試聴のページで聞いて直す
6. **正解のとき**: 絵がはね、点が灯り、正解の音 → 既にある `ok-<答えの ID>.wav`（「そう、にんじん！」）。なかまの問題でも答えの絵の名前を言う（「そう、やさい！」の声は作らない。作るなら、5 つのなかまの名前と「そう、〇〇！」の声がさらに要る）
7. **見た目**: 横向きのスマホ・PC では、上の段にお手本（4 枚より少し小さい正方形で、色の違う枠を付けて「選ぶ絵」でないと分かるようにする）。左に 🔊。その下の段に 4 枚を横 1 列。縦向きは、お手本の下に 2×2。お手本はタッチしても何も起きない。**実際の見た目は、最初の PR を出す前に画像で見せて確かめる**

## 共通部分に足すもの

なし（ひな形の PR は出さない）。ISSUES.md の 5（`activate.ts` の `pointerId`）・6（`engines.node`）は、ひな形を次に直すときにまとめて入れる（今回はひな形を直さない）。

## 取りこぼしやすい入力（レビューで見る）

1. **やさいとたべものの混在**: 4 枚の中に、`vegetable` と `food` が両方入らない（200 通りの乱数で）
2. **お手本が 4 枚に出てしまう**: なかまの問題で、お手本と同じ絵が 4 枚に出ると、答えが 2 つになる。おなじ絵の問題で、お手本と同じ絵が 2 枚出ても同じ
3. **切り替えの数え違い**: 「つづける」で 2 回目に入ったとき、また「おなじ絵」から始めない。⏏・やめるで戻ったあと、はじめ直したら最初から。間違いで切り替わらない
4. **絵の少ない種類**: みずのいきもの（3 枚）は、お手本 1 枚に対し、答えの候補が 2 枚しかない。5 問の答えが重ならない組を取り直しで探し、それでも作れない偏った一覧のときは、何が足りないかを示す Error を投げる
5. **画面の小ささ**: 高さ約 360px の横向きで、お手本と 4 枚の短い辺が 100px 以上（お手本が 4 枚を押しのけない）

## 手順（1 本ごとの流れに沿う）

### Task 1: 決まり文句の声（ankardo → main の PR）

**Files:** `shared-assets/tools/phrases.json`・`shared-assets/chiiku/voice/nakama.wav`・`shared-assets/chiiku/voice/manifest.json`（`voice.py` が書く）・`shared-assets/tools/tests/test_voice.py`・`README.md`（「共通素材」の表の `voice/again.wav` の並びに `voice/nakama.wav` を足す）

- [ ] **Step 1: 失敗するテストを書く。** `test_voice.py` に、`phrases.json` を読むと、`single` に `nakama` があり、ファイルの名前 `nakama` が作られる、という確認を足す（今ある `again` の確認に倣う）。`python -m pytest shared-assets/tools/tests/test_voice.py -q` が、足したテストで落ちること
- [ ] **Step 2: 文を足す。** `phrases.json` の `single` に `"nakama": "おなじ なかまは どれ？"`。`contour.nakama` は、`contour.ask` の写し（最後のアクセント句「どれ？」の高さと上がり。ほかの「〇〇は どれ？」と語尾をそろえる）から始める。テストが通ること
- [ ] **Step 3: 声を作る。** Engine を `~/opt/voicevox_engine/run --host 127.0.0.1` で起動し、`python shared-assets/tools/voice.py --speaker 3`。**`nakama.wav` 以外は作り直されない**ことを `git status shared-assets/chiiku/voice` で確かめる（Engine の版が違うと全部作り直す。そのときは止めて、依頼者に伝える）
- [ ] **Step 4: 試聴のページ（Artifact）で確かめる。** 「おなじ なかまは どれ？」の wav を data URI で埋め込み、再生ボタンを並べる。Read・Markdown の画像では見せない。「おなじ」「なかま」の区切りとアクセント、語尾の上がりを聞いてもらう。不自然なら、`contour.nakama`（アクセント句ごとの高さ）か `text.nakama`（Engine の読み誤りの書き直し。この Engine の `kana` はアクセント句が割れるので使わない）を直し、直した声だけ並べたページをもう一度見せる。**依頼者が「よい」と言うまで、コミットしない**
- [ ] **Step 5: README を直し、コミット。** ankardo の main から切った `feat/nakama-voice` で、`feat: 決まり文句「おなじ なかまは どれ？」の声を足す`。PR は main 向け。マージは依頼者

### Task 2: リポジトリを作って写す

- [ ] **Step 1:** 依頼者が GitHub に空の `nakama-match` を作る（Claude が `gh repo create` で作ってよいかは、そのとき聞く）。`scripts/setup-game-secrets.sh` で Cloudflare の秘密の値を入れる
- [ ] **Step 2:** Task 1 の PR がマージされた main で、`./scripts/copy-template.sh chiiku-game nakama-match 'なかまさがし' <フォルダ>` → `./scripts/copy-assets.sh chiiku <フォルダ> --no-cry`。`public/chiiku/voice/nakama.wav` があることを確かめる
- [ ] **Step 3:** `src/main.ts` の `title` を `なかまさがし`、`CREDITS` は `['VOICEVOX:ずんだもん']` のまま。`package-lock.json` は、CI と同じ npm 10 で、`node_modules` の無い場所で作る（`npx npm@10 install --package-lock-only`）。`npx npm@10 ci` が通り、全パッケージに `integrity` があること
- [ ] **Step 4:** `CLAUDE.md` を、animal-voice-quiz の `CLAUDE.md` を元に、「このゲームの遊びの決まり」の節だけ入れ替える（上の 2〜6）。鳴き声・詳細クレジットページの記述は消す。`--no-cry` を付けたこと・クレジットが 1 行であることを書く

### Task 3: 問題を作る（`src/game/families.ts`・`questions.ts`）

**Interfaces（Task 4 が使う）:**

```ts
// families.ts
export const FAMILIES: readonly (readonly string[])[]; // [['animal'], ['insect'], ['sea'], ['vegetable', 'food']]
export function checkFamilies(file: ItemsFile, families?: readonly (readonly string[])[]): void;

// questions.ts
export const CHOICES = 4;
export const PICTURE_QUESTIONS = 3; // 1 回遊ぶ間、最初にこの数だけ正解するまでは、おなじ絵の問題
export type QuestionKind = 'picture' | 'kind';
export type Question = { kind: QuestionKind; sample: Item; answer: Item; choices: Item[] };
/** その回の最初の pictureCount 問（0〜ROUND_SIZE）がおなじ絵の問題、残りがなかまの問題。順番は混ぜない */
export function buildQuestions(
  file: ItemsFile,
  pictureCount: number,
  random?: () => number, // 既定は Math.random
  families?: readonly (readonly string[])[], // 既定は FAMILIES
): Question[];
/** それまでの正解の数から、その回のおなじ絵の問題の数（0〜ROUND_SIZE）を返す */
export function pictureCountFor(solvedBefore: number): number;
```

- [ ] **Step 1: 失敗するテストを書く**（`questions.test.ts`・`families.test.ts`。見本は which-one-of-four の `questions.test.ts`、実物の `public/chiiku/items.json` があればそれ、無ければ `test-helpers.ts` の 21 種類。乱数は 200 通り）。名前と確かめる中身:
  - `makes 5 questions of 4 pictures, one from each family`: 各問の `choices` は 4 枚で全部別。`FAMILIES` のどの組からも 1 枚ずつ。`answer` が `choices` に入る
  - `never puts a vegetable and a food in the same question`
  - `makes the first pictureCount questions picture questions`（`pictureCount` が 0・3・5 のとき。`kind` の並びが `picture`×n → `kind`×(5−n)）
  - `picture question: sample is the answer, and appears exactly once`
  - `kind question: the answer has the sample's category, is a different picture, and the sample is not in the choices`
  - `uses 5 different samples and 5 different answers`
  - `puts the answer in every position 0-3` と、`kind` ごとの位置の偏りが出ないこと
  - `pictureCountFor`: `0→3`・`1→2`・`3→0`・`4→0`・`10→0`（5 を超えない・負にならない）
  - `throws an error naming what is missing`: なかまが 4 つ未満／種類が 1 枚だけの `category`（なかまの問題を作るとき）／絵が 5 枚未満／`pictureCount` が 0〜5 でない。`checkFamilies` は、`items.json` に無いキー・2 か所に入ったキー・どのなかまにも入らない `category` のキーを示して投げる
- [ ] **Step 2:** 失敗を確かめる（`npx vitest run src/game/questions.test.ts src/game/families.test.ts`）
- [ ] **Step 3:** 実装する。取り直し（which-one-of-four の `MAX_TRIES`）で、答えを 5 問とも別にそろえる。既存のように、どの条件が足りないかを Error の文に入れる
- [ ] **Step 4:** 通ることを確かめる。コミット（`feat: なかまさがしの問題を作る`）

### Task 4: 遊び（`src/game/game.ts`・`src/style.css`）

**Interfaces:** `startGame(root: HTMLElement, deps: GameDeps): void`（`GameDeps` は which-one-of-four と同じ: `file`・`audio`・`onExit`・`random?`）。正解の数 `solvedTotal` は `startGame` の中だけに持つ（ゲームを出て入り直すと 0 に戻る）。`startRound()` が `buildQuestions(file, pictureCountFor(solvedTotal), random)` を呼ぶ。

- [ ] **Step 1: 失敗するテストを書く**（`game.test.ts`。見本は which-one-of-four の `game.test.ts` と `test-helpers.ts`）:
  - 間違い → その絵が揺れて残り、点は増えない・選び直せる／正解 → 点が 1 つ・`ok-<答え>.wav`・500ms 後に次へ 1 回だけ（連打で二重に進まない）／⏏ の長押しで次へ進まない
  - お手本の絵（`.sample img`）が出て、タッチしても何も起きない。問題が出るたびに `voice/nakama.wav` を 1 回鳴らし、🔊 で聞き直せる（正解を受け付けたあとは受け付けない）
  - **切り替え**: 正解 3 つまでは、お手本と同じ絵が 4 枚の中にあり、4 つ目からは、お手本と同じ絵が 4 枚に無く、答えは同じ種類。「つづける」を押した 2 回目は最初から全部なかまの問題。ゲームを出て入り直したら、またおなじ絵から。間違いを重ねても切り替わらない
  - 5 問のあと `showRoundEnd`
- [ ] **Step 2:** 失敗を確かめる
- [ ] **Step 3:** `game.ts` を which-one-of-four を元に書き、`style.css` にお手本の段（`.sample`。枠の色は `--accent` と別の色）を足す。素材の URL は `assetUrl('voice/nakama.wav')`・`assetUrl('voice/ok-<id>.wav')`・`assetUrl('img/<id>.webp')`。`audio.preload` に、その問題の声・絵を入れる
- [ ] **Step 4:** 通ること。`npx vitest run && npx biome check . && npm run build`
- [ ] **Step 5: 見た目の確認。** 高さ約 360px の横向き（640×360 など）と 1280×720、縦向きで、お手本と 4 枚が、はみ出さず、短い辺 100px 以上であること（Playwright のスクリーンショットで確かめる）。**画像を Artifact のページで依頼者に見せ、承認をもらってから PR にする**
- [ ] **Step 6:** コミット（`feat: なかまさがしの遊びを作る`）

### Task 5: 公開まで

- [ ] **Step 1: 最初の PR（→ `main`）。** 依頼者がマージする（保護ルールが無いので、マージで本番に出る）
- [ ] **Step 2: ankardo のカタログ登録の PR。** `site/content/games/nakama-match.json`（上の 1）・`site/public/_redirects`・スクリーンショット `/screenshots/nakama-match/01.png`（1280×720）
- [ ] **Step 3: `develop` を作り、プレビューを確かめる。** プレビューが Cloudflare Access の後ろにあることを確かめる（ログインしていなければログイン画面）。personal-work-hub のリンク集に足す PR
- [ ] **Step 4: 進捗を直す。** ankardo の `HANDOVER.md` の `## 進捗`（段階は「実装（8 本中 4 本）」）を、PR を作らず main へ直接 push する

## 依頼者の手作業

| 順 | 作業 |
|---|---|
| 1 | この計画の承認（上の 7 つ） |
| 2 | 決まり文句の声の試聴（Task 1 の Step 4。「よい」と言うまで繰り返す）と、ankardo の声の PR のマージ |
| 3 | GitHub にリポジトリを作る／Cloudflare の秘密の値を入れる |
| 4 | お手本の見た目の承認（Task 4 の Step 5）と、ゲームの最初の PR（→ `main`）のマージ |
| 5 | ankardo のカタログ登録・personal-work-hub のリンクの PR のマージ |

## 自己点検

- 設計書 6 章 7 番の要素（お手本 1 つ・4 つから選ぶ・おなじ絵から始める・慣れたら種類で選ぶ・野菜と食べ物は見分けさせない）は、2・3・4 と Task 3・4 が受け持つ。「声は 1 つ」（5）は Task 1
- 型の名前は Task 3 の Interfaces と Task 4 で同じ（`buildQuestions`・`pictureCountFor`・`Question.kind`）
