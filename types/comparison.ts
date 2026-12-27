// data/comparison-themes.json の型。ids / values は同じ並び順で対応する
export type ComparisonThemePair = {
  ids: [string, string]
  // 「結局どう違うのか」を短く答える結論
  answer: string
  points: { label: string; values: [string, string] }[]
  faq: { question: string; answer: string }[]
}

export type ComparisonThemeData = {
  slug: string
  title: string
  description: string
  pairs: ComparisonThemePair[]
}
