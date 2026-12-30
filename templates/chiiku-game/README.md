# __TITLE__ (chiiku-template-slug)

【何をするゲームかを1文で。「〜します」まで】。【対象年齢】歳からの、字が読めなくても遊べる知育ゲームです。

*【One sentence in English】. An educational game for ages 【対象年齢】 and up; no reading needed. → [English README](README.en.md)*

▶ [遊ぶ](https://ankardo.com/play/chiiku-template-slug/)（タブレット・スマホの横向き・PC。無料で、広告も登録もありません）

<img src="https://ankardo.com/screenshots/chiiku-template-slug/01.png" width="480" alt="__TITLE__の画面">

## 遊び方

- 【操作と起きることを、2〜3個】
- 左上のボタンを長押しすると、はじめの画面に戻る

## 開発

[Ankardo](https://github.com/akabee0161/ankardo) の知育ゲームに共通のひな形と素材から作っています。TypeScript と Vite で書いています。

```bash
npx npm@10 ci   # npm 10 で入れる（CI と同じ版）
npm run dev     # 開発サーバ
npm test        # テスト
npm run build   # 型の検査とビルド
```

| 場所 | 中身 |
|---|---|
| `src/game/` | このゲームの遊び |
| `src/common/` | 知育ゲームに共通の部分（音・画面・長押しなど）。ひな形の写し |
| `public/chiiku/` | 共通の絵と声。ankardo からのコピーなので、ここでは直さない |

`develop` へのマージで確認用のプレビュー、`main` へのマージで本番に、GitHub Actions が公開します。

## 詳しい文書

- [開発の手引き](docs/development.md)：作り方と、直すときの注意

## ライセンスとクレジット

- 声: VOICEVOX:ずんだもん
- 素材の出典と条件は [`public/chiiku/CREDITS.md`](public/chiiku/CREDITS.md)
