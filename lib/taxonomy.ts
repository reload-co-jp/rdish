import categories from "../data/categories.json"
import countriesData from "../data/countries.json"
import countryIdsData from "../data/country-ids.json"
import tags from "../data/tags.json"
import type { DishCategory, DishItem } from "../types/dish"
import { allDishes } from "./dishes"
import { prefecturePath, prefectureForRegionLabel } from "./prefectures"
import { regionLabel } from "./region"

const SITE_URL = "https://rdish.reload.co.jp"

type TaxonomyItem<T extends string = string> = {
  id: string
  label: T
  description?: string
  intro?: string[]
}

export const categoryItems = categories as TaxonomyItem<DishCategory>[]

type CountryData = { label: string; description: string; intro?: string[] }
const countryDataMap = new Map(
  (countriesData as CountryData[]).map((c) => [c.label, c])
)

// 国・地域ページの URL に使う id。dishes.json の並びや regions の編集で
// 既存 URL がずれないよう固定し、未登録の地域は末尾の番号から割り当てる
const countryIds = countryIdsData as Record<string, string>
const maxCountryId = Math.max(...Object.values(countryIds).map(Number))

function toItems(labels: string[]): TaxonomyItem[] {
  let nextId = maxCountryId + 1
  return [...new Set(labels)].filter(Boolean).map((label) => {
    const data = countryDataMap.get(label)
    return {
      id: countryIds[label] ?? String(nextId++),
      label,
      description: data?.description,
      intro: data?.intro,
    }
  })
}

export const tagItems = tags as TaxonomyItem[]

export const countryItems = toItems(
  allDishes.flatMap((dish) => dish.regions.map(regionLabel))
)

export function taxonomyById<T extends string>(
  items: TaxonomyItem<T>[],
  id: string
): TaxonomyItem<T> | undefined {
  return items.find((item) => item.id === id)
}

export function taxonomyIdForLabel<T extends string>(
  items: TaxonomyItem<T>[],
  label: string
): string | undefined {
  return items.find((item) => item.label === label)?.id
}

export function categoryPath(label: string): string {
  const id = taxonomyIdForLabel(categoryItems, label)
  return id ? `/categories/${id}/` : "/categories/"
}

export function tagPath(label: string): string {
  const id = taxonomyIdForLabel(tagItems, label)
  return id ? `/tags/${id}/` : "/tags/"
}

// 日本の都道府県・市町村は郷土料理ページ（/local-food/）を正とする
export function countryPath(label: string): string {
  const prefecture = prefectureForRegionLabel(label)
  if (prefecture) return prefecturePath(prefecture.slug)
  const id = taxonomyIdForLabel(countryItems, label)
  return id ? `/countries/${id}/` : "/countries/"
}

/** 国・地域ページの正規 URL。都道府県・市町村は郷土料理ページに集約する */
export function canonicalCountryPath({ id, label }: TaxonomyItem): string {
  const prefecture = prefectureForRegionLabel(label)
  return prefecture ? prefecturePath(prefecture.slug) : `/countries/${id}/`
}

export function buildItemListJsonLd(
  name: string,
  url: string,
  dishes: DishItem[],
  offset = 0
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: `${SITE_URL}${url}`,
    numberOfItems: dishes.length,
    itemListElement: dishes.map((dish, i) => ({
      "@type": "ListItem",
      position: offset + i + 1,
      name: dish.name,
      url: `${SITE_URL}/dishes/${dish.id}/`,
    })),
  }
}
