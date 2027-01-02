import creditsData from "../data/image-credits.json"
import guidesData from "../data/restaurant-guides.json"
import type { DishItem } from "../types/dish"
import type { ImageCredit } from "../types/imageCredit"
import type { RestaurantItem } from "../types/restaurant"
import type {
  RestaurantGuideData,
  RestaurantGuideEntry,
  RestaurantGuideSection,
} from "../types/restaurantGuide"
import { allDishes } from "./dishes"
import { restaurantById } from "./restaurants"

// テーマ別のお店まとめページ。本文は data/restaurant-guides.json に置く
export type GuidePhoto = { src: string; dish: DishItem; credit?: ImageCredit }

export type GuideShop = Omit<RestaurantGuideEntry, "photo"> & {
  // ページ全体での通し番号
  number: number
  restaurant: RestaurantItem
  photo?: GuidePhoto
}

export type RestaurantGuide = Omit<
  RestaurantGuideData,
  "sections" | "relatedDishIds" | "heroPhoto"
> & {
  heading: string
  heroPhoto?: GuidePhoto
  sections: (Omit<RestaurantGuideSection, "restaurants"> & {
    shops: GuideShop[]
  })[]
  shops: GuideShop[]
  relatedDishes: DishItem[]
}

const credits = creditsData as Record<string, ImageCredit>
const dishById = new Map(allDishes.map((d) => [d.id, d]))
const dishByImage = new Map(
  allDishes.flatMap((d) => (d.images ?? []).map((src) => [src, d] as const))
)

function resolveGuide({
  sections,
  relatedDishIds,
  heroPhoto,
  ...guide
}: RestaurantGuideData): RestaurantGuide {
  const fail = (message: string): never => {
    throw new Error(`restaurant-guides.json: "${guide.slug}" ${message}`)
  }
  const resolvePhoto = (src?: string): GuidePhoto | undefined =>
    src
      ? {
          src,
          dish: dishByImage.get(src) ?? fail(`の写真 ${src} が存在しません`),
          credit: credits[src],
        }
      : undefined

  const seen = new Set<string>()
  const shops: GuideShop[] = []
  const resolvedSections = sections.map(({ restaurants, ...section }) => {
    const sectionShops = restaurants.flatMap(({ photo, ...entry }) => {
      const restaurant =
        restaurantById(entry.id) ?? fail(`に存在しない店舗id "${entry.id}"`)
      if (seen.has(entry.id)) fail(`で店舗id "${entry.id}" が重複しています`)
      seen.add(entry.id)
      // 閉店した店は自動で外し、番号と件数を詰める
      if (restaurant.closed) return []
      const shop = {
        ...entry,
        number: shops.length + 1,
        restaurant,
        photo: resolvePhoto(photo),
      }
      shops.push(shop)
      return [shop]
    })
    return { ...section, shops: sectionShops }
  })

  return {
    ...guide,
    heading: `${guide.title}のお店${shops.length}選`,
    heroPhoto: resolvePhoto(heroPhoto),
    sections: resolvedSections.filter(({ shops }) => shops.length > 0),
    shops,
    relatedDishes: relatedDishIds.map(
      (id) => dishById.get(id) ?? fail(`に存在しない料理id "${id}"`)
    ),
  }
}

export const restaurantGuides = (guidesData as RestaurantGuideData[]).map(
  resolveGuide
)

export const restaurantGuidePath = (slug: string) =>
  `/restaurants/guide/${slug}/`

export const restaurantGuideBySlug = (slug: string) =>
  restaurantGuides.find((g) => g.slug === slug)

export const guidesForRestaurant = (restaurantId: string) =>
  restaurantGuides.filter((g) => g.shops.some((s) => s.id === restaurantId))
