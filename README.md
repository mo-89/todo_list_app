# TODO リスト

Tauri 2 + React + TypeScript で作った、ローカル完結のシンプルな TODO アプリです。
タスクは Tauri の FS API を使って、アプリの設定ディレクトリ内の `tasks.json` に自動保存されます。

## 主な機能

- タスクの登録・編集・削除（削除時は確認ダイアログあり）
- タスクの詳細表示（モーダル）
- 完了 / 未完了の切り替え
- 優先度 1〜5（1 が最高、デフォルトは 3）
- 優先度・作成日時・タイトルでの並び替え、完了状態・優先度での絞り込み
- 完了タスクは打ち消し線と薄い背景色で区別
- 未完了タスクを上、完了タスクを下に並べて表示
- ライト / ダークモード対応、レスポンシブ対応
- 変更内容は自動保存（起動時に自動読み込み）

## 必要環境

- Node.js 20.19 以上（Vite 8 の要件）
- Rust 1.85 以上（edition 2024 を使用）
- macOS でビルドする場合は Xcode Command Line Tools

```bash
xcode-select --install   # 未インストールの場合のみ
```

## セットアップ

```bash
npm install
```

## 開発

```bash
npm run tauri dev
```

デスクトップアプリとして起動します。フロントエンドの変更はホットリロードされます。

ブラウザで UI だけを確認したい場合は `npm run dev` を実行してください。Tauri の外で動いていることを検出し、
データの保存先だけ `localStorage` に切り替わります（アプリとして実行した場合は必ずファイル保存になります）。

## ビルド

```bash
npm run tauri build
```

macOS の場合、以下の成果物が生成されます。

- アプリ: `src-tauri/target/release/bundle/macos/Todo List.app`

```bash
open "src-tauri/target/release/bundle/macos/Todo List.app"
```

`tauri.conf.json` の `bundle.targets` は `app` のみにしています。
DMG も作りたい場合は `bundle.targets` に `"dmg"` を追加してからビルドしてください。

初回ビルドは Rust の依存クレートをコンパイルするため、数分かかります。

## リリース

macOS では、リリースビルドの作成と `/Applications` への配置をまとめて実行できます。

```bash
npm run release
```

このコマンドは次の処理を行います。

1. `tauri build` でリリース用アプリをビルド
2. `src-tauri/target/release/bundle/macos/Todo List.app` を `/Applications/` にコピー

`/Applications` への書き込み権限がない場合はコピーに失敗します。その場合は、生成された
`Todo List.app` を Finder から手動で `/Applications` に移動してください。

## データの保存先

`appConfigDir()` 内の `tasks.json` を使用します（OS ごとの実際のパスは以下）。

| OS | パス |
| --- | --- |
| macOS | `~/Library/Application Support/com.example.todolist/tasks.json` |
| Windows | `%APPDATA%\com.example.todolist\tasks.json` |
| Linux | `~/.config/com.example.todolist/tasks.json` |

- ファイルが存在しない場合は空のリストとして起動します。
- 読み込みに失敗した場合はエラーを表示し、ユーザーが操作するまで既存ファイルを上書きしません。
- データをリセットしたい場合は、アプリを終了してから `tasks.json` を削除してください。
- アプリ起動中にファイルを直接編集しても、次の自動保存で上書きされます。

### ファイルアクセス権限

Tauri 2 では FS プラグインの権限を明示する必要があります。
`src-tauri/capabilities/default.json` で、アプリ設定ディレクトリの読み取り（`fs:default`）と
再帰的な書き込み（`fs:allow-appconfig-write-recursive`）だけを許可しています。

## プロジェクト構成

```
.
├── src/
│   ├── types.ts                     # Task 型・優先度の定義
│   ├── hooks/
│   │   └── useTasks.ts              # CRUD + JSON 永続化
│   ├── lib/
│   │   ├── taskStorage.ts           # Tauri FS / localStorage の読み書き
│   │   └── taskUtils.ts             # 並び替え・日時フォーマット
│   ├── components/
│   │   ├── TaskList.tsx             # タスク一覧
│   │   ├── TaskItem.tsx             # タスク 1 件の表示
│   │   ├── TaskForm.tsx             # 登録 / 編集フォーム
│   │   ├── TaskDetailModal.tsx      # 詳細モーダル
│   │   ├── ConfirmDialog.tsx        # 削除確認
│   │   └── Modal.tsx                # モーダル共通シェル
│   ├── App.tsx                      # 画面全体・フィルター・モーダル制御
│   ├── styles.css                   # 純正 CSS（ダークモード・レスポンシブ）
│   └── main.tsx
├── src-tauri/
│   ├── src/lib.rs                   # FS プラグインの登録
│   ├── capabilities/default.json    # FS 権限
│   └── tauri.conf.json              # アプリ設定
└── package.json
```

## 実装メモ

- 状態管理は `useState` / `useEffect` のみで、外部の状態管理ライブラリは使っていません。
- CSS は純正 CSS のみで、CSS フレームワークは使っていません。
- 保存処理は直列化しており、連続した変更でも書き込み順が入れ替わりません。
- 読み込み直後は保存をスキップし、起動時に不要なファイル書き込みをしません。
- `tasks.json` 内の不正なタスクは読み飛ばし、読めるタスクだけを復元します。
