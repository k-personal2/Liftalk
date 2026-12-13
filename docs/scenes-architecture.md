# シーン会話・現場カンペ：実装設計

ゴンドラ内で使う「シーン別会話」「緊急レスキュー」「エリア別ローカル置換」の設計メモ。
今の構成（Astro 静的出力 + Cloudflare Pages、mp3 → speechSynthesis の読み上げ）をそのまま延長する。

## 1. データ構造

| ファイル | 中身 | 無料 / 有料 |
| --- | --- | --- |
| `src/data/scenes.json` | 6シーン × 4ステップ（`boarding` / `background` / `local` / `farewell`） | 01・02は全ステップ無料。03〜06は**1ステップ目だけ無料（お試し）**、残りが有料 |
| `src/data/rescue.json` | `misheard` / `stuck` / `wrapUp` 各6フレーズ | 各カテゴリ4つ無料、2つ有料 |
| `src/data/areas.json` | 6エリア × スロット `food` / `onsen` / `snow` / `run` | `general` のみ無料 |

- **有料かどうかはデータの `isPro` だけで決める。** 無料枠の範囲を変えたいときは JSON の true / false を書き換えるだけで済む。
- **エリア置換**：文中の `{food}` などをエリアの候補で埋める。英語・日本語・カタカナでそれぞれ別の候補を使う（`userPhraseJa` の `{food}` には候補の `ja` が入る）。
- 候補は「その位置に入れても文法が崩れない名詞句」で書く（ルールは `areas.json` の `slots.*.grammar`）。テンプレートを増やしたら、全エリアの候補が文に収まるか確認する。

## 2. コアロジック（`src/lib/scenes.ts`）

DOM も Node API も使わない純粋なモジュール。Astro のビルド・`scripts/gen-audio.ts`・ブラウザのどこからでも読み込める。

| API | 役割 |
| --- | --- |
| `SCENES` / `RESCUE` / `AREAS` / `PHASES` | 型付きのデータ |
| `assertData()`（import 時に自動で実行） | ステップの順序、返答が2〜3件か、未定義のスロット、エリアの候補漏れ、ID の重複をチェック。**不正なデータならビルドが失敗する** |
| `resolveStep(step, area, picks)` | ステップ内のスロットをすべて埋めた表示用データを返す。`slots` に使ったスロット名が入るので、候補の切り替えボタンや補足の表示に使う |
| `isUnlocked(item, plan)` / `sceneTier(scene)` | 有料判定と、一覧に出すバッジの判定（`free` / `teaser` / `pro`） |
| `effectiveArea(areaId, plan)` | シーズンパスが切れたら有料エリアを `general` に戻す |
| `speakableTexts({ plan })` | 読み上げ対象の英文を全エリア・全候補分列挙する（音声生成と Service Worker の事前キャッシュ用） |

```ts
// Astro frontmatter での使い方
import { SCENES, getArea, resolveStep, isUnlocked } from "../lib/scenes";
const area = getArea("general");
const steps = scene.steps.map((s) => (isUnlocked(s, "free") ? resolveStep(s, area) : null)); // null = ロック表示
```

## 3. 課金の境界（重要）

> **現状：課金は OFF。** `src/lib/scenes.ts` の `PAYWALL_ENABLED = false` で `isPro` をすべて無視している。静的サイトのまま試すあいだはこの状態にしておき、下の手順2の API と同時に true にする。練習ページを公開するシーンは、同じファイルの `PRACTICE_SCENE_IDS`（今は 01〜06 すべて）で決めている。
>
> **検索からの集客を優先する方針（2026-12-13決定）**：エリア別の表現は `/areas/<id>/` として無料で公開している。課金を始めるときは、エリアページを残したまま、カンペモードでのエリア切り替えやカスタムフレーズを有料にする形を検討する。

静的サイトなので、**JSON をブラウザに配った時点で有料コンテンツは誰でも読めてしまう。** そこで段階的に進める。

1. **MVP（今すぐ）**：有料ステップは**ビルド時に本文を HTML に出さない**（`ProLock` のロック表示だけを出す）。`scenes.ts` はクライアントのスクリプトから import しない。
2. **課金開始時**：有料データを Cloudflare Pages Functions の `/api/pro/content` から返す。Stripe の決済後に署名付きトークン（`exp` 付き）を発行し、Function 側で検証する。Functions の無料枠は 1日10万リクエストまで。
3. 受け取った有料データは Cache Storage に保存し、オフラインでも使えるようにする。オフライン中の有効期限チェックは `exp` を見るだけの UX 上の判定でよい（本当の防御はサーバー側で行う）。

クライアントでエリアを切り替える段階になったら、`fill` / `resolveStep` を JSON を import しない `scene-core.ts` に切り出す。そうすれば無料データだけを `<script type="application/json">` に埋め込んで使い回せる。このタグは実行されないデータなので、今の CSP（`script-src 'self'`）のままで使える。

## 4. オフライン（PWA / Service Worker）

ゴンドラの中は電波が途切れやすいので、**乗る前に保存しておき、乗っている間は通信を待たない**作りにする。Workbox は使わず、約70行の手書きにする。

| 対象 | 戦略 | 理由 |
| --- | --- | --- |
| `/_astro/*`（ハッシュ付きのファイル名） | cache-first | 中身が変わればファイル名も変わる |
| `/audio/*` | cache-first ＋ Range 対応 | iOS Safari の `<audio>` は Range リクエストに 206 を要求するため |
| `/kanpe/*` のページ | stale-while-revalidate | 速さ優先。最新版は裏で取得しておく |
| その他のページ | network-first（3秒で打ち切り）→ キャッシュ → `/offline/` | 普段は最新を見せる |

```js
// public/sw.js
const VERSION = "v1"; // デプロイでシェルの中身が変わったら上げる
const SHELL = `liftalk-shell-${VERSION}`;
const PAGES = "liftalk-pages";
const ASSETS = "liftalk-assets"; // ファイル名が内容のハッシュなので版管理は不要
const OFFLINE_URL = "/offline/";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll([OFFLINE_URL, "/kanpe/"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("liftalk-shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/_astro/") || url.pathname.startsWith("/audio/")) e.respondWith(cacheFirst(req));
  else if (req.mode === "navigate") e.respondWith(url.pathname.startsWith("/kanpe/") ? swr(req, e) : networkFirst(req));
});

async function cacheFirst(req) {
  const cache = await caches.open(ASSETS);
  let res = await cache.match(req.url); // URL で引く（Range ヘッダーは無視）
  if (!res) {
    res = await fetch(req.url); // 部分ではなくファイル全体を取って保存する
    if (res.ok) await cache.put(req.url, res.clone());
  }
  const range = req.headers.get("range");
  return range && res.ok ? partial(res, range) : res;
}

async function partial(res, range) {
  const buf = await res.arrayBuffer();
  const [, s, e] = /bytes=(\d*)-(\d*)/.exec(range) ?? [];
  const len = buf.byteLength;
  const start = s ? Number(s) : e ? len - Number(e) : 0;
  const end = s && e ? Math.min(Number(e), len - 1) : len - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${len}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function swr(req, e) {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(req);
  const network = fetch(req).then((res) => (res.ok && cache.put(req, res.clone()), res));
  if (cached) {
    e.waitUntil(network.catch(() => {}));
    return cached;
  }
  return network.catch(() => offline());
}

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 3000))]);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req)) ?? offline();
  }
}

const offline = async () => (await caches.match(OFFLINE_URL)) ?? Response.error();
```

```ts
// src/scripts/app.ts に追加
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
```

```
# public/_headers に追加（sw.js は常に最新を取りに行かせる）
/sw.js
  Cache-Control: no-cache
```

**「オフライン保存」ボタン（カンペ画面）**：初回訪問で全音声（約270本、合計数MB）を勝手に落とさず、ユーザーが押したときだけ保存する。

```ts
// ボタンの data-offline-urls に、ビルド時にページ URL と audioSrc() の一覧を入れておく
const urls: string[] = JSON.parse(button.dataset.offlineUrls!);
const [pages, assets] = await Promise.all([caches.open("liftalk-pages"), caches.open("liftalk-assets")]);
await Promise.all(urls.map((u) => (u.startsWith("/audio/") ? assets : pages).add(u)));
await navigator.storage?.persist?.(); // iOS では使わない期間が続くとキャッシュが消されるため、消されにくくするよう申請する
```

- iOS はホーム画面に追加した PWA のほうがストレージが残りやすい。保存の完了画面で「ホーム画面に追加」を案内する。
- `manifest.webmanifest` の `start_url` を `/kanpe/` にすると、アイコンからすぐカンペが開く。

## 5. 音声

すでにある `listen()`（`src/scripts/app.ts`）の流れをそのまま使う。

1. **事前生成した mp3**：`npm run audio` で、シーンとレスキューの全文を全エリア分生成する（`scripts/gen-audio.ts` に `speakableTexts()` を追加済み）。オフラインでも鳴り、iOS でも安定し、端末が違っても同じ声になる。
2. mp3 が無ければ **speechSynthesis**。Google の音声はネットが必要だが、オフラインで失敗したときは端末内蔵の音声で再生し直す処理がすでにある。

練習モードに足すもの：

- **速度切替**：`player.playbackRate = 0.75`（`preservesPitch` は標準で true なので、声の高さは変わらない）
- **シャドーイング**：再生 → `ended` のあと「音声の長さ × 1.2」秒の無音を置く → 次の文へ。タイマー1つで作れる。
- 音声認識（`SpeechRecognition`）はオフラインで動かない環境が多い。今の `Permissions-Policy: microphone=()` も変更が必要なので、MVP では入れない。

## 6. UI コンポーネント（次の段階）

| ページ / コンポーネント | 中身 |
| --- | --- |
| `/scenes/`（`SceneCard`） | 6シーンの一覧。`sceneTier()` で「無料」「お試し」「PASS」のバッジを出す |
| `/scenes/[slug]/`（`StepCard` / `ReplyList`） | 練習モード。4ステップを縦に並べる。返答は `<details>` で開閉する。検索の対象（SEO） |
| `/kanpe/[slug]/`（`KanpeStep`） | 現場モード。**1画面に1ステップ**。`noindex` にしてサイトマップからも外す（練習ページと内容が重複するため） |
| `AreaPicker` | `<select>` でエリアを選ぶ。選択は `localStorage` の `liftalk.area.v1` に保存 |
| `RescueSheet` | 全カンペ画面の右下に置く固定ボタン → `<dialog>` |
| `ProLock` | 有料ステップの代わりに出すロックカード（本文は出さない） |

**カンペ画面の要件**

- 英文は 28px 以上、日本語は 18px、カタカナは 16px。屋外の逆光でも読めるよう、背景は白、文字は濃紺で高いコントラストにする。
- 次へ / 前へは画面下部に、高さ 64px 以上の大きなボタンで置く。グローブをしたままでも押せるようにするため。左右スワイプは補助にとどめる。
- 「乗った」ボタンで経過時間を測り始め、時間に合ったステップ（0-1 / 1-4 / 4-7 / 7分〜）を強調する。勝手に画面は送らない。
- **Screen Wake Lock** で画面が消えないようにする。

```ts
let wantAwake = false;
let lock: WakeLockSentinel | null = null;
async function keepAwake() {
  wantAwake = true;
  try { lock = (await navigator.wakeLock?.request("screen")) ?? null; } catch { /* 省電力モードなどで拒否される */ }
}
// 画面が隠れるとロックは自動で解除されるので、戻ってきたら取り直す
document.addEventListener("visibilitychange", () => {
  if (wantAwake && document.visibilityState === "visible" && (!lock || lock.released)) keepAwake();
});
```

**レスキュー（ネイティブの `<dialog>`）**：`showModal()` で開く。Esc やスワイプでの「戻る」、フォーカスの閉じ込めは、ブラウザが自動で処理する。

```html
<button type="button" class="rescue-fab" data-rescue>Help</button>
<dialog id="rescue" closedby="any" aria-labelledby="rescue-title">
  <h1 id="rescue-title">緊急レスキュー</h1>
  <!-- カテゴリごとに <section><h2>聞き取れない</h2> … SpeakButton 付きのフレーズ … </section> -->
  <form method="dialog"><button autofocus>閉じる</button></form>
</dialog>
```

```css
dialog:modal { overscroll-behavior: contain; }
dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background: rgb(0 0 0 / .5); }
```

- 今ある `app.ts` のクリック処理に `[data-rescue]` の分岐を足して `showModal()` を呼ぶ。ポリフィルは要らない。
- Safari は `closedby` に未対応なので、外側をタップして閉じる処理を数行で足す（背景のタップ位置がダイアログの枠の外かどうかで判定する）。

## 7. 進める順番

1. `/scenes/[slug]/` の練習ページ（無料の 01・02 から）＋ `ProLock`
2. `/kanpe/[slug]/` ＋ Wake Lock ＋ `RescueSheet`
3. `sw.js` ＋「オフライン保存」ボタン ＋ `/offline/`
4. `npm run audio` で音声を生成
5. `AreaPicker`（シーズンパスの前に `general` のみで公開）→ 課金（Functions ＋ Stripe）
