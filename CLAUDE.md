# rdish プロジェクト

料理・食材辞典アプリ。`data/dishes.json` が単一データソース。

## タグ方針

### 原則

- タグは **6次元** で構成。各次元内で粒度を統一
- category=料理: 4〜8個、6次元すべて適用（次元1必須）
- category=料理以外（食材/調理法/ソース/チーズ/野菜/香辛料/飲み物/肉/魚介）: 次元1・2は任意。次元3〜6中心に4〜8個目安（単体食材・技法エントリ等で次元1/2が実在しない場合は省略可）
- 次元をまたぐ複合タグ（`イタリアチーズ` 等）は使用禁止 → 各次元のタグを個別に付与

### 次元1: 料理圏

**国レベルで統一。** 地名（都市・地方）タグは禁止。

許可:

```
フランス料理 / イタリア料理 / スペイン料理 / ポルトガル料理 / ギリシャ料理 /
ドイツ料理 / オーストリア料理 / スイス料理 / ベルギー料理 /
ポーランド料理 / ロシア料理 / ウクライナ料理 / 東欧料理 / 北欧料理 / スウェーデン料理 /
トルコ料理 / 中東料理 / レバノン料理 / アラブ料理 /
モロッコ料理 / チュニジア料理 / 北アフリカ料理 / アフリカ料理 /
インド料理 / タイ料理 / ベトナム料理 / インドネシア料理 / マレーシア料理 / シンガポール料理 /
中国料理 / 四川料理 / 広東料理 /
韓国料理 / 台湾料理 /
日本料理 / 沖縄料理 /
アメリカ料理 / ハワイ料理 / オセアニア料理 / メキシコ料理 / アルゼンチン料理 / ペルー料理 / 南米料理 /
アジア料理 / 東南アジア料理 /
イギリス料理 / オランダ料理 / アイルランド料理 / ノルウェー料理 /
ウズベキスタン料理 / ジョージア料理 / アルバニア料理 / ブルガリア料理 / ルーマニア料理 / セルビア料理 / 北マケドニア料理 / ハンガリー料理 / チェコ料理 /
ケニア料理 / 地中海料理
```

禁止例（→ 上位に置換）:

- ナポリ / トスカーナ料理 / プーリア / サルデーニャ / ジェノバ / ヴェネト州 / 南イタリア → `イタリア料理`
- プロヴァンス / ブルゴーニュ / ブルターニュ / ロレーヌ / リヨン / ニース → `フランス料理`
- バレンシア / カタルーニャ / バスク料理 → `スペイン料理`
- 上海料理 / 北京料理 / 揚州料理 / 江蘇料理 / 浙江料理 / 香港料理 → `中国料理`
- ウィーン → `オーストリア料理` / ハノイ → `ベトナム料理` / ユカタン料理 → `メキシコ料理`
- アジア / アジア系 → `アジア料理` / 中華料理 → `中国料理` / 東欧 → `東欧料理`
- バルカン諸国の少数件（クロアチア / ボスニア等）→ `東欧料理`
- 中米料理 → `南米料理`

例外: 日本の地域タグ（`東北` / `北海道` / `関東` / `関西` / `中部` / `中国地方` / `四国` / `九州` / `沖縄` / `加賀料理` 等）は郷土料理の識別に使用可

### 次元2: 料理カテゴリ

```
前菜 / 主菜 / スープ / サラダ / デザート / パスタ / 麺料理 /
ご飯もの / 軽食 / 点心 / ソース / 調味料 / パン / 菓子 / 鍋料理
```

### 次元3: 主食材

```
牛肉 / 豚肉 / 鶏肉 / 羊肉 / ジビエ / 魚介 / 貝類 / 卵 /
チーズ / 乳製品 / 野菜 / 豆類 / きのこ / ハーブ / スパイス / ナッツ / 米 / 小麦 / 果物
```

禁止例（→ 統合）:

- `イタリアチーズ` / `フランスチーズ` / `ブルーチーズ` / `ソフトチーズ` 等 → `チーズ`
- `イタリア野菜` / `地中海野菜` / `夏野菜` 等 → `野菜`
- `イタリアソース` / `フランスソース` / `万能ソース` 等 → `ソース`（次元2）

### 次元4: 調理法

```
煮込み / 揚げ物 / 焼き物 / 蒸し料理 / 炒め物 / グリル /
ロースト / マリネ / 低温調理 / 燻製 / 発酵 / 生食 / 炭火焼き
```

### 次元5: 風味・特徴

```
ピリ辛 / こってり / あっさり / クリーミー / 酸味 / 甘み / 香ばしい / ジューシー / もちもち / ふわふわ / サクサク
```

### 次元6: 場面・格式

```
郷土料理 / 家庭料理 / 伝統料理 / 宮廷料理 / 大衆料理 / 祝祭料理 / 精進料理 / 屋台料理 / コース料理 / 季節料理
```

---

## データ構造

- `data/dishes.json` — 全料理エントリ
- `types/dish.ts` — 型定義
- 食用にすべきでないもの（毒きのこ等）も掲載してよいが、必ず `doNotEat` に警告文（何が起こるか・毒抜きをまねないこと・食べたときの対応）を書く。加工すれば食べられる流通品は `doNotEat` ではなく `caution` に書く
  - 料理ページの先頭と一覧カードに「食べないでください」の警告が出て、味・スコア・注文のコツは表示されなくなる。おすすめ系の一覧からも外れる
  - `summary` の冒頭で「食べてはいけない」と書く（検索結果やOG画像にも出るため）
  - category は `食材`、タグは主食材（`きのこ` 等）だけ、`whatComesOut`・`tasteAndTexture`・`reverseKeywords` は空配列、`beginnerFriendlyScore` は 1。味のよさや具体的な毒抜きの手順は書かない
- `data/prefectures.json` — 都道府県別の郷土料理ページ（`/local-food/<slug>/`）の紹介文と代表料理。掲載料理は dishes.json の `regions[].prefecture` から自動で集まる
  - 郷土料理を追加するときは `regions` に必ず `prefecture`（例: `山形県`）を入れる
  - `signatureDishIds` に存在しない料理id・その県の `regions` を持たない料理idがあるとビルド時にエラー
  - `/countries/` 側の都道府県・市町村ページは canonical を郷土料理ページに向け、sitemap には載せない
- `data/local-food-pages.json` — 地域×ジャンルの郷土料理ページの説明文と区分（ロジックは `lib/localFoodPages.ts`）
  - `areas`: 地方（`/local-food/area/<area>/`）、`genres`: 全国ジャンル（`/local-food/genre/<genre>/`）、`pages`: 組み合わせページの説明文（キーは `<都道府県slugまたは地方slug>/<genre>`）
  - `pages` に説明文を書いた組み合わせだけがページになる。5品未満だとビルド時にエラー
  - 説明文は1ページずつ手で書き、そのページに載っている料理だけを挙げる
  - ジャンル分けは料理名・タグから自動判定。誤る料理は `lib/prefectures.ts` の `GROUP_OVERRIDES` に追加
- `data/comparison-themes.json` — 比較ページ（`/compare/<id>-vs-<id>/`）の定番の組み合わせと手書き解説（型: `types/comparison.ts`、ロジックは `lib/featuredComparisons.ts`）。テーマごとに `/compare/theme/<slug>/` の早見表ページになる
  - `points[].values` は `ids` と同じ並び順で書く
  - 比較ページ自体は dishes.json の `similarItems[].difference` が双方向に揃うと自動生成。説明文は両側で同じ文にせず、それぞれの料理を主語に書き分ける
  - 比較ページが存在しない組・重複する組があるとビルド時にエラー
- `data/country-ids.json` — `/countries/<id>/` のURLに使う地域ラベル→idの固定表。既存の番号は変更しない（未登録の地域は末尾の番号から自動採番）
- `data/restaurants.json` — 料理が食べられる飲食店（型: `types/restaurant.ts`）。`dishes[].id` で dishes.json と紐づけ（店→料理の片方向のみ保持。料理ページ側の「食べられるお店」は `lib/restaurants.ts` が逆引き生成）
  - 存在しない料理id・重複店舗idはビルド時にエラー
  - `cuisines` は次元1の料理圏タグを使用
  - 閉店時は削除せず `closed: true`（一覧・料理ページ・sitemapから除外、個別ページは noindex で残る）
  - 実在店舗のみ掲載。住所・メニューは公式情報で確認し `checkedAt` に確認日を記録
  - 公式サイトがない店は、予約サイト（ホットペッパー・TableCheck等）・自治体・媒体記事など複数の情報源で現在の営業と提供料理を確認し、`sources` に URL を残す（店舗ページに「情報元」として表示）
  - 料理圏が次元1にない国（モンゴル・カンボジア・エチオピア・エジプト等）は上位の圏（`アジア料理` / `東南アジア料理` / `アフリカ料理` / `北アフリカ料理`）を使う
- `data/restaurant-guides.json` — テーマ別のお店まとめページ（`/restaurants/guide/<slug>/`）の文章（型: `types/restaurantGuide.ts`、ロジックは `lib/restaurantGuides.ts`）。お店一覧・掲載店の店舗ページ・sitemapには自動でリンクが載る
  - 店は先に `restaurants.json` へ登録し、`id` で参照する。件数（「N選」）と番号は自動。`closed: true` の店は自動で外れる
  - `menus` は公式サイト・予約サイト等で確認した店の表記で書き、`checkedAt` に確認日を記録。食べていない感想は書かない
  - `photo`・`heroPhoto` は dishes.json の `images` にあるパスを使う（「料理のイメージ」と表示される）。合う写真がなければ省略
  - 存在しない店舗id・料理id・写真、重複した店舗idがあるとビルド時にエラー
- `public/images/dishes/<id>/` — 料理画像
- `data/image-credits.json` — Wikimedia Commons から取得した料理画像の作者・ライセンス・出典（キーは画像パス）。画像を追加・削除したら合わせて更新する（一覧に無い画像は出典未確認）。料理ページ下部の「写真クレジット」に表示される（`lib/imageCredits.ts`）
- OG画像: 動的ルート（`[id]` 等）では `og.png/route.tsx` という名前にする。`opengraph-image.png` だと静的書き出しで `/<親>/-/` に1枚だけ出力され、個別ページのOG画像が404になる
  - 描画は `lib/og.tsx`。フォントは `assets/fonts/` のNoto Sans JP（使用文字に絞ったもの）を使う

## 主要スクリプト

```bash
node scripts/download-images.mjs <dish-id>  # 画像ダウンロード
node scripts/remove-image.mjs <dish-id>  # 画像一覧表示（CLI）
node scripts/remove-image.mjs <dish-id> <n>  # n番目の画像を削除（誤った画像の除去）
node scripts/remove-image.mjs <dish-id> all  # 画像を全部削除
pnpm admin  # ローカル限定Web管理ツール起動（http://127.0.0.1:4321 で検索→画像確認→削除）
node scripts/generate-dish-dates.mjs  # dishes.json 更新コミット後に data/dish-dates.json 再生成（sitemap lastmod 用）
node scripts/generate-dish-network.mjs  # dishes.json 更新後に public/data/dish-network.json 再生成（/network/ の相関図データ用）
node scripts/restaurant-tool.mjs coverage [料理圏]  # 店の紐づき状況・未登録料理一覧
node scripts/restaurant-tool.mjs match <menu.txt>  # メニュー名→料理id候補
node scripts/restaurant-tool.mjs add <new.json>  # 検証して restaurants.json に追記（店追加は /add-restaurant の手順で）
node scripts/restaurant-tool.mjs check  # restaurants.json 全件の厳格チェック
python3 -c "import json; json.load(open('data/dishes.json')); print('JSON valid')"  # 検証
```
