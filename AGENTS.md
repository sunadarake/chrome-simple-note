# Chrome-Simple-Memo

Chrome拡張機能（Manifest V3）のシンプルなメモ帳。
拡張アイコンをクリックすると、メモ画面（`src/memo.html`）のタブが開く。既に開いていればそのタブに切り替える（同時に開くメモ画面は1つ）。

## 技術スタック
- 言語: JavaScript（ES Modules、ビルドなし。型は JSDoc + `tsc --checkJs`）
- 実行環境: Chrome拡張機能（Manifest V3）。開発ツールは Node.js 26（`.nvmrc`。`nvm use` で切り替える）
- テスト: Vitest（jsdom）
- 静的解析・整形: ESLint、Prettier
- パッケージ管理: pnpm

## コマンド
- セットアップ: `pnpm install`
- テスト: `pnpm test`
- lint: `pnpm run lint`
- 型チェック: `pnpm run typecheck`
- 出力を簡潔にする確認: `pnpm run check:quiet`（テスト・lint・型チェックを順に実行し、成功は `ok:` の1行、失敗は全出力。個別は `test:quiet` / `lint:quiet` / `typecheck:quiet`。実体は `quiet.sh`）
- 整形: `pnpm run format`（確認のみは `pnpm exec prettier --check .`）
- ビルド: なし
- リリース: `./build_for_test.sh`（動作確認用に `release/` へ zip を作る）、`./publish.sh`（zip を作って GitHub Release に公開する）
- 動作確認: `chrome://extensions` でデベロッパーモードを有効にし、このディレクトリを「パッケージ化されていない拡張機能を読み込む」で読み込む

## ディレクトリ構成
- `manifest.json` 拡張機能の定義（ルートに置く）
- `src/background.js` アイコンクリックで `src/memo.html` を開く。既に開いているタブがあれば、そのタブをアクティブにしてウィンドウを前面に出す（連続クリックでもタブは増えない）
- `src/memo.html` / `src/memo.css` メモ画面
- `src/tokens.css` 設定パネルで使う色・角丸・影・フォーカスリングのデザイントークン（`:root`）。`memo.html` が `memo.css` より先に読み込む
- `src/main.js` メモ画面のエントリポイント（実際の `document` / `localStorage` / `sessionStorage` を渡して起動する）
- `src/memo.js` UI層。DOM・storage・confirm・コピー・ファイル保存の処理を引数で受け取る
- `src/markdown-highlight.js` 本文をマークダウンの記法ごとに色付けした HTML にする純粋関数。code fence の中は言語を問わず、コメント・文字列・数値・キーワードだけを色付けする（言語指定は見ない。複数行にまたがるものは対象外）。本文・code fence ともに、行頭（空白を除く）の `/コマンド名` はコマンド名だけを色付けする（`//` コメント・`/` 単体・行の途中は対象外）
- `src/memo-transfer.js` メモのエクスポート（JSON）とインポート（検証・マージ）を行う純粋関数
- `src/shortcuts.js` メモ画面のキーボードショートカットの `keydown` をまとめる。ヘルプ画面用の一覧 `SHORTCUTS` も持つ
- `src/memo-store.js` メモの作成・更新・削除・検索と、全メモ検索のスニペット作成（`snippetFor`）を行う純粋関数
- `src/dom.js` 要素を探して、なければ例外を投げる `query`（メモ画面とサイドバーで共有）
- `src/sidebar.js` サイドバーの幅のドラッグ変更と、ボタンでの開閉（メモ本体とは独立）
- `src/settings.js` 設定（メモ種別ごとの自動保存・間隔・削除確認、文字サイズ・タイトルの文字数）の読み込み（検証・丸め・旧形式の移行）と保存を行う
- `src/storage.js` `localStorage`（通常メモ）と `sessionStorage`（シークレットメモ）への読み書き
- `src/*.test.js` テスト（`tsc` の対象外）
- `icons/` 拡張機能のアイコン
- `release-notes.md` Release Note のテンプレート（`{{VERSION}}` は `publish.sh` が置き換える）
- `release/` `build_for_test.sh` と `publish.sh` の出力先（git 管理外）
- `todo/` 実装計画（`/todo-plan` で作成、`/todo-refine` で詰める、`NNN-todo.md` 形式）

## 仕様・注意点
- メモは `localStorage` の `memos` キーに JSON 配列で保存する（`chrome.storage` は使っていない）
- シークレットメモ（`secret: true`）は `sessionStorage` の `memos` キーにだけ保存し、`localStorage` には書かない。メモ画面のタブを閉じると消える（リロードでは残る）
- タイトル行の削除ボタンの左にあるスイッチ（`.secret-toggle` / `.secret-toggle-input`）で、開いているメモの種別を通常↔シークレットに切り替えられる。切り替えた時点で保存先も移し、未保存の本文・タイトルの変更も一緒に保存する。本文もタイトルも空で保存できないときは保存先を書き換えず、画面上の種別だけを切り替える。切り替え時のログは出さない
- シークレットメモを開いている間は、`.main-content.secret` と一覧の `.memo-item.secret` でダークグレーの配色になり、`.secret-label` が表示される（本文欄の大きさが変わらないよう、ラベルは絶対配置で上余白に重ねる）。削除・保存・コピーのボタンは暗い背景で見えるよう、明るい色（`--secret-danger` / `--secret-success` / `--secret-accent`）と同色の半透明ホバー背景（`--secret-danger-soft` / `--secret-success-soft` / `--secret-accent-soft`）にする。設定・ヘルプ・全メモ検索を開いている間は `.main-content.secret.panel-open` で背景を白にし、パネルは通常のライト配色で表示する（`.secret-label` は隠す）
- エディタは `textarea`（`.content-input`）の背面に、色付きの `pre`（`.editor-highlight`）を重ねた構成。`.editor` はカード（`--surface` + `--border` + `--radius-md` + `--shadow-sm`）として見せ、`focus-within` で `--accent` の罫線と `--focus-ring` を出す。両者のフォント・余白・折り返し・スクロールは必ずそろえる。ハイライトは色と下線だけにし、太字・斜体・サイズは使わない（文字の位置がずれるため）
- 設定は、サイドバーのヘッダー左端のメニューアイコン（`.settings-btn`、SVG の `icon-menu`）で開くメイン画面内のパネル（`.settings-panel`）で変える。開いている間はタイトル行（`.main-header`）とエディタを隠し、「閉じる」かメニューアイコンで戻る。パネルの中身は、エクスポート／インポート／全メモ削除（`.delete-all-btn`）、通常メモ・シークレットメモそれぞれの自動保存のオン／オフと間隔、削除確認の有無、エディタの文字サイズ、タイトルの文字数、ログの表示時間、設定を保存（`.save-settings-btn`）とデフォルトに戻す（`.reset-settings-btn`）。`.settings-header` の下の `.settings-body` にセクションをカード（`--surface` + `--border` + `--radius-md` + `--shadow-sm`）として並べ、ON/OFF はチェックボックスを CSS でトグルスイッチに見せ（`.settings-toggle-row`）、select・number は `.settings-field` でラベルと操作部を左右に分ける。データのエクスポート／インポートと全メモ削除は離して右端に寄せ、アクションは左にデフォルトに戻す（赤の控えめ）、右に設定を保存（緑の塗りつぶしで唯一の主操作）を置く。色・角丸・影・フォーカスリングは `src/tokens.css` のトークンを参照する
- 設定パネルの変更は画面にすぐ反映するが、設定を保存ボタンを押すまで `localStorage` には書かない。デフォルトに戻すは confirm で確認してから全項目を既定値に戻し、そのまま保存する。設定は `localStorage` の `settings` キーに JSON で保存する。自動保存（`autoSave`）・間隔（`autoSaveDelayMs`）・削除確認（`confirmDelete`）は `{ normal, secret }` の形でメモ種別ごとに持つ。範囲は、自動保存の間隔 500〜5000ms（既定 1000）、文字サイズ 12〜24px（既定 16）。ログの表示時間（`logDisplayMs`、通常・シークレット共通）は 0〜5秒・0.1秒刻み（既定 0.5秒）で、0 なら `.log-message` を一切表示しない（エラー系も含む）。自動保存は通常・シークレットとも既定オフ、削除確認は両方とも既定オン。旧形式の `autoSave: boolean` / `autoSaveDelayMs: number` は通常メモの設定として引き継ぎ、シークレットメモは既定にする。文字サイズは CSS 変数 `--editor-font-size` で `.content-input` と `.editor-highlight` に同じ値を入れる。通常メモは常にライト配色で、シークレットは `.secret-label` と一覧のおばけアイコン（`.secret-icon` の SVG。形は `memo.html` の `<symbol id="ghost">` に1つだけ定義し、一覧・シークレットメモボタン・ラベルが `<use>` で参照する。本体は `fill: currentColor` で塗り、目は CSS 変数 `--ghost-eye` で背景色に合わせる（`memo.css`））でも区別する
- 全メモ削除は通常メモだけを消し、シークレットメモは残す。通常メモの削除確認設定に関係なく、常に確認する。書き始める前の空メモは件数に数えない
- サイドバーのヘルプアイコン（`.help-btn`、SVG の `icon-help`）でヘルプパネル（`.help-panel`）を開く。ショートカット一覧は `src/shortcuts.js` の `SHORTCUTS` から、キー（`.shortcut-keycap`）と動作の2列の表（`.shortcut-table`）として描画し、バージョンは `main.js` が渡す `chrome.runtime.getManifest().version` を `v<version>` で表示する。設定パネルと同じ最大幅 720px・カード（`.help-body` 内の `.settings-section`）・固定見出し（`.help-panel .settings-header`）・トークンで表示する。設定パネルとは同時に開かず、開いている間はタイトル行とエディタを隠す（`.help-close-btn` で閉じる）
- 全メモ検索パネル（`.search-panel`）は Ctrl+Shift+F で開く。設定パネルと同じ最大幅 720px・カード（`.search-result` は `--surface` + `--border` + `--radius-sm`）・固定見出し（`.search-panel .settings-header`）・トークンで表示し、`.search-body` に可視ラベル（`.search-panel-label` と `.search-panel-input` の `for` / `id`）・入力欄・結果を並べる。入力欄（`.search-panel-input`）に入れると、通常メモと読み込まれているシークレットメモを `filterMemos` で検索し、一致箇所の前後を切り出したスニペット（`snippetFor`）付きで `.search-result` に並べる。一致箇所は色を増やさず下線（`mark`）で示し、タイトルだけが一致したメモは本文の1行目を出す。一致がなければ `.search-empty` の「一致するメモがありません」の下に `.search-empty-hint` で別のキーワードを促す。クリックでそのメモを開いてパネルを閉じる。設定・ヘルプとは同時に開かず、開いたら入力欄を空にしてフォーカスする（`.search-close-btn` で閉じる）
- 設定・ヘルプ・全メモ検索を開いている間に、新しいメモ／シークレットメモの作成や一覧からのメモ選択をすると、未保存の設定変更は捨ててパネルを閉じ、メモ画面に戻る
- インポートは、設定パネルを開いている間、パネルへのファイルのドラッグ＆ドロップでもできる（複数可。`.drop-active` で範囲を示す）。不正なファイルは飛ばして残りを取り込み、失敗したファイルをログに出す。パネルの外にドロップしても、Chrome がタブをファイル表示に切り替えないよう `dragover` / `drop` を止めている
- エクスポートは `{version: 1, exportedAt, memos}` の JSON（`customTitle` を含む）で、シークレットメモは含めない。インポートは今あるメモに追加し、同じ `id` はスキップする。取り込んだメモは常に通常メモ。一覧の並びは `id` の降順で決まるため、`id` を保てば並びも維持される
- サイドバーのヘッダー・新規メモ／シークレットメモのボタン・検索欄・メモ一覧は `src/tokens.css` のトークンとフラットなスタイルで統一する。設定・ヘルプ・開閉のアイコンは文字・記号ではなく `memo.html` の `<symbol>`（`icon-menu` / `icon-help` / `icon-chevron-left` / `icon-chevron-right` / `icon-plus`）を `<use>` で参照した SVG（`.icon`）にし、おばけはシークレット用に使い続ける。ヘッダーのボタンはゴーストボタン＋`--radius-sm`＋hover 背景＋`focus-visible` のリングにする
- 「新しいメモ」と「シークレットメモ」はどちらも塗りつぶしボタンのまま、アイコン（`icon-plus` とおばけ）・色（`--accent` と `--secret-bg`）で区別する。検索欄（`.search-input`）は可視ラベル（`.sidebar-search-label`）と `for` / `id` で関連付け、`--surface` + `--border` + `--radius-sm` の入力欄にする（`Ctrl+F` / `Ctrl+P` のフォーカス先 `.search-input` は変えない）
- サイドバーは「SimpleNote」の横の `.sidebar-close`（SVG の `icon-chevron-left`）で閉じ、閉じている間だけ出るメイン画面左上の `.sidebar-open`（SVG の `icon-chevron-right`）で開く（どちらも `.sidebar-toggle`）。閉じた状態は `localStorage` の `sidebarCollapsed` に保存する（閉じても幅の保存値は変わらない）
- サイドバーの幅は 200〜600px（既定 280px）で、境界の `.sidebar-resizer` をマウスでドラッグして変え、幅を `localStorage` の `sidebarWidth` に保存する（`memos` とは別のキー）。つまみは 6px の当たり判定を保ち、hover・ドラッグ中だけ `--accent` 系の色にする。ダブルクリック・キーボード操作・フォーカス可能なリサイザーは持たない（見た目だけを整えている）
- 一覧の `.memo-list` は `overflow-x: hidden`。ホバー時の `translateX` で項目がはみ出し、横スクロールバーが出入りして表示がズレるため
- 通常メモが未保存のとき、一覧のメモ名の左に青い丸（`.unsaved-icon`）を出す。開いているメモは入力中から、切り替えたメモは `drafts` がある間だけ出し、保存で消える。シークレットメモには出さない
- 削除・コピー・保存のボタンはタイトル行の右端にある。「保存」（`.save-btn`）を緑（`--success`）の塗りつぶしの唯一の主操作にし、「コピー」（`.copy-btn`）はアクセント色（`--accent`）の控えめな枠線、「削除」（`.delete-btn`）は赤（`--danger`）の控えめな枠線にする。角丸は `--radius-sm`、`focus-visible` は `--focus-ring` にする。フッターはなく、`.log-message` は本文欄の大きさが変わらないよう、メイン画面の上余白（30px）に横一列で絶対配置で重ねて一時表示する（シークレット中は `.secret-label` の上に重なる）。ログの色は通常 `--surface` / `--border` / `--text-muted`、保存 `--success` 系、削除 `--danger` 系、コピー `--accent` 系にする
- デザインはミニマル。グラデーション・強い影・ホバーで浮き上がる動きは使わず、白とグレーに細い線で組む（設定パネル・ヘルプ・エディタのカードは `src/tokens.css` の `--shadow-sm` の微細な影を使う）。色は選択中のメモの青い線と、未保存の印の青い丸、新しいメモ（青）・シークレットメモ（黒っぽい色）の塗りつぶしと、削除・保存・コピーのボタン、設定の保存（緑）・デフォルトに戻す（赤）ボタン、ログの文字と枠、エディタ内のハイライト（マークダウンと code fence の中）の文字色だけに付ける（通常メモは常にライト配色。シークレットはダーク配色で、色を増やさない）。メイン画面のタイトル行・種別トグル・エディタ・ログも `src/tokens.css` のトークンを参照する
- メモのタイトルは、手動タイトルがなければ保存後の本文の最初の1行（前後の空白と、先頭の `#` / `##` などの見出し記号を除く）から、設定の文字数（`titleLength`、10〜100、既定 50）。タイトルを `.title-display` のクリックで `.title-input` に切り替えて手動で付けると、その全文を `customTitle` に保存し、本文や文字数の設定を変えても固定する（表示の `title` だけを文字数で切るので、文字数を戻せば全文に戻る）。空で確定すると自動に戻る。Enter かフォーカス外れで確定、Escape で取り消し。確定した手動タイトルは本文と同じ保存の流れ（自動保存・保存ボタン）で保存する。`title` は設定を変えたとき・起動時・インポート後に、保存済みの全メモ（シークレット含む）で作り直す（ファイルに書かれた独自の `title` は残らないが、`customTitle` は取り込む）
- メモの選択は `id` で管理する（配列のインデックスに依存しない）
- メモを開くと（起動時・一覧のクリック・新規作成・削除後の切り替え）本文欄（`.content-input`）にフォーカスを当て、すぐ入力できるようにする
- 本文もタイトルも空の（空白のみを含む）メモは、通常・シークレットとも保存先に書かない。本文が空でも手動タイトルがあれば保存する。新規メモは一覧に「無題のメモ」として出るが、何も書くまではタブを閉じる／リロードでなくなる。保存ボタンも本文もタイトルも空なら保存せずログを出す
- 自動保存は既定でオフ。オンにすると、入力が止まってから設定の間隔（既定 1秒）で自動保存する。通常メモとシークレットメモで個別に設定でき、開いているメモの種別の設定だけが効く。オフのときは保存ボタンだけで保存し、未保存の変更は何もせず失われる（本文もタイトルも空の内容は保存しない。自動保存ではログを出さない）。ただし保存していなくても、メモを切り替えている間は本文・手動タイトルをメモリ上の `drafts` に保持し、戻ると入力内容が残る（保存先には書かない。リロード・タブを閉じると失われる）。一覧・全メモ検索・ツールチップにも未保存の本文を反映する
- 削除は、開いているメモの種別の削除確認がオンのときだけ確認する。オフなら確認なしで削除する
- タブを閉じる・リロードするときは、編集中のメモに未保存の変更があり、そのメモ種別の削除確認がオンのときだけ `beforeunload` でブラウザ標準の離脱確認を出す（独自モーダルはタブの×や Ctrl+W を横取りできないため使わない。文言の変更・その場での保存はできない）。本文もタイトルも保存済みと同じ、または内容が空で保存できないときは出さない。タイトル編集中の入力も未保存として扱う。保存せずにメモを切り替えて戻した場合も、保存済みの内容と比べて未保存なら確認を出す
- キーボードショートカット（`src/shortcuts.js`）は、エディタを表示している間だけ効く（設定・ヘルプ・全メモ検索を開いている間は Esc 以外は無効）。Ctrl+C は選択がなければ本文全体をコピー、ありならブラウザ既定のコピーに任せる。Ctrl+S は保存、Ctrl+Shift+S は通常メモとシークレットメモの切り替え、Ctrl+Z は本文のアンドゥ、Ctrl+Shift+Z はリドゥ、Ctrl+O は新しいメモ、Ctrl+Shift+O はシークレットメモ、Ctrl+F / Ctrl+P は検索欄へフォーカス、Ctrl+Shift+F は全メモ検索パネルを開く、Ctrl+J / Ctrl+K は絞り込み中の一覧で前後のメモを開く（端で止まる）、Ctrl+, は設定を開く、Esc は設定・ヘルプ・全メモ検索・タイトル編集・検索欄から本文へ戻る、Delete / Ctrl+D はメモ削除。扱ったキーは `preventDefault()` で Chrome の既定動作（ページ保存・印刷・ダウンロードなど）を止める。キーリピートと IME 変換中は無視する
- Ctrl+Z / Ctrl+Shift+Z のアンドゥ・リドゥは本文だけを対象にした独自の多段履歴（上限100件）。入力のたびに直前の本文を積み、入力するとリドゥ履歴を消し、メモを切り替えると両方を空にする。手動タイトルは対象外。タイトル編集中の Ctrl+S は、保存ボタンと同じくタイトルを確定してから保存する。Delete / Ctrl+D は入力中でもメモを削除する（削除確認の設定に従う）
- `manifest.json` の `permissions` は `tabs` だけ。既存のメモ画面タブを `chrome.tabs.query({ url })` で探すために使う。使っていない権限があると Chrome ウェブストアの審査で不承認になるため、本当に必要になった権限だけを足す（`tabs` は「閲覧履歴の読み取り」の警告が出る）
- `manifest.json` の `key` は拡張機能IDを固定するための公開鍵。変更・削除するとIDが変わる
- バージョンは `manifest.json` の `version` で決まる。リリース前に手で更新する（zip 名とタグ `v<version>` に使われる）。`package.json` の `version` も同じ値にそろえる
- `release-notes.md` の「概要」は 2〜3 行で簡潔に書く。機能を追加しても行を増やさず、まとめ直す
- `publish.sh` は zip の作成（ビルド）も自分で行う（`build_for_test.sh` は呼ばない）。未コミットの変更・未 push のコミット・同じタグの Release があると止まる。公開に成功したあと、古い Release とタグを一覧で見せて自動で削除する（確認はしない。最新の1つだけ残る）

## 作業の進め方
- 作業の前に、関連するコードと仕様を読んで理解する
- 不明点や判断が分かれる点は、推測で進めずに質問する
- 依頼された範囲だけを変更する。範囲外で必要な変更に気づいたら報告する
- 作業の完了前に、テスト・lint・型チェックを実行して通ることを確認する

## コーディング規約
- 既存コードの書き方（命名、構成、エラー処理）に合わせる
- コードはシンプルにする。1か所でしか使わない抽象化やヘルパー関数は作らない
- コメントは日本語（UTF-8）で、コードを読んでも分からない「なぜ」だけを書く
- 不要な防御処理（過剰なnullチェック、エラーの握りつぶし）を書かない
- 使わなくなったコード、デバッグ用のログは残さない

## コミット
- メッセージは日本語で、1行目は変更内容が一目で分かる50文字程度にする
- 必要な場合のみ、空行のあとに補足を書く
- 署名・クレジット行（`Co-Authored-By` など）は含めない

## 禁止事項
- `.env`、認証情報、秘密鍵をコミットしない
- `git push`、`git reset --hard`、強制的な上書きをしない
- テストを通すためにテストを弱めたり、無効にしたりしない
