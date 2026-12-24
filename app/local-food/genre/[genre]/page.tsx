import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LocalFoodListPage } from "../../../../components/features/LocalFoodListPage"
import {
  localFoodGenreDescription,
  localFoodGenreTitle,
} from "../../../../lib/listMeta"
import {
  dishesForGenre,
  featuredNames,
  findGenrePage,
  genreBySlug,
  genrePagesForGenre,
  genrePath,
  localFoodGenres,
  splitByPrefecture,
} from "../../../../lib/localFoodPages"
import { LOCAL_FOOD_PATH } from "../../../../lib/prefectures"

export const dynamicParams = false

type Props = { params: Promise<{ genre: string }> }

export function generateStaticParams() {
  return localFoodGenres.map(({ slug }) => ({ genre: slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { genre: slug } = await params
  const genre = genreBySlug(slug)
  if (!genre) return {}
  const dishes = dishesForGenre(genre)
  const heading = `全国の${genre.label}`
  const title = localFoodGenreTitle(
    heading,
    dishes.length,
    featuredNames(dishes, genre.intro)
  )
  const description = localFoodGenreDescription(
    `全国の郷土料理から${genre.label}`,
    dishes.length,
    genre.intro
  )
  const path = genrePath(slug)
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: [
        {
          url: `${LOCAL_FOOD_PATH}opengraph-image.png`,
          width: 1200,
          height: 630,
          alt: "47都道府県の郷土料理一覧 | RDish",
        },
      ],
    },
  }
}

export default async function GenrePage({ params }: Props) {
  const { genre: slug } = await params
  const genre = genreBySlug(slug)
  if (!genre) notFound()
  const dishes = dishesForGenre(genre)

  return (
    <LocalFoodListPage
      heading={`全国の郷土料理：${genre.label}`}
      path={genrePath(slug)}
      breadcrumbs={[
        { label: "郷土料理", href: LOCAL_FOOD_PATH },
        { label: genre.label, href: genrePath(slug) },
      ]}
      lead={genre.intro}
      dishes={dishes}
      sections={splitByPrefecture(dishes).map(({ prefecture, dishes }) => {
        const page = findGenrePage(prefecture.slug, slug)
        return {
          id: prefecture.slug,
          title: prefecture.name,
          dishes,
          more: page && {
            href: page.path,
            label: `${prefecture.name}の${genre.label}を写真と解説つきで見る`,
          },
        }
      })}
      linkGroups={[
        {
          title: `地方別の${genre.label}`,
          links: genrePagesForGenre(slug)
            .filter((p) => p.scope === "area")
            .map((p) => ({ href: p.path, label: p.placeName })),
        },
        {
          title: "ほかのジャンルの郷土料理",
          links: [
            ...localFoodGenres
              .filter((g) => g.slug !== slug)
              .map((g) => ({ href: genrePath(g.slug), label: g.label })),
            { href: LOCAL_FOOD_PATH, label: "47都道府県の一覧" },
          ],
        },
      ]}
    />
  )
}
