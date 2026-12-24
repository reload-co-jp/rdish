import Link from "next/link"
import { CSSProperties, FC, Fragment, ReactNode } from "react"
import { shortDishName } from "../../lib/prefectures"
import { buildItemListJsonLd } from "../../lib/taxonomy"
import type { DishItem } from "../../types/dish"
import AdSense, { InArticleAd } from "../elements/AdSense"
import { Breadcrumb } from "../elements/Breadcrumb"

const AD_SECTION_INTERVAL = 4

export type LocalFoodSection = {
  id: string
  title: string
  dishes: DishItem[]
  more?: { href: string; label: string }
}

export type LocalFoodLinkGroup = {
  title: string
  links: { href: string; label: string }[]
}

type Props = {
  heading: string
  path: string
  breadcrumbs: { label: string; href: string }[]
  lead: string
  // 構造化データと件数に使う、このページの全料理
  dishes: DishItem[]
  sections?: LocalFoodSection[]
  linkGroups: LocalFoodLinkGroup[]
  children?: ReactNode
}

export const localFoodH2Style: CSSProperties = {
  fontSize: "1.125rem",
  fontWeight: 700,
  borderBottom: "2px solid var(--c-border)",
  paddingBottom: "0.375rem",
  marginBottom: "1rem",
}

export const localFoodGridStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
  gap: "1.25rem 1.5rem",
}

export const localFoodNoteStyle: CSSProperties = {
  fontSize: "0.8125rem",
  color: "var(--c-text-sub)",
}

export const LocalFoodLinks: FC<LocalFoodLinkGroup> = ({ title, links }) =>
  links.length === 0 ? null : (
    <section style={{ marginTop: "2.5rem" }}>
      <h2 style={localFoodH2Style}>{title}</h2>
      <div className="tag-list">
        {links.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  )

/** 地域×ジャンル・地方・全国ジャンルの郷土料理一覧で共通のレイアウト */
export const LocalFoodListPage: FC<Props> = ({
  heading,
  path,
  breadcrumbs,
  lead,
  dishes,
  sections = [],
  linkGroups,
  children,
}) => (
  <div>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(buildItemListJsonLd(heading, path, dishes)),
      }}
    />
    <Breadcrumb items={breadcrumbs} />
    <h1
      style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.375rem" }}
    >
      {heading}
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
      {lead}
    </p>
    {sections.length > 1 && (
      <nav
        aria-label="ページ内の一覧"
        className="tag-list"
        style={{ margin: "1.25rem 0 0" }}
      >
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.title} {s.dishes.length}
          </a>
        ))}
      </nav>
    )}
    {children}
    {sections.map((s, i) => (
      <Fragment key={s.id}>
        {i > 0 && i % AD_SECTION_INTERVAL === 0 && <InArticleAd />}
        <section id={s.id} style={{ marginTop: "2.5rem" }}>
          <h2 style={localFoodH2Style}>
            {s.title}（{s.dishes.length}品）
          </h2>
          <ul style={localFoodGridStyle}>
            {s.dishes.map((dish) => (
              <li key={dish.id}>
                <Link href={`/dishes/${dish.id}/`} className="story">
                  <span className="story__title" style={{ display: "block" }}>
                    {shortDishName(dish.name)}
                  </span>
                  <span className="clamp-2" style={localFoodNoteStyle}>
                    {dish.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {s.more && (
            <p style={{ marginTop: "1rem" }}>
              <Link href={s.more.href} className="more-link">
                {s.more.label}
              </Link>
            </p>
          )}
        </section>
      </Fragment>
    ))}
    {linkGroups.map((g) => (
      <LocalFoodLinks key={g.title} {...g} />
    ))}
    <AdSense />
  </div>
)
