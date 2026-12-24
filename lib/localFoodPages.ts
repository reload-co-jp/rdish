import localFoodPagesData from "../data/local-food-pages.json"
import type { DishItem } from "../types/dish"
import {
  LOCAL_FOOD_PATH,
  allPrefectures,
  dishesForPrefecture,
  groupLocalDishes,
  prefectureByName,
  prefectureBySlug,
  prefecturePath,
  shortDishName,
  type Prefecture,
} from "./prefectures"

// 地域（都道府県・地方）× ジャンルの郷土料理ページ。
// 説明文のある組み合わせだけをページにする（data/local-food-pages.json の pages）

export const LOCAL_FOOD_GENRE_MIN_DISHES = 5

export type LocalFoodArea = {
  slug: string
  name: string
  prefectures: string[]
  intro: string
}

export type LocalFoodGenre = { slug: string; label: string; intro: string }

export type LocalFoodGenrePage = {
  path: string
  // 都道府県名または地方名
  placeName: string
  placePath: string
  scope: "prefecture" | "area"
  placeSlug: string
  genre: LocalFoodGenre
  description: string
  dishes: DishItem[]
}

export const localFoodAreas: LocalFoodArea[] = localFoodPagesData.areas
export const localFoodGenres: LocalFoodGenre[] = localFoodPagesData.genres

export const areaPath = (slug: string) => `${LOCAL_FOOD_PATH}area/${slug}/`
export const genrePath = (slug: string) => `${LOCAL_FOOD_PATH}genre/${slug}/`

export const areaBySlug = (slug: string) =>
  localFoodAreas.find((a) => a.slug === slug)

export const genreBySlug = (slug: string) =>
  localFoodGenres.find((g) => g.slug === slug)

export const areaForPrefecture = (p: Prefecture) =>
  localFoodAreas.find((a) => a.prefectures.includes(p.name))

export const prefecturesInArea = (area: LocalFoodArea): Prefecture[] =>
  area.prefectures.map((name) => {
    const prefecture = prefectureByName(name)
    if (!prefecture)
      throw new Error(
        `local-food-pages.json: "${area.slug}" に存在しない都道府県 "${name}"`
      )
    return prefecture
  })

const uniqueDishes = (prefectures: Prefecture[]): DishItem[] => [
  ...new Set(prefectures.flatMap(dishesForPrefecture)),
]

export const dishesForArea = (area: LocalFoodArea) =>
  uniqueDishes(prefecturesInArea(area))

// 種類別の分類（鍋・汁物など）をまたいで、料理名で選ぶジャンル
const TOPIC_GENRES: Record<string, RegExp> = {
  zoni: /雑煮/,
  nabe: /鍋(?!焼)|柳川なべ|水炊き|すき焼|じゅんじゅん|ぶりしゃぶ|ハモすき|さばのじゃう|魚のじふ$|ひきとおし|いりやき/,
  sushi:
    /(?<!七とこ)[すず]し$|寿し$|[すず]し[／/（]|寿司|鮓|ばってら|にぎりずし/,
  udon: /(?<!皿)うどん|卓袱饂飩|ほうとう|ぼうとう|きしめん|おざら|おきりこみ/,
  soba: /(?<!焼き|けんちん)そば(?!どじょう|米|かっけ)|蕎麦/,
}

function filterByGenre(dishes: DishItem[], genre: string): DishItem[] {
  const topic = TOPIC_GENRES[genre]
  if (topic) return dishes.filter((d) => topic.test(shortDishName(d.name)))
  return groupLocalDishes(dishes).find((g) => g.id === genre)?.dishes ?? []
}

export const dishesForGenre = (genre: LocalFoodGenre) =>
  filterByGenre(uniqueDishes(allPrefectures), genre.slug)

/** 都道府県ごとに分ける。複数県に伝わる料理はそれぞれの県に載せる */
export const splitByPrefecture = (
  dishes: DishItem[],
  prefectures: Prefecture[] = allPrefectures
) => {
  const ids = new Set(dishes.map((d) => d.id))
  return prefectures
    .map((prefecture) => ({
      prefecture,
      dishes: dishesForPrefecture(prefecture).filter((d) => ids.has(d.id)),
    }))
    .filter((g) => g.dishes.length > 0)
}

export const localFoodGenrePages: LocalFoodGenrePage[] = Object.entries(
  localFoodPagesData.pages as Record<string, string>
).map(([key, description]) => {
  const [placeSlug, genreSlug] = key.split("/")
  const genre = genreBySlug(genreSlug)
  const prefecture = prefectureBySlug(placeSlug)
  const area = areaBySlug(placeSlug)
  if (!genre || (!prefecture && !area))
    throw new Error(`local-food-pages.json: pages のキー "${key}" が不正`)
  const placePath = prefecture ? prefecturePath(placeSlug) : areaPath(placeSlug)
  const dishes = filterByGenre(
    prefecture ? dishesForPrefecture(prefecture) : dishesForArea(area!),
    genreSlug
  )
  if (dishes.length < LOCAL_FOOD_GENRE_MIN_DISHES)
    throw new Error(
      `local-food-pages.json: "${key}" の料理が${dishes.length}品しかない（${LOCAL_FOOD_GENRE_MIN_DISHES}品以上必要）`
    )
  return {
    path: `${placePath}${genreSlug}/`,
    placeName: prefecture?.name ?? area!.name,
    placePath,
    scope: prefecture ? "prefecture" : "area",
    placeSlug,
    genre,
    description,
    dishes,
  }
})

export const genrePagesForPlace = (placeSlug: string) =>
  localFoodGenrePages.filter((p) => p.placeSlug === placeSlug)

export const genrePagesForGenre = (genreSlug: string) =>
  localFoodGenrePages.filter((p) => p.genre.slug === genreSlug)

export const findGenrePage = (placeSlug: string, genreSlug: string) =>
  localFoodGenrePages.find(
    (p) => p.placeSlug === placeSlug && p.genre.slug === genreSlug
  )

/** 料理ページ用: その料理を載せている、指定した都道府県のジャンルページ */
export const genrePagesForDish = (dishId: string, prefecture: Prefecture) =>
  genrePagesForPlace(prefecture.slug).filter((p) =>
    p.dishes.some((d) => d.id === dishId)
  )

/** 説明文に登場する順に、そのページの料理名を返す（title の代表料理に使う） */
export function featuredNames(dishes: DishItem[], text: string): string[] {
  const names = dishes.flatMap((d) => {
    const name = shortDishName(d.name)
      .split(/[／/]/)
      .map((n) => n.replace(/（.*$/, "").trim())
      .find((n) => text.includes(n))
    return name ? [name] : []
  })
  // 「てこねずし」に含まれる「ねずし」や、総称の「そば」「雑煮」は除く
  const generic = new Set(["そば", "雑煮", "佃煮"])
  return [...new Set(names)]
    .filter(
      (n) =>
        !generic.has(n) &&
        !names.some((other) => other !== n && other.includes(n))
    )
    .sort((a, b) => text.indexOf(a) - text.indexOf(b))
}
