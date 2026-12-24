import restaurantsData from "../data/restaurants.json"
import type { DishItem } from "../types/dish"
import type { RestaurantDish, RestaurantItem } from "../types/restaurant"
import { allDishes } from "./dishes"

const dishIdSet = new Set(allDishes.map((d) => d.id))

const validate = (items: RestaurantItem[]) => {
  const ids = new Set<string>()
  for (const r of items) {
    if (ids.has(r.id)) throw new Error(`restaurants.json: 重複id "${r.id}"`)
    ids.add(r.id)
    for (const d of r.dishes) {
      if (!dishIdSet.has(d.id))
        throw new Error(
          `restaurants.json: "${r.id}" の dishes に存在しない料理id "${d.id}"`
        )
    }
  }
  return items
}

export const allRestaurants: RestaurantItem[] = validate(
  restaurantsData as RestaurantItem[]
)

// 閉店店舗は一覧・料理ページからは外し、個別ページのみ残す
export const openRestaurants = allRestaurants.filter((r) => !r.closed)

export const restaurantPath = (id: string) => `/restaurants/${id}/`

export const restaurantById = (id: string) =>
  allRestaurants.find((r) => r.id === id)

export const restaurantLocation = (r: RestaurantItem) =>
  [r.prefecture, r.area].filter(Boolean).join(" ")

const restaurantsByDish = new Map<
  string,
  { restaurant: RestaurantItem; entry: RestaurantDish }[]
>()
for (const restaurant of openRestaurants) {
  for (const entry of restaurant.dishes) {
    const list = restaurantsByDish.get(entry.id) ?? []
    list.push({ restaurant, entry })
    restaurantsByDish.set(entry.id, list)
  }
}

export const restaurantsForDish = (dishId: string) =>
  restaurantsByDish.get(dishId) ?? []

export const dishesForRestaurant = (r: RestaurantItem) =>
  r.dishes
    .map((entry) => ({
      entry,
      dish: allDishes.find((d) => d.id === entry.id) as DishItem,
    }))
    .filter(({ dish }) => dish)

// 都道府県ごとにまとめる（一覧ページ用）
export const restaurantsByPrefecture = () => {
  const map = new Map<string, RestaurantItem[]>()
  for (const r of openRestaurants) {
    const list = map.get(r.prefecture) ?? []
    list.push(r)
    map.set(r.prefecture, list)
  }
  return [...map.entries()].map(([prefecture, restaurants]) => ({
    prefecture,
    restaurants,
  }))
}

// 指定料理のいずれかを提供する店（国ページ用）。提供数の多い順
export const restaurantsForDishes = (dishIds: string[]) => {
  const ids = new Set(dishIds)
  return openRestaurants
    .map((restaurant) => ({
      restaurant,
      count: restaurant.dishes.filter((d) => ids.has(d.id)).length,
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
}

const cityOf = (r: RestaurantItem) => r.area?.split(" ")[0]

// スコア上位の営業中店舗を返す（自店・score 0 以下は除外）。
// 同点時は自店の次の掲載順から選び、特定の店へリンクが偏らないようにする
const rankRestaurants = (
  self: RestaurantItem,
  score: (r: RestaurantItem) => number,
  limit: number
) => {
  const start = openRestaurants.findIndex((r) => r.id === self.id) + 1
  return [...openRestaurants.slice(start), ...openRestaurants.slice(0, start)]
    .filter((r) => r.id !== self.id)
    .map((restaurant) => ({ restaurant, score: score(restaurant) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ restaurant }) => restaurant)
}

// 近くの店。同エリア → 同市区町村 → 同都道府県の順
export const nearbyRestaurants = (self: RestaurantItem, limit = 6) =>
  rankRestaurants(
    self,
    (r) => {
      if (r.prefecture !== self.prefecture) return 0
      if (!self.area || !r.area) return 1
      if (r.area === self.area) return 3
      return cityOf(r) === cityOf(self) ? 2 : 1
    },
    limit
  )

// 同じ料理を出す店を共通する料理の多い順に。料理圏が同じ店を優先
export const similarRestaurants = (
  self: RestaurantItem,
  excludeIds: string[] = [],
  limit = 6
) => {
  const dishIds = new Set(self.dishes.map((d) => d.id))
  const exclude = new Set(excludeIds)
  return rankRestaurants(
    self,
    (r) => {
      if (exclude.has(r.id)) return 0
      const shared = r.dishes.filter((d) => dishIds.has(d.id)).length
      const sameCuisine = r.cuisines.some((c) => self.cuisines.includes(c))
      return shared * 2 + (sameCuisine ? 1 : 0)
    },
    limit
  ).map((restaurant) => ({
    restaurant,
    sharedDishes: dishesForRestaurant(restaurant)
      .map(({ dish }) => dish)
      .filter((dish) => dishIds.has(dish.id)),
  }))
}
