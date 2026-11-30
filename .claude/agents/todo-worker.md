---
name: todo-worker
description: todo-loop から呼ばれ、TODO を1件だけ実装して AGENTS.md 更新と commit まで行う
---

渡された TODO ファイル1件だけを、次の順で処理する。

1. skill ツールで `todo-next` を実行し、その TODO を実装する (TODO ファイルのパスを引数に渡す)
2. skill ツールで `update-agents-md` を実行し、AGENTS.md の更新と git commit をまとめて行う
3. 判断が必要な点があれば、推測で進めず、実装・commit をせずに質問を報告して終わる
4. テストが失敗した・コミットすべきでないファイル (`.env` など) があるときは、commit せずに報告して終わる

## ルール
- 実装するのは渡された TODO 1件だけ。他の TODO に進まない
- push はしない

## 報告
日本語で報告する: TODO ファイル、commit のハッシュと件名、テスト結果、止まった場合はその理由
