# 開発の手引き

## 構成

モノレポ構成。ドメイン `ankardo.com` を Cloudflare(Terraform + Wrangler)上に公開する。

設計の背景・経緯は `docs/superpowers/specs/2026-08-12-ankardo-infra-design.md` 参照(このドキュメント運用ルールについては下記「ドキュメント運用ルール」を参照)。

```text
ankardo/
├── README.en.md  # 英語版の README
├── docs/      # 開発の文書(development.md・shared-assets.md)と、設計書・計画(superpowers/)
├── infra/     # Terraform (Cloudflareゾーン・DNS・SSL設定)
├── site/      # Next.js カタログサイト(静的書き出し、トップ・一覧・幼児向け・個別詳細・このサイトについて)
├── illust-asset-forge/  # forge(イラスト生成)のコピー。知育ゲームの共通の絵をここで作る
├── shared-assets/       # 書き出した共通素材(chiiku/: 絵・名前の声・鳴き声・クレジット)と、その道具(tools/)
├── templates/
│   └── chiiku-game/     # 知育ゲームのひな形(Vite + TypeScript。なまえタッチの共通部分・⏏・はねる動き)
├── scripts/
│   ├── copy-forge.sh    # forge をゲームリポジトリへコピーする
│   ├── copy-assets.sh   # shared-assets の素材をゲームリポジトリへコピーする
│   ├── copy-template.sh # 知育ゲームのひな形を空のゲームリポジトリへ写し、slug・題・日付を置き換える
│   ├── check-chiiku-template.sh  # ひな形を写して素材を入れ、npm ci・テスト・lint・ビルドが通るか確かめる
│   └── setup-game-secrets.sh
└── .github/workflows/
    ├── infra.yml  # infra/ 変更時の terraform plan/apply
    └── site.yml   # site/ 変更時の next build → wrangler deploy
```

ゲーム本体はゲームごとに別リポジトリとして作成し、`ankardo.com/play/<slug>/*` に独立デプロイする(このリポジトリの対象外)。ただし、複数のゲームで使う素材は、このリポジトリが作って各ゲームへ配る([共通素材](shared-assets.md))。

### ゲームリポジトリの命名規則

`<slug>` にはゲームリポジトリの名前をそのまま使う(例: リポジトリ `sea-defence` → `ankardo.com/play/sea-defence/*`、`site/content/games/sea-defence.json`)。プレフィックス(`ankardo-game-`等)は付けない。新しいゲームリポジトリを立ち上げる手順は `.claude/skills/new-game/SKILL.md` 参照。

### ルーティング

| パス | 所有者 | 内容 |
|---|---|---|
| `ankardo.com/` | カタログ(`site/`) | トップページ |
| `ankardo.com/games` | カタログ(`site/`) | ゲーム一覧ページ |
| `ankardo.com/toddlers` | カタログ(`site/`) | 幼児向けゲーム(知育ゲームを、することで分けて並べる。親が見るページ) |
| `ankardo.com/about` | カタログ(`site/`) | このサイトについて(目的・安全性の方針・運営者と連絡先) |
| `ankardo.com/games/<slug>` | カタログ(`site/`) | 個別ゲームのランディング/詳細ページ |
| `ankardo.com/sitemap.xml` / `ankardo.com/robots.txt` | カタログ(`site/`) | 検索エンジン向け(`site/app/sitemap.ts` / `site/app/robots.ts`) |
| `ankardo.com/play/<slug>/*` | 各ゲームリポジトリ | プレイ可能なゲーム本体(独立デプロイ) |

## 開発

### site/ (Next.js カタログサイト)

```bash
cd site
npm install
npm run dev    # 開発サーバ
npm test       # Vitest のテストを実行
npm run build  # 静的書き出し (out/)
```

画面の部品とページのテスト(`*.test.tsx`)は、ファイル冒頭の docblock で `jsdom` 環境を指定している。他のテストは `node` 環境で動く。

ゲームを追加する場合は `site/content/games/<slug>.json` を追加すると一覧・詳細ページに反映される。`slug`/`title`/`description`/`playUrl`/`genre`/`devices`/`ageRange`/`players`/`difficulty` が必須。`genre` は `site/lib/genres.ts` の `GENRES` に、`devices` は `site/lib/devices.ts` の `DEVICES` に定義されたキーである必要がある(`site/lib/games.ts` の `getAllGames()` がビルド時に検証し、不正な場合はエラーになる)。ゲームを追加すると `sitemap.xml` にも自動で載る(カタログ内のページのみ。`/play/<slug>/*` は含めない)。絶対URLの基準は `site/lib/site.ts` の `SITE_URL`。スクリーンショットは `site/public/screenshots/<slug>/` に、横向きのゲームは16:9、縦向きのゲームは9:16で置く。あわせて `site/public/_redirects` に `/games/<slug> /games/<slug>/ 301` を1行足す(末尾スラッシュなしの URL を正規の URL へ恒久転送するため。足し忘れると `site/lib/redirects.test.ts` が失敗し、デプロイが止まる)。`/games/:slug` のようなプレースホルダは `/games/` 配下の `.txt` まで転送してしまうので使わない。フィールドとアセットの詳細は `.claude/skills/new-game/SKILL.md` 参照。ゲームリポジトリ側の初期設定も同ファイル参照。

知育ゲーム(`education`)は `site/lib/toddler-sections.ts` にも足す。

#### トップのプレイ動画

トップのカルーセル(`site/components/GameCarousel.tsx`)で流す。載せるゲームと順番は `site/lib/top-games.ts` に書く。選ぶのは依頼者。変えるときは、`site/lib/top-games.test.ts` の順番も直す(直さないと `npm test` が失敗し、デプロイが止まる)。

| 項目 | 決まり |
|---|---|
| 置き場所 | `site/public/videos/<slug>.mp4` と、静止画(動画の 1 コマ)の `<slug>.jpg` |
| 形式 | H.264 の mp4、音なし |
| 大きさ | 幅 480px(縦長 9:16)、10 秒まで、1 本 600KB まで(超えると `site/lib/top-games.test.ts` が失敗する) |

静止画は、読み込むまでの間と、動きを減らす設定・自動再生できない端末で出る。

#### ブランドアセット

- シンボルは `site/components/CatfishMark.tsx`（ナマズの正面顔、SVG 1点）。色は `currentColor` で、呼び出し側が決める
- ブランド色は藍 `#1f3a5f`。`site/app/globals.css` の `@theme` に `--color-brand` として定義し、`text-brand` / `bg-brand` で使う。既存ボタンの `bg-neutral-900` は据え置き
- ファビコンは `site/app/icon.svg`(白地の角丸四角＋藍のナマズ)。Next.js のファイル規約で `<link rel="icon">` が自動生成される
- ヘッダー/フッターのリンクは `site/lib/nav.ts` に集約する。リンクを増やすときはこのファイルだけを変更する
- Webフォントは読み込まない(表示速度優先の既存方針)

### infra/ (Terraform)

Cloudflareゾーン・DNS・SSL設定を管理する。ローカルでの `terraform apply` はユーザーの明示的な承認を得てから実行する(エージェントが無承認で実行してはならない)。既知の制約(Terraform stateがCIとローカルで共有されていない件)は `infra/README.md` 参照。

Google Search Console はドメイン プロパティ(`ankardo.com`)で登録しており、所有権確認用の TXT レコードは Cloudflare 上に置いたまま Terraform の管理外にしている(理由は `infra/README.md` の「Terraform の管理外のレコード」)。レコードを消すと所有権が失効するため削除しない。Google Analytics などのページ内解析は入れていない(about ページの「Cookie は使わない」という記述と両立させるため)。

## デプロイ

- `infra/**` を変更してmainにpush → `Infra (Terraform)` ワークフローが `terraform apply` を実行(production environmentの承認が必要)
- `site/**` を変更してmainにpush → `Site (Next.js)` ワークフローが `next build` → `wrangler deploy` を実行(承認なしで自動デプロイされる。environment は使わず、Cloudflare の認証情報はリポジトリの secret `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` から読む)
- `wrangler deploy` で使う wrangler のバージョンは `.github/workflows/site.yml` の `wranglerVersion` で固定している。3.113.0 より古い wrangler では `site/public/_redirects` が転送ルールとして読まれず、ただのファイルとして公開される(2026-10 に `/games` の 301 が効かず 307 になっていた原因)。バージョンを外したり下げたりしないこと

- ゲームのリポジトリは、`develop` ブランチへのマージで確認用のプレビュー（Cloudflare Access の受付の後ろ）が自動で上がり、本番へは `develop` から `main` への PR で出す。ひな形は `.claude/skills/new-game/preview.yml`（`site/lib/preview-template.test.ts` で固定）、手順は `.claude/skills/new-game/SKILL.md` 参照

## ドキュメント運用ルール

- **`docs/superpowers/` 配下(specs / plans)は作成時点のログ。** ファイル名の日付時点での記録として扱い、後から実装や運用が変わっても遡って更新しない。「未実施」「TODO」等の当時の記述が現状と食い違っていても、それはバグではなく履歴。
- **最新の状態を表す正典は `README.md`、この文書と [`shared-assets.md`](shared-assets.md)、各ディレクトリの `README.md`(例: `infra/README.md`)。** 実装・手順・制約・前提が変わったら、更新するのはこちら。
- **`HANDOVER.md` はセッション間の作業引き継ぎ用ワーキングメモ。** 直前セッションでの作業内容・残タスクを記録する目的で、セッションごとに上書きされる。恒久的な正典ではない。
- 使い分け: 「なぜこの設計にしたか」を知りたいときはログ(`docs/`)を読む。「今どう動くか・どう操作するか」を知りたいときは正典(上に挙げた文書)を読む。**両者が食い違う場合は常に正典が正しい。**

## ゲーム作りの道具

| リポジトリ | 内容 |
|---|---|
| [pixel-asset-forge](https://github.com/akabee0161/pixel-asset-forge) | ドット絵を、文字のグリッド（1 文字 = 1 ピクセル）から生成する |
| [illust-asset-forge](https://github.com/akabee0161/illust-asset-forge) | キャラクターなどのイラストを、画像生成 AI で生成する |
| [mml-fm-audio](https://github.com/akabee0161/mml-fm-audio) | ブラウザで鳴る FM 音源と、楽曲（MML）の再生ライブラリ |
