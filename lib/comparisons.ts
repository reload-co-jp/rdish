import type { DishItem } from "../types/dish"
import { allDishes } from "./dishes"

// similarItems[].difference を使った「AとBの違い」比較ページ。
// 片側にしか説明がない組み合わせは内容が薄くなるため、双方向に説明が
// 揃っていて、かつ比較の文脈が成立する（共通タグを持つ、または料理以外の
// 同じ分類に属する）ペアだけを採用する。
export type Comparison = {
  slug: string
  a: DishItem
  b: DishItem
  // a から見た b との違い / b から見た a との違い
  aDifference: string
  bDifference: string
  sharedTags: string[]
}

const dishById = new Map(allDishes.map((dish) => [dish.id, dish]))

function differenceBetween(from: DishItem, toId: string): string | undefined {
  return from.similarItems.find((s) => s.id === toId && s.difference)
    ?.difference
}

function buildComparisons(): Comparison[] {
  const seen = new Set<string>()
  const comparisons: Comparison[] = []

  for (const dish of allDishes) {
    for (const similar of dish.similarItems) {
      if (!similar.id) continue
      const other = dishById.get(similar.id)
      if (!other || other.id === dish.id) continue

      const [a, b] = dish.id < other.id ? [dish, other] : [other, dish]
      const slug = comparisonSlug(a.id, b.id)
      if (seen.has(slug)) continue

      const aDifference = differenceBetween(a, b.id)
      const bDifference = differenceBetween(b, a.id)
      if (!aDifference || !bDifference) continue

      const sharedTags = a.tags.filter((tag) => b.tags.includes(tag))
      const sameKind = a.category === b.category && a.category !== "料理"
      if (sharedTags.length === 0 && !sameKind) continue

      seen.add(slug)
      comparisons.push({ slug, a, b, aDifference, bDifference, sharedTags })
    }
  }

  return comparisons.sort((x, y) => x.slug.localeCompare(y.slug))
}

export function comparisonSlug(aId: string, bId: string): string {
  const [first, second] = aId < bId ? [aId, bId] : [bId, aId]
  return `${first}-vs-${second}`
}

export const allComparisons: Comparison[] = buildComparisons()

const comparisonBySlugMap = new Map(allComparisons.map((c) => [c.slug, c]))

export function comparisonPath(slug: string): string {
  return `/compare/${slug}/`
}

export function comparisonBySlug(slug: string): Comparison | undefined {
  return comparisonBySlugMap.get(slug)
}

const comparisonsByDishId = new Map<string, Comparison[]>()
for (const comparison of allComparisons) {
  for (const dish of [comparison.a, comparison.b]) {
    const list = comparisonsByDishId.get(dish.id)
    if (list) list.push(comparison)
    else comparisonsByDishId.set(dish.id, [comparison])
  }
}

export function comparisonsForDish(dishId: string): Comparison[] {
  return comparisonsByDishId.get(dishId) ?? []
}

// 比較ページ内で「相手側」を取り出すヘルパ
export function counterpart(comparison: Comparison, dishId: string): DishItem {
  return comparison.a.id === dishId ? comparison.b : comparison.a
}

export function comparisonTitle(comparison: Comparison): string {
  return `${comparison.a.name}と${comparison.b.name}の違い`
}

type ScoreKey =
  | "beginnerFriendlyScore"
  | "uniquenessScore"
  | "heavinessScore"
  | "spicinessScore"

// スコアに差があるとき、高い側・低い側それぞれがどんな人に向くか
const SCORE_CHOICES: { key: ScoreKey; high: string; low: string }[] = [
  {
    key: "heavinessScore",
    high: "食べごたえのある濃厚な味がいい",
    low: "軽めに済ませたい",
  },
  {
    key: "spicinessScore",
    high: "辛さを楽しみたい",
    low: "辛さは控えめがいい",
  },
  {
    key: "uniquenessScore",
    high: "個性的な味を試したい",
    low: "なじみやすい定番がいい",
  },
]

// 「注文・選択」の対象になりにくい分類には選び方を出さない
const NOT_CHOOSABLE = new Set(["調理法", "食材", "香辛料", "ソース", "野菜"])

export type ComparisonChoice = { dish: DishItem; reasons: string[] }

/** スコア差から「こんな人にはこちら」を作る。差がなければ空配列 */
export function comparisonChoices({ a, b }: Comparison): ComparisonChoice[] {
  if (NOT_CHOOSABLE.has(a.category) || NOT_CHOOSABLE.has(b.category)) return []
  const reasonsFor = (self: DishItem, other: DishItem) =>
    SCORE_CHOICES.flatMap(({ key, high, low }) => {
      if (self[key] === other[key]) return []
      return [self[key] > other[key] ? high : low]
    })
  const choices = [
    { dish: a, reasons: reasonsFor(a, b) },
    { dish: b, reasons: reasonsFor(b, a) },
  ]
  return choices.every((c) => c.reasons.length > 0) ? choices : []
}

/** 相手側にはないタグ */
export function uniqueTags(self: DishItem, other: DishItem): string[] {
  return self.tags.filter((tag) => !other.tags.includes(tag))
}

/** 双方向の説明が同文なら true。画面・構造化データで二重に出さないために使う */
export function hasSameDifference({
  aDifference,
  bDifference,
}: Comparison): boolean {
  const normalize = (text: string) => text.replace(/。$/, "")
  return normalize(aDifference) === normalize(bDifference)
}

export const COMPARE_PAGE_SIZE = 60

export function comparePageUrl(page: number): string {
  return page <= 1 ? "/compare/" : `/compare/p/${page}/`
}
