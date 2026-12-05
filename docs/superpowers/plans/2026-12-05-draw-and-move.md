# 知育ゲーム 8 本目「うごくおえかき・ぬりえ」`draw-and-move` 小さな計画

> **実装する人へ:** 実装は `superpowers:executing-plans`（ネイティブ）か `superpowers:subagent-driven-development`。手順は `- [ ]` を上から順に進める。

**Goal:** 1 つのゲームに「おえかき」と「ぬりえ」を入れる。最初の画面で絵のボタンからどちらかを選ぶ。指で描いた・塗った絵を「✓」で、ものの形に切り抜き、場面（うみ・そら・のはら）の中で動かす。描いた絵は場面にたまり、保存はしない。

**Architecture:** ひな形（`templates/chiiku-game/`）の上に、遊びを `src/game/` だけに書く。共通部分（`src/common/`）には何も足さない。**Phaser は使わない**（紙は Canvas 2D、動きは `requestAnimationFrame` と `transform`。理由は下の 3）。紙の切り抜きと動きの計算は、画面に依らない純粋な関数（`mask.ts`・`motion.ts`・`stage.ts`）にして、`vitest` で確かめる。

**Tech Stack:** Vite + TypeScript + vitest + biome（ひな形のまま。依存は足さない）。線画は、既存の絵から自動で作る（Python・Pillow のみ）。自動で作れない 5 種類だけ、illust-asset-forge（Modal の T4）で新しく生成する。声は VOICEVOX（話者 ID 3、ずんだもん）。

**Spec:** `docs/superpowers/specs/2026-11-24-chiiku-games-design.md` の 6 章 4 番（うごくおえかき・ぬりえ）と 3.1 章（素材）。1 本ごとの流れは `docs/superpowers/plans/2026-11-26-chiiku-games-step3-template.md`。

## Global Constraints

- 種類は 21（どうぶつ 6・むし 3・みずのいきもの 3・やさい 4・たべもの 5）。**ぬりえの線画は 21 種類**（設計書の「20 種類」は 21 に読み替える）。一覧は `items.json` が正で、ゲーム側に書き写さない
- 鳴き声は使わない。`copy-assets.sh chiiku <フォルダ> --no-cry`。クレジットは `VOICEVOX:ずんだもん` の 1 行だけ
- **自由遊び**。5 問の区切り（`showRoundEnd`・点の並び）は使わない。時間制限・ゲームオーバー・点数を付けない。**描いた絵は保存しない**（`localStorage` も使わない）
- 字を出さない（題・クレジット・「？」の説明以外）。指示は声と絵だけ。ボタンは絵だけ
- 知育ゲームの決まり（`CLAUDE.md` の「守ること」: はじめるのタッチの中で `audio.unlock()`・⏏ は長押し 1.5 秒・`attachActivate`・消音スイッチを無視しない）を、nakama-match の `CLAUDE.md` から写して守る
- 絵の生成の前に、枚数と見込みの金額を依頼者に伝え、了承をもらう（`README.md` の「共通素材」）

## 依頼者に確かめること（承認のときに）

下は、私が決めた案。違えば、承認のときに直す。**1〜4 は、会話で依頼者が承認済み**（12-05）。

1. **線画は既存の絵から作る**（承認済み）。`dog`・`cat`・`cow`・`pig`・`chicken`・`elephant`・`ladybug`・`goldfish`・`pufferfish`・`dolphin`・`tomato`・`carrot`・`eggplant`・`corn`・`apple`・`banana` の 16 種類。太い黒い面（牛の模様）は縁だけ残して中を白くする。ぶた・にわとり・トマトの足もとの暗いしみは、調整で直す
2. **弱い 5 種類は Modal で新しく生成する**（承認済み）。`dragonfly`（羽の線が消える）・`bread`（輪郭がかすれる）・`strawberry`（暗い部分が汚れて残る）・`butterfly`・`spaghetti`（線が細かすぎる）。金額は Task 4 の Step 1 で、生成の前にまた伝える
3. **Phaser を使わない**。理由: 動かすのは、切り抜いた絵を揺らす・跳ねさせる・進ませるだけで、物理・衝突・シーン管理は要らない。Phaser は約 1MB で、ひな形の共通部分（タイトル・音・⏏・「？」は DOM）と別の仕組みになる
4. **犬の絵の欠けを直す**（承認済み。依頼者が見つけた。左の後ろ足のあたりが四角く欠けている）。ぬりえの形と切り抜きの元になるので、この計画の最初に直す。**公開中の 7 本は、素材をコピーし直すまで欠けたまま**（直し方は Task 1）
5. **場面の絵は新しく生成しない**。うみ・そら・のはらは、ゲームの中の CSS・SVG（グラデーションの背景と、波・雲・丘の簡単な形）で作る。理由: 動く絵が主役で、背景は薄くてよい。生成の費用と、背景の透明化の作業が要らない。見た目が足りなければ、Task 8 の確認で依頼者が言う
6. **最初の画面の流れ**: タイトル（はじめる）→ 絵のボタン 2 つ（筆と紙＝おえかき、線画の絵＝ぬりえ）。おえかきは、絵のボタン 3 つ（波＝うみ・雲＝そら・草＝のはら）で場面を選ぶ。ぬりえは、5 つの種類のボタン（どうぶつ・むし・みずのいきもの・やさい・たべもの）→ その中の線画を選ぶ
7. **描く・塗る**: 6 色（赤・だいだい・黄・緑・青・むらさき。黒・白・茶は入れない）。太い丸い筆（紙の幅の 5% ほど）。指を離しても色は残る。「ぜんぶ消す」の絵のボタン（紙を白に戻す）。1 本指だけ（2 本目は無視）。ぬりえは、線の外にはみ出して塗ってよい（決定済み）
8. **「✓」で動く**: 紙を、ものの形で切り抜く。切り抜きは、描いた・塗った部分と線画の形を元に、**外からつながらない穴は中に入れる**（輪や、すきまのある絵でも一つの形になる）。はみ出した色は場面に持ち込まない。おえかきの動きは場面で決める（うみ＝泳ぐ・そら＝飛ぶ・のはら＝跳ねる）。ぬりえの動きは種類で決める（みずのいきもの＝泳ぐ・むし＝飛ぶ・それ以外＝跳ねる）。**ぬりえの場面も種類で決める**（みずのいきもの＝うみ・むし＝そら・それ以外＝のはら）
9. **場面にたまる絵は 12 個まで**。13 個目からは、いちばん古い 1 個がすっと消える。場面を替えても残らない（場面ごとに空から）
10. **声（新しく 3 つ）**: 「かいてね」（おえかきを選んだとき）・「ぬってね」（ぬりえを線画から選んだとき）・「できたね」（✓ のとき）。言い方は、試聴ページで聞き比べて、矢印の書き方（声の高さ）で決める
11. **題など**: 画面の題とカタログの題は `うごくおえかき・ぬりえ`、slug は `draw-and-move`。`ageRange` は `2歳〜`、`difficulty` は `やさしめ`、`devices` は `["pc", "mobile-landscape"]`

## 共通部分に足すもの

なし（ひな形の PR は出さない）。ISSUES.md の 5〜15 は、ひな形を次に直すときにまとめて入れる。

## 取りこぼしやすい入力（レビューで見る）

1. **切り抜きの縁**: 線画の縁にあった白いふち（ハロー）が、場面の背景（水色・うす黄・緑）の上で目立つ。3 つの背景の上で全 21 種類を確かめる
2. **形が切れる・消える**: 細い部分（とんぼの羽・ちょうちょの触角）が、切り抜きで落ちる。おえかきで 1 本の線だけ描いたとき（細い・小さい）は、形が小さすぎて見えなくなる。**最小の大きさを決め、それより小さい絵は、中心から拡大して場面に入れる**
3. **塗らずに「✓」**: 何も描いていない紙で ✓ を押したら、何も起きない（動く絵は出ない）。ぬりえで 1 か所も塗らずに押したときは、線画のまま（白）で動く。**どちらも声は「できたね」を出さない**
4. **二重の反応**: ✓ の連打で、同じ絵が 2 つ出ない。「できたね」を二重に鳴らさない。⏏ の長押しで終えたら、声の途中でも、動き出す途中でも、場面に絵を足さない
5. **描いている最中の画面の外**: 指が紙の外に出たら、その線は止める（紙の外は描かない）。指を離しても、ブラウザのスクロールや拡大が起きない（`touch-action: none`）
6. **押せる範囲**: 横向きのスマホ（高さ約 360px）で、すべてのボタンが短い辺 44px 以上。紙は、高さの 7 割以上を使う
7. **動く絵の数と重さ**: 12 個が同時に動いても、スマートフォンで滑らかに動く。切り抜いた絵は、256px 角に縮めて持つ（元の紙のまま持たない）
8. **ぬりえの線画の透明な外側**: 線画の外側が透明であること（白い四角が出ない）。内側は白（塗る面）

## 手順（1 本ごとの流れに沿う）

### Task 1: 犬の絵の欠けを直す（ankardo。ブランチ `fix/dog-image`。単独の PR）

**Files:** `illust-asset-forge/characters/dog/`（`object.png` ほか）・`shared-assets/chiiku/img/dog.webp`

- [ ] **Step 1:** 欠けの原因を調べる。`characters/dog/` の原画（`source/`）に欠けがあるか、背景を消す処理（`character.yaml` の `cutouts`・`matte`）で足が消えたかを、`.venv/bin/python` で原画と書き出しを重ねて確かめる（原画が白い足で、背景の白と同じ色なら、後者）
- [ ] **Step 2:** 後者なら、`cutouts.object.background`（`colors` か `matte`）の設定を直して書き出し直す。`cutout_review` のページで、足を見てもらう。前者なら、候補から別の絵を選び直す（生成の前に枚数と金額を伝える）
- [ ] **Step 3:** `build_images.py` で `img/dog.webp` を作り直す。512×512・背景透明。足の欠けが無いこと。ほかの 20 枚が変わらないこと（`git status`）
- [ ] **Step 4:** コミット（`fix: いぬの絵の欠けを直す`）。PR の説明に、**公開中の 7 本（name-touch ほか）は、素材をコピーし直すまで変わらない**と書く。コピーし直す（`copy-assets.sh`）かは、それぞれのゲームの次の更新のときに決める

### Task 2: 声 3 つ（ankardo。ブランチ `feat/draw-and-move-assets` に、Task 3・4 と一緒に PR）

**Files:** `shared-assets/tools/phrases.json`・`shared-assets/chiiku/voice/kaite.wav`・`nutte.wav`・`dekita.wav`・`manifest.json`・`shared-assets/tools/tests/test_voice.py`・`README.md`

- [ ] **Step 1: 失敗するテストを書く。** `test_voice.py` に、実物の `phrases.json` から `kaite`（「かいてね」）・`nutte`（「ぬってね」）・`dekita`（「できたね」）が作られるテストを足す（既存の `baa` の書き方に倣う）
- [ ] **Step 2: 試聴のページ（Artifact）で、言い方を決める。** Engine を `~/opt/voicevox_engine/run --host 127.0.0.1` で起動し、3 つの文を、話者 3 で、声の高さの矢印違い（`か→い↑て↓ね↓` など）を 3 通りずつ作って聞き比べてもらう。**依頼者が矢印で答える**（メモリ feedback_pitch_arrow_notation）。ページは scratchpad の `make_trial.py` などを見本にする
- [ ] **Step 3:** 決めた書き方を `phrases.json` に足す。テストが通ること
- [ ] **Step 4:** `python3 shared-assets/tools/voice.py --speaker 3`。**3 つ以外は作り直されない**ことを `git status shared-assets/chiiku/voice` で確かめる。README を直す
- [ ] **Step 5:** コミット（`feat: 決まり文句「かいてね」「ぬってね」「できたね」の声を足す`）

### Task 3: 線画 16 種類（ankardo。Task 2 と同じブランチ）

**Files:** `shared-assets/tools/build_lineart.py`・`shared-assets/tools/tests/test_build_lineart.py`・`shared-assets/chiiku/line/<id>.webp`・`README.md`

**作り方（12-05 の試作で決めた。依頼者が 8 種類を見て承認済み）:** 元の絵（`img/<id>.webp`、512×512、背景透明）を白に重ねて明るさ（輝度）を測る。輝度 45 以下を線（黒）、80 以上を塗る面（白）、間は線形でつなぐ。**幅 15px より太い暗い面は、縁 9px だけ残し、中を白にする**（`MinFilter` で太い面を見つけ、さらに縮めた中心部を引く）。元の絵のアルファ（透明な外側）は、そのまま引き継ぐ。**透明な部分の色を「暗い」と数えない**（白に重ねて測る。数えると外側の輪郭が欠ける）。

- [ ] **Step 1: 失敗するテストを書く。** 小さな合成の絵で、次を確かめる:
  - 透明な外側が、そのまま透明になる
  - 黒い細い線が、黒のまま残る
  - 太い黒い面は、縁だけが黒で、中心が白になる
  - 赤い面（輝度 約 108）は、白になる
  - 外側の輪郭が、透明な部分に隣り合っていても欠けない
  - 絵が 1 つでも無い・大きさが違うときは、何も書かずに止まる
- [ ] **Step 2:** 失敗を確かめる。**Step 3:** `build_lineart.py` を書く（`build_images.py` と同じ書き方・同じ 512×512・WebP 品質）。使い方は `illust-asset-forge/.venv/bin/python shared-assets/tools/build_lineart.py`。対象は上の 1 の 16 種類（ほかの 5 種類は Task 4 で入れる）
- [ ] **Step 4: 全 16 種類を見る。** 白・水色・うす黄の上に重ねた一覧（Artifact）を、依頼者に見せる。ぶた・にわとり・トマトの足もとの暗いしみが消えていること。消えなければ、輝度のしきい値と縁の太さを調整し、全種類をもう一度見る
- [ ] **Step 5:** README の「共通素材」の表に、`line/<id>.webp`（作り方・置き場の理由）を足す。コミット（`feat: ぬりえの線画 16 種類を、既存の絵から作る`）

### Task 4: 線画 5 種類を新しく生成する（ankardo。Task 2 と同じブランチ）

**Files:** `illust-asset-forge/characters/line-<id>/`（`character.yaml`・`object.png`・`source/`）・`shared-assets/chiiku/line/<id>.webp`・`shared-assets/tools/build_images.py`（`--lines`）・テスト・`README.md`

- [ ] **Step 1: 生成の前に、枚数と金額を依頼者に伝え、了承をもらう。** 5 種類 × 6 枚 = 30 枚。peekaboo の実績（18 枚で約 15 円）から、約 25 円（もう 1 回りで同じだけ。上限 50 円前後）
- [ ] **Step 2: 絵の定義を書く。** `characters/line-dragonfly/character.yaml` など 5 つ。`characters/apple/character.yaml` に倣う。プロンプトは、**ぬりえの線画**（`coloring book page, thick uniform black outline, white fill, no shading, no color, simple shapes for toddlers`）。ちょうちょ・スパゲッティは、`very simple`・`few large shapes` を足す。ネガティブに `gradient, shading, tiny details, hatching`
- [ ] **Step 3: 候補を見てもらう。** 候補のページ（Artifact）を依頼者に見せ、番号で採用を答えてもらう。気に入る絵が無い種類だけ、もう 1 回り（追加の金額を、また伝えてから）
- [ ] **Step 4: 採用して取り込み、背景を消す。** `cloud adopt`・`cloud install`・`export`（README の 10・11）。**外側だけを透明にし、内側の白は残す**（`cutouts.object.background` の `matte` か外からつながる白だけを消す設定。「取りこぼしやすい入力」8）。候補を見て決める
- [ ] **Step 5:** `build_images.py --lines` を足し（`characters/line-<id>/object.png` から `line/<id>.webp`）、5 つを書き出す。512×512・外側が透明・内側が白であること
- [ ] **Step 6:** 21 種類（Task 3 の 16 と合わせて）の一覧を、依頼者に見せて承認をもらう。コミット（`feat: ぬりえの線画 5 種類を生成して足す`）。`feat/draw-and-move-assets` の PR を出す。**依頼者がマージする**

### Task 5: リポジトリを作って写す

- [ ] **Step 1:** 依頼者が GitHub に空の `draw-and-move` を作る（Claude が `gh repo create` で作ってよいかは、そのとき聞く）。`scripts/setup-game-secrets.sh` で Cloudflare の秘密の値を入れる
- [ ] **Step 2:** Task 1・2〜4 の PR がマージされた main で、`./scripts/copy-template.sh chiiku-game draw-and-move 'うごくおえかき・ぬりえ' <フォルダ>` → `./scripts/copy-assets.sh chiiku <フォルダ> --no-cry`。`public/chiiku/line/`・`voice/kaite.wav` などが入ること
- [ ] **Step 3:** `package-lock.json` はひな形のものをそのまま使う（依存を足さない）。`npx npm@10 ci` が通ること
- [ ] **Step 4:** `CLAUDE.md` の「このゲームの遊びの決まり」の節を、nakama-match の `CLAUDE.md` を元に、上の 6〜9 に入れ替える。自由遊びで、区切り・点を使わないこと、`--no-cry`、保存しないこと、Phaser を使わない理由が入っていること
- [ ] **Step 5:** 空の状態でのコミット（`chore: ひな形と素材を写す`）

### Task 6: 切り抜きと動きと場面の計算（`src/game/mask.ts`・`motion.ts`・`stage.ts`）

画面に依らない純粋な関数。`vitest` だけで確かめる（jsdom の Canvas に頼らない）。

**Interfaces（Task 7 が使う）:**

```ts
// mask.ts: 紙の 1 つの色（RGBA）を、ものの形（0 か 1）にする
/** alpha（0〜255 の行列）から、外からつながらない穴を中に入れた形を返す。しきい値より大きい画素を「ある」とする */
export function fillHoles(alpha: Uint8ClampedArray, w: number, h: number, threshold?: number): Uint8Array;
/** 形のある範囲（余白なし）。何も無いときは null */
export function boundingBox(mask: Uint8Array, w: number, h: number): { x: number; y: number; w: number; h: number } | null;
/** 形が小さすぎる（短い辺が MIN_SIDE 未満）かどうか。小さければ拡大の倍率を返す。MIN_SIDE は 64（256px 角の紙で） */
export const MIN_SIDE: number;
export function scaleToMin(box: { w: number; h: number }): number;

// motion.ts: 時刻から位置・向き・傾きを返す。pure
export type Motion = 'swim' | 'fly' | 'hop';
export type Pose = { x: number; y: number; angle: number; flip: boolean };
/** t は経過ミリ秒。area は動ける範囲。seed で 1 つごとに違う動きにする */
export function poseAt(motion: Motion, t: number, area: { w: number; h: number }, seed: number): Pose;
export function motionForScene(scene: Scene): Motion;
export function motionForCategory(category: string): Motion;
export function sceneForCategory(category: string): Scene;

// stage.ts: 場面にたまる絵
export type Scene = 'sea' | 'sky' | 'field';
export const MAX_CREATURES = 12;
export type Creature = { id: number; bitmap: unknown; motion: Motion; seed: number };
export function createStage(): { add(c: Omit<Creature, 'id'>): { added: Creature; removed: Creature | null }; list(): readonly Creature[] };
```

- [ ] **Step 1: 失敗するテストを書く**（`mask.test.ts`・`motion.test.ts`・`stage.test.ts`）:
  - `fillHoles`: 輪（ドーナツ）の穴が中に入る／外からつながるすきま（C の字）は穴にならない／何も無いときは全部 0／しきい値より薄い画素は「ない」
  - `boundingBox`: 余白を除く／何も無いときは `null`
  - `scaleToMin`: 大きい形は 1／64 未満の短い辺は 64 になる倍率（上限は 4）
  - `poseAt`: 同じ入力で同じ結果／泳ぐは横に進み、端で折り返す（`flip` が変わる）／飛ぶは上下に揺れる／跳ねるは地面（`area.h`）より下に出ない／どの時刻でも `area` の外に出ない／seed が違うと位置がずれる
  - `motionForCategory`・`sceneForCategory`: sea → swim/sea、insect → fly/sky、animal・vegetable・food → hop/field（上の 8）。不明な種類は `throw` して、種類を示す
  - `createStage`: 12 個まで足せる／13 個目で最初の 1 つが消え、`removed` に返る／`list` は古い順／`id` は重ならない
- [ ] **Step 2:** 失敗を確かめる。**Step 3:** 実装する。**Step 4:** 通ることを確かめる。コミット（`feat: 切り抜き・動き・場面の計算を作る`）

### Task 7: 画面（`src/game/game.ts` ほか・`src/style.css`）

**Interfaces:** `startGame(root: HTMLElement, deps: GameDeps): void`（`GameDeps` は nakama-match と同じ: `file`・`audio`・`onExit`・`random?`）。画面は、`modeSelect`（絵のボタン 2 つ）・`sceneSelect`（3 つ）・`coloringSelect`（種類→線画）・`paper`（紙と色・消す・✓）・`stage`（場面）。

- [ ] **Step 1: 失敗するテストを書く**（`game.test.ts`。見本は nakama-match の `game.test.ts`。Canvas は偽の `getContext` で確かめ、形の計算は Task 6 に任せる）:
  - 最初の画面に、おえかき・ぬりえのボタンが出る。⏏・？がある。点・区切りの画面は無い
  - おえかきを選ぶ → 場面の 3 つのボタン → 選ぶと「かいてね」が鳴り、紙・6 色・消す・✓ が出る
  - ぬりえを選ぶ → 種類 5 つ → 線画（`items.json` から作る。全 21）→ 選ぶと「ぬってね」が鳴り、紙に線画が出る
  - ✓ を押すと「できたね」が鳴り、絵が場面に入る。何も描いていない紙で ✓ を押すと、何も起きず声も出ない
  - ✓ の連打で、同じ絵が 2 つ出ず、声が二重にならない
  - 13 個目で、最初の絵が消える。場面を替えると空に戻る
  - ⏏ の長押しで終えたら、声の途中でも、動き出す途中でも、場面に絵を足さない
  - 声や素材が読み込めなくても止まらない。画面に失敗の字は出さない
- [ ] **Step 2:** 失敗を確かめる
- [ ] **Step 3:** 実装する。紙は `<canvas>`（`touch-action: none`・`pointer` イベント・`setPointerCapture`・1 本指だけ）。ボタンは `attachActivate`。動く絵は、切り抜いた 256px 角の `<canvas>` を `transform` で動かし、`requestAnimationFrame` の 1 本のループで `poseAt` を呼ぶ（タブが隠れたら止める）。場面は CSS・SVG で作る（上の 5）
- [ ] **Step 4:** `npx vitest run && npx biome check . && npm run build`
- [ ] **Step 5: 見た目の確認（Task 8 へ）**
- [ ] **Step 6:** コミット（`feat: うごくおえかき・ぬりえの遊びを作る`）

### Task 8: 見た目と動きの確認

- [ ] **Step 1:** 実ブラウザ（playwright。`NODE_PATH=/home/ubuntu/workspace/web-novel-engine/node_modules` を付けて `/tmp` で実行）で、横向きのスマホ（640×360）・PC（1280×720）・縦向き（390×780）の、各画面と、動いている場面を撮る。**全 21 種類のぬりえを、3 つの場面の背景の上で**確かめる（縁・形が切れる・小さすぎる）
- [ ] **Step 2:** 12 個が同時に動いたときの滑らかさを、フレームの間隔で確かめる（目安は 16 ミリ秒前後）
- [ ] **Step 3:** 依頼者に、見た目を Artifact のページ（動く場面の動画またはコマ送り）で見せて承認をもらう。**承認の前にコミット・PR へ進まない**

### Task 9: 公開まで

- [ ] **Step 1: 最初の PR（→ `main`）。** 依頼者がマージする（保護ルールが無いので、マージで本番に出る）。本番の deploy の成功を確かめる。依頼者が本番の動作を確かめる
- [ ] **Step 2: ankardo のカタログ登録の PR。** `site/content/games/draw-and-move.json`（上の 11）・`site/public/_redirects`・スクリーンショット `/screenshots/draw-and-move/01.png`（1280×720、300KB 以内。動いている場面）。`site` の `npx vitest run` が通ること。**この PR で、このゲームのレビューで出たひな形・共通部分の課題を ISSUES.md に足す**（既にある項目は追記しない）
- [ ] **Step 3: `develop` を作り、プレビューを確かめる。** 確認は依頼者に頼む。personal-work-hub のリンク集に足す PR（`src/links.ts`・`test/links.test.ts`・`README.md` の本数。slug の昇順）
- [ ] **Step 4: 進捗を直す。** ankardo の `HANDOVER.md` の `## 進捗`（段階は `完了`）と、`draw-and-move` の `HANDOVER.md` を、PR を作らず main へ直接 push する

## 依頼者の手作業

| 順 | 作業 |
|---|---|
| 1 | この計画の承認（上の 11 点。特に 5 の場面の作り方と、9 の上限） |
| 2 | 犬の絵の確認（Task 1 の Step 2）。ankardo の PR（犬の絵）のマージ |
| 3 | 声の言い方を、矢印で選ぶ（Task 2 の Step 2）。線画の一覧の確認（Task 3 の Step 4）。生成する 5 種類の候補から、番号で採用を答える（Task 4 の Step 3）。必要なら、Modal の承認の URL を開く |
| 4 | ankardo の素材の PR のマージ |
| 5 | GitHub にリポジトリを作る／Cloudflare の秘密の値を入れる |
| 6 | 見た目の承認（Task 8 の Step 3）と、ゲームの最初の PR（→ `main`）のマージ。本番の動作の確認 |
| 7 | カタログ登録・personal-work-hub のリンクの PR のマージ。プレビューの確認 |

## 自己点検

- 設計書 6 章 4 番の要素（おえかきとぬりえを 1 つのゲームに・最初の画面で選ぶ・6 色・場面 3 つ・✓ で動く・動き方・はみ出して塗ってよい・ものの形で切り抜く・保存しない・上限）は、上の 5〜10 と Task 6〜7 が受け持つ。「Phaser を使うか」「場面にたまる絵の上限」は、3 と 9 で決めた
- 型の名前は Task 6 の Interfaces と Task 7 で同じ（`fillHoles`・`poseAt`・`createStage`・`Scene`・`Motion`・`MAX_CREATURES`）
- 設計書にない決め（線画を既存の絵から作ること・弱い 5 種類の生成・犬の直し・場面を CSS・SVG で作ること・ぬりえの場面の決め方・穴を中に入れる切り抜き・声 3 つ・拡大の下限）は、上の 1〜11 に出した
