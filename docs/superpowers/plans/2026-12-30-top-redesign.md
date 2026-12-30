# トップページの作り直し Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** トップをプレイ動画のカルーセルに作り直し、幼児向けページを足し、一覧を年齢でも絞れるようにする。

**Architecture:** 静的書き出しのまま。ゲームの選び方・分け方・年齢の読み取りは `site/lib/` の小さな関数とデータに置き、テストで守る。動きがあるのは `GameCarousel` と `GameFilter` の 2 つの client component だけ。client component から `lib/games.ts` は型だけを import する（`node:fs` を使うため）。

**Tech Stack:** Next.js 16（static export）・React 19・Tailwind CSS 4・Vitest＋Testing Library（jsdom）

**Spec:** `docs/superpowers/specs/2026-12-30-top-redesign-design.md`

## Global Constraints

- ブランチは `feat/top-redesign`。コマンドは `site/` で実行する。初回に `npm ci`
- PR #72（Space Runner の削除）は取り込み済み
- 依存パッケージを足さない
- カルーセルの順番: `chibi-dragon` → `sea-defence` → `big-fish-journey` → `character-tactics`
- 動画: `site/public/videos/<slug>.mp4`（1 本 600KB まで）と `<slug>.jpg`。4 本とも配置・コミット済み
- トップの本文に「広告・課金・アカウント登録はありません。」を書かない。フッターと「このサイトについて」の同じ文は残す
- 確かめていない知育の効果を書かない
- push・PR は依頼者に頼まれたときだけ

## Review Focus

- 自動再生が拒否される（省電力など）→ 静止画のまま、未処理のエラーを出さず、カードは押せる（Task 3）
- 下へスクロールしてカルーセルが見えなくなる → 全部止まる（Task 3）
- 見ている途中で動きを減らす設定に変わる → 再生中の動画も止まる（Task 3）
- 詳しいページから「戻る」で戻る → 中央の動画がまた流れる（Task 3）
- ジャンルを選んだまま、そのジャンルが無い年齢に変える → 「すべて」に戻り、0 本の画面にならない（Task 2）

---

### Task 1: 対象年齢の読み取りと、知育ゲームの年齢

**Files:**
- Create: `site/lib/ages.ts`, `site/lib/ages.test.ts`
- Modify: `site/lib/games.ts`（`validateGame`）, `site/lib/games.test.ts`, 知育 9 本の `site/content/games/*.json`, `README.md`・`README.en.md` の知育の表

**Interfaces:**
- Produces: `type AgeRange = { min: number; max: number | null }`／`parseAgeRange(text: string): AgeRange | null`／`isForAge(text: string, age: number): boolean`／`AGES: number[]`（2〜10）

- [ ] **Step 1: 落ちるテストを書く**

```ts
// ages.test.ts
it("上限のある形と無い形を読み取る", () => {
  expect(parseAgeRange("5〜8歳")).toEqual({ min: 5, max: 8 });
  expect(parseAgeRange("8歳〜")).toEqual({ min: 8, max: null });
});
it.each(["", "8歳", "5-8歳", "8〜5歳", "全年齢"])("%s は読み取れない", (text) => {
  expect(parseAgeRange(text)).toBeNull();
});
it("両端の年齢を含み、上限なしは上まで含む", () => {
  expect([4, 5, 8, 9].map((a) => isForAge("5〜8歳", a))).toEqual([false, true, true, false]);
  expect(isForAge("8歳〜", 10)).toBe(true);
});
it("カタログの年齢ごとの本数", () => {
  const counts = AGES.map((a) => getAllGames().filter((g) => isForAge(g.ageRange, a)).length);
  expect(counts).toEqual([4, 7, 10, 13, 5, 5, 7, 4, 4]);
});
// games.test.ts
it("ageRange が読み取れない形ならエラーになる", () => {
  expect(() => validateGame({ ...VALID_GAME, ageRange: "全年齢" }, "sample.json")).toThrow(/"ageRange"/);
});
```

- [ ] **Step 2:** `npx vitest run lib/ages.test.ts lib/games.test.ts` → FAIL（`./ages` が無い）
- [ ] **Step 3:** `ages.ts` を実装し、`validateGame` で `parseAgeRange` が `null` ならエラーにする。文面は `content/games/<file>: "ageRange" は「5〜8歳」か「8歳〜」の形で書いてください`
- [ ] **Step 4:** JSON を直す。`2〜5歳`: name-touch・which-one-of-two・peekaboo・draw-and-move／`3〜5歳`: which-one-of-four・animal-voice-quiz・nakama-match／`4〜5歳`: word-picture-match・moji-trace。README の 2 つの表も同じ年齢にする（英語は `2–5` の形。既存の表の書き方に合わせる）
- [ ] **Step 5:** 同じコマンド → PASS
- [ ] **Step 6:** コミット `feat: 対象年齢を読み取れるようにし、知育ゲームを5歳までにする`

### Task 2: 一覧を年齢とジャンルで絞る

**Files:**
- Rename: `site/components/GenreFilter.tsx` → `GameFilter.tsx`、`GenreFilter.test.tsx` → `GameFilter.test.tsx`（`git mv`）
- Modify: `site/app/games/page.tsx`

**Interfaces:**
- Consumes: `AGES`・`isForAge`（Task 1）
- Produces: `GameFilter({ games }: { games: Game[] })`

- [ ] **Step 1: 既存のテストの名前を直し、次を足す**（データ: アクション `5〜8歳`・パズル `8歳〜`・アドベンチャー `2〜5歳`）

```tsx
const pickAge = (value: string) =>
  fireEvent.change(screen.getByLabelText("年齢"), { target: { value } });

it("年齢を選ぶと、合うゲームだけと本数が出る", () => {
  render(<GameFilter games={GAMES} />);
  expect(screen.getByText("3本のゲーム")).not.toBeNull();
  pickAge("8");
  expect(screen.getByText("2本のゲーム")).not.toBeNull();
  expect(screen.queryByText("アドベンチャーゲーム")).toBeNull();
});
it("その年齢に無いジャンルは押せない", () => {
  render(<GameFilter games={GAMES} />);
  pickAge("8");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "アドベンチャー" }).disabled).toBe(true);
});
it("選んだジャンルが無い年齢に変えると、すべてに戻る", () => {
  render(<GameFilter games={GAMES} />);
  fireEvent.click(screen.getByRole("button", { name: "アドベンチャー" }));
  pickAge("8");
  expect(screen.getByRole("button", { name: "すべて" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("2本のゲーム")).not.toBeNull();
});
```

- [ ] **Step 2:** `npx vitest run components/GameFilter.test.tsx` → 足した 3 件が FAIL
- [ ] **Step 3:** 実装する。`<select>` の選択肢は「すべての年齢」（値は空）と「2歳」〜「10歳」。本数は `aria-live="polite"`。プルダウンの高さは 48px 以上、ジャンルのボタンは 44px 以上。「すべてに戻る」は年齢を変えた処理の中で行う（effect を使わない）
- [ ] **Step 4:** 同じコマンド → PASS
- [ ] **Step 5:** コミット `feat: ゲーム一覧を年齢でも絞れるようにする`

### Task 3: プレイ動画のカルーセル

**Files:**
- Create: `site/lib/top-games.ts`, `site/lib/top-games.test.ts`, `site/components/GameCarousel.tsx`, `site/components/GameCarousel.test.tsx`
- 使う: `site/public/videos/`（コミット済みの 8 ファイル。作り直さない）

**Interfaces:**
- Produces: `TOP_GAME_SLUGS: readonly string[]`／`getTopGames(): Game[]`（知らない slug は slug 名を含むエラー）／`GameCarousel({ games }: { games: { slug: string; title: string }[] })`

- [ ] **Step 1: 落ちるテストを書く**

```ts
// top-games.test.ts
it("決めた順番で返す", () => {
  expect(getTopGames().map((g) => g.slug)).toEqual([
    "chibi-dragon", "sea-defence", "big-fish-journey", "character-tactics",
  ]);
});
it.each([...TOP_GAME_SLUGS])("%s の動画と静止画があり、動画は 600KB まで", (slug) => {
  const dir = path.join(process.cwd(), "public", "videos");
  expect(fs.existsSync(path.join(dir, `${slug}.jpg`))).toBe(true);
  expect(fs.statSync(path.join(dir, `${slug}.mp4`)).size).toBeLessThanOrEqual(600 * 1024);
});
```

`GameCarousel.test.tsx` は jsdom。`next/link` は `GameCard.test.tsx` と同じ形で差し替える。`IntersectionObserver`・`matchMedia`・`HTMLMediaElement.prototype.play`/`pause`・各カードの `getBoundingClientRect` を偽物にし、再生中のカードを `playing()`（題の配列）で読めるようにする。4 枚を描画し、次を 1 件ずつ書く。

| テスト名 | 操作 | 期待 |
|---|---|---|
| 中央に近い 1 本だけ再生する | 1・2 枚目が 6 割以上見え、1 枚目が中央 | `playing()` が 1 枚目だけ |
| 横に送ると次の動画に替わる | 位置を変えて `scroll` を送る | 2 枚目だけ |
| 見えなくなったら全部止める | 全カードの見える割合を 0 にする | `[]` |
| 動きを減らす設定では再生しない | `matches: true` で描画 | `[]`、`play` は呼ばれない |
| 途中で動きを減らす設定になったら止める | `matchMedia` の `change` を送る | `[]` |
| 再生を拒否されてもカードは残る | `play` が reject する | 未処理のエラーが無く、リンクが 4 つ |
| 戻ってきたら再生し直す | 全部止めてから `window` に `pageshow` を送る | 1 枚目だけ |
| カードは詳しいページへのリンク | — | `href` が `/games/chibi-dragon/`、`video` は `muted`・`loop`・`playsInline`・`preload="none"`・`disableRemotePlayback`・静止画つき |
| 700px 以上では 2 本目から始まる | 幅 1280 で描画 | カルーセルの `scrollLeft` がカード 1 枚分＋間隔、2 枚目だけ再生 |
| 700px 未満では 1 本目から始まる | 幅 390 で描画 | `scrollLeft` が 0、1 枚目だけ再生 |
| 中央のカードだけに印が付く | 2 枚目を中央にして `scroll` を送る | 2 枚目のリンクだけ `data-active="true"`。動きを減らす設定・再生を拒否されたときも同じ |
| マウスで左へ 120px ドラッグすると次へ送る | `pointerType: "mouse"` の down・move・up | `scrollTo` が次のカードの位置で呼ばれ、続く `click` は `defaultPrevented` |
| 6px 未満の動きはクリックとして扱う | 3px 動かして離し、`click` | `defaultPrevented` でない |
| 指の操作には手を出さない | `pointerType: "touch"` で同じ動き | `scrollTo` は呼ばれない |
| 端では、送れない側のボタンを出さない | 左端で描画 | 「次へ」はあり「前へ」は無い |

- [ ] **Step 2:** `npx vitest run lib/top-games.test.ts components/GameCarousel.test.tsx` → FAIL
- [ ] **Step 3:** 実装する
  - 再生の判断は 1 つの関数にまとめ、`IntersectionObserver`（しきい値 0・0.6）、カルーセルの `scroll`、`resize`、`pageshow`、`matchMedia` の `change` から呼ぶ。6 割以上見えているカードのうち、中心が画面の中央に一番近い 1 本を再生し、ほかは止める
  - `muted` は React が HTML に書き出さないため、ref で `video.muted = true` も入れる
  - カードの幅 `min(76vw, 320px)`、間隔 14px、`scroll-snap-align: center`、左右の余白 `max(16px, 50vw - カードの幅の半分)`。画面の外へはみ出さない
  - 700px 以上では、最初の表示の前（`useLayoutEffect`）に `scrollLeft` をカード 1 枚分＋間隔にして、2 本目を中央にする。滑らかに送らない。ブラウザの「戻る」でも同じ位置から始まってよい
  - 中央のカード（`data-active`）は、見える割合や再生と関係なく、画面の中央に一番近いもの。枠は `box-shadow: 0 0 0 5px #ff7a45, 0 4px 14px #0004`。ほかのカードは `filter: brightness(.55)` と `transform: scale(.9)`。切り替わりは 0.25 秒（動きを減らす設定では無し）。枠が切れないよう、カルーセルの上に 10px、下に 18px の余白を取る
  - スマホのスライドはブラウザの横スクロールのまま使う。ドラッグは `pointerType === "mouse"` の左ボタンだけ。6px 動いたら開始し、その間は `scroll-snap-type: none`。離したら一番近いカードへ滑らかに送り、止まってから snap を戻す。同じカードに戻る位置でも、50px を超えて動かしていたら、その向きに 1 枚送る。ドラッグの後の `click` は 1 回だけ止める。リンクと画像の標準のドラッグ（`dragstart`）は止める。カーソルは `grab`／`grabbing`
  - ボタンは 700px 以上だけ。`aria-label` は「前へ」「次へ」。送りはカルーセルの `scrollBy`（`scrollIntoView` はページごと動くので使わない）。動きを減らす設定では滑らかに送らない
  - カルーセルは `tabIndex={0}`・`aria-label="おすすめのゲーム"`。左右キーで 1 枚ずつ送る
- [ ] **Step 4:** 同じコマンド → PASS
- [ ] **Step 5:** コミット `feat: プレイ動画のカルーセルを足す`

### Task 4: 幼児向けページとメニュー

**Files:**
- Create: `site/lib/toddler-sections.ts`, `site/lib/toddler-sections.test.ts`, `site/app/toddlers/page.tsx`
- Modify: `site/lib/nav.ts`, `site/app/sitemap.ts`, `site/app/sitemap.test.ts`

**Interfaces:**
- Produces: `TODDLER_SECTIONS: { title: string; slugs: string[] }[]`

- [ ] **Step 1: 落ちるテストを書く**

```ts
it("知育のゲームが、どれか 1 つの段に 1 回だけ載っている", () => {
  const education = getAllGames().filter((g) => g.genre === "education").map((g) => g.slug);
  expect(TODDLER_SECTIONS.flatMap((s) => s.slugs).sort()).toEqual(education.sort());
});
// sitemap.test.ts の固定ページに "https://ankardo.com/toddlers/" を足す
```

- [ ] **Step 2:** `npx vitest run lib/toddler-sections.test.ts app/sitemap.test.ts` → FAIL
- [ ] **Step 3:** 段を、設計書の順で実装する
  - 文字に親しむ: `moji-trace`, `word-picture-match`
  - 声や音を聞いて答える: `which-one-of-two`, `which-one-of-four`, `animal-voice-quiz`
  - 見て、名前や仲間を知る: `name-touch`, `nakama-match`
  - さわって楽しむ、描く: `peekaboo`, `draw-and-move`
- [ ] **Step 4:** ページを作る。`h1` は「幼児向けゲーム」、段は `h2`、カードは `GameCard`（列の数は一覧と同じ）。文面は次のとおり
  - 冒頭: 「ひらがなを指でなぞる、声を聞いて絵を選ぶ、描いた絵が動き出す。2〜5歳のお子さまと一緒に遊べる知育ゲームを集めました。すべて無料で、広告もアカウント登録もありません。」
  - `title`: 「幼児向けの無料知育ゲーム」、`description`: 「ひらがなをなぞる、声を聞いて絵を選ぶなど、2〜5歳向けの知育ゲームをブラウザで無料で遊べます。広告・アカウント登録はありません。」、canonical は `/toddlers/`
- [ ] **Step 5:** `NAV_LINKS` を ゲーム一覧 → 幼児向けゲーム → このサイトについて の順にし、sitemap に `/toddlers/` を足す
- [ ] **Step 6:** `npm test` → PASS
- [ ] **Step 7:** コミット `feat: 幼児向けゲームのページを足す`

### Task 5: トップ・詳しいページ・このサイトについて

**Files:**
- Modify: `site/app/page.tsx`, `site/app/games/[slug]/page.tsx`, `site/app/about/page.tsx`, `site/app/layout.tsx`（説明文だけ）, `site/lib/games.ts`・`site/lib/games.test.ts`（`featured` を消す）, `.claude/skills/new-game/SKILL.md`, `docs/development.md`
- Create: `site/app/page.test.tsx`, `site/app/games/[slug]/page.test.tsx`

**Interfaces:**
- Consumes: `getTopGames`・`GameCarousel`（Task 3）

- [ ] **Step 1: 落ちるテストを書く**（jsdom。`next/link` を差し替え、トップでは `GameCarousel` も空の部品に差し替える）

```tsx
// page.test.tsx
it("一覧・幼児向け・このサイトについてへ行ける", () => {
  render(<Home />);
  const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
  expect(hrefs).toEqual(expect.arrayContaining(["/games/", "/toddlers/", "/about/"]));
  expect(screen.getByRole("heading", { level: 1 })).not.toBeNull();
  expect(document.body.textContent).not.toContain("アカウント登録");
});
// games/[slug]/page.test.tsx
it("題 → プレイする → 画像 → 説明 の順に並ぶ", async () => {
  render(await GameDetail({ params: Promise.resolve({ slug: "chibi-dragon" }) }));
  const game = getGame("chibi-dragon")!;
  const order = [
    screen.getByRole("heading", { level: 1 }),
    screen.getByRole("link", { name: /プレイする/ }),
    screen.getByRole("img", { name: game.title }),
    screen.getByText(game.description),
  ];
  for (let i = 1; i < order.length; i++) {
    expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
});
```

- [ ] **Step 2:** `npx vitest run app` → FAIL
- [ ] **Step 3: トップ** を作る。見えない `h1`（`sr-only`、「Ankardo 子供向けの無料ゲーム」）→ カルーセル →「ぜんぶの ゲームを みる」→「保護者の方へ」（README の想いの文章 2 文。「各種ゲームを開発しています」は「ゲームを開発しています」にする。`/toddlers/` へは「幼児向けゲーム（2〜5歳）を見る」、`/about/` へは「このサイトについて」）。色と形は見本に合わせる（ボタンは `#ff7a45` に濃い文字、保護者の段は `bg-brand` に白文字）
- [ ] **Step 4: 詳しいページ** の順を変える。要素は 見出し（題・プレイする）／画像／本文（バッジ・説明・あそびかた）の 3 つ。縦長のゲームの 640px 以上では、画像を左の列（320px）、残りを右の列に縦に並べる。「プレイする」の高さは 48px 以上
- [ ] **Step 5: このサイトについて** の「Ankardo とは」の最初に、README の想いの文章を入れる
- [ ] **Step 6:** `featured` と `getFeaturedGames` を型・検査・テストから消す。`git grep -n featured -- site .claude docs/development.md` が 0 件
- [ ] **Step 7: 手順書** を直す。`SKILL.md` は、`featured` の行を消し、`ageRange` の 2 つの形、知育ゲームは `toddler-sections.ts` に足すこと、トップに載せるゲームは依頼者が選び `top-games.ts` と `public/videos/` を直すことを足す。`docs/development.md` は、URL の表に `/toddlers` を足し、動画の決まり（480px 幅・10 秒まで・600KB まで・音なし・H.264 の mp4）を足す
- [ ] **Step 8:** `npm test` と `npm run build` → どちらも成功
- [ ] **Step 9:** コミット `feat: トップをプレイ動画中心に作り直し、詳しいページのプレイするを上に移す`

### Task 6: ビルドした画面で確かめる

- [ ] **Step 1:** `out/` をローカルで配り、ヘッドレスブラウザ（Chromium と Playwright。サイトの依存には足さない）で、幅 390px と 1280px のトップ・幼児向け・一覧・詳しいページ（`chibi-dragon` と `name-touch`）を開く。確かめること: 横のはみ出しが無い／1280px では 2 本目、390px では 1 本目が中央で始まる／4 本とも中央へ送ると、毎回その 1 本だけが再生され、枠もそこに付く／1280px でマウスのドラッグ、390px で指のスライドで送れ、縦のスクロールも効く（指は CDP の `Input.dispatchTouchEvent` で送る。`synthesizeScrollGesture` はこの確認では動かなかった）／最初に読み込む mp4 は 1 本だけ／390×844 で「プレイする」がスクロールせずに見える／全リンクが 404 にならない／コンソールにエラーが無い
- [ ] **Step 2:** 見つけた問題を直し、`npm test` と `npm run build` をもう一度通す
- [ ] **Step 3:** 撮った画面を Artifact のページにまとめ、依頼者に見せる。実機（iPhone・Android）の自動再生の確認は公開後に頼む
- [ ] **Step 4:** `HANDOVER.md` の `## 進捗` を今の状態に直してコミットする
