# React + TypeScript サンプルアプリケーション

このプロジェクトは、React と TypeScript を使用したシンプルなTodoアプリケーションです。

## 機能

- タスクの追加
- タスクの完了/未完了の切り替え
- タスクの削除
- タスクの統計表示（総数、完了数、未完了数）

## 技術スタック

- React 18
- TypeScript
- Vite（開発サーバー・ビルドツール）
- CSS3（レスポンシブデザイン）

## セットアップ

1. 依存関係をインストール:
```bash
npm install
```

2. 開発サーバーを起動:
```bash
npm run dev
```

3. ブラウザで `http://localhost:5173` を開く

## 利用可能なスクリプト

- `npm run dev` - 開発サーバーを起動
- `npm run build` - プロダクション用ビルド
- `npm run preview` - ビルドしたアプリをプレビュー
- `npm run type-check` - TypeScriptの型チェック

## プロジェクト構造

```
react-typescript-sample/
├── src/
│   ├── App.tsx          # メインコンポーネント
│   ├── App.css          # アプリケーションのスタイル
│   ├── main.tsx         # エントリーポイント
│   └── index.css        # グローバルスタイル
├── index.html           # HTMLテンプレート
├── package.json         # 依存関係とスクリプト
├── tsconfig.json        # TypeScript設定
├── tsconfig.node.json   # Node.js用TypeScript設定
├── vite.config.ts      # Vite設定
└── README.md           # このファイル
```

## 特徴

- **TypeScript**: 型安全性を提供
- **モダンなReact**: Hooksを使用した関数コンポーネント
- **レスポンシブデザイン**: モバイルフレンドリーなUI
- **美しいUI**: グラデーションとアニメーションを使用したモダンなデザイン
