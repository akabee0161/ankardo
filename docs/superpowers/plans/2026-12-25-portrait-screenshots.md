# 縦向きのゲームの画像を縦長で見せる 実装計画

**Goal:** 縦向きのゲームの画像を、カードと詳細ページで縦長に見せる。

**Architecture:** 向きは `site/lib/devices.ts` の `hasPortraitImages()` だけで決め、`GameCard`・`GameGallery`・詳細ページがそれを見て並べ方を変える。画像は各ゲームの main 版を 9:16 の画面で動かして撮る。

**Tech Stack:** Next.js・Tailwind CSS・Vitest

**Spec:** `docs/superpowers/specs/2026-12-25-portrait-screenshots-design.md`

**実行方法:** ネイティブ（同じセッションで続けて実装する）

## Task 1: 向きの判定と表示

- [x] `site/lib/devices.test.ts`: 縦だけ→true、縦と横の両方→false、横だけ→false、画像なし→false
- [x] `site/components/GameCard.test.tsx`・`GameGallery.test.tsx`: 縦向きは 9:16 の枠、横向きは 16:9 の枠
- [x] 失敗を確かめてから、`hasPortraitImages(game: { devices: DeviceKey[]; images?: string[] }): boolean`、`GameGallery` の `portrait?: boolean`、カードと詳細ページの並べ方を実装する

## Task 2: 画像の撮り直し

- [x] `site/lib/screenshots.test.ts`: 全ゲームの画像について、ファイルがあり、縦向きは 9:16・横向きは 16:9 で、300KB 以内であること
- [x] 失敗を確かめてから、5 本・14 枚を撮り直す

## Task 3: 決まりと仕上げ

- [x] `SKILL.md`・`README.md`・`HANDOVER.md` を直す
- [x] `npm test`・`npm run build` を通し、PC とスマホの幅で画面を撮って確かめる

## Review Focus

- 縦と横の両方で遊べるゲーム: 今までどおり 16:9
- 画像が 1 枚の縦向きのゲーム: 小さい画像の列を出さない
- 画像が 5 枚の縦向きのゲーム: スマホで小さい画像の列がはみ出さない
