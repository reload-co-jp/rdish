import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DishCard } from "../../../../components/features/DishCard"
import {
  LocalFoodListPage,
  LocalFoodLinks,
  localFoodH2Style,
} from "../../../../components/features/LocalFoodListPage"
import {
  localFoodGenreDescription,
  localFoodTitle,
} from "../../../../lib/listMeta"
import {
  areaBySlug,
  areaPath,
  dishesForArea,
  featuredNames,
  genrePagesForPlace,
  localFoodAreas,
  prefecturesInArea,
} from "../../../../lib/localFoodPages"
import {
  LOCAL_FOOD_PATH,
  dishesForPrefecture,
  prefecturePath,
  signatureDishes,
} from "../../../../lib/prefectures"

export const dynamicParams = false

const SIGNATURES_PER_PREFECTURE = 3

type Props = { params: Promise<{ area: string }> }

export function generateStaticParams() {
  return localFoodAreas.map(({ slug }) => ({ area: slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area: slug } = await params
  const area = areaBySlug(slug)
  if (!area) return {}
  const dishes = dishesForArea(area)
  const title = localFoodTitle(
    area.name,
    dishes.length,
    featuredNames(dishes, area.intro)
  )
  const description = localFoodGenreDescription(
    `${area.name}の郷土料理`,
    dishes.length,
    area.intro
  )
  const path = areaPath(slug)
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

export default async function AreaPage({ params }: Props) {
  const { area: slug } = await params
  const area = areaBySlug(slug)
  if (!area) notFound()
  const prefectures = prefecturesInArea(area)

  return (
    <LocalFoodListPage
      heading={`${area.name}の郷土料理一覧`}
      path={areaPath(slug)}
      breadcrumbs={[
        { label: "郷土料理", href: LOCAL_FOOD_PATH },
        { label: area.name, href: areaPath(slug) },
      ]}
      lead={area.intro}
      dishes={dishesForArea(area)}
      linkGroups={[
        {
          title: "ほかの地方の郷土料理",
          links: [
            ...localFoodAreas
              .filter((a) => a.slug !== slug)
              .map((a) => ({ href: areaPath(a.slug), label: a.name })),
            { href: prefecturePath("hokkaido"), label: "北海道" },
            { href: LOCAL_FOOD_PATH, label: "47都道府県の一覧" },
          ],
        },
      ]}
    >
      <LocalFoodLinks
        title={`${area.name}の郷土料理をジャンルで探す`}
        links={genrePagesForPlace(slug).map((p) => ({
          href: p.path,
          label: `${p.genre.label} ${p.dishes.length}`,
        }))}
      />
      <LocalFoodLinks
        title="都道府県で探す"
        links={prefectures.map((p) => ({
          href: prefecturePath(p.slug),
          label: `${p.name} ${dishesForPrefecture(p).length}`,
        }))}
      />
      {prefectures.map((p) => (
        <section key={p.slug} id={p.slug} style={{ marginTop: "2.5rem" }}>
          <h2 style={localFoodH2Style}>{p.name}の代表的な郷土料理</h2>
          <div className="dish-list">
            {signatureDishes(p)
              .slice(0, SIGNATURES_PER_PREFECTURE)
              .map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
          </div>
        </section>
      ))}
    </LocalFoodListPage>
  )
}
