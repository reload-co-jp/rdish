import themesData from "../data/comparison-themes.json"
import type {
  ComparisonThemeData,
  ComparisonThemePair,
} from "../types/comparison"
import {
  allComparisons,
  Comparison,
  comparisonBySlug,
  comparisonSlug,
} from "./comparisons"

// 検索・注文時に迷いやすい定番の組み合わせと、その手書き解説。
// 本文は data/comparison-themes.json に置き、表示順は記載順。
export type ComparisonNote = {
  answer: string
  // a / b は Comparison の a / b に対応する
  points: { label: string; a: string; b: string }[]
  faq: { question: string; answer: string }[]
}

export type FeaturedComparison = Comparison & { note: ComparisonNote }

export type ComparisonTheme = {
  slug: string
  title: string
  description: string
  comparisons: FeaturedComparison[]
}

// 説明文の削除などで比較ページが消えたらビルドで気づけるようにする
function resolve({ ids, answer, points, faq }: ComparisonThemePair) {
  const comparison = comparisonBySlug(comparisonSlug(...ids))
  if (!comparison) {
    throw new Error(
      `comparison-themes.json: ${ids.join(" と ")} の比較ページが存在しません（全${allComparisons.length}組）`
    )
  }
  const aIndex = ids.indexOf(comparison.a.id)
  const note: ComparisonNote = {
    answer,
    points: points.map(({ label, values }) => ({
      label,
      a: values[aIndex],
      b: values[1 - aIndex],
    })),
    faq,
  }
  return { ...comparison, note }
}

export const comparisonThemes: ComparisonTheme[] = (
  themesData as unknown as ComparisonThemeData[]
).map(({ pairs, ...theme }) => ({
  ...theme,
  comparisons: pairs.map(resolve),
}))

const themeBySlugMap = new Map(comparisonThemes.map((t) => [t.slug, t]))

const noteBySlug = new Map<string, ComparisonNote>()
const themeByComparisonSlug = new Map<string, ComparisonTheme>()
for (const theme of comparisonThemes) {
  for (const { slug, note } of theme.comparisons) {
    if (noteBySlug.has(slug)) {
      throw new Error(`comparison-themes.json: ${slug} が重複しています`)
    }
    noteBySlug.set(slug, note)
    themeByComparisonSlug.set(slug, theme)
  }
}

export function comparisonThemePath(slug: string): string {
  return `/compare/theme/${slug}/`
}

export function comparisonThemeBySlug(
  slug: string
): ComparisonTheme | undefined {
  return themeBySlugMap.get(slug)
}

export function comparisonNote(slug: string): ComparisonNote | undefined {
  return noteBySlug.get(slug)
}

export function themeForComparison(slug: string): ComparisonTheme | undefined {
  return themeByComparisonSlug.get(slug)
}
