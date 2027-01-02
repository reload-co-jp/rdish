export const dynamic = "force-static"

import type { MetadataRoute } from "next"
import { totalPages as compareTotalPages } from "../components/features/ComparisonsPageContent"
import { totalPages } from "../components/features/DishesPageContent"
import { countryTotalPages } from "../components/features/CountryPageContent"
import dishDatesData from "../data/dish-dates.json"
import { allArticles } from "../lib/articles"
import { allCollections, collectionPath } from "../lib/collections"
import {
  allComparisons,
  comparePageUrl,
  comparisonPath,
} from "../lib/comparisons"
import {
  comparisonThemePath,
  comparisonThemes,
} from "../lib/featuredComparisons"
import { avoidPath, avoidTopics, safePath, safeTopics } from "../lib/dietary"
import {
  comboHref,
  countryFlavorCombos,
  countryIngredientCombos,
  countryMethodCombos,
  countrySceneCombos,
  countryTagCombos,
  countryTypeCombos,
  countryBeginnerCombos,
} from "../lib/countryTagCombos"
import { tagPairPath, tagPairs } from "../lib/tagPairs"
import { allDishes } from "../lib/dishes"
import {
  reverseKeywordGroups,
  reverseKeywordPath,
} from "../lib/reverseKeywords"
import { dishMatchesRegion } from "../lib/region"
import { allRestaurants, restaurantPath } from "../lib/restaurants"
import { restaurantGuidePath, restaurantGuides } from "../lib/restaurantGuides"
import { categoryItems, countryItems, tagItems } from "../lib/taxonomy"
import {
  LOCAL_FOOD_PATH,
  allPrefectures,
  prefectureForRegionLabel,
  prefecturePath,
} from "../lib/prefectures"
import {
  areaPath,
  genrePath,
  localFoodAreas,
  localFoodGenrePages,
  localFoodGenres,
} from "../lib/localFoodPages"

const dishDates = dishDatesData as Record<string, string>

const SITE_URL = "https://rdish.reload.co.jp"

const page = (
  path: string,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number
) => ({
  url: `${SITE_URL}${path}`,
  changeFrequency,
  priority,
})

const BUILD_DATE = new Date()

export default function sitemap(): MetadataRoute.Sitemap {
  const dishUrls = allDishes.map((dish) => ({
    url: `${SITE_URL}/dishes/${dish.id}/`,
    lastModified: dishDates[dish.id]
      ? new Date(dishDates[dish.id])
      : BUILD_DATE,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    ...(dish.images?.length
      ? { images: dish.images.map((src) => `${SITE_URL}${src}`) }
      : {}),
  }))

  const tagUrls = tagItems.map(({ id }) => ({
    url: `${SITE_URL}/tags/${id}/`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }))

  const categoryUrls = categoryItems.map(({ id }) => ({
    url: `${SITE_URL}/categories/${id}/`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  // 都道府県・市町村の国別ページは canonical が郷土料理ページなので載せない
  const canonicalCountryItems = countryItems.filter(
    ({ label }) => !prefectureForRegionLabel(label)
  )
  const countryUrls = canonicalCountryItems.map(({ id }) => ({
    url: `${SITE_URL}/countries/${id}/`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  const countryPaginatedUrls = canonicalCountryItems.flatMap(
    ({ id, label }) => {
      const count = allDishes.filter((d) => dishMatchesRegion(d, label)).length
      const countryTotal = countryTotalPages(count)
      return Array.from({ length: Math.max(countryTotal - 1, 0) }, (_, i) => ({
        url: `${SITE_URL}/countries/${id}/p/${i + 2}/`,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      }))
    }
  )

  const prefectureUrls = allPrefectures.map(({ slug }) => ({
    url: `${SITE_URL}${prefecturePath(slug)}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  const localFoodUrls = [
    ...localFoodAreas.map(({ slug }) => page(areaPath(slug), "monthly", 0.7)),
    ...localFoodGenres.map(({ slug }) => page(genrePath(slug), "monthly", 0.7)),
    ...localFoodGenrePages.map(({ path }) => page(path, "monthly", 0.6)),
  ]

  const total = totalPages(allDishes.length)
  const paginatedUrls = Array.from({ length: total - 1 }, (_, i) => ({
    url: `${SITE_URL}/dishes/p/${i + 2}/`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }))

  const comboUrls = [
    ...countryTagCombos,
    ...countryIngredientCombos,
    ...countryMethodCombos,
    ...countryFlavorCombos,
    ...countrySceneCombos,
    ...countryTypeCombos,
    ...countryBeginnerCombos,
  ].map((combo) => ({
    url: `${SITE_URL}${comboHref(combo)}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  const tagPairUrls = tagPairs.map((pair) => ({
    url: `${SITE_URL}${tagPairPath(pair)}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  const collectionUrls = allCollections.map(({ slug }) => ({
    url: `${SITE_URL}${collectionPath(slug)}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }))

  const comparisonUrls = allComparisons.map(({ slug }) => ({
    url: `${SITE_URL}${comparisonPath(slug)}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  const comparisonThemeUrls = comparisonThemes.map(({ slug }) => ({
    url: `${SITE_URL}${comparisonThemePath(slug)}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  const comparePaginatedUrls = Array.from(
    { length: Math.max(compareTotalPages(allComparisons.length) - 1, 0) },
    (_, i) => ({
      url: `${SITE_URL}${comparePageUrl(i + 2)}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })
  )

  const dietaryUrls = [
    ...safeTopics.map(({ axis }) => ({
      url: `${SITE_URL}${safePath(axis.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...avoidTopics.map(({ axis }) => ({
      url: `${SITE_URL}${avoidPath(axis.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...reverseKeywordGroups.map(({ slug }) => ({
      url: `${SITE_URL}${reverseKeywordPath(slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ]

  const restaurantUrls = allRestaurants
    .filter((r) => !r.closed)
    .map(({ id, checkedAt }) => ({
      url: `${SITE_URL}${restaurantPath(id)}`,
      ...(checkedAt ? { lastModified: new Date(checkedAt) } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }))

  const restaurantGuideUrls = restaurantGuides.map(({ slug, checkedAt }) => ({
    url: `${SITE_URL}${restaurantGuidePath(slug)}`,
    lastModified: new Date(checkedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  const articleUrls = allArticles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}/`,
    lastModified: new Date(article.updatedAt ?? article.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }))

  return [
    page("/", "weekly", 1.0),
    page("/dishes/", "weekly", 0.8),
    page("/articles/", "monthly", 0.7),
    ...paginatedUrls,
    page("/reverse/", "monthly", 0.7),
    page("/reverse/k/", "monthly", 0.7),
    page("/reverse/kw/", "monthly", 0.6),
    page("/categories/", "monthly", 0.7),
    page("/countries/", "monthly", 0.7),
    page(LOCAL_FOOD_PATH, "monthly", 0.8),
    page("/tags/", "monthly", 0.7),
    page("/collections/", "monthly", 0.7),
    page("/compare/", "weekly", 0.7),
    ...(allRestaurants.length > 0
      ? [page("/restaurants/", "weekly", 0.6)]
      : []),
    page("/network/", "weekly", 0.6),
    page("/llms.txt", "weekly", 0.3),
    page("/llms-full.txt", "weekly", 0.3),
    page("/about/", "yearly", 0.4),
    ...categoryUrls,
    ...countryUrls,
    ...prefectureUrls,
    ...localFoodUrls,
    ...countryPaginatedUrls,
    ...comboUrls,
    ...tagPairUrls,
    ...collectionUrls,
    ...comparisonThemeUrls,
    ...comparePaginatedUrls,
    ...comparisonUrls,
    ...dietaryUrls,
    ...dishUrls,
    ...tagUrls,
    ...articleUrls,
    ...restaurantGuideUrls,
    ...restaurantUrls,
  ]
}
