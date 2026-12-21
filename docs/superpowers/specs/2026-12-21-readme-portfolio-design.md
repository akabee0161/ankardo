# README をポートフォリオの入口にする（設計）

## 目的

GitHub 全体を 1 つのポートフォリオとして見る人が、ankardo の README から成果物（公開中のゲーム）とそのリポジトリにすぐたどり着けるようにする。

## やること

1. `README.md` の題の直後の説明を差し替え、「ゲーム」「ゲーム作りの道具」の 2 つの節を「構成」の前に足す
2. 同じ範囲だけを英語にした `README.en.md` を作り、日本語版と互いにリンクする
3. `.claude/skills/new-game/SKILL.md` の手順 5（カタログに登録）に、両方の README の一覧へ 1 行足す手順を書く

## やらないこと

- 今ある技術説明の移動・英訳（英語版の末尾に、技術説明は日本語版にあると書く）
- 開発中のもの（big-fish-journey・web-novel-engine）と非公開リポジトリの掲載
- ゲームや道具のリポジトリ側の README の変更

## 案と選択

- **A: 先頭に足し、技術説明は下に残す（依頼者が選択）**。直すのが README だけで済む。下に長い説明が残る
- B: 技術説明を `site/README.md`・`shared-assets/README.md` へ移す。入口は短くなるが、正典の場所が変わり、参照元の文書も直すことになる

## README.md の先頭の文面

```markdown
# Ankardo

[English](README.en.md)

子供向けゲームサイト [ankardo.com](https://ankardo.com) の本体のリポジトリです。サイト（ゲームのカタログ）と、Cloudflare の設定、複数のゲームで使う共通素材を置いています。

ゲームは 1 本ずつ別のリポジトリで作り、`ankardo.com/play/<リポジトリ名>/` で公開しています。
```

今の「ドメイン `ankardo.com` を Cloudflare(Terraform + Wrangler)上に公開する。設計の背景…」の説明は、「構成」の節の先頭へ移す。

## 一覧

- 列は「ゲーム（サイトの紹介ページへのリンク）・内容・対象年齢・リポジトリ（GitHub へのリンク）」
- 小見出しで「ゲーム」（5 本）と「幼児向けの知育ゲーム」（9 本）に分ける
- 題と対象年齢は `site/content/games/<slug>.json` と同じにし、内容はその `description` を 1 文に縮める

| 分け方 | リポジトリ |
|---|---|
| ゲーム | character-tactics、shogi-vs-cpu、dragon-shooter、sea-defence、rungame-sample |
| 知育ゲーム | name-touch、which-one-of-two、which-one-of-four、animal-voice-quiz、nakama-match、word-picture-match、peekaboo、moji-trace、draw-and-move |
| 道具 | pixel-asset-forge（ドット絵を文字のグリッドから生成）、illust-asset-forge（キャラクターなどのイラストを画像生成 AI で生成）、mml-fm-audio（ブラウザで鳴る FM 音源と楽曲の再生ライブラリ） |

## 英語版

- 範囲は、先頭の説明・ゲームの一覧・道具の一覧
- ゲームの題は日本語の題を残し、英語の意味を添える（例: `とりでの なかまたち (Friends of the Fortress)`）。サイトとゲームは日本語だけなので、その旨を 1 行書く

## 確かめること

- 一覧の 14 本が `site/content/games/` のファイルと過不足なく一致する（日英とも）
- 載せたリンク（紹介ページ・リポジトリ）がすべて開ける
