import Link from "next/link"
import { FC, ReactNode } from "react"
import { articlesForDish } from "../../lib/articles"
import { allCollections, collectionPath } from "../../lib/collections"
import {
  comparisonPath,
  comparisonsForDish,
  comparisonTitle,
} from "../../lib/comparisons"
import { allDishes } from "../../lib/dishes"
import { prefectureByName, prefecturePath } from "../../lib/prefectures"
import {
  dishesForRestaurant,
  nearbyRestaurants,
  restaurantLocation,
  restaurantPath,
  similarRestaurants,
} from "../../lib/restaurants"
import {
  guidesForRestaurant,
  restaurantGuidePath,
} from "../../lib/restaurantGuides"
import { tagPath } from "../../lib/taxonomy"
import type { RestaurantItem } from "../../types/restaurant"

const MAX_DISHES = 8
const MAX_COMPARISONS = 6
const MAX_ARTICLES = 4

const dishById = new Map(allDishes.map((d) => [d.id, d]))

// 出現回数の多い順に重複を除く
const byFrequency = <T,>(items: T[]): T[] => {
  const counts = new Map<T, number>()
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([item]) => item)
}

const Section: FC<{ title: string; children: ReactNode }> = ({
  title,
  children,
}) => (
  <section style={{ marginTop: "2rem" }}>
    <h2
      style={{
        fontSize: "1.125rem",
        fontWeight: 700,
        borderBottom: "2px solid var(--c-border)",
        paddingBottom: "0.375rem",
        marginBottom: "0.75rem",
      }}
    >
      {title}
    </h2>
    {children}
  </section>
)

type LinkItem = { href: string; title: string; meta?: string; note?: string }

const LinkGrid: FC<{ items: LinkItem[] }> = ({ items }) => (
  <ul
    style={{
      listStyle: "none",
      padding: 0,
      margin: 0,
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
      gap: "1rem 1.5rem",
    }}
  >
    {items.map(({ href, title, meta, note }) => (
      <li key={href}>
        <Link href={href} className="story">
          {meta && <span className="meta">{meta}</span>}
          <span className="story__title" style={{ display: "block" }}>
            {title}
          </span>
          {note && (
            <span
              className="clamp-2"
              style={{ fontSize: "0.8125rem", color: "var(--c-text-sub)" }}
            >
              {note}
            </span>
          )}
        </Link>
      </li>
    ))}
  </ul>
)

// 店舗ページ下部の回遊リンク
export const RestaurantRelated: FC<{ restaurant: RestaurantItem }> = ({
  restaurant,
}) => {
  const dishes = dishesForRestaurant(restaurant).map(({ dish }) => dish)
  const dishIds = new Set(dishes.map((d) => d.id))

  const nearby = nearbyRestaurants(restaurant)
  const similar = similarRestaurants(
    restaurant,
    nearby.map((r) => r.id)
  )

  const relatedDishes = byFrequency(
    dishes.flatMap((d) => d.similarItems.map((s) => s.id))
  )
    .flatMap((id) => (id && !dishIds.has(id) ? (dishById.get(id) ?? []) : []))
    .slice(0, MAX_DISHES)

  // 両方ともこの店にある料理どうしの比較は2回数えられ、先頭に来る
  const comparisons = byFrequency(
    dishes.flatMap((d) => comparisonsForDish(d.id))
  ).slice(0, MAX_COMPARISONS)

  const articles = byFrequency(
    dishes.flatMap((d) => articlesForDish(d.id))
  ).slice(0, MAX_ARTICLES)

  const guides = guidesForRestaurant(restaurant.id)
  const prefecture = prefectureByName(restaurant.prefecture)

  const collections = allCollections.filter((c) =>
    restaurant.cuisines.some((cuisine) => c.title.includes(cuisine))
  )

  return (
    <>
      {guides.length > 0 && (
        <Section title="このお店を紹介しているまとめ">
          <LinkGrid
            items={guides.map((g) => ({
              href: restaurantGuidePath(g.slug),
              title: g.heading,
              note: g.description,
            }))}
          />
        </Section>
      )}

      {nearby.length > 0 && (
        <Section title={`${restaurant.prefecture}のほかのお店`}>
          <LinkGrid
            items={nearby.map((r) => ({
              href: restaurantPath(r.id),
              title: r.name,
              meta: `${r.cuisines.join("・")} — ${restaurantLocation(r)}`,
            }))}
          />
        </Section>
      )}

      {similar.length > 0 && (
        <Section title="同じ料理・ジャンルのお店">
          <LinkGrid
            items={similar.map(({ restaurant: r, sharedDishes }) => ({
              href: restaurantPath(r.id),
              title: r.name,
              meta: `${r.cuisines.join("・")} — ${restaurantLocation(r)}`,
              note:
                sharedDishes.length > 0
                  ? `共通の料理: ${sharedDishes.map((d) => d.name).join("、")}`
                  : undefined,
            }))}
          />
        </Section>
      )}

      {relatedDishes.length > 0 && (
        <Section title="あわせて知りたい料理">
          <LinkGrid
            items={relatedDishes.map((d) => ({
              href: `/dishes/${d.id}/`,
              title: d.name,
              note: d.summary,
            }))}
          />
        </Section>
      )}

      {comparisons.length > 0 && (
        <Section title="料理の違いを比べる">
          <LinkGrid
            items={comparisons.map((c) => ({
              href: comparisonPath(c.slug),
              title: comparisonTitle(c),
            }))}
          />
        </Section>
      )}

      {articles.length > 0 && (
        <Section title="関連する特集記事">
          <LinkGrid
            items={articles.map((a) => ({
              href: `/articles/${a.slug}/`,
              title: a.title,
            }))}
          />
        </Section>
      )}

      <Section title="ジャンルから料理を探す">
        <div className="tag-list">
          {restaurant.cuisines.map((cuisine) => (
            <Link key={cuisine} href={tagPath(cuisine)}>
              {cuisine}の一覧
            </Link>
          ))}
          {prefecture && (
            <Link href={prefecturePath(prefecture.slug)}>
              {prefecture.name}の郷土料理
            </Link>
          )}
          {collections.map((c) => (
            <Link key={c.slug} href={collectionPath(c.slug)}>
              {c.title}
            </Link>
          ))}
        </div>
      </Section>
    </>
  )
}
