import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CSSProperties, Fragment } from "react"
import AdSense, { InArticleAd } from "../../../components/elements/AdSense"
import { Breadcrumb } from "../../../components/elements/Breadcrumb"
import { DishCard } from "../../../components/features/DishCard"
import { localFoodDescription, localFoodTitle } from "../../../lib/listMeta"
import {
  LOCAL_FOOD_PATH,
  allPrefectures,
  dishesForPrefecture,
  groupLocalDishes,
  prefectureBySlug,
  prefecturePath,
  shortDishName,
  signatureDishes,
} from "../../../lib/prefectures"
import {
  areaForPrefecture,
  areaPath,
  findGenrePage,
} from "../../../lib/localFoodPages"
import {
  openRestaurants,
  restaurantLocation,
  restaurantPath,
  restaurantsForDishes,
} from "../../../lib/restaurants"
import { buildItemListJsonLd } from "../../../lib/taxonomy"

const MAX_RESTAURANTS = 12
const AD_GROUP_INTERVAL = 3

export const dynamicParams = false

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return allPrefectures.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const prefecture = prefectureBySlug(slug)
  if (!prefecture) return {}
  const { name } = prefecture
  const path = prefecturePath(slug)
  const count = dishesForPrefecture(prefecture).length
  // 「だんご汁／すいとん」のような別名は先頭だけ見せる
  const names = signatureDishes(prefecture).map(
    (d) => shortDishName(d.name).split("／")[0]
  )
  const title = localFoodTitle(name, count, names)
  const description = localFoodDescription(name, count, names)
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
          url: `${path}og.png`,
          width: 1200,
          height: 630,
          alt: `${name}の郷土料理一覧 | RDish`,
        },
      ],
    },
  }
}

const h2Style: CSSProperties = {
  fontSize: "1.125rem",
  fontWeight: 700,
  borderBottom: "2px solid var(--c-border)",
  paddingBottom: "0.375rem",
  marginBottom: "1rem",
}

const gridStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
  gap: "1.25rem 1.5rem",
}

const noteStyle: CSSProperties = {
  fontSize: "0.8125rem",
  color: "var(--c-text-sub)",
}

export default async function PrefecturePage({ params }: Props) {
  const { slug } = await params
  const prefecture = prefectureBySlug(slug)
  if (!prefecture) notFound()
  const { name, region } = prefecture
  const path = prefecturePath(slug)
  const dishes = dishesForPrefecture(prefecture)
  const signatures = signatureDishes(prefecture)
  const groups = groupLocalDishes(dishes)
  const area = areaForPrefecture(prefecture)

  const dishById = new Map(dishes.map((d) => [d.id, d]))
  const prefectureRestaurants = openRestaurants.filter(
    (r) => r.prefecture === name
  )
  const localRestaurants = restaurantsForDishes(dishes.map((d) => d.id))
    .map(({ restaurant }) => restaurant)
    .filter((r) => r.prefecture === name)
    .slice(0, MAX_RESTAURANTS)

  const neighbors = allPrefectures.filter(
    (p) => p.region === region && p.slug !== slug
  )

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildItemListJsonLd(`${name}の郷土料理一覧`, path, dishes)
          ),
        }}
      />
      <Breadcrumb
        items={[
          { label: "郷土料理", href: LOCAL_FOOD_PATH },
          { label: name, href: path },
        ]}
      />
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          marginBottom: "0.375rem",
        }}
      >
        {name}の郷土料理・名物一覧
      </h1>
      <p
        style={{
          color: "var(--c-text-sub)",
          fontSize: "0.875rem",
          marginBottom: "0.75rem",
        }}
      >
        全{dishes.length}品
      </p>
      <p
        style={{
          color: "var(--c-text-2)",
          fontSize: "0.9375rem",
          lineHeight: 1.8,
        }}
      >
        {prefecture.intro}
      </p>
      <nav
        aria-label="料理の種類"
        className="tag-list"
        style={{ margin: "1.25rem 0 0" }}
      >
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`}>
            {g.label} {g.dishes.length}
          </a>
        ))}
        {localRestaurants.length > 0 && (
          <a href="#restaurants">食べられるお店</a>
        )}
      </nav>

      <section style={{ marginTop: "2.5rem" }}>
        <h2 style={h2Style}>{name}の代表的な郷土料理・名物</h2>
        <div className="dish-list">
          {signatures.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>

      {groups.map((g, i) => (
        <Fragment key={g.id}>
          {i % AD_GROUP_INTERVAL === 0 && <InArticleAd />}
          <section id={g.id} style={{ marginTop: "2.5rem" }}>
            <h2 style={h2Style}>
              {name}の{g.label}（{g.dishes.length}品）
            </h2>
            <ul style={gridStyle}>
              {g.dishes.map((dish) => (
                <li key={dish.id}>
                  <Link href={`/dishes/${dish.id}/`} className="story">
                    <span className="story__title" style={{ display: "block" }}>
                      {shortDishName(dish.name)}
                    </span>
                    <span className="clamp-2" style={noteStyle}>
                      {dish.summary}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {findGenrePage(slug, g.id) && (
              <p style={{ marginTop: "1rem" }}>
                <Link href={`${path}${g.id}/`} className="more-link">
                  {name}の{g.label}を写真と解説つきで見る
                </Link>
              </p>
            )}
          </section>
        </Fragment>
      ))}

      {localRestaurants.length > 0 && (
        <section id="restaurants" style={{ marginTop: "2.5rem" }}>
          <h2 style={h2Style}>{name}で郷土料理・名物が食べられるお店</h2>
          <ul style={gridStyle}>
            {localRestaurants.map((r) => (
              <li key={r.id}>
                <Link href={restaurantPath(r.id)} className="story">
                  <span className="meta">{restaurantLocation(r)}</span>
                  <span className="story__title" style={{ display: "block" }}>
                    {r.name}
                  </span>
                  <span className="clamp-2" style={noteStyle}>
                    {r.dishes
                      .flatMap((d) => dishById.get(d.id) ?? [])
                      .map((d) => shortDishName(d.name))
                      .join("、")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {prefectureRestaurants.length > localRestaurants.length && (
        <p style={{ marginTop: "1.5rem" }}>
          <Link href={`/restaurants/#${name}`} className="more-link">
            {name}のお店をすべて見る（{prefectureRestaurants.length}件）
          </Link>
        </p>
      )}

      <section style={{ marginTop: "2.5rem" }}>
        <h2 style={h2Style}>ほかの都道府県の郷土料理</h2>
        <div className="tag-list">
          {neighbors.map((p) => (
            <Link key={p.slug} href={prefecturePath(p.slug)}>
              {p.name}
            </Link>
          ))}
          {area && (
            <Link href={areaPath(area.slug)}>{area.name}の郷土料理一覧</Link>
          )}
          <Link href={LOCAL_FOOD_PATH}>47都道府県の一覧</Link>
        </div>
      </section>
      <AdSense />
    </div>
  )
}
