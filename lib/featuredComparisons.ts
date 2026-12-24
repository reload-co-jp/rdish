import {
  allComparisons,
  Comparison,
  comparisonBySlug,
  comparisonSlug,
} from "./comparisons"

// 比較一覧の冒頭に出す、検索・注文時に迷いやすい定番の組み合わせ。
// 表示順は記載順。ペアは dishes.json の id で指定する。
const themes: { title: string; pairs: [string, string][] }[] = [
  {
    title: "麺・パスタ",
    pairs: [
      ["34-20-tokyo", "udon"],
      ["udon", "kishimen"],
      ["ramen-hokkaido", "46-8-nagasaki"],
      ["pho", "ramen-hokkaido"],
      ["pho", "bun-bo-hue"],
      ["rice-vermicelli", "harusame"],
      ["carbonara", "cacio-e-pepe"],
      ["amatriciana", "penne-arrabbiata"],
    ],
  },
  {
    title: "ご飯もの・カレー",
    pairs: [
      ["paella", "pilaf"],
      ["pilaf", "chahan"],
      ["pilaf", "risotto"],
      ["nasi-goreng", "gapao"],
      ["bibimbap", "gukbap"],
      ["hayashi-rice", "japanese-curry"],
      ["biryani", "japanese-curry"],
      ["butter-chicken-curry", "green-curry"],
    ],
  },
  {
    title: "鍋・スープ・煮込み",
    pairs: [
      ["sukiyaki", "shabu-shabu"],
      ["oden", "pot-au-feu"],
      ["pot-au-feu", "bouillabaisse"],
      ["borscht", "minestrone"],
      ["beef-stew", "beef-stroganoff"],
      ["buta-jiru-kagoshima", "kenchin-jiru-kanagawa"],
      ["sundubu-jjigae", "kimchi-jjigae"],
      ["tom-yum-goong", "tom-kha-gai"],
    ],
  },
  {
    title: "肉料理・揚げ物",
    pairs: [
      ["karaage", "zangi-hokkaido"],
      ["tempura", "karaage"],
      ["tonkatsu", "cutlet"],
      ["cutlet", "schnitzel"],
      ["hui-guo-rou", "qing-jiao-rou-si"],
      ["shawarma", "gyros"],
      ["tartare", "yukhoe"],
      ["carpaccio", "sashimi"],
    ],
  },
  {
    title: "粉もの・点心・軽食",
    pairs: [
      ["okonomiyaki", "monjayaki"],
      ["buchimgae", "okonomiyaki"],
      ["xiaolongbao", "35-22-kanagawa"],
      ["xiaolongbao", "baozi"],
      ["spring-roll", "goi-cuon"],
      ["tacos", "burrito"],
      ["pizza", "focaccia"],
      ["naan", "chapati"],
    ],
  },
  {
    title: "肉の部位・ハム",
    pairs: [
      ["hire", "sirloin"],
      ["sirloin", "rib-rosu"],
      ["karubi", "harami"],
      ["sasami", "tori-mune"],
      ["senmai", "hachinosu"],
      ["prosciutto", "jamon-serrano"],
      ["pancetta", "guanciale"],
    ],
  },
  {
    title: "チーズ・乳製品",
    pairs: [
      ["camembert", "brie"],
      ["mozzarella", "burrata"],
      ["mozzarella", "ricotta"],
      ["parmigiano", "grana-padano"],
      ["gorgonzola", "roquefort"],
      ["cheddar-cheese", "gouda"],
      ["mascarpone", "cream-cheese"],
      ["fresh-cream", "sour-cream"],
    ],
  },
  {
    title: "調理法・ソース・スパイス",
    pairs: [
      ["grill", "roast"],
      ["poele", "munieru"],
      ["confit", "braise"],
      ["pate", "terrine"],
      ["doubanjiang", "gochujang"],
      ["hua-jiao", "sansho"],
      ["pakuchi", "parsley"],
      ["cumin", "coriander-seed"],
    ],
  },
  {
    title: "デザート・飲み物",
    pairs: [
      ["gelato", "sorbet"],
      ["creme-brulee", "crema-catalana"],
      ["crepe", "galette"],
      ["donut", "churros"],
      ["yokan", "uiro"],
      ["caffe-latte", "cappuccino"],
      ["beer", "ale"],
      ["nihonshu", "shochu"],
    ],
  },
]

export type ComparisonTheme = { title: string; comparisons: Comparison[] }

// 説明文の削除などで比較ページが消えたらビルドで気づけるようにする
function resolve([a, b]: [string, string]): Comparison {
  const comparison = comparisonBySlug(comparisonSlug(a, b))
  if (!comparison) {
    throw new Error(
      `featuredComparisons: ${a} と ${b} の比較ページが存在しません（全${allComparisons.length}組）`
    )
  }
  return comparison
}

export const comparisonThemes: ComparisonTheme[] = themes.map(
  ({ title, pairs }) => ({ title, comparisons: pairs.map(resolve) })
)
