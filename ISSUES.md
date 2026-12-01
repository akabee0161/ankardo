# 課題（直さないと決めたもの）

直す時期が来たら、ここから拾って直す。直したら、その項目を消す。

## PR #28 のレビュー指摘のうち、見送ったもの（2026-11-25）

どれも、いまの使い方（1 人が順に動かす・今あるテンプレート名だけを使う）では起きない。条件が変わったら直す。

### 1. 同じキャラクターの取り込みを並行実行すると、別の実行の画像を成功扱いで公開する

- 場所: `illust-asset-forge/src/artgen/intake.py` の `_swap_all`（作業フォルダ `.source.new` が固定の名前）
- 起きること: 同じキャラクターへ `intake` を 2 つ同時に動かすと、一方が作った `.source.new` をもう一方が消して書き直し、先に動いた側が相手の画像を `source/` に公開して成功を報告する
- 見送る理由: `intake` は依頼者の指示で Claude が 1 回ずつ動かす。同時に動かす場面がない
- 直すなら: `install_selection` の入口でロックを取る、または実行ごとに一意な作業フォルダ（`tempfile.mkdtemp`）を使う

### 2. `copy-assets.sh` を同じゲームへ同時に実行すると、`public/chiiku/out/` が残ることがある

- 場所: `scripts/copy-assets.sh` の `-e` の確認と `mv` の間（排他制御がない）
- 起きること: 2 つが同時に `public/chiiku` の不在を確認すると、後の `mv` が `public/chiiku/` の下に `out/` を入れる。スクリプトは成功を返す。次の実行で置き換わるので、再コピーで消える
- 見送る理由: 1 つのゲームへのコピーは、依頼者の指示で 1 回ずつ動かす。同時に動かす場面がない
- 直すなら: ゲームごとのロック（`mkdir "$game/.copy-assets.lock"` が成功したときだけ進む）を足す。ロックが取れなければ止まる

### 3. 追加テンプレート名が `face_` で始まると、取り込めても書き出せない

- 場所: `illust-asset-forge/src/artgen/export.py` の `_accepted_names`（受け付ける名前）と `template_for_name`（名前からテンプレートを決める規則）
- 起きること: `templates/face_profile.yaml` を足すと、`face_profile.png` は受け付けられるが、`face_` で始まる名前は「テンプレート `face` の表情 `profile`」として扱われ、書き出しが止まる
- 見送る理由: いまのテンプレートは `face`・`fullbody`・`object` だけ。`face_` で始まるテンプレートを足す予定がない
- 直すなら: テンプレートを読むとき（`load_template`）に `face_` で始まる名前を拒否し、README に「`face_` は表情の名前に使うため、テンプレート名にしない」と書く。または、受け付ける名前を解決する規則を 1 つにまとめる

### 4. YAML の重複キーを拒否しない

- 場所: `illust-asset-forge/src/artgen/config.py`（`yaml.safe_load`）
- 起きること: 同じファイルに `prompt:` を 2 回書くと、後の値だけが残る。PyYAML 6.0.2 は重複を例外にしない。`load_style()` は最初のタグが失われた画風を返し、後段で気付けない
- 見送る理由: 設定は依頼者が承認用のページで絵を見て承認する。書き間違いは絵に出る。専用の Loader を足すので、この PR の範囲を超える
- 直すなら: 重複キーを検出する Loader を作り、`<相対パス>: <キーの位置>: キーが重複している` の形の `ConfigError` にする（CLAUDE.md の決まり）。重複のない設定はそのまま読めること。forge 本体にも同じ課題があるので、本体で直してからこちらへ持ってくる（UPSTREAM.md の「forge に戻す候補」にも足す）

## animal-voice-quiz の PR #1 のレビュー指摘のうち、見送ったもの（2026-11-29）

知育ゲームの共通部分（`templates/chiiku-game/` と、写した 4 本）に共通する指摘。

### 5. `activate.ts` が、別の指の `pointerup` でも click の抑止を始める

- 場所: `src/common/activate.ts` の `pressEnded`（`pointerId` を見ていない）
- 起きること: 1 本目の指を押したまま 2 本目の指を離すと、click を抑止する期限（`CLICK_FOLLOW_MS`、600ms）が早く始まる。その後 1 本目を 600ms より長く押してから離すと、その click は抑止されず、`onActivate` が同じ押下でもう一度呼ばれる（🔊 や不正解の音が 1 回余分に鳴る）
- 見送る理由: 起きるのは、複数の指を使い、しかも 600ms を超えて押したままの場合だけ。結果も音が 1 回余分に鳴る程度で、遊びは止まらない
- 直すなら: 押下を始めた `pointerId` を覚え、同じ `pointerId` の `pointerup`・`pointercancel` のときだけ `pressEnded` を進める。ひな形・which-one-of-two・which-one-of-four・animal-voice-quiz に入れる（PR を分ける）

### 6. `engines.node` が `>=22` で、jsdom の要件（`^22.22.2 || ^24.15.0 || >=26.0.0`）とずれている

- 場所: ひな形と各ゲームの `package.json` の `engines.node`（と `package-lock.json` のルート）
- 起きること: `engine-strict=true` の環境で、Node 22.12.0 〜 22.22.1 では `npm install` が拒否される。既定の設定では警告だけで、CI は最新の 22 系を使うので困らない
- 見送る理由: `.npmrc` に `engine-strict` を置いていないため、実害がない。直しは小さいので、次にひな形を直すときについでに入れる
- 直すなら: `engines.node` を `^22.22.2 || ^24.15.0 || >=26.0.0` にし、npm 10 で `package-lock.json` を作り直す（CLAUDE.md の手順）。ひな形に入れてから、各ゲームへ写す

## nakama-match の PR #1 のレビュー指摘のうち、見送ったもの（2026-12-01）

### 7. 押し始めた⏏の長押しが、画面が替わって同じボタンが戻ると、再開直後に終わらせる

- 場所: `src/common/exit-button.ts` の `exitIfShown`（`button.isConnected` だけを見る）。ポインターは `long-press.ts`、キーボードは `exit-button.ts` の `keyTimer`
- 起きること: 最後の問題の待ちの間に指 A で⏏を押したまま、区切りの画面に替わり、指 B で「つづける」を押すと、同じ⏏が元の画面に戻る。指 A の 1.5 秒が満了すると、ボタンは接続済みなので `onExit()` が呼ばれ、再開直後にタイトルへ戻る。キーボードの長押しも同じ
- 見送る理由: 2 本の指で、しかも 1.5 秒以内に区切りの画面を越えて「つづける」を押す場合だけ。結果は、遊びの 1 回分がやり直しになる程度
- 直すなら: 区切りの画面へ替える時点で、保留中の長押し（ポインター・キーボード）を取り消す。または押下ごとに世代の番号を付け、満了時に世代が変わっていれば終えない。ひな形に入れてから、各ゲームへ写す

### 8. 本番デプロイ（`deploy.yml`）に並行実行の制限（`concurrency`）が無い

- 場所: ひな形と各ゲームの `.github/workflows/deploy.yml`
- 起きること: `main` へ短い間に 2 回 push すると、2 つのデプロイが並行して走り、古い方の build が後に終わると、新しい版を古い版が上書きする
- 見送る理由: ゲームの `main` へのマージは依頼者が 1 回ずつ行い、続けて 2 回マージする場面がない
- 直すなら: `deploy.yml` に `concurrency: { group: production, cancel-in-progress: false }` を足す。ひな形に入れてから、各ゲームへ写す。`preview.yml`（`.claude/skills/new-game/preview.yml`）には既にある

### 9. `which-one-of-four` の `style.css` の古いブラウザ向けの見積り（`--band-w`・`--band-h`）が、安全領域を引いていない

- 場所: `which-one-of-four/src/style.css` の `.cards`（`--band-w: calc(100vw - 24px)` など）
- 起きること: コンテナクエリ（`cqw`）を知らない Safari 15 以前で、左右に切り欠きのある端末（`env(safe-area-inset-*)` が 12px を超える）だと、見積りが実際の幅より広くなり、端のカードが安全領域にはみ出す
- 見送る理由: 該当するのは Safari 15 以前の切り欠き付き端末だけ。nakama-match は、この PR で直した（`--pad-x`・`--pad-y` で左右・上下の余白を引く）
- 直すなら: nakama-match の `src/style.css` の `.cards` と同じ直しを入れる。which-one-of-two・animal-voice-quiz は、この書き方でないことを確認済み
