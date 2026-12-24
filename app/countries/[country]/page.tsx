import Link from "next/link"
import { notFound } from "next/navigation"
import { Breadcrumb } from "../../../components/elements/Breadcrumb"
import {
  CountryPageContent,
  countryTotalPages,
  paginateCountryDishes,
} from "../../../components/features/CountryPageContent"
import {
  comboHref,
  combosOfKind,
  type CombosKind,
} from "../../../lib/countryTagCombos"
import { allDishes } from "../../../lib/dishes"
import { prefectureForRegionLabel } from "../../../lib/prefectures"
import { dishMatchesRegion } from "../../../lib/region"
import {
  restaurantLocation,
  restaurantPath,
  restaurantsForDishes,
} from "../../../lib/restaurants"
import {
  buildItemListJsonLd,
  canonicalCountryPath,
  categoryPath,
  countryItems,
  countryPath,
  tagPath,
  taxonomyById,
} from "../../../lib/taxonomy"
import { countryListDescription, countryListTitle } from "../../../lib/listMeta"

export function generateStaticParams() {
  return countryItems.map(({ id }) => ({ country: id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>
}) {
  const { country } = await params
  const item = taxonomyById(countryItems, country)
  if (!item) notFound()
  const countryResults = allDishes.filter((d) =>
    dishMatchesRegion(d, item.label)
  )
  const count = countryResults.length
  const title = countryListTitle(item.label, count)
  const description = countryListDescription(item.label, countryResults)
  const path = canonicalCountryPath(item)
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
          url: `/countries/${item.id}/opengraph-image.png`,
          width: 1200,
          height: 630,
          alt: `${item.label} | RDish`,
        },
      ],
    },
  }
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ country: string }>
}) {
  const { country } = await params
  const item = taxonomyById(countryItems, country)
  if (!item) notFound()
  const results = allDishes.filter((d) => dishMatchesRegion(d, item.label))
  if (results.length === 0) notFound()
  const description =
    item.description ?? `${item.label}の料理・食材・調理法をまとめています。`
  // 都道府県のページに集約される市町村は並べない
  const localities = countryItems.filter((c) => {
    if (!c.label.startsWith(`${item.label}（`)) return false
    const prefecture = prefectureForRegionLabel(c.label)
    return !prefecture || c.label === `${item.label}（${prefecture.name}）`
  })
  const prefectureGroups: {
    prefecture: string
    prefLabel: string
    prefItem?: (typeof localities)[number]
    children: typeof localities
  }[] = []
  for (const loc of localities) {
    const detail = loc.label.slice(`${item.label}（`.length, -1)
    const [prefecture] = detail.split(" ")
    let group = prefectureGroups.find((g) => g.prefecture === prefecture)
    if (!group) {
      group = {
        prefecture,
        prefLabel: `${item.label}（${prefecture}）`,
        children: [],
      }
      prefectureGroups.push(group)
    }
    if (detail === prefecture) group.prefItem = loc
    else group.children.push(loc)
  }
  const comboGroups = (
    [
      ["category", "料理カテゴリ別"],
      ["ingredient", "主食材別"],
      ["method", "調理法別"],
      ["flavor", "味・食感別"],
      ["scene", "場面別"],
      ["type", "食材・飲み物"],
      ["beginner", "初めての人向け"],
    ] as [CombosKind, string][]
  )
    .map(([kind, label]) => ({
      label,
      combos: combosOfKind(kind).filter((c) => c.countryId === item.id),
    }))
    .filter(({ combos }) => combos.length > 0)

  const categoryCounts = new Map<string, number>()
  const tagCounts = new Map<string, number>()
  for (const dish of results) {
    categoryCounts.set(
      dish.category,
      (categoryCounts.get(dish.category) ?? 0) + 1
    )
    for (const tag of dish.tags) {
      if (tag === `${item.label}料理`) continue
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
  }
  const topCategories = [...categoryCounts.entries()].sort(
    (a, b) => b[1] - a[1]
  )
  const topTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  const restaurants = restaurantsForDishes(results.map((d) => d.id))

  const total = countryTotalPages(results.length)
  const pageDishes = paginateCountryDishes(results, 1)

  const jsonLd = buildItemListJsonLd(
    `${item.label}の料理一覧`,
    `/countries/${item.id}/`,
    pageDishes
  )

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "国・地域", href: "/countries/" },
          { label: item.label, href: `/countries/${item.id}/` },
        ]}
      />
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          marginBottom: "0.375rem",
        }}
      >
        {item.label}の料理一覧
      </h1>
      <p
        style={{
          color: "var(--c-text-sub)",
          fontSize: "0.875rem",
          marginBottom: "0.75rem",
        }}
      >
        全{results.length}件{total > 1 ? ` / ${total}ページ中 1ページ目` : ""}
      </p>
      {item.intro ? (
        <div style={{ margin: "0 0 1.5rem" }}>
          {item.intro.map((paragraph, i) => (
            <p
              key={i}
              style={{
                color: "var(--c-text-2)",
                fontSize: "0.9375rem",
                lineHeight: 1.8,
                marginBottom: i < item.intro!.length - 1 ? "0.75rem" : 0,
              }}
            >
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <p
          style={{
            color: "var(--c-text-2)",
            fontSize: "0.9375rem",
            lineHeight: 1.8,
            margin: "0 0 1.5rem",
          }}
        >
          {description}
        </p>
      )}
      {prefectureGroups.length > 0 &&
        (() => {
          const inlinePrefs = prefectureGroups.filter(
            (p) => p.children.length === 0
          )
          const nestedPrefs = prefectureGroups.filter(
            (p) => p.children.length > 0
          )
          return (
            <div style={{ marginBottom: "1.5rem" }}>
              {inlinePrefs.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.375rem 1rem",
                  }}
                >
                  {inlinePrefs.map(({ prefecture, prefLabel, prefItem }) =>
                    prefItem ? (
                      <Link
                        key={prefecture}
                        href={countryPath(prefLabel)}
                        style={{
                          color: "var(--c-accent)",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          textDecoration: "underline",
                          textDecorationColor: "var(--c-border)",
                          textUnderlineOffset: "3px",
                        }}
                      >
                        {prefecture}
                      </Link>
                    ) : (
                      <span
                        key={prefecture}
                        style={{
                          color: "var(--c-accent)",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        {prefecture}
                      </span>
                    )
                  )}
                </div>
              )}
              {nestedPrefs.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                    marginTop: inlinePrefs.length > 0 ? "0.75rem" : 0,
                  }}
                >
                  {nestedPrefs.map(
                    ({ prefecture, prefLabel, prefItem, children }) => (
                      <div key={prefecture}>
                        {prefItem ? (
                          <Link
                            href={countryPath(prefLabel)}
                            style={{
                              color: "var(--c-accent)",
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              textDecoration: "underline",
                              textDecorationColor: "var(--c-border)",
                              textUnderlineOffset: "3px",
                            }}
                          >
                            {prefecture}
                          </Link>
                        ) : (
                          <span
                            style={{
                              color: "var(--c-accent)",
                              fontSize: "0.875rem",
                              fontWeight: 600,
                            }}
                          >
                            {prefecture}
                          </span>
                        )}
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "0.375rem 1rem",
                            marginTop: "0.375rem",
                            paddingLeft: "1rem",
                          }}
                        >
                          {children.map((loc) => (
                            <Link
                              key={loc.id}
                              href={countryPath(loc.label)}
                              style={{
                                color: "var(--c-accent)",
                                fontSize: "0.875rem",
                                textDecoration: "underline",
                                textDecorationColor: "var(--c-border)",
                                textUnderlineOffset: "3px",
                              }}
                            >
                              {loc.label
                                .replace(`${item.label}（${prefecture} `, "")
                                .replace(/）$/, "")}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )
        })()}
      {comboGroups.map(({ label, combos }, i) => (
        <div
          key={label}
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            alignItems: "center",
            marginBottom: i === comboGroups.length - 1 ? "1.5rem" : "0.75rem",
          }}
        >
          <span style={{ color: "var(--c-text-sub)", fontSize: "0.75rem" }}>
            {label}:
          </span>
          {combos.map((combo) => (
            <Link
              key={combo.tagId}
              href={comboHref(combo)}
              style={{
                color: "var(--c-accent)",
                fontSize: "0.8125rem",
                background: "var(--c-tint)",
                borderRadius: "var(--radius)",
                padding: "0.125rem 0.625rem",
                textDecoration: "none",
              }}
            >
              {combo.tagLabel} {combo.dishes.length}
            </Link>
          ))}
        </div>
      ))}
      {(topCategories.length > 1 || topTags.length > 0) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            marginBottom: "1.5rem",
          }}
        >
          {topCategories.length > 1 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                alignItems: "center",
              }}
            >
              <span style={{ color: "var(--c-text-sub)", fontSize: "0.75rem" }}>
                カテゴリ:
              </span>
              {topCategories.map(([category, count]) => (
                <Link
                  key={category}
                  href={categoryPath(category)}
                  style={{
                    color: "var(--c-accent)",
                    fontSize: "0.8125rem",
                    background: "var(--c-tint)",
                    borderRadius: "var(--radius)",
                    padding: "0.125rem 0.625rem",
                    textDecoration: "none",
                  }}
                >
                  {category} {count}
                </Link>
              ))}
            </div>
          )}
          {topTags.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                alignItems: "center",
              }}
            >
              <span style={{ color: "var(--c-text-sub)", fontSize: "0.75rem" }}>
                タグ:
              </span>
              {topTags.map(([tag, count]) => (
                <Link
                  key={tag}
                  href={tagPath(tag)}
                  style={{
                    color: "var(--c-accent)",
                    fontSize: "0.8125rem",
                    background: "var(--c-bg)",
                    border: "1px solid var(--c-border)",
                    borderRadius: "var(--radius)",
                    padding: "0.125rem 0.625rem",
                    textDecoration: "none",
                  }}
                >
                  {tag} {count}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
      <CountryPageContent
        countryId={item.id}
        dishes={pageDishes}
        page={1}
        totalCount={results.length}
        offset={0}
      />
      {restaurants.length > 0 && (
        <section style={{ marginTop: "2.5rem" }}>
          <h2
            style={{
              fontSize: "1.125rem",
              fontWeight: 700,
              color: "var(--c-text-2)",
              borderBottom: "2px solid var(--c-border)",
              paddingBottom: "0.375rem",
              marginBottom: "0.75rem",
            }}
          >
            {item.label}の料理が食べられるお店
          </h2>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            {restaurants.map(({ restaurant: r, count }) => (
              <li key={r.id}>
                <Link
                  href={restaurantPath(r.id)}
                  className="story"
                  style={{ display: "block", textDecoration: "none" }}
                >
                  <span className="meta">
                    {r.cuisines.join("・")} — {restaurantLocation(r)}
                  </span>
                  <span className="story__title" style={{ display: "block" }}>
                    {r.name}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      color: "var(--c-text-sub)",
                    }}
                  >
                    {item.label}の料理{count}品を掲載
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
