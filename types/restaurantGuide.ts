export type RestaurantGuideEntry = {
  // data/restaurants.json の id
  id: string
  // 店名に添える短い見出し
  catch: string
  body: string[]
  // テーマに合うメニュー（店の表記）
  menus: string[]
  scene: string
  // 予約・注文の条件など
  note?: string
  // 料理ページの写真のパス（店の写真ではないため「料理のイメージ」と表示する）
  photo?: string
}

export type RestaurantGuideSection = {
  // ページ内リンク用のid
  id: string
  title: string
  lead: string
  restaurants: RestaurantGuideEntry[]
}

export type RestaurantGuideData = {
  slug: string
  // 「東京の羊肉料理」のように、後ろに「のお店N選」が続く名前
  title: string
  // 早見表・店ブロックでのメニュー欄の見出し（例: 羊肉メニュー）
  menuLabel: string
  description: string
  intro: string[]
  heroPhoto?: string
  // 店の情報を確認した日（YYYY-MM-DD）
  checkedAt: string
  sections: RestaurantGuideSection[]
  // あわせて紹介する料理（dishes.json の id）
  relatedDishIds: string[]
}
