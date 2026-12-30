# 共通素材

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
