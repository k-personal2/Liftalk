# Liftalk（リフトーク）

海外の友達とリフトに乗ったとき、言いたいのに出てこない一言。だから、リフトークで知っておこう。

https://liftalk.pages.dev

## 開発

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # 型チェック
npm run build    # dist/ に静的出力
npm run preview  # Cloudflare と同じランタイムでローカル確認
npm run deploy   # Cloudflare にデプロイ（要 `npx wrangler login`）
```

## 構成

| パス | 役割 |
| --- | --- |
| `src/data/phrases.ts` | フレーズ・カテゴリー・クイックチップ（**コンテンツはここだけ編集**） |
| `src/data/scenes.json` / `rescue.json` / `areas.json` | シーン会話（6×4ステップ）・緊急レスキュー・エリア別置換。`isPro` で無料/有料を切替 |
| `src/lib/scenes.ts` | シーンデータの型・ビルド時検証・`{slot}` 置換・有料判定（設計は `docs/scenes-architecture.md`） |
| `src/pages/scenes/` / `areas/` / `slang/[id].astro` | ゴンドラ英会話（`/scenes/`）、エリア別（`/areas/<id>/`）、スラング1語1ページ（`/slang/<id>/`）。シーン⇄スラング⇄エリアは相互リンク |
| `src/components/Faq.astro` + `faqPage()`（`src/lib/seo.ts`） | 表示中のQ&AとFAQPage JSON-LDを同じデータから出す |
| `src/data/slang.json` | スラング解読辞典（`/slang/`）の全データ。`id` は URL アンカー兼お気に入りのキーなので変えない。`match` はそのスラングを使うフレーズを探す正規表現（フレーズ詳細と相互リンク） |
| `src/lib/slang.ts` / `slang-text.ts` | スラングの型・ビルド時検証・フレーズとの紐付け ／ 検索用の正規化（かな・全半角・アクセント無視）と読み上げ文字列。ページの JS は後者だけを読み込む |
| `src/lib/phrases.ts` | 検索・URL・Study/Today の対象範囲 |
| `src/lib/favs.ts` | localStorage（`liftalk.favs.v1` / `liftalk.study.v1`、プロトタイプと互換。スラングは `liftalk.slangFavs.v1`） |
| `src/layouts/Layout.astro` | PCサイドバー / SP下タブ / meta / フォント |
| `src/components/` | PhraseCard, CategoryTile, SearchBar, Nav, Icon など |
| `src/pages/` | `/`, `/phrase/[id]/`, `/category/[id]/`, `/search/?q=`, `/slang/?q=&cat=`, `/study/`, `/saved/`（旧 `/glossary/` は `public/_redirects` で `/slang/` へ 301） |
| `src/scripts/` | 全ページ共通 JS。`app.ts`（入口：クリックの振り分け・戻る）、`speech.ts`（読み上げ）、`favs-ui.ts`（☆の保存と表示）、`toast.ts`、`announce.ts`（絞り込み件数の読み上げ） |
| `src/styles/global.css` | デザイントークン（`:root`）＋全スタイル。860px以下でSPレイアウト |
| `build/` | 元のバニラJSプロトタイプ（参照用） |

- フレーズ詳細・カテゴリは**ビルド時に静的生成**（SEO対象）。検索・Saved・Study はページ内の小さな `<script>` が `hidden` を切り替えるだけ。
- フォント：Archivo は Astro Fonts API でセルフホスト＋preload。Zen Kaku Gothic New は `@fontsource` を非同期読み込み（描画をブロックしない）。
- フレーズを追加したら `npm run build` するだけで詳細ページが増えます。
- フレーズ詳細ページは、`detail`（場面の説明・やりとりの例・似た言い方）を書いたものだけが検索対象（index・サイトマップ掲載）になります。`detail` がないページは noindex で、そのフレーズはカテゴリページ（「使うとき」の説明つき）から検索に出ます。`detail` が短すぎるとビルドが止まります（基準は `src/lib/phrases.ts` の `PHRASE_DETAIL_MIN`）。
- デザインは「青空×雪原」。色は `global.css` 先頭の `:root` 変数で変えられます。難易度はピステマーク（初級 ● / 中級 ■ / 上級 ◆）で表示（`LEVELS`、`src/lib/phrases.ts`）。
- トップの「今日のひとこと」と「More for today」は日付から自動で選ばれます（`todayInfo()`）。ビルド日の内容で静的生成し、閲覧日が違えばトップのスクリプトが差し替えます。
- SNS共有画像 `public/og.png`（1200×630）とアイコン類（`favicon.svg` / `favicon.ico` / `apple-touch-icon.png` / `icon-192.png` / `icon-512.png`）は `public/` に直接置いています。差し替えるときは同じファイル名で上書きしてください。
- JSON-LD は `src/lib/seo.ts`（トップ：WebSite、カテゴリ・フレーズ：BreadcrumbList）。

## デプロイ（Cloudflare Pages・無料枠）

設定は `wrangler.jsonc`（`pages_build_output_dir`）。静的出力のみなので Functions は使わず、配信は無料・無制限です。

GitHub 連携で `main` への push ごとに本番デプロイ、他ブランチはプレビュー URL が作られます。

- Cloudflare ダッシュボード → Workers & Pages → Create → Pages → Import an existing Git repository
- Framework preset: Astro / Build command: `npm run build` / Build output directory: `dist`
- Node.js は `.node-version` で指定（Astro 7 は 22.22 以上が必要）
- `/_astro/*` の長期キャッシュは `public/_headers`

公開 URL を変えるとき（独自ドメイン取得時など）は `astro.config.mjs` の `site` だけを書き換えます。canonical・OGP・JSON-LD・sitemap・robots.txt はすべてそこから生成されます。
