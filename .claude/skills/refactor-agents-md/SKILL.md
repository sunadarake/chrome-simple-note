---
name: refactor-agents-md
description: AGENTS.md の不要・重複した記述を削り、詳細は docs/ に分ける
argument-hint: "[追加の指示]"
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git log:*)
---

`AGENTS.md` (なければ `CLAUDE.md`) を整理してください。追加の指示: $ARGUMENTS

## 手順
1. `AGENTS.md` と、そこから参照している `docs/` を読む
2. コードや設定と照らし合わせて、下の「見直す点」に当たる箇所を洗い出す
3. 確認を取らず、洗い出した案をすべて実行する
4. 移した内容に抜けがないか、リンク先が実在するかを確認する
5. 整理で変更した `AGENTS.md` (`CLAUDE.md`) と `docs/` だけを `git add` し、`git commit -q` でコミットする。変更がなければ commit しない。`update-agents-md` から実行されたときは commit しない (呼び出し元がまとめて commit する)

## 見直す点
- 削除: 重複、古くて今のコードと合わない記述、コードを読めばすぐ分かる説明、変更履歴や作業ログ
- 短縮: 回りくどい文、長すぎる 1 行
- 分割: コマンドや機能ごとの詳細仕様を `docs/<テーマ>.md` に移す

## ルール
- `AGENTS.md` には概要・ディレクトリ構成・共通ルール・`docs/` への目次だけを残す
- 目次には「○○を触るときは `docs/xxx.md` を読む」と書く (リンクがないと `docs/` は読まれない)
- 短くて分割の必要がなければ、分割しない
- 仕様やルールの意味は変えない。必要か迷う記述は消さずに残す
- コードは変更しない
- 無関係な変更はコミットに含めない。push はしない
- 正常時は git の出力を小さくし、失敗したときだけエラー内容を表示する

## コミットメッセージ
- 日本語で簡潔かつ分かりやすく書く
- 1行目は50文字以内、prefix として feat/fix/refactor/docs/test/chore のいずれか
- 2行目は空行
- 3行目以降は「なぜ」を `- ` で始まる箇条書きで1〜3項目書く (1項目1行)
- `Co-Authored-By: Claude ...` や `🤖 Generated with Claude Code` などの署名・クレジット行は含めない

## 報告
報告・質問は日本語で書く。

完了後に次を出す。

- 実行した案の一覧: `N. 削除|短縮|分割 ファイル:行 - 内容（理由）`
- 変更点と、`AGENTS.md` の行数 (変更前 → 変更後)
- コミットメッセージ (commit しなかった場合はその理由)
