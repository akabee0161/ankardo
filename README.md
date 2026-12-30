# Ankardo

子供向けゲームサイト [ankardo.com](https://ankardo.com) の本体と、ゲームを続けて作るための仕組みを置いたリポジトリです。

*The home of ankardo.com, a free game site for kids, and of the workflow I use to keep making games for it. → [English README](README.en.md)*

私は子供のころ、ゲームを通して大人たちから多くの愛や夢を受け取りました。私自身も、子供たちにゲームを通して多くのことを与えたいと考えています。子供に愛や夢を届け、親が安心して一人で遊ばせられることを目標に各種ゲームを開発しています。

▶ [ankardo.com で遊ぶ](https://ankardo.com)（スマホ・タブレット・PC のブラウザ）

<p>
  <img src="site/public/screenshots/big-fish-journey/01.png" height="240" alt="オオモノ釣りの旅">
  <img src="site/public/screenshots/become-big-fish/01.png" height="240" alt="めざせ オオモノ">
  <img src="site/public/screenshots/chibi-dragon/01.png" height="240" alt="ちびドラゴンの そらのぼり">
  <img src="site/public/screenshots/character-tactics/01.png" height="240" alt="ロランと 誓いの 騎士団">
</p>

## ゲーム

| ゲーム | 内容 | 対象年齢 | リポジトリ |
|---|---|---|---|
| [オオモノ釣りの旅](https://ankardo.com/games/big-fish-journey/) | 川や海を旅して、魚とオオモノを釣り、図鑑を埋める釣りゲーム | 5〜10歳 | [big-fish-journey](https://github.com/akabee0161/big-fish-journey) |
| [めざせ オオモノ](https://ankardo.com/games/become-big-fish/) | 魚になって泳ぎ、食べて大きくなり、オオモノに変身する 3D アクション | 4〜8歳 | [become-big-fish](https://github.com/akabee0161/become-big-fish) |
| [ちびドラゴンの そらのぼり](https://ankardo.com/games/chibi-dragon/) | ちびドラゴンが仲間を助けながら空をのぼる縦スクロールシューティング | 5〜8歳 | [chibi-dragon](https://github.com/akabee0161/chibi-dragon) |
| [ロランと 誓いの 騎士団](https://ankardo.com/games/character-tactics/) | 王子ロランと仲間を率いて敵の本拠地へ攻め込む、物語つきのリアルタイム侵攻シミュレーション | 6〜10歳 | [character-tactics](https://github.com/akabee0161/character-tactics) |
| [しょうぎ どうじょう](https://ankardo.com/games/shogi-vs-cpu/) | コンピュータと対戦する本将棋。強さを選べる | 8歳〜 | [shogi-vs-cpu](https://github.com/akabee0161/shogi-vs-cpu) |
| [Dragon Shooter](https://ankardo.com/games/dragon-shooter/) | ドラゴンを撃ち落とすシューティング | 8歳〜 | [dragon-shooter](https://github.com/akabee0161/dragon-shooter) |
| [Sea Defence](https://ankardo.com/games/sea-defence/) | サメから卵を守るタワーディフェンス。カジキになって、卵から生まれる仲間たちと戦う | 5〜8歳 | [sea-defence](https://github.com/akabee0161/sea-defence) |
| [Space Runner](https://ankardo.com/games/rungame-sample/) | 宇宙が舞台のエンドレスランナー | 5〜8歳 | [rungame-sample](https://github.com/akabee0161/rungame-sample) |

### 幼児向けの知育ゲーム

| ゲーム | 内容 | 対象年齢 | リポジトリ |
|---|---|---|---|
| [なまえタッチ](https://ankardo.com/games/name-touch/) | 絵をタッチすると、名前を読み上げる | 2歳〜 | [name-touch](https://github.com/akabee0161/name-touch) |
| [どれかな？](https://ankardo.com/games/which-one-of-two/) | 声で聞かれた絵を選ぶ | 2歳〜 | [which-one-of-two](https://github.com/akabee0161/which-one-of-two) |
| [どれかな？（4つ）](https://ankardo.com/games/which-one-of-four/) | 声で聞かれた絵を、より多くの中から選ぶ | 3歳〜 | [which-one-of-four](https://github.com/akabee0161/which-one-of-four) |
| [なきごえあて](https://ankardo.com/games/animal-voice-quiz/) | 鳴き声を聞いて、鳴いた動物を選ぶ | 3歳〜 | [animal-voice-quiz](https://github.com/akabee0161/animal-voice-quiz) |
| [なかまさがし](https://ankardo.com/games/nakama-match/) | お手本の絵と同じ仲間を選ぶ | 3歳〜 | [nakama-match](https://github.com/akabee0161/nakama-match) |
| [もじとえ](https://ankardo.com/games/word-picture-match/) | 絵とひらがなの名前を結び付ける | 4歳〜 | [word-picture-match](https://github.com/akabee0161/word-picture-match) |
| [いないいないばあ](https://ankardo.com/games/peekaboo/) | 隠れている絵をタッチすると、「ばー！」と出てくる | 2歳〜 | [peekaboo](https://github.com/akabee0161/peekaboo) |
| [もじなぞり](https://ankardo.com/games/moji-trace/) | ひらがなを、書き順どおりに指でなぞる | 4歳〜 | [moji-trace](https://github.com/akabee0161/moji-trace) |
| [うごくおえかき・ぬりえ](https://ankardo.com/games/draw-and-move/) | 描いた絵や色をぬった絵が動き出す | 2歳〜 | [draw-and-move](https://github.com/akabee0161/draw-and-move) |

## 開発における工夫など

ゲームは 1 本ずつ別のリポジトリで作り、`ankardo.com/play/<リポジトリ名>/` に独立して公開します。1 本ごとに一から作らず、どのゲームでも要るものを道具と手順にして、早く、同じ品質で作れるようにしています。手順は、Claude Code が読む手順書 [`new-game/SKILL.md`](.claude/skills/new-game/SKILL.md) にまとめています。

```mermaid
flowchart LR
  A["配信の設定"] --> B["ゲーム本体の開発"] & C["素材の制作"]
  B & C --> D["プレビューで試遊"] --> E["本番公開"] --> F["カタログ登録"]
```

| 工程 | 仕組み | 置き場所 |
|---|---|---|
| 配信の設定 | ゲームのリポジトリを作り、`ankardo.com/play/<リポジトリ名>/` で配信できる設定をする。ひな形があるものは、写して始める | [`templates/`](templates) |
| ゲーム本体の開発 | 何を作るか、どう設計するかは私が決め、実装は主に Claude Code が進める | 各ゲームのリポジトリ |
| 素材の制作 | ドット絵・イラストの道具をゲームのリポジトリへコピーし、ゲームに合わせて直しながら使う。使い回す素材は、ここから各ゲームへ配る | [pixel-asset-forge](https://github.com/akabee0161/pixel-asset-forge)・[illust-asset-forge](https://github.com/akabee0161/illust-asset-forge)・[`shared-assets/`](shared-assets) |
| プレビューで試遊 | `develop` へのマージで上がるプレビュー（ログインした人だけが開ける）で、遊んで確かめる | [`preview.yml`](.claude/skills/new-game/preview.yml) |
| 本番公開 | `main` へのマージで本番に出す | 各ゲームの `deploy.yml` |
| カタログ登録 | 題・説明・画面の画像を、サイトに登録する | [`site/content/games/`](site/content/games) |

## 開発

Node.js 22 以上が必要です。サイトは Next.js の静的書き出しで、Cloudflare Workers から配信します。

```bash
cd site
npm install
npm run dev     # 開発サーバ
npm test        # テスト
npm run build   # 静的書き出し（out/）
```

| 場所 | 中身 |
|---|---|
| `site/` | カタログサイト。ゲームは `site/content/games/<slug>.json` を足すと載る |
| `infra/` | Cloudflare のゾーン・DNS・SSL の設定（Terraform） |
| `shared-assets/`・`illust-asset-forge/` | 知育ゲームの共通素材と、その絵を作る道具のコピー |
| `templates/`・`scripts/` | ゲームのひな形と、道具・素材・ひな形を配るスクリプト |

`main` へのマージで、GitHub Actions が変わったところだけを反映します。`infra/` の反映には承認が要ります。

## 詳しい文書

- [`docs/development.md`](docs/development.md)：リポジトリの構成、命名、URL の割り当て、サイトとインフラの開発、デプロイ
- [`docs/shared-assets.md`](docs/shared-assets.md)：共通素材の中身、作り方、配り方
- [`docs/superpowers/`](docs/superpowers)：設計書と計画。書いた時点の記録で、後から直さない

## ライセンスとクレジット

- 声: VOICEVOX:ずんだもん
- 共通素材の出典と条件は [`shared-assets/chiiku/CREDITS.md`](shared-assets/chiiku/CREDITS.md)
