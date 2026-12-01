# 知育ゲーム 5 本目「もじとえ」`word-picture-match` 小さな計画

> **実装する人へ:** 実装は `superpowers:executing-plans`（ネイティブ）か `superpowers:subagent-driven-development`。手順は `- [ ]` を上から順に進める。

**Goal:** 絵を出して「これは なに？」と聞き、ひらがなの名前を 3 つから選ぶゲームを作って公開する。慣れたら、逆（字を見せて絵を選ぶ）も混ぜる。ひらがなを画面に出す最初のゲーム。

**Architecture:** ひな形（`templates/chiiku-game/`）をそのまま使い、遊びは `src/game/` だけに書く（見本は nakama-match）。共通部分（`src/common/`）には何も足さない。新しく要るのは、決まり文句 2 つの声（ankardo の `shared-assets/` に足す）だけ。

**Tech Stack:** Vite + TypeScript + vitest + biome（ひな形のまま）。声は VOICEVOX（話者 ID 3、ずんだもん）。

**Spec:** `docs/superpowers/specs/2026-11-24-chiiku-games-design.md` の 3.2 章（名前の書き方）と 6 章 8 番（もじとえ）。1 本ごとの流れは `docs/superpowers/plans/2026-11-26-chiiku-games-step3-template.md` の「残りの 8 本」。見本は nakama-match（ankardo のブランチ `docs/nakama-match-plan` の `2026-11-30-nakama-match.md` と、リポジトリの `src/game/`・`CLAUDE.md`）。

## Global Constraints

- 種類は 21（どうぶつ 6・むし 3・みずのいきもの 3・やさい 4・たべもの 5）。種類キーは `animal`・`insect`・`sea`・`vegetable`・`food`。**一覧は `items.json` が正**で、ゲームに書き写さない
- 字を出すゲームでは、名前を**すべてひらがな**で出す（「とまと」「ばなな」）。`items.json` の `kana` を使う。`label`・`reading` には、カタカナ（トマト・バナナ・パン・スパゲッティ）が混じるので、画面の字には使わない
- 鳴き声は使わない。`copy-assets.sh chiiku <フォルダ> --no-cry`。クレジットは `VOICEVOX:ずんだもん` の 1 行だけ（詳細クレジットのページは持たない）
- 1 回 5 問（`ROUND_SIZE`）。記録は残さない（`localStorage` も使わない）。字が読めない子ども向けの決まり（「字を出すのは、親のための題・クレジット・「？」の説明だけ」）は、このゲームだけ**例外**（問題の字を出す）。`CLAUDE.md` に、その旨を書く
- 知育ゲームの決まり（`CLAUDE.md` の「守ること」: はじめるのタッチの中で `audio.unlock()`・⏏ は長押し 1.5 秒・`attachActivate`・消音スイッチを無視しない）を、nakama-match から引き継ぐ

## 依頼者に確かめること（承認のときに）

下は、私が決めた案。違えば、承認のときに直す。

1. **題など**: 画面の題とカタログの題は `もじとえ`（設計書の名前）、slug は `word-picture-match`。`ageRange` は `4歳〜`、`difficulty` は `ふつう`、`devices` は `["pc", "mobile-landscape"]`（1〜4 本目と同じ）
2. **問題の 2 種類**:
   - **字を選ぶ問題**: 絵を 1 つ出し、「これは なに？」と聞く。ひらがなの名前 3 つから選ぶ
   - **絵を選ぶ問題**（逆）: ひらがなの名前を 1 つ出し、3 枚の絵から、その名前の絵を選ぶ
3. **3 つの選択肢の選び方**: 最初の字が違うものにする。最初の字を、濁点・半濁点を取って比べる（「ぶた」と「ふぐ」、「ばなな」と「ぱん」は、最初の字が見分けにくいので、同じ問題に出さない）。答えは 5 問とも別。同じ種類（どうぶつ同士など）に限らず、21 種類から選ぶ
4. **切り替え**: 「はじめる」から遊ぶ間に、**正解が 3 つになるまでは、字を選ぶ問題だけ**。4 つ目の正解からは、絵を選ぶ問題と字を選ぶ問題を**交互**に出す（4 つ目が絵を選ぶ問題）。1 回目の 5 問は「字 3 → 絵 1 → 字 1」、「つづける」の 2 回目は「絵 → 字 → 絵 → 字 → 絵」。間違いは数えない。タイトル画面に戻ると最初から。記録は残さない。3 という数は、違えば直す
5. **声（新しく 2 つ）**: 字を選ぶ問題は「これは なに？」、絵を選ぶ問題は「この もじは どれ？」。絵を選ぶ問題で、既にある「〇〇は どれ？」を使わないのは、答えの名前を声で言ってしまい、字を読む遊びでなくなるため。問題が出るたびに自動で 1 回鳴らし、🔊 で聞き直せる。声のアクセントは、試聴ページで聞いて直す
6. **選んだとき**:
   - **正解**: 絵（字）がはね、点が 1 つ灯り、正解の音 → 既にある「そう、〇〇！」（名前を読み上げる）。鳴り終わってから 500ms 後に次の問題
   - **間違い**: その字（絵）が少し揺れ、**選んだものの名前を読み上げてから**、やさしい音。消さない。点は変えない。すぐ選び直せる。設計書の「選ぶとその字を読み上げる」を、間違いの場合に当てはめたもの。正解のときは、「そう、〇〇！」が読み上げを兼ねる（二重に読まない）
7. **見た目**: 字を選ぶ問題は、**左に絵（大きな正方形）、右に字のボタンを縦に 3 つ**（「すぱげってぃ」など 6 文字を大きく出すため）。縦向きは、上に絵、下に字を縦に 3 つ。絵を選ぶ問題は、**上にお手本の字（枠付き）、下に絵を横 1 列で 3 枚**。字は太字の丸みのある書体（端末の標準）。実際の見た目は、最初の PR を出す前に画像で見せて確かめる

## 共通部分に足すもの

なし（ひな形の PR は出さない）。ISSUES.md の 5〜8 は、ひな形を次に直すときにまとめて入れる。

## 取りこぼしやすい入力（レビューで見る）

1. **カタカナが出る**: `label`・`reading` を字に使うと、トマト・バナナ・パン・スパゲッティが出る。画面の字は全部 `kana`（ひらがなだけ）
2. **最初の字の見分けにくさ**: 濁点・半濁点だけが違う字（ぶ／ふ、ば／ぱ）が、同じ 3 つに入らない
3. **長い名前**: 「すぱげってぃ」「とうもろこし」「てんとうむし」（6 文字）が、高さ約 360px の横向きでも、字のボタンからはみ出さず、折り返さない
4. **切り替えの数え違い**: 交互が、「つづける」をまたいで続く。はじめ直し（タイトル画面に戻る）で最初から。間違いで進まない
5. **答えを声で言ってしまう**: 絵を選ぶ問題で、問題が出たときに鳴る声に、答えの名前の声（`<id>.wav`・`ask-<id>.wav`・`ok-<id>.wav`）が入らない

## 手順（1 本ごとの流れに沿う）

### Task 1: 決まり文句の声 2 つ（ankardo → main の PR）

**Files:** `shared-assets/tools/phrases.json`・`shared-assets/chiiku/voice/kore.wav`・`moji.wav`・`manifest.json`（`voice.py` が書く）・`shared-assets/tools/tests/test_voice.py`・`README.md`（「共通素材」の表の `voice/nakama.wav` の並びに足す）

- [ ] **Step 1: 失敗するテストを書く。** `test_voice.py` の `test_real_phrases_make_the_nakama_phrase_with_the_ask_ending` に倣い、実物の `phrases.json` から `kore`（「これは なに？」）と `moji`（「この もじは どれ？」）が作られ、`contour` が `ask` と同じことを確かめる。`illust-asset-forge/.venv/bin/pytest shared-assets/tools/tests/test_voice.py -q` が、足したテストで落ちること
- [ ] **Step 2: 文を足す。** `phrases.json` の `single` に `"kore": "これは なに？"`・`"moji": "この もじは どれ？"`。`contour.kore`・`contour.moji` は `contour.ask` の写し。テストが通ること
- [ ] **Step 3: 声を作る。** Engine を `~/opt/voicevox_engine/run --host 127.0.0.1` で起動し、`python3 shared-assets/tools/voice.py --speaker 3`。**`kore.wav`・`moji.wav` 以外は作り直されない**ことを `git status shared-assets/chiiku/voice` で確かめる
- [ ] **Step 4: 試聴のページ（Artifact）で確かめる。** 2 つの wav を data URI で埋め込み、再生ボタンを並べる（参考に、承認済みの「いぬは どれ？」と、「おなじ なかまは どれ？」も並べる）。Read・Markdown の画像では見せない。不自然なら、`contour`（アクセント句ごとの高さ）か `text`（Engine の読み誤りの書き直し）を直し、直した声だけ並べたページをもう一度見せる。**依頼者が「よい」と言うまで、コミットしない**
- [ ] **Step 5: README を直し、コミット。** main から切った `feat/moji-voice` で、`feat: 決まり文句「これは なに？」「この もじは どれ？」の声を足す`。PR は main 向け。マージは依頼者

### Task 2: リポジトリを作って写す

- [ ] **Step 1:** 依頼者が GitHub に空の `word-picture-match` を作る（Claude が `gh repo create` で作ってよいかは、そのとき聞く）。`scripts/setup-game-secrets.sh` で Cloudflare の秘密の値を入れる
- [ ] **Step 2:** Task 1 の PR がマージされた main で、`./scripts/copy-template.sh chiiku-game word-picture-match 'もじとえ' <フォルダ>` → `./scripts/copy-assets.sh chiiku <フォルダ> --no-cry`。`public/chiiku/voice/kore.wav`・`moji.wav` があることを確かめる。空リポジトリに `main` が無いときは、空コミットで作ってから作業ブランチを切る（`.claude/skills/new-game/SKILL.md`）
- [ ] **Step 3:** `package-lock.json` はひな形のものをそのまま使う（依存を足さない）。`npx npm@10 ci` が通ること
- [ ] **Step 4:** `CLAUDE.md` の「このゲームの遊びの決まり」の節を、nakama-match の `CLAUDE.md` を元に、上の 2〜6 に入れ替える。字を出す例外・`kana` を使うこと・`--no-cry`・クレジットが 1 行であることを書く

### Task 3: 問題を作る（`src/game/hiragana.ts`・`questions.ts`）

**Interfaces（Task 4 が使う）:**

```ts
// hiragana.ts
/** 最初の字を、濁点・半濁点を取って返す（ぶ→ふ、ぱ→は）。ひらがな以外が最初に来たら Error */
export function startKey(kana: string): string;
/** kana がひらがな（と長音「ー」）だけでない絵があれば、その id を示す Error を投げる */
export function checkKana(file: ItemsFile): void;

// questions.ts
export const CHOICES = 3;
export const WORD_QUESTIONS = 3; // 1 回遊ぶ間、この数だけ正解するまでは、字を選ぶ問題だけ
export type QuestionKind = 'word' | 'picture'; // word: 絵を見て字を選ぶ。picture: 字を見て絵を選ぶ
export type Question = { kind: QuestionKind; answer: Item; choices: Item[] }; // choices は answer を含む CHOICES 個。並びは混ぜてある
/** それまでの正解の数 n から、その問題の種類。n < WORD_QUESTIONS は 'word'。以降は 'picture' から交互 */
export function kindFor(solved: number): QuestionKind;
/** solvedBefore 個正解したあとの 1 回分（ROUND_SIZE 問）。i 問目の種類は kindFor(solvedBefore + i) */
export function buildQuestions(file: ItemsFile, solvedBefore: number, random?: () => number): Question[];
```

- [ ] **Step 1: 失敗するテストを書く**（`hiragana.test.ts`・`questions.test.ts`。見本は nakama-match の `questions.test.ts`。実物の `public/chiiku/items.json` があればそれ、無ければ `test-helpers.ts`。乱数は 200 通り）。名前と確かめる中身:
  - `startKey`: `ぶ→ふ`・`ぱ→は`・`き→き`・`ぞ→そ`。ひらがな以外（`ト`・英字・空）は Error
  - `checkKana`: 実物の 21 個が通る。`kana` に カタカナが混じる絵は、その id を示す Error
  - `kindFor`: `0〜2→word`・`3→picture`・`4→word`・`5→picture`
  - `makes 5 questions of 3 choices, one of them the answer`: 3 つとも別の絵
  - `the 3 choices have different start keys`（濁点を取った最初の字が違う。`ぶた`と`ふぐ`、`ばなな`と`ぱん`が同じ問題に出ない）
  - `uses 5 different answers`
  - `follows kindFor(solvedBefore + i)`（`solvedBefore` が 0・1・3・4・10 のとき。種類の並びが `kindFor` と一致）
  - `puts the answer in every position 0-2` を、種類ごとに
  - `throws an error naming what is missing`: 最初の字（濁点を取って）の違う絵が 3 種類未満／絵が 5 個未満／`solvedBefore` が負・整数でない
- [ ] **Step 2:** 失敗を確かめる（`npx vitest run src/game/questions.test.ts src/game/hiragana.test.ts`）
- [ ] **Step 3:** 実装する。取り直し（nakama-match の `MAX_TRIES`）で、答えを 5 問とも別にそろえる。足りないときは、何が足りないかを Error の文に入れる
- [ ] **Step 4:** 通ることを確かめる。コミット（`feat: もじとえの問題を作る`）

### Task 4: 遊び（`src/game/game.ts`・`src/style.css`）

**Interfaces:** `startGame(root: HTMLElement, deps: GameDeps): void`（`GameDeps` は nakama-match と同じ: `file`・`audio`・`onExit`・`random?`）。正解の数 `solvedTotal` は `startGame` の中だけに持つ。`startRound()` が `buildQuestions(file, solvedTotal, random)` を呼ぶ。声は `assetUrl('voice/kore.wav')`（字を選ぶ問題）・`assetUrl('voice/moji.wav')`（絵を選ぶ問題）。選んだ名前の読み上げは `voice/<id>.wav`、正解は `playCorrect(audio, assetUrl('voice/ok-<id>.wav'))`。間違いの「名前 → やさしい音」は、`audio.playToEnd(name)` のあとに `playWrong(audio)`（共通部分は直さない）

- [ ] **Step 1: 失敗するテストを書く**（`game.test.ts`。見本は nakama-match の `game.test.ts`）:
  - 字を選ぶ問題: 絵と、ひらがな 3 つのボタン（字は `kana`。カタカナが 1 つも出ない）。🔊・点 5 つ・⏏・？。問題が出たとき `voice/kore.wav` を 1 回鳴らす
  - 絵を選ぶ問題: お手本の字（押せない）と、絵 3 枚。問題が出たとき `voice/moji.wav` だけを鳴らし、答えの名前の声（`<id>.wav`・`ask-<id>.wav`・`ok-<id>.wav`）は、選ぶまで 1 つも鳴らさない
  - 正解 → はねる・点が 1 つ・「正解の音 → `ok-<id>.wav`」・500ms 後に次へ 1 回だけ（連打で二重に進まない）
  - 間違い → 揺れて残る・選んだ名前（`<id>.wav`）を読み上げてから `sfx/wrong.wav`・点は増えない・選び直せる
  - 切り替え: 正解 3 つまでは字を選ぶ問題。4 つ目は絵を選ぶ問題、5 つ目は字を選ぶ問題。「つづける」の 2 回目は絵・字・絵・字・絵。やめて入り直したら、また最初から。間違いを重ねても切り替わらない
  - ⏏ の長押しで次へ進まない・声や音が読み込めなくても止まらない（nakama-match と同じ）
- [ ] **Step 2:** 失敗を確かめる
- [ ] **Step 3:** `game.ts`・`style.css` を書く（上の 7）。字のボタンは、字の数に合わせて大きさを決める（6 文字が、横向き 640×360 でもはみ出さず、折り返さない）。字は `font-weight: 700`、字の間に少し余白（`letter-spacing`）
- [ ] **Step 4:** `npx vitest run && npx biome check . && npm run build`
- [ ] **Step 5: 見た目の確認。** 横向きのスマホ（640×360）・PC（1280×720）・縦向き（390×780）で、字を選ぶ問題と絵を選ぶ問題の両方を、実ブラウザで確かめる。字が読める大きさか、長い名前（すぱげってぃ・とうもろこし・てんとうむし）がはみ出さないか。**画像を Artifact のページで依頼者に見せ、承認をもらってから PR にする**。（サーバーの画面の書体は IPA ゴシックで、端末の書体と違う。端末では、字の太さ・大きさの見え方が変わる）
- [ ] **Step 6:** コミット（`feat: もじとえの遊びを作る`）

### Task 5: 公開まで

- [ ] **Step 1: 最初の PR（→ `main`）。** 依頼者がマージする（保護ルールが無いので、マージで本番に出る）。本番の deploy の成功を確かめる
- [ ] **Step 2: ankardo のカタログ登録の PR。** `site/content/games/word-picture-match.json`（上の 1）・`site/public/_redirects`・スクリーンショット `/screenshots/word-picture-match/01.png`（1280×720、300KB 以内）。`site` の `npx vitest run` が通ること
- [ ] **Step 3: `develop` を作り、プレビューを確かめる。** プレビューが Access の後ろにあることは、依頼者が確かめる。personal-work-hub のリンク集に足す PR（`src/links.ts`・`test/links.test.ts`。slug の昇順）
- [ ] **Step 4: 進捗を直す。** ankardo の `HANDOVER.md` の `## 進捗`（段階は「実装（8 本中 5 本）」）を、PR を作らず main へ直接 push する

## 依頼者の手作業

| 順 | 作業 |
|---|---|
| 1 | この計画の承認（上の 7 つ） |
| 2 | 決まり文句の声 2 つの試聴（Task 1 の Step 4。「よい」と言うまで繰り返す）と、ankardo の声の PR のマージ |
| 3 | GitHub にリポジトリを作る／Cloudflare の秘密の値を入れる |
| 4 | 見た目の承認（Task 4 の Step 5）と、ゲームの最初の PR（→ `main`）のマージ |
| 5 | カタログ登録・personal-work-hub のリンクの PR のマージ。本番とプレビューの受付の確認 |

## 自己点検

- 設計書 6 章 8 番の要素（絵を出して「これは なに？」・ひらがな 3 択・最初の字が違う候補・選ぶと読み上げ・慣れたら逆の問題を混ぜる）は、2〜6 と Task 3・4 が受け持つ。3.2 章（ひらがなで出す）は、`kana` を使う Global Constraints と取りこぼしやすい入力の 1
- 型の名前は Task 3 の Interfaces と Task 4 で同じ（`buildQuestions`・`kindFor`・`Question.kind`・`startKey`・`checkKana`）
- 設計書にない決め（候補の最初の字の濁点の扱い・間違いのときの読み上げ・逆の問題を出す順・絵を選ぶ問題の声）は、上の 3〜6 に出した
