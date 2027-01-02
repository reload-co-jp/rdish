import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CSSProperties, FC } from "react"
import AdSense from "../../../../components/elements/AdSense"
import { Breadcrumb } from "../../../../components/elements/Breadcrumb"
import { Photo } from "../../../../components/elements/Photo"
import {
  GuidePhoto,
  GuideShop,
  restaurantGuideBySlug,
  restaurantGuidePath,
  restaurantGuides,
} from "../../../../lib/restaurantGuides"
import { restaurantLocation, restaurantPath } from "../../../../lib/restaurants"

const SITE_URL = "https://rdish.reload.co.jp"

export const dynamicParams = false

export function generateStaticParams() {
  return restaurantGuides.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const guide = restaurantGuideBySlug(slug)
  if (!guide) return {}
  const path = restaurantGuidePath(guide.slug)
  const { heading: title, description } = guide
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
          alt: `${title} | RDish`,
        },
      ],
    },
  }
}

const link: CSSProperties = { color: "var(--c-accent)" }

const text: CSSProperties = {
  color: "var(--c-text-2)",
  fontSize: "0.9375rem",
  lineHeight: 1.9,
  margin: "0 0 0.75rem",
}

const h2: CSSProperties = {
  borderBottom: "2px solid var(--c-border)",
  fontSize: "1.25rem",
  fontWeight: 700,
  lineHeight: 1.5,
  margin: "0 0 0.75rem",
  paddingBottom: "0.375rem",
}

const cell: CSSProperties = {
  borderBottom: "1px solid var(--c-border)",
  lineHeight: 1.6,
  padding: "0.5rem 0.625rem",
  textAlign: "left",
  verticalAlign: "top",
}

const shopAnchor = (shop: GuideShop) => `shop-${shop.id}`

const Figure: FC<{ photo: GuidePhoto; priority?: boolean }> = ({
  photo: { src, dish, credit },
  priority,
}) => (
  <figure style={{ margin: "0 0 1rem" }}>
    <Photo
      src={src}
      alt={dish.name}
      sizes="(max-width: 48rem) 100vw, 48rem"
      priority={priority}
    />
    <figcaption
      style={{
        color: "var(--c-text-sub)",
        fontSize: "0.75rem",
        lineHeight: 1.6,
        marginTop: "0.375rem",
        overflowWrap: "anywhere",
      }}
    >
      料理のイメージ（お店の写真ではありません）:{" "}
      <Link href={`/dishes/${dish.id}/`} style={link}>
        {dish.name}
      </Link>
      {credit && (
        <>
          {" / "}
          <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
            {credit.author}
          </a>{" "}
          {credit.licenseUrl ? (
            <a
              href={credit.licenseUrl}
              target="_blank"
              rel="noopener noreferrer license"
            >
              {credit.license}
            </a>
          ) : (
            credit.license
          )}
        </>
      )}
    </figcaption>
  </figure>
)

const Shop: FC<{ shop: GuideShop; menuLabel: string }> = ({
  shop,
  menuLabel,
}) => {
  const { restaurant } = shop
  const facts = [
    ["エリア", restaurantLocation(restaurant)],
    ["最寄り駅", restaurant.nearestStation],
    [menuLabel, shop.menus.join("、")],
    ["おすすめの場面", shop.scene],
    ["メモ", shop.note],
  ].filter(([, value]) => value)

  return (
    <section
      id={shopAnchor(shop)}
      style={{ margin: "2rem 0 2.5rem", scrollMarginTop: "5rem" }}
    >
      <h3
        style={{
          fontSize: "1.125rem",
          fontWeight: 700,
          lineHeight: 1.5,
          margin: "0 0 0.75rem",
        }}
      >
        {shop.number}. {restaurant.name}
        <span
          style={{
            color: "var(--c-text-2)",
            display: "block",
            fontSize: "0.875rem",
            fontWeight: 600,
          }}
        >
          {shop.catch}
        </span>
      </h3>
      {shop.photo && <Figure photo={shop.photo} />}
      {shop.body.map((paragraph) => (
        <p key={paragraph} style={text}>
          {paragraph}
        </p>
      ))}
      <dl
        style={{
          background: "var(--c-tint)",
          display: "grid",
          fontSize: "0.875rem",
          gap: "0.375rem 1rem",
          gridTemplateColumns: "auto minmax(0, 1fr)",
          lineHeight: 1.7,
          margin: "0 0 0.75rem",
          padding: "0.75rem 1rem",
        }}
      >
        {facts.map(([label, value]) => (
          <div key={label} style={{ display: "contents" }}>
            <dt style={{ color: "var(--c-text-2)", fontWeight: 700 }}>
              {label}
            </dt>
            <dd style={{ margin: 0 }}>{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        href={restaurantPath(shop.id)}
        style={{ ...link, fontSize: "0.875rem" }}
      >
        {restaurant.name}の住所・食べられる料理を見る →
      </Link>
    </section>
  )
}

export default async function RestaurantGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const guide = restaurantGuideBySlug(slug)
  if (!guide) notFound()
  const path = restaurantGuidePath(guide.slug)
  const others = restaurantGuides.filter((g) => g.slug !== guide.slug)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: guide.heading,
    description: guide.description,
    url: `${SITE_URL}${path}`,
    numberOfItems: guide.shops.length,
    itemListElement: guide.shops.map(({ number, restaurant }) => ({
      "@type": "ListItem",
      position: number,
      url: `${SITE_URL}${restaurantPath(restaurant.id)}`,
      name: restaurant.name,
    })),
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "お店", href: "/restaurants/" },
          { label: guide.title, href: path },
        ]}
      />
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          lineHeight: 1.45,
          marginBottom: "1rem",
        }}
      >
        {guide.heading}
      </h1>
      {guide.heroPhoto && <Figure photo={guide.heroPhoto} priority />}
      {guide.intro.map((paragraph) => (
        <p key={paragraph} style={text}>
          {paragraph}
        </p>
      ))}
      <p
        style={{
          color: "var(--c-text-sub)",
          fontSize: "0.75rem",
          lineHeight: 1.7,
          margin: "0 0 1.5rem",
        }}
      >
        情報確認日: {guide.checkedAt}
        。公式サイトや予約サイトなどの公開情報をもとにまとめたもので、実食レビューではありません。メニュー・営業状況は変わることがあるため、来店前に公式情報をご確認ください。
      </p>

      <nav aria-label="目次" style={{ marginBottom: "2rem" }}>
        <ul style={{ fontSize: "0.9375rem", lineHeight: 2, margin: 0 }}>
          <li>
            <a href="#table" style={link}>
              早見表
            </a>
          </li>
          {guide.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} style={link}>
                {section.title}（{section.shops.length}軒）
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section
        id="table"
        style={{ marginBottom: "2.5rem", scrollMarginTop: "5rem" }}
      >
        <h2 style={h2}>早見表</h2>
        <table
          style={{
            borderCollapse: "collapse",
            fontSize: "0.8125rem",
            tableLayout: "fixed",
            width: "100%",
          }}
        >
          <thead>
            <tr>
              <th scope="col" style={{ ...cell, width: "36%" }}>
                お店
              </th>
              <th scope="col" style={{ ...cell, width: "24%" }}>
                エリア
              </th>
              <th scope="col" style={cell}>
                {guide.menuLabel}
              </th>
            </tr>
          </thead>
          {guide.sections.map((section) => (
            <tbody key={section.id}>
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={3}
                  style={{ ...cell, background: "var(--c-tint)" }}
                >
                  {section.title}
                </th>
              </tr>
              {section.shops.map((shop) => (
                <tr key={shop.id}>
                  <th scope="row" style={{ ...cell, fontWeight: 600 }}>
                    <a href={`#${shopAnchor(shop)}`} style={link}>
                      {shop.number}. {shop.restaurant.name}
                    </a>
                  </th>
                  <td style={cell}>
                    {shop.restaurant.area ?? shop.restaurant.prefecture}
                  </td>
                  <td style={cell}>{shop.menus.join("、")}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </section>

      {guide.sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          style={{ marginBottom: "3rem", scrollMarginTop: "5rem" }}
        >
          <h2 style={h2}>{section.title}</h2>
          <p style={text}>{section.lead}</p>
          {section.shops.map((shop) => (
            <Shop key={shop.id} shop={shop} menuLabel={guide.menuLabel} />
          ))}
        </section>
      ))}

      <AdSense />

      {guide.relatedDishes.length > 0 && (
        <section style={{ marginTop: "2rem" }}>
          <h2 style={h2}>行く前に知っておきたい料理</h2>
          <ul
            style={{
              display: "grid",
              gap: "1rem 1.5rem",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            {guide.relatedDishes.map((dish) => (
              <li key={dish.id}>
                <Link href={`/dishes/${dish.id}/`} className="story">
                  <span className="story__title" style={{ display: "block" }}>
                    {dish.name}
                  </span>
                  <span
                    className="clamp-2"
                    style={{
                      color: "var(--c-text-sub)",
                      fontSize: "0.8125rem",
                    }}
                  >
                    {dish.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section style={{ marginTop: "2.5rem" }}>
        <h2 style={h2}>ほかのお店を探す</h2>
        <ul style={{ lineHeight: 2, listStyle: "none", margin: 0, padding: 0 }}>
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={restaurantGuidePath(other.slug)} style={link}>
                {other.heading}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/restaurants/" style={link}>
              料理が食べられるお店の一覧
            </Link>
          </li>
        </ul>
      </section>
    </div>
  )
}
