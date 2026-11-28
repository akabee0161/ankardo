# 知育ゲーム 3 本目「なきごえあて」`animal-voice-quiz` 小さな計画

**Goal:** 動物の鳴き声を流し、3 枚の絵から鳴いた動物を選ぶゲームを作って公開する。鳴き声（CC BY-SA を含む録音）を配る最初のゲームなので、クレジットの 3 行と、詳細クレジットのページも公開する。

**Spec:** `docs/superpowers/specs/2026-11-24-chiiku-games-design.md` の 3.6・3.7 章と 6 章の 6 番（ログ）。1 本ごとの流れは `docs/superpowers/plans/2026-11-26-chiiku-games-step3-template.md` の「残りの 8 本」。見本は `akabee0161/which-one-of-two` と `which-one-of-four`（`src/game/` と `CLAUDE.md`）。クレジットの決まりは `shared-assets/chiiku/CREDITS.md`。

## 依頼者に確かめること（承認のときに）

下は、私が決めた案。違えば、承認のときに直す。

1. **題**: 画面の題とカタログの題は `なきごえあて`、slug は `animal-voice-quiz`。`ageRange` は `3歳〜`（設計書の 3 歳）、`difficulty` は `ふつう`、`devices` は `["pc", "mobile-landscape"]`（1・2 本目と同じ）
2. **問題**: 鳴き声（`cry/<id>.wav`）は 6 種類（いぬ・ねこ・うし・ぶた・にわとり・ぞう）。1 回 5 問で、答えは 5 問とも別。各問は 3 枚（答え 1 枚と、ほかの動物 2 枚）で、並びは毎回混ぜる
3. **問題の出し方**: 問題が出たら、鳴き声を自動で 1 回鳴らす。声での問いかけ（「だれの こえ？」）は足さない（鳴き声そのものが問い。新しい声を作る手間と、試聴の手作業が要らなくなる）。🔊 で何度でも聞き直せる（2・4 本目と同じボタン）
4. **正解**: その絵がはね、点が 1 つ灯り、正解の音 → その動物の鳴き声（`playCorrect(audio, 鳴き声の URL)`）。鳴き終わってから 500ms 後に次の問題。設計書どおり「そう、〇〇！」の声は足さない（鳴き声だけ）
5. **間違い**: 2・4 本目と同じ。その絵が揺れて残り、点は変えない。すぐ選び直せる
6. **詳細クレジットのページの置き場**: ゲーム自身が `credits.html`（`/play/animal-voice-quiz/credits.html`）として公開し、タイトル画面の 3 行目からリンクする。リンクは、子どもが押して外へ出ないよう、画面の下の小さな字にし、新しいタブで開く（`target="_blank" rel="noopener"`）。代わりに「？」の説明の中（保護者の画面）だけに置く案もある。どちらにするか

## 共通部分に足すもの（先にひな形へ。別 PR）

タイトル画面のクレジットは今 `string[]`（字だけ）で、リンクを出せない。3 行目のためだけに、次を足す。

- `screens.ts`: `credits` の要素を `string | { text: string; href: string }` にし、`href` があれば `<a target="_blank" rel="noopener">` で出す。`common.css` に、リンクの色と下線（小さな字のまま）
- テスト（`screens.test.ts`）: 字だけの行は今までどおり／`href` の行はリンクになり、`rel="noopener"` が付く
- `./scripts/check-chiiku-template.sh` を通す。ankardo の PR は、今開いている「5 件を入れる」PR（#43）がマージされたあとの main から切る

## 手順（1 本ごとの流れに沿う）

1. **ひな形に足す PR**（上の「共通部分に足すもの」）。ankardo → main。マージは依頼者
2. **決まり文句の声**: 足さない（上の 3・4）。`shared-assets/` は変えない。鳴き声 6 つが `cry/` にあることだけ、`CI=true npx vitest run src/common/assets.test.ts` で確かめる
3. **リポジトリを作って写す**: 依頼者が GitHub に空の `animal-voice-quiz` を作る（Claude が作ってよいかは、そのとき聞く）→ `scripts/setup-game-secrets.sh` で Cloudflare の秘密の値を入れる → `./scripts/copy-template.sh chiiku-game animal-voice-quiz 'なきごえあて' <フォルダ>` → `./scripts/copy-assets.sh chiiku <フォルダ>`（**`--no-cry` を付けない**）。`main.ts` の `CREDITS` を、`CREDITS.md` の 3 行にする（3 行目はリンク）
4. **遊びを書く（`src/game/`）**: 見本は which-one-of-two の `game.ts`。変えるのは、カードを 3 枚にすることと、問題の作り方（`questions.ts`）、問題が出たときに鳴き声を鳴らすことの 3 つ。
   - 鳴き声を持つ動物は、`items.json` の `category` が `animal` のものを使う（6 種類の一覧を書き写さない）。足りない（3 種類未満・5 問に足りない）ときは、何が足りないかを示す Error。`cry/<id>.wav` が `items.json` と食い違っても、どの ID かを示して止める
   - テスト: 200 通りの乱数で、各問の 3 枚が全部別／答えが 5 問とも別／答えの位置 0〜2 がどれも出る。ゲーム本体は、間違い → 揺れて残る・正解 → 点 1 つ・次へ 1 回だけ・連打で二重に進まない・⏏ の長押しで次へ進まない（2・4 本目と同じ）
   - 3 枚がスマホ横向き（高さ約 360px）と PC（1280×720）で、はみ出さず、短い辺 100px 以上を保つ
5. **詳細クレジットのページ**: `public/credits.html`。いぬ・ぶた（CC BY-SA 3.0）は、録音名・作者・出典 URL・ライセンスの URL・加工の説明（切り出し・つないだこと）を載せる。ほかの 4 つ（CC0・パブリックドメイン）も出典を載せる。VOICEVOX の規約の URL も載せる。内容は `public/chiiku/CREDITS.md` を正として写す（直すときは ankardo の素材から）。テストは、ページに dog・pig の作者名とライセンス URL があること
6. **最初の PR（→ `main`）**。依頼者がマージ（保護ルールが無いので、マージで本番に出る）
7. **ankardo のカタログ登録**（`site/content/games/animal-voice-quiz.json`・`_redirects`・スクリーンショット）の PR
8. **`develop` を作り**、プレビューが Access の後ろにあることを確かめ、作業ページ（personal-work-hub）のリンク集に足す PR

## 依頼者の手作業

| 順 | 作業 |
|---|---|
| 1 | この計画の承認（上の 6 つ。特に 6 のリンクの置き場） |
| 2 | ひな形の PR のマージ |
| 3 | GitHub にリポジトリを作る／Cloudflare の秘密の値を入れる |
| 4 | ゲームの最初の PR（→ `main`）のマージ |
| 5 | カタログ登録・作業ページのリンクの PR のマージ |

声の試聴は無い（新しい声を作らないため）。鳴き声は 2026-11-25 に承認済み（`CREDITS.md`）。

## 守ること

1・2 本目の決まりを引き継ぐ（字を読めない子ども向け／時間制限・点数なし／記録を残さない／消音スイッチを無視しない／触れて選ぶものは `attachActivate`／素材は ankardo が正で手で直さない）。見た目が変わる直しは、直す前に依頼者へ画像で確かめる。

## 注意

- 鳴き声を入れたゲームは、使うかどうかによらず 3 行のクレジットを出す（`CREDITS.md`）。このゲームは全部の鳴き声を使うので、3 行目のリンクが切れていないことを、公開後に本番で確かめる
- iOS Safari は、`audio.unlock()` を「はじめる」のタッチの中で呼ばないと音を出さない（ひな形の `showTitle` が行う）。問題が出たときの自動の鳴き声は、このあとなら鳴る
