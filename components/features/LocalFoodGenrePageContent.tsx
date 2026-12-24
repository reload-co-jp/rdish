import type { Metadata } from "next"
import { FC } from "react"
import {
  localFoodGenreDescription,
  localFoodGenreTitle,
} from "../../lib/listMeta"
import {
  areaBySlug,
  areaForPrefecture,
  areaPath,
  featuredNames,
  genrePagesForGenre,
  genrePagesForPlace,
  genrePath,
  prefecturesInArea,
  splitByPrefecture,
  type LocalFoodGenrePage,
} from "../../lib/localFoodPages"
import {
  LOCAL_FOOD_PATH,
  prefectureBySlug,
  prefecturePath,
} from "../../lib/prefectures"
import { DishCard } from "./DishCard"
import { LocalFoodListPage, localFoodH2Style } from "./LocalFoodListPage"

const headingOf = (page: LocalFoodGenrePage) =>
  `${page.placeName}の${page.genre.label}`

/** 都道府県×ジャンル・地方×ジャンルで共通のメタデータ */
export function genrePageMetadata(page: LocalFoodGenrePage): Metadata {
  const names = featuredNames(page.dishes, page.description)
  const title = localFoodGenreTitle(headingOf(page), page.dishes.length, names)
  const description = localFoodGenreDescription(
    headingOf(page),
    page.dishes.length,
    page.description
  )
  // ジャンルごとのOG画像は作らず、都道府県ページ・郷土料理トップの画像を使う
  const image =
    page.scope === "prefecture"
      ? `${page.placePath}og.png`
      : `${LOCAL_FOOD_PATH}opengraph-image.png`
  return {
    title,
    description,
    alternates: { canonical: page.path },
    openGraph: {
      title,
      description,
      url: page.path,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${page.placeName}の郷土料理 | RDish`,
        },
      ],
    },
  }
}

export const LocalFoodGenrePageContent: FC<{ page: LocalFoodGenrePage }> = ({
  page,
}) => {
  const { placeSlug, placeName, placePath, genre, dishes, path } = page
  const heading = headingOf(page)
  const prefecture = prefectureBySlug(placeSlug)
  const area = prefecture
    ? areaForPrefecture(prefecture)
    : areaBySlug(placeSlug)
  const areaPrefectures = area ? prefecturesInArea(area) : []

  const samePlace = genrePagesForPlace(placeSlug).filter((p) => p !== page)
  const sameGenre = genrePagesForGenre(genre.slug).filter((p) => p !== page)
  // 都道府県ページからは同じ地方、地方ページからは属する都道府県とほかの地方へ
  const inArea = sameGenre.filter((p) =>
    areaPrefectures.some((q) => q.slug === p.placeSlug)
  )
  const areaPages = sameGenre.filter((p) => p.scope === "area")

  return (
    <LocalFoodListPage
      heading={`${placeName}の郷土料理：${genre.label}`}
      path={path}
      breadcrumbs={[
        { label: "郷土料理", href: LOCAL_FOOD_PATH },
        { label: placeName, href: placePath },
        { label: genre.label, href: path },
      ]}
      lead={page.description}
      dishes={dishes}
      sections={
        prefecture
          ? []
          : splitByPrefecture(dishes, areaPrefectures).map((g) => ({
              id: g.prefecture.slug,
              title: g.prefecture.name,
              dishes: g.dishes,
              more: {
                href: prefecturePath(g.prefecture.slug),
                label: `${g.prefecture.name}の郷土料理をすべて見る`,
              },
            }))
      }
      linkGroups={[
        {
          title: `${placeName}のほかの郷土料理`,
          links: [
            ...samePlace.map((p) => ({ href: p.path, label: headingOf(p) })),
            { href: placePath, label: `${placeName}の郷土料理すべて` },
          ],
        },
        {
          title: `ほかの地域の${genre.label}`,
          links: [
            ...inArea.map((p) => ({ href: p.path, label: headingOf(p) })),
            ...areaPages.map((p) => ({ href: p.path, label: headingOf(p) })),
            {
              href: genrePath(genre.slug),
              label: `全国の${genre.label}`,
            },
          ],
        },
        ...(prefecture && area
          ? [
              {
                title: `${area.name}の郷土料理`,
                links: [
                  { href: areaPath(area.slug), label: `${area.name}の一覧` },
                  ...areaPrefectures
                    .filter((p) => p.slug !== placeSlug)
                    .map((p) => ({
                      href: prefecturePath(p.slug),
                      label: p.name,
                    })),
                ],
              },
            ]
          : []),
      ]}
    >
      {prefecture && (
        <section style={{ marginTop: "2.5rem" }}>
          <h2 style={localFoodH2Style}>{heading}の種類</h2>
          <div className="dish-list">
            {dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        </section>
      )}
    </LocalFoodListPage>
  )
}
