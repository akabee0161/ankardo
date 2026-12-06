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

## word-picture-match の PR #1 のレビュー指摘のうち、見送ったもの（2026-12-03）

7（長押しの取り消し）と 6（`engines.node`）は、この PR でも同じ指摘が出た。ひな形の課題なので、ひな形を直してから各ゲームへ写す。下の 3 件は新しい。

### 10. 開発用の依存（Vite 5.4・vitest・esbuild・wrangler など）に、既知の脆弱性がある

- 場所: ひな形と各ゲームの `package.json`・`package-lock.json`（`npm audit` で、critical 2・high 4・moderate 3。対象は `vite`・`vitest`・`@vitest/mocker`・`tinypool`・`esbuild`・`miniflare`・`wrangler`・`ws`・`vite-node`）
- 起きること: 開発サーバー（`npm run dev`）やテストの UI（vitest UI）を起動した端末が、攻撃の対象になる。レビューは、Vite 5.4.21 の `launch-editor` の件（Windows のコマンド注入、GHSA-587h-7wmj-h5pm）を挙げた。公開しているのは `vite build` が作る静的なファイルで、これらの依存は含まれない
- 見送る理由: 本番の配信物には入らず、開発サーバーを外へ公開して使う場面がない。直すには Vite を 6 以降へ、vitest を 4 の新しい版へ上げる必要があり、ひな形の全体（`vitest.config.ts`・テスト・ビルド）の確認がいる
- 直すなら: ひな形で Vite・vitest・wrangler を互換のある修正版へ上げ、`npm audit` の結果を確かめ、`./scripts/check-chiiku-template.sh` を通してから各ゲームへ写す。`package-lock.json` は CI と同じ npm 10 で作る（CLAUDE.md の手順）

### 11. `preview.yml` の `actions/checkout` に `persist-credentials: false` が無い

- 場所: `.claude/skills/new-game/preview.yml`（各ゲームの `.github/workflows/preview.yml` に写される）。`deploy.yml` には既にある
- 起きること: checkout が Git の設定にトークンを残し、後続の `npm ci` などから読める。トークンは `contents: read` に限られ、後続に認証付きの Git 操作もない
- 見送る理由: 権限が読み取りだけで、実害は小さい。`preview.yml` は 6 本が写しなので、直すなら `template-version` を上げて全ゲームへ写す
- 直すなら: `actions/checkout` に `with: { persist-credentials: false }` を足し、`template-version` を上げる。ひな形・各ゲームの `preview.yml` を揃える

### 12. タイトル画面の「はじめる」が `click` だけで受け、触れた瞬間（`pointerdown`）では始まらない（未検証）

- 場所: `src/common/screens.ts` の `showTitle`（`start.addEventListener('click', …)`）
- 起きること（レビューの指摘で、検証は取れていない）: 子どもが指をすべらせて触ると `click` が起きず、始まらないことがある。ほかの触れて選ぶボタンは `attachActivate`（触れた瞬間・キー・`click` のすべてに応える）を使う決まり
- 見送る理由: 「はじめる」は大きなボタンで、親が押す場面も多い。`unlock`（音の解禁）を触れた処理の中で呼ぶ順序を変えると、iOS Safari で音が出なくなるおそれがあり、実機の確認なしには直せない
- 直すなら: `attachActivate(start, …)` に替え、`started` の確認と `unlock` → `onStart` の同期の順序を保つ。iOS Safari の実機で、音が鳴ることを確かめる。ひな形に入れてから各ゲームへ写す

## moji-trace の PR #1 のレビュー指摘のうち、見送ったもの（2026-12-05）

既存の 5（`activate` の件）・8（deploy の `concurrency`）・12（タイトル画面の「はじめる」）は、この PR でも同じ指摘が出た。追記しない。下の 3 件は新しい。ひな形を次に直すときにまとめて入れる。

### 13. `audio.ts` の読み込みがタイムアウトしても、元の `fetch` が残る

- 場所: `src/common/audio.ts`（`Promise.race([loading, timedOut])`。`fetch(url)` は `fetchFn` の既定値）
- 起きること: 期限が切れると `Promise.race` だけが失敗し、元の `fetch` は止まらずに通信と読み込みを続ける。回線が遅いと、使わない音のデータを取り続ける
- 見送る理由: 期限切れは回線が極端に遅いときだけで、残った `fetch` がゲームの動きを妨げない
- 直すなら: 取得ごとに `AbortController` を作って `fetch` に `signal` を渡し、期限切れで `abort()` する。`fetchFn` の型に `signal` を足し、テストの偽の `fetchFn` も合わせる。ひな形に入れてから各ゲームへ写す

### 14. `help.ts` の「？」の開閉が `click` だけで、`attachActivate` を使っていない

- 場所: `src/common/help.ts`（`open`・`closeButton` の `addEventListener('click', …)`）
- 起きること: 触れて選ぶボタンは `attachActivate`（触れた瞬間・キー・`click` のすべてに応える）を使う決まりだが、「？」は `click` だけ。指をすべらせて触ると `click` が起きず、開閉できないことがある（12 と同じ種類）
- 見送る理由: 「？」は親が使う小さなボタンで、子どもの遊びの流れに入らない
- 直すなら: `attachActivate(open, …)`・`attachActivate(closeButton, …)` に替え、開いた直後に同じ操作の `click` で閉じないことをテストで確かめる。ひな形に入れてから各ゲームへ写す

### 15. `round-end.ts` の「つづける」「やめる」が `click` だけで、`attachActivate` を使っていない

- 場所: `src/common/round-end.ts`（`continueButton`・`quitButton` の `addEventListener('click', decide(…))`）
- 起きること: 5 問の区切りの画面のボタンが `click` だけで、指をすべらせて触ると反応しないことがある（12・14 と同じ種類）
- 見送る理由: 区切りの画面は、親が押す場面も多い。`decided`（二重に決めない）の確認は `click` でも効いている
- 直すなら: `decide` は残し、`attachActivate(continueButton, decide(onContinue))`・`attachActivate(quitButton, decide(onQuit))` に渡す。ひな形に入れてから各ゲームへ写す

## draw-and-move の PR #1 のレビュー指摘のうち、見送ったもの（2026-12-05）

既存の 11（`preview.yml` の `persist-credentials`）・12（タイトル画面の「はじめる」）・14（`help.ts` の「？」の開閉）は、この PR でも同じ指摘が出た。追記しない。下の 2 件は新しい。ひな形を次に直すときにまとめて入れる。

### 16. `activate.ts` の `keyup` が、押下と無関係に click の抑止期限を始める

- 場所: `src/common/activate.ts`（`el.addEventListener('keyup', releaseSoon)`）
- 起きること: ボタンをマウスで押したまま、別のキー（Shift など）を離すと、`keyup` が抑止期限（600ms）を始める。その後 600ms より長く押してから離すと、`followed` が `false` になっているので、同じ押下の `click` で `onActivate` がもう一度呼ばれる（5 と同じ種類。原因は `pointerup` ではなく `keyup`）
- 見送る理由: マウスを 600ms 以上押したまま、キーボードを操作する場面は、子ども向けのゲームでほぼ無い。結果も、同じ処理が 1 回余分に動くだけ
- 直すなら: 5 と一緒に直す。押下を始めたポインターと起動キーを覚え、対応しない `keyup` では `releaseSoon` を呼ばない。通常の解放と、要素の外での解放は、今までどおり扱う。ひな形に入れてから各ゲームへ写す

### 17. 共通部分の「？」ボタンが 40px で、横向きのスマホの「ボタンは短い辺 44px 以上」に足りない

- 場所: `src/common/common.css` の `.help-button`（`width: 40px; height: 40px`）
- 起きること: 横向きのスマホ（高さ約 360px）で、「？」だけが 44px 未満になる。ほかのボタン（⏏ は 56px）は足りている。親が使う小さなボタンなので、子どもの遊びの流れには入らない
- 見送る理由: 「？」は親が使う小さなボタンで、子どもの遊びの流れに入らない（14 と同じ扱い）。共通部分なので、1 つのゲームだけで直さない
- 直すなら: 44px 以上にするか、「？」だけは対象外と決めて各ゲームの `CLAUDE.md` に書く。ひな形に入れてから各ゲームへ写す
