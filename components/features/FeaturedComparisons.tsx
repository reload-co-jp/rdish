import Link from "next/link"
import { FC } from "react"
import { comparisonPath } from "../../lib/comparisons"
import {
  comparisonThemePath,
  comparisonThemes,
} from "../../lib/featuredComparisons"

export const FeaturedComparisons: FC = () => (
  <section style={{ marginBottom: "2rem" }}>
    <h2
      style={{ fontSize: "1.125rem", fontWeight: 700, margin: "0 0 0.75rem" }}
    >
      よく迷う組み合わせ
    </h2>
    <div
      style={{
        display: "grid",
        gap: "1.25rem 1.5rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 18rem), 1fr))",
      }}
    >
      {comparisonThemes.map(({ slug, title, comparisons }) => (
        <div key={slug}>
          <h3
            style={{
              borderBottom: "1px solid var(--c-border)",
              color: "var(--c-text)",
              fontSize: "0.9375rem",
              fontWeight: 700,
              margin: "0 0 0.375rem",
              paddingBottom: "0.25rem",
            }}
          >
            <Link
              href={comparisonThemePath(slug)}
              style={{ color: "inherit", textDecoration: "none" }}
            >
              {title} →
            </Link>
          </h3>
          <ul
            style={{
              fontSize: "0.875rem",
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            {comparisons.map((comparison) => (
              <li key={comparison.slug}>
                <Link
                  href={comparisonPath(comparison.slug)}
                  style={{
                    color: "var(--c-accent)",
                    display: "block",
                    padding: "0.25rem 0",
                    textDecoration: "none",
                  }}
                >
                  {comparison.a.name}と{comparison.b.name}の違い
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
)
