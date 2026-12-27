import Image from "next/image"
import Link from "next/link"
import { FC } from "react"
import {
  Comparison,
  comparisonChoices,
  comparisonPath,
  comparisonTitle,
  comparisonsForDish,
  counterpart,
  hasSameDifference,
  uniqueTags,
} from "../../lib/comparisons"
import {
  comparisonNote,
  comparisonThemePath,
  themeForComparison,
} from "../../lib/featuredComparisons"
import { regionLabel } from "../../lib/region"
import { restaurantPath, restaurantsForDish } from "../../lib/restaurants"
import type { DishItem } from "../../types/dish"
import { ComparisonPointsTable } from "./ComparisonPointsTable"
import { TagList } from "./TagList"
import AdSense from "../elements/AdSense"

type Props = { comparison: Comparison }

const Section: FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section style={{ marginBottom: "1.5rem" }}>
    <h2
      style={{
        fontSize: "0.75rem",
        fontWeight: 700,
        color: "var(--c-text-sub)",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        marginBottom: "0.5rem",
      }}
    >
      {title}
    </h2>
    {children}
  </section>
)

const scoreDots = (score: number, max = 5) => (
  <span
    style={{ color: "var(--c-text)", fontWeight: 600, whiteSpace: "nowrap" }}
  >
    {"●".repeat(score)}
    <span style={{ opacity: 0.3 }}>{"●".repeat(max - score)}</span>
  </span>
)

const regionsText = (dish: DishItem) =>
  dish.regions.map(regionLabel).filter(Boolean).join("・") || "—"

type Row = {
  label: string
  render: (dish: DishItem) => React.ReactNode
  // 両方とも値がなければ行ごと省く
  optional?: boolean
}

const rows: Row[] = [
  { label: "分類", render: (d) => d.category },
  { label: "地域", render: (d) => regionsText(d) },
  { label: "どんなもの", render: (d) => d.menuDescription },
  { label: "出てくるもの", render: (d) => d.whatComesOut.join("／") || "—" },
  { label: "味・食感", render: (d) => d.tasteAndTexture.join("／") || "—" },
  { label: "初心者向け", render: (d) => scoreDots(d.beginnerFriendlyScore) },
  { label: "個性", render: (d) => scoreDots(d.uniquenessScore) },
  { label: "重さ", render: (d) => scoreDots(d.heavinessScore) },
  { label: "辛さ", render: (d) => scoreDots(d.spicinessScore) },
  { label: "注文のコツ", render: (d) => d.orderAdvice },
  { label: "注意点", render: (d) => d.caution, optional: true },
]

const MAX_RESTAURANTS = 3

const DishColumnHead: FC<{ dish: DishItem }> = ({ dish }) => {
  const thumb = dish.images?.[0]
  return (
    <th
      scope="col"
      style={{
        borderBottom: "2px solid var(--c-border)",
        padding: "0.5rem 0.625rem",
        textAlign: "left",
        verticalAlign: "bottom",
        width: "40%",
      }}
    >
      <Link
        href={`/dishes/${dish.id}/`}
        style={{ color: "inherit", textDecoration: "none" }}
      >
        {thumb && (
          <Image
            src={thumb}
            alt={`${dish.name}の写真`}
            width={120}
            height={80}
            style={{
              width: "100%",
              maxWidth: "120px",
              height: "auto",
              borderRadius: "var(--radius)",
              marginBottom: "0.375rem",
              objectFit: "cover",
            }}
          />
        )}
        <span
          style={{
            display: "block",
            fontSize: "1rem",
            fontWeight: 700,
            color: "var(--c-accent)",
          }}
        >
          {dish.name}
        </span>
        {dish.englishName && (
          <span
            style={{
              display: "block",
              fontSize: "0.6875rem",
              fontWeight: 400,
              color: "var(--c-text-sub)",
            }}
          >
            {dish.englishName}
          </span>
        )}
      </Link>
    </th>
  )
}

const DifferenceBlock: FC<{ heading: string; text: string }> = ({
  heading,
  text,
}) => (
  <div
    style={{
      background: "var(--c-bg)",
      border: "1px solid var(--c-border)",
      borderRadius: "var(--radius)",
      padding: "0.75rem 0.875rem",
      marginBottom: "0.5rem",
    }}
  >
    <h3
      style={{
        fontSize: "0.875rem",
        fontWeight: 700,
        color: "var(--c-text)",
        margin: "0 0 0.25rem",
      }}
    >
      {heading}
    </h3>
    <p
      style={{
        color: "var(--c-text-2)",
        fontSize: "0.9375rem",
        lineHeight: 1.8,
        margin: 0,
      }}
    >
      {text}
    </p>
  </div>
)

const cardStyle: React.CSSProperties = {
  background: "var(--c-bg)",
  border: "1px solid var(--c-border)",
  borderRadius: "var(--radius)",
  padding: "0.75rem 0.875rem",
}

const cardHeadingStyle: React.CSSProperties = {
  color: "var(--c-text)",
  fontSize: "0.875rem",
  fontWeight: 700,
  margin: "0 0 0.25rem",
}

// 狭い画面では縦積みになる2カラム
const PairGrid: FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      display: "grid",
      gap: "0.5rem",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))",
    }}
  >
    {children}
  </div>
)

const RestaurantList: FC<{ dish: DishItem }> = ({ dish }) => {
  const restaurants = restaurantsForDish(dish.id).slice(0, MAX_RESTAURANTS)
  if (restaurants.length === 0) return null
  return (
    <div style={cardStyle}>
      <h3 style={cardHeadingStyle}>{dish.name}</h3>
      <ul
        style={{
          fontSize: "0.875rem",
          lineHeight: 1.8,
          listStyle: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {restaurants.map(({ restaurant }) => (
          <li key={restaurant.id}>
            <Link
              href={restaurantPath(restaurant.id)}
              style={{ color: "var(--c-accent)" }}
            >
              {restaurant.name}
            </Link>
            <span style={{ color: "var(--c-text-sub)", fontSize: "0.75rem" }}>
              {" "}
              {restaurant.prefecture}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const RelatedComparisons: FC<{ dish: DishItem; excludeSlug: string }> = ({
  dish,
  excludeSlug,
}) => {
  const others = comparisonsForDish(dish.id)
    .filter((c) => c.slug !== excludeSlug)
    .slice(0, 6)
  if (others.length === 0) return null
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <p
        style={{
          fontSize: "0.8125rem",
          color: "var(--c-text-sub)",
          margin: "0 0 0.375rem",
        }}
      >
        {dish.name}の他の比較
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
        {others.map((c) => (
          <Link
            key={c.slug}
            href={comparisonPath(c.slug)}
            style={{
              fontSize: "0.75rem",
              background: "var(--c-tint)",
              color: "var(--c-accent)",
              border: "1px solid var(--c-border)",
              borderRadius: "9999px",
              padding: "0.125rem 0.625rem",
              textDecoration: "none",
            }}
          >
            {dish.name} と {counterpart(c, dish.id).name}
          </Link>
        ))}
      </div>
    </div>
  )
}

export const ComparisonDetail: FC<Props> = ({ comparison }) => {
  const { a, b, aDifference, bDifference, sharedTags } = comparison
  const choices = comparisonChoices(comparison)
  const note = comparisonNote(comparison.slug)
  const theme = themeForComparison(comparison.slug)
  const distinctTags = [
    { dish: a, tags: uniqueTags(a, b) },
    { dish: b, tags: uniqueTags(b, a) },
  ].filter(({ tags }) => tags.length > 0)
  const hasRestaurants = [a, b].some((d) => restaurantsForDish(d.id).length > 0)
  const visibleRows = rows.filter(
    (row) => !row.optional || row.render(a) || row.render(b)
  )
  const hasRelated = [a, b].some((d) => comparisonsForDish(d.id).length > 1)

  return (
    <article>
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          marginBottom: "0.375rem",
        }}
      >
        {comparisonTitle(comparison)}
      </h1>
      <p
        style={{
          color: "var(--c-text-2)",
          fontSize: "0.9375rem",
          lineHeight: 1.8,
          margin: "0 0 1.5rem",
        }}
      >
        {a.name}と{b.name}は
        {sharedTags.length > 0
          ? `${sharedTags.slice(0, 3).join("・")}という共通点があり、`
          : ""}
        メニューで並ぶと迷いやすい組み合わせ。両方の説明・味・注文のコツを並べて違いを確認できます。
      </p>

      {note && (
        <Section title="結論">
          <p
            style={{
              color: "var(--c-text)",
              fontSize: "1rem",
              fontWeight: 600,
              lineHeight: 1.8,
              margin: "0 0 0.75rem",
            }}
          >
            {note.answer}
          </p>
          <ComparisonPointsTable a={a} b={b} points={note.points} />
        </Section>
      )}

      <AdSense />

      <Section title="違い">
        {hasSameDifference(comparison) ? (
          <DifferenceBlock
            heading={comparisonTitle(comparison)}
            text={aDifference}
          />
        ) : (
          <>
            <DifferenceBlock
              heading={`${a.name}から見た${b.name}との違い`}
              text={aDifference}
            />
            <DifferenceBlock
              heading={`${b.name}から見た${a.name}との違い`}
              text={bDifference}
            />
          </>
        )}
      </Section>

      {choices.length > 0 && (
        <Section title="どちらを選ぶ？">
          <PairGrid>
            {choices.map(({ dish, reasons }) => (
              <div key={dish.id} style={cardStyle}>
                <h3 style={cardHeadingStyle}>{dish.name}が向く人</h3>
                <ul
                  style={{
                    color: "var(--c-text-2)",
                    fontSize: "0.875rem",
                    lineHeight: 1.8,
                    margin: 0,
                    paddingLeft: "1.25rem",
                  }}
                >
                  {reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
            ))}
          </PairGrid>
        </Section>
      )}

      {note && note.faq.length > 0 && (
        <Section title="よくある疑問">
          {note.faq.map(({ question, answer }) => (
            <DifferenceBlock key={question} heading={question} text={answer} />
          ))}
        </Section>
      )}

      <Section title="それぞれの概要">
        <PairGrid>
          {[a, b].map((dish) => (
            <div key={dish.id} style={cardStyle}>
              <h3 style={cardHeadingStyle}>{dish.name}とは</h3>
              <p
                style={{
                  color: "var(--c-text-2)",
                  fontSize: "0.875rem",
                  lineHeight: 1.8,
                  margin: 0,
                }}
              >
                {dish.summary}
              </p>
            </div>
          ))}
        </PairGrid>
      </Section>

      <Section title="比較表">
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              minWidth: "480px",
              borderCollapse: "collapse",
              fontSize: "0.875rem",
            }}
          >
            <thead>
              <tr>
                <th
                  scope="col"
                  style={{
                    borderBottom: "2px solid var(--c-border)",
                    padding: "0.5rem 0.625rem",
                    textAlign: "left",
                    color: "var(--c-text-sub)",
                    fontSize: "0.75rem",
                    width: "20%",
                  }}
                >
                  項目
                </th>
                <DishColumnHead dish={a} />
                <DishColumnHead dish={b} />
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    style={{
                      borderBottom: "1px solid var(--c-border)",
                      padding: "0.5rem 0.625rem",
                      textAlign: "left",
                      verticalAlign: "top",
                      color: "var(--c-text-sub)",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.label}
                  </th>
                  <td
                    style={{
                      borderBottom: "1px solid var(--c-border)",
                      padding: "0.5rem 0.625rem",
                      verticalAlign: "top",
                      color: "var(--c-text)",
                      lineHeight: 1.7,
                    }}
                  >
                    {row.render(a) || "—"}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid var(--c-border)",
                      padding: "0.5rem 0.625rem",
                      verticalAlign: "top",
                      color: "var(--c-text)",
                      lineHeight: 1.7,
                    }}
                  >
                    {row.render(b) || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {sharedTags.length > 0 && (
        <Section title="共通するタグ">
          <TagList tags={sharedTags} />
        </Section>
      )}

      {distinctTags.length > 0 && (
        <Section title="片方だけの特徴">
          {distinctTags.map(({ dish, tags }) => (
            <div key={dish.id} style={{ marginBottom: "0.5rem" }}>
              <p
                style={{
                  color: "var(--c-text-sub)",
                  fontSize: "0.8125rem",
                  margin: "0 0 0.375rem",
                }}
              >
                {dish.name}
              </p>
              <TagList tags={tags} />
            </div>
          ))}
        </Section>
      )}

      {hasRestaurants && (
        <Section title="食べられるお店">
          <PairGrid>
            <RestaurantList dish={a} />
            <RestaurantList dish={b} />
          </PairGrid>
        </Section>
      )}

      <Section title="それぞれの詳細">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {[a, b].map((dish) => (
            <Link
              key={dish.id}
              href={`/dishes/${dish.id}/`}
              style={{
                background: "var(--c-accent)",
                borderRadius: "var(--radius)",
                color: "#fff",
                fontSize: "0.875rem",
                fontWeight: 600,
                padding: "0.5rem 1rem",
                textDecoration: "none",
              }}
            >
              {dish.name}を詳しく見る
            </Link>
          ))}
        </div>
      </Section>

      <AdSense />

      {(hasRelated || theme) && (
        <Section title="関連する比較">
          {theme && (
            <p style={{ fontSize: "0.875rem", margin: "0 0 0.75rem" }}>
              <Link
                href={comparisonThemePath(theme.slug)}
                style={{ color: "var(--c-accent)" }}
              >
                {theme.title}の違い早見表 →
              </Link>
            </p>
          )}
          <RelatedComparisons dish={a} excludeSlug={comparison.slug} />
          <RelatedComparisons dish={b} excludeSlug={comparison.slug} />
        </Section>
      )}
    </article>
  )
}
