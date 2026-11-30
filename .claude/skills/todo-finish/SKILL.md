---
name: todo-finish
description: TODO 実装後に AGENTS.md・README 更新、commit をまとめて行う
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git log:*), Skill, Read, Glob, Grep, Edit, Write
---

## 現在の状態
!`git status --short`

## 手順
次の順に実行する(2〜3 は Skill ツールで実行する)。
1. AGENTS.md を更新する(commit はしない)
2. `readme-update`: README.md を更新する(commit はしない)
3. `git-commit`: 1〜2 を含む未コミットの変更を commit する

## 止める条件
- 手順3の前に未コミットの変更がなく、1〜2 でも変更が出なかったとき: commit せず、そこで止めて報告する
- コミットすべきでないファイル(`.env` など)が見つかったとき: commit せず、そこで止めて報告する
- 各 skill が質問してきたとき: 回答を受けてから続ける

## ルール
- 実装やテストの修正はしない。仕上げの更新だけを行う
- バージョンは更新しない。タグは打たない。push はしない

## 報告
報告・質問は日本語で書く。

- 各手順で変えたファイルと、作った commit
