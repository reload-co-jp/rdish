import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import AdSense from "../../../../components/elements/AdSense"
import { Breadcrumb } from "../../../../components/elements/Breadcrumb"
import { ComparisonPointsTable } from "../../../../components/features/ComparisonPointsTable"
import { comparisonPath, comparisonTitle } from "../../../../lib/comparisons"
import {
  comparisonThemeBySlug,
  comparisonThemePath,
  comparisonThemes,
} from "../../../../lib/featuredComparisons"

const SITE_URL = "https://rdish.reload.co.jp"

export function generateStaticParams() {
  return comparisonThemes.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const theme = comparisonThemeBySlug(slug)
  if (!theme) return {}
  const path = comparisonThemePath(theme.slug)
  const title = `${theme.title}の違い早見表（${theme.comparisons.length}組）`
  return {
    title,
    description: theme.description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: theme.description,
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

export default async function CompareThemePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const theme = comparisonThemeBySlug(slug)
  if (!theme) notFound()
  const path = comparisonThemePath(theme.slug)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${theme.title}の違い`,
    description: theme.description,
    url: `${SITE_URL}${path}`,
    hasPart: theme.comparisons.map((comparison) => ({
      "@type": "WebPage",
      name: comparisonTitle(comparison),
      url: `${SITE_URL}${comparisonPath(comparison.slug)}`,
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
          { label: "違いを比較", href: "/compare/" },
          { label: theme.title, href: path },
        ]}
      />
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          marginBottom: "0.375rem",
        }}
      >
        {theme.title}の違い早見表
      </h1>
      <p
        style={{
          color: "var(--c-text-2)",
          fontSize: "0.9375rem",
          lineHeight: 1.8,
          margin: "0 0 1.5rem",
        }}
      >
        {theme.description}
      </p>

      {theme.comparisons.map((comparison) => (
        <section key={comparison.slug} style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontSize: "1.0625rem",
              fontWeight: 700,
              margin: "0 0 0.375rem",
            }}
          >
            {comparisonTitle(comparison)}
          </h2>
          <p
            style={{
              color: "var(--c-text-2)",
              fontSize: "0.9375rem",
              lineHeight: 1.8,
              margin: "0 0 0.625rem",
            }}
          >
            {comparison.note.answer}
          </p>
          <ComparisonPointsTable
            a={comparison.a}
            b={comparison.b}
            points={comparison.note.points}
          />
          <Link
            href={comparisonPath(comparison.slug)}
            aria-label={`${comparisonTitle(comparison)}を詳しく見る`}
            style={{
              color: "var(--c-accent)",
              display: "inline-block",
              fontSize: "0.875rem",
              marginTop: "0.5rem",
            }}
          >
            詳しく見る →
          </Link>
        </section>
      ))}

      <AdSense />

      <section>
        <h2
          style={{
            fontSize: "1.0625rem",
            fontWeight: 700,
            margin: "0 0 0.5rem",
          }}
        >
          他のテーマ
        </h2>
        <ul style={{ lineHeight: 2, listStyle: "none", margin: 0, padding: 0 }}>
          {comparisonThemes
            .filter((other) => other.slug !== theme.slug)
            .map((other) => (
              <li key={other.slug}>
                <Link
                  href={comparisonThemePath(other.slug)}
                  style={{ color: "var(--c-accent)", fontSize: "0.875rem" }}
                >
                  {other.title}の違い
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
