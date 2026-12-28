# Ankardo

[English](README.en.md)

子供向けゲームサイト [ankardo.com](https://ankardo.com) の本体のリポジトリです。サイト（ゲームのカタログ）と、Cloudflare の設定、複数のゲームで使う共通素材を置いています。

ゲームは 1 本ずつ別のリポジトリで作り、`ankardo.com/play/<リポジトリ名>/` で公開しています。

## ゲーム

| ゲーム | 内容 | 対象年齢 | リポジトリ |
|---|---|---|---|
| [オオモノ釣りの旅](https://ankardo.com/games/big-fish-journey/) | 川や海を旅して、91 種の魚とオオモノを釣り、図鑑を埋める釣りゲーム | 5〜8歳 | [big-fish-journey](https://github.com/akabee0161/big-fish-journey) |
| [めざせ オオモノ](https://ankardo.com/games/become-big-fish/) | 魚になって泳ぎ、食べて大きくなり、オオモノに変身する 3D アクション | 4〜8歳 | [become-big-fish](https://github.com/akabee0161/become-big-fish) |
| [ちびドラゴンの そらのぼり](https://ankardo.com/games/chibi-dragon/) | ちびドラゴンが仲間を助けながら空をのぼる、全 5 ステージの縦スクロールシューティング | 5〜8歳 | [chibi-dragon](https://github.com/akabee0161/chibi-dragon) |
| [ロランと 誓いの 騎士団](https://ankardo.com/games/character-tactics/) | 王子ロランと仲間を率いて敵の本拠地へ攻め込む、物語つきのリアルタイム侵攻シミュレーション | 6〜10歳 | [character-tactics](https://github.com/akabee0161/character-tactics) |
| [しょうぎ どうじょう](https://ankardo.com/games/shogi-vs-cpu/) | コンピュータと対戦する本将棋。強さは 3 段階 | 8歳〜 | [shogi-vs-cpu](https://github.com/akabee0161/shogi-vs-cpu) |
| [Dragon Shooter](https://ankardo.com/games/dragon-shooter/) | ドラゴンを撃ち落とす全 5 ステージのシューティング | 8歳〜 | [dragon-shooter](https://github.com/akabee0161/dragon-shooter) |
| [Sea Defence](https://ankardo.com/games/sea-defence/) | タコと珊瑚を置いて、サメから卵を守るタワーディフェンス | 5〜8歳 | [sea-defence](https://github.com/akabee0161/sea-defence) |
| [Space Runner](https://ankardo.com/games/rungame-sample/) | 宇宙が舞台のエンドレスランナー | 5〜8歳 | [rungame-sample](https://github.com/akabee0161/rungame-sample) |

### 幼児向けの知育ゲーム

| ゲーム | 内容 | 対象年齢 | リポジトリ |
|---|---|---|---|
| [なまえタッチ](https://ankardo.com/games/name-touch/) | 絵をタッチすると、名前を読み上げる | 2歳〜 | [name-touch](https://github.com/akabee0161/name-touch) |
| [どれかな？](https://ankardo.com/games/which-one-of-two/) | 声で聞かれた絵を、2 つの中から選ぶ | 2歳〜 | [which-one-of-two](https://github.com/akabee0161/which-one-of-two) |
| [どれかな？（4つ）](https://ankardo.com/games/which-one-of-four/) | 声で聞かれた絵を、4 つの中から選ぶ | 3歳〜 | [which-one-of-four](https://github.com/akabee0161/which-one-of-four) |
| [なきごえあて](https://ankardo.com/games/animal-voice-quiz/) | 鳴き声を聞いて、鳴いた動物を選ぶ | 3歳〜 | [animal-voice-quiz](https://github.com/akabee0161/animal-voice-quiz) |
| [なかまさがし](https://ankardo.com/games/nakama-match/) | お手本の絵と同じ仲間を選ぶ | 3歳〜 | [nakama-match](https://github.com/akabee0161/nakama-match) |
| [もじとえ](https://ankardo.com/games/word-picture-match/) | 絵とひらがなの名前を結び付ける | 4歳〜 | [word-picture-match](https://github.com/akabee0161/word-picture-match) |
| [いないいないばあ](https://ankardo.com/games/peekaboo/) | 隠れている絵をタッチすると、「ばー！」と出てくる | 2歳〜 | [peekaboo](https://github.com/akabee0161/peekaboo) |
| [もじなぞり](https://ankardo.com/games/moji-trace/) | ひらがなを、書き順どおりに指でなぞる | 4歳〜 | [moji-trace](https://github.com/akabee0161/moji-trace) |
| [うごくおえかき・ぬりえ](https://ankardo.com/games/draw-and-move/) | 描いた絵や色をぬった絵が動き出す | 2歳〜 | [draw-and-move](https://github.com/akabee0161/draw-and-move) |

## ゲーム作りの道具

| リポジトリ | 内容 |
|---|---|
| [pixel-asset-forge](https://github.com/akabee0161/pixel-asset-forge) | ドット絵を、文字のグリッド（1 文字 = 1 ピクセル）から生成する |
| [illust-asset-forge](https://github.com/akabee0161/illust-asset-forge) | キャラクターなどのイラストを、画像生成 AI で生成する |
| [mml-fm-audio](https://github.com/akabee0161/mml-fm-audio) | ブラウザで鳴る FM 音源と、楽曲（MML）の再生ライブラリ |

## 構成

モノレポ構成。ドメイン `ankardo.com` を Cloudflare(Terraform + Wrangler)上に公開する。

設計の背景・経緯は `docs/superpowers/specs/2026-08-12-ankardo-infra-design.md` 参照(このドキュメント運用ルールについては下記「ドキュメント運用ルール」を参照)。

```text
ankardo/
├── README.en.md  # 英語版(サイトの説明とゲーム・道具の一覧だけ)
├── infra/     # Terraform (Cloudflareゾーン・DNS・SSL設定)
├── site/      # Next.js カタログサイト(静的書き出し、トップ・一覧・個別詳細・このサイトについて)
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

ゲーム本体はゲームごとに別リポジトリとして作成し、`ankardo.com/play/<slug>/*` に独立デプロイする(このリポジトリの対象外)。ただし、複数のゲームで使う素材は、このリポジトリが作って各ゲームへ配る(下記「共通素材」)。

### 共通素材

幼児向けの知育ゲーム(2〜4 歳向けに何本か作る)が使う素材を、このリポジトリで作って各ゲームへ配る。素材は `shared-assets/chiiku/` にある。

| 場所 | 中身 | 作り方 |
|---|---|---|
| `items.json` | 21 種類(どうぶつ 6・むし 3・みずのいきもの 3・やさい 4・たべもの 5)の ID・種類・名前・ひらがな・読み上げの文 | 手で書く。ID は `illust-asset-forge/characters/<id>/` と同じ |
| `img/<id>.webp` | 絵(背景透明、512×512。絵の長い辺が枠の約 90%) | `illust-asset-forge` で生成・書き出し(`characters/<id>/object.png`)したものを `shared-assets/tools/build_images.py` で webp にする。枠に占める大きさをそろえるため、`character.yaml` の `cutouts.object.outputs[].box` に、絵の外接の正方形(長辺が枠の 90%、片側の余白 5%)を、元の 1024 の絵の座標で書く(全体を縮めると、てんとうむし 8%・ぞう 71% のようにばらつく。`illust-asset-forge/tests/test_chiiku_objects.py` が、全種類に正方形の `box` があることを確かめる) |
| `place/<id>.webp`（`grass`・`box`・`leaf`） | いないいないばあの、隠れる場所の絵（背景透明、512×512。`img/` の絵の前に重ねる） | `illust-asset-forge` で生成・書き出し（`characters/place-<id>/object.png`。草むら・箱・葉っぱの 3 つ）したものを `build_images.py --places` で webp にする。このゲームでしか使わないが、全部の知育ゲームに写される（3 つで 100KB 前後）。うごくおえかきの場面の絵も、同じ場所に置く想定 |
| `line/<id>.webp` | ぬりえの線画（うごくおえかき・ぬりえ。21 種類。512×512。外側は透明、内側は白） | 18 種類は `img/` の絵から自動で作る: `illust-asset-forge/.venv/bin/python shared-assets/tools/build_lineart.py`（白に重ねて輝度を測り、45 以下を黒・80 以上を白にする。幅 11px より太い暗い面（牛の模様・足もとのしみ）は縁 5px だけ残し、中を白にする。`dragonfly` は羽が透明で輝度では線が取れないので、外周を線にする）。`bread`・`strawberry`・`spaghetti` は forge で生成した線画（`characters/line-<id>/`、画風 `coloring-line`）で、`build_images.py --lines` で書き出す（紙色を白にする。しきい値は生成した線が薄いので別）。置き場を `img/` と分けたのは、同じ名前の絵と線画を混ぜないため |
| `voice/<id>.wav`・`voice/ask-<id>.wav`・`voice/ok-<id>.wav`・`voice/again.wav`・`voice/nakama.wav`・`voice/kore.wav`・`voice/moji.wav`・`voice/baa.wav`・`voice/trace.wav`・`voice/kaite.wav`・`voice/nutte.wav`・`voice/dekita.wav`・`voice/kana-<コードポイント 16 進>.wav`(16 個。い は `kana-3044`)・`voice/manifest.json` | 名前の声と、決まり文句の声(「〇〇は どれ？」「そう、〇〇！」「もういっかい やる？」「おなじ なかまは どれ？」「これは なに？」「この もじは どれ？」「ばー！」(いないいないばあ。「ば」が高め・「ー」が低め)、「なぞってね」(もじなぞり。`な→ ぞ↑ っ↑ て↓ ね↓`)、「かいてね」(うごくおえかき。`か→ い↑↑ て↓ ね↓`)・「ぬってね」(既定のまま)・「できたね」(`で→ き↓↓ た↓↓ ね↓`。矢印 1 つ = 半音 4)と、なぞる字 16 個の読み(もじなぞり。1 字だけ。ゆっくり・前後に間・音量をそろえる。い・う は半音 5 高い)。VOICEVOX:ずんだもん) | `shared-assets/tools/voice.py --speaker 3`(VOICEVOX Engine を `~/opt/voicevox_engine/run --host 127.0.0.1` で起動しておく)。決まり文句の文と、声の高さの直しは `shared-assets/tools/phrases.json`(`contour` が「どれ？」「そう、」の抑揚、`name_contour` が名前そのものの高さ、`text` が Engine の読み誤りの書き直し。`contour` の `relative: true` は、Engine が付けた高さからの差(半音 = 0.0578。声の無い「っ」には効かない)。`speed`・`pre`・`post` は速さと前後の間、`loudness` は合成後に声のある部分の音量をそろえる目標(dBFS)。キーに `*` を書くと、一致するすべての文に当てはまり、完全に一致するキーが優先される。この Engine の `kana` は、アクセント句の途中にアクセント記号を置くと句が割れるので、使わない) |
| `sfx/correct.wav`・`sfx/wrong.wav` | 正解・不正解のやさしい音(自作) | `python shared-assets/tools/sfx.py`(標準ライブラリだけ。同じ入力から同じ音) |
| `cry/<id>.wav` | 鳴き声(どうぶつ 6 つだけ) | Wikimedia Commons・Freesound の再配布可の録音を切り出したもの。出典と条件は `CREDITS.md` |
| `CREDITS.md` | 出典・条件・ゲームの画面に出すクレジットの文 | 手で書く。素材を替えたら直す(`shared-assets/tools/tests/test_credits.py` が、全部の鳴き声と声の話者が載っているかを確かめる) |

ゲームへは `scripts/copy-assets.sh chiiku <ゲームリポジトリのパス>` で配る。`<ゲーム>/public/chiiku/` を丸ごと置き換え、コピー元の commit を `<ゲーム>/chiiku-assets.md` に書く(コミットはしない)。鳴き声を鳴らさないゲームは `--no-cry` を付けて、`cry/`(CC BY-SA の録音を含む)を入れない。ゲームは自分のリポジトリにコピーされた素材だけを読むので、ここで素材を直しても、コピーし直すまで公開中のゲームは変わらない。素材は `ankardo.com` から配らない(名前の変更・削除で、何も変えていないゲームの絵が出なくなるため)。

- 種類(`items.json` の `categories`)は、`animal`(どうぶつ)・`insect`(むし)・`sea`(みずのいきもの)・`vegetable`(やさい)・`food`(たべもの)。`sea` の表示名は、最初は「うみのいきもの」だったが、金魚(淡水魚)を含むため、PR #28 のレビュー指摘で「みずのいきもの」にした。設計書・計画の「20 種類」「`fish`」「うみ」は、この 21 種類・`sea`・「みずのいきもの」に読み替えて読む
- 絵の生成は Modal の T4 で行う(`illust-asset-forge/README.md` の 10)。Modal アプリの名前は `ankardo-chiiku`、モデルの Volume は forge 本体と同じ `illust-asset-forge-models`。生成の前に、枚数と見込みの金額を依頼者に伝える
- `illust-asset-forge/UPSTREAM.md` に、forge のコピーで直したことと、ものの絵を作って分かったこと(背景の消し方など)を書いている
- テスト: `illust-asset-forge/.venv/bin/pytest shared-assets/tools/tests`(素材の道具)、`bash scripts/copy-assets.test.sh`(コピーの道具)、`bash scripts/copy-template.test.sh`(ひな形を写す道具)、`./scripts/check-chiiku-template.sh`(ひな形そのもの。npm の取得でネットワークを使う)
- `shared-assets/` と `illust-asset-forge/` を直しても、カタログサイトのデプロイ(`site.yml`)は動かない(`site/**` の変更でだけ動く)

### ゲームリポジトリの命名規則

`<slug>` にはゲームリポジトリの名前をそのまま使う(例: リポジトリ `rungame-sample` → `ankardo.com/play/rungame-sample/*`、`site/content/games/rungame-sample.json`)。プレフィックス(`ankardo-game-`等)は付けない。新しいゲームリポジトリを立ち上げる手順は `.claude/skills/new-game/SKILL.md` 参照。

### ルーティング

| パス | 所有者 | 内容 |
|---|---|---|
| `ankardo.com/` | カタログ(`site/`) | トップページ |
| `ankardo.com/games` | カタログ(`site/`) | ゲーム一覧ページ |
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
npm test       # Vitest でバリデーション・MobileNav・sitemap/robots のテストを実行
npm run build  # 静的書き出し (out/)
```

`MobileNav` のテストだけはファイル冒頭の docblock で `jsdom` 環境を指定している。他のテストは `node` 環境で動く。

ゲームを追加する場合は `site/content/games/<slug>.json` を追加すると一覧・詳細ページに反映される。`slug`/`title`/`description`/`playUrl`/`genre`/`devices`/`ageRange`/`players`/`difficulty` が必須。`genre` は `site/lib/genres.ts` の `GENRES` に、`devices` は `site/lib/devices.ts` の `DEVICES` に定義されたキーである必要がある(`site/lib/games.ts` の `getAllGames()` がビルド時に検証し、不正な場合はエラーになる)。ゲームを追加すると `sitemap.xml` にも自動で載る(カタログ内のページのみ。`/play/<slug>/*` は含めない)。絶対URLの基準は `site/lib/site.ts` の `SITE_URL`。スクリーンショットは `site/public/screenshots/<slug>/` に、横向きのゲームは16:9、縦向きのゲームは9:16で置く。あわせて `site/public/_redirects` に `/games/<slug> /games/<slug>/ 301` を1行足す(末尾スラッシュなしの URL を正規の URL へ恒久転送するため。足し忘れると `site/lib/redirects.test.ts` が失敗し、デプロイが止まる)。`/games/:slug` のようなプレースホルダは `/games/` 配下の `.txt` まで転送してしまうので使わない。フィールドとアセットの詳細は `.claude/skills/new-game/SKILL.md` 参照。ゲームリポジトリ側の初期設定も同ファイル参照。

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
- **最新の状態を表す正典はこの `README.md`(および各ディレクトリの `README.md`、例: `infra/README.md`)。** 実装・手順・制約・前提が変わったら、更新するのはこちら。
- **`HANDOVER.md` はセッション間の作業引き継ぎ用ワーキングメモ。** 直前セッションでの作業内容・残タスクを記録する目的で、セッションごとに上書きされる。恒久的な正典ではない。
- 使い分け: 「なぜこの設計にしたか」を知りたいときはログ(`docs/`)を読む。「今どう動くか・どう操作するか」を知りたいときは正典(README群)を読む。**両者が食い違う場合は常に正典が正しい。**
