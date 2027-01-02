import { FC } from "react"
import { notFound } from "next/navigation"
import { Breadcrumb } from "../../../components/elements/Breadcrumb"
import { DishDetail } from "../../../components/features/DishDetail"
import { RecentlyViewedTracker } from "../../../components/features/RecentlyViewedTracker"
import dishDatesData from "../../../data/dish-dates.json"
import { allDishes } from "../../../lib/dishes"
import { getImagesMeta } from "../../../lib/imageMeta"
import { organizationRef } from "../../../lib/organization"
import { buildDishDescription, buildDishTitle } from "../../../lib/dishMeta"
import { categoryPath } from "../../../lib/taxonomy"
import type { DishItem } from "../../../types/dish"

const dishDates = dishDatesData as Record<string, string>

export function generateStaticParams() {
  return allDishes.map((d) => ({ id: d.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const dish = allDishes.find((d) => d.id === id)
  if (!dish) return {}
  const title = buildDishTitle(dish)
  const description = buildDishDescription(dish)
  const firstImage = dish.images?.[0]
  // 写真があれば写真を、なければ料理名入りの画像を使う
  const metadataImages = firstImage
    ? [
        {
          url: firstImage,
          alt: `${dish.name}の${dish.doNotEat ? "写真" : "料理写真"}`,
        },
      ]
    : [
        {
          url: `/dishes/${dish.id}/og.png`,
          width: 1200,
          height: 630,
          alt: `${dish.name} | RDish`,
        },
      ]
  return {
    title,
    description,
    alternates: { canonical: `/dishes/${dish.id}/` },
    openGraph: {
      title,
      description,
      url: `/dishes/${dish.id}/`,
      type: "article",
      images: metadataImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: metadataImages,
    },
  }
}

const DishPageContent: FC<{
  dish: DishItem
  allDishes: DishItem[]
  updatedAt?: string
}> = ({ dish, allDishes, updatedAt }) => (
  <>
    <RecentlyViewedTracker id={dish.id} />
    <DishDetail dish={dish} allDishes={allDishes} updatedAt={updatedAt} />
  </>
)

export default async function DishPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const dish = allDishes.find((d) => d.id === id)
  if (!dish) notFound()

  const SITE_URL = "https://rdish.reload.co.jp"
  const canonicalUrl = `${SITE_URL}/dishes/${dish.id}/`
  const alternateNames = [
    dish.kana,
    dish.englishName,
    dish.originalName && dish.originalName !== dish.englishName
      ? dish.originalName
      : null,
    ...(dish.aliases ?? []),
  ].filter(Boolean)
  const relatedDishes = dish.relatedIds
    .map((relatedId) => allDishes.find((d) => d.id === relatedId))
    .filter(Boolean) as DishItem[]
  const sourceUrls = (dish.source ?? []).filter((source) =>
    source.startsWith("http")
  )
  const imagesMeta = await getImagesMeta(dish.images ?? [])

  const definedTermLd = {
    "@type": "DefinedTerm",
    "@id": `${canonicalUrl}#term`,
    name: dish.name,
    identifier: dish.id,
    description: dish.summary,
    termCode: dish.id,
    inLanguage: "ja",
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "RDish 料理図鑑",
      url: `${SITE_URL}/dishes/`,
      publisher: organizationRef,
    },
    keywords: dish.tags.join(", "),
    about: [
      { "@type": "Thing", name: dish.category },
      ...dish.tags.map((tag) => ({ "@type": "Thing", name: tag })),
    ],
    mentions: relatedDishes.map((relatedDish) => ({
      "@type": "DefinedTerm",
      name: relatedDish.name,
      url: `${SITE_URL}/dishes/${relatedDish.id}/`,
    })),
    ...(sourceUrls.length > 0 ? { sameAs: sourceUrls } : {}),
    ...(alternateNames.length > 0 ? { alternateName: alternateNames } : {}),
    ...(imagesMeta.length > 0
      ? {
          image: imagesMeta.map((meta) => ({
            "@type": "ImageObject",
            url: `${SITE_URL}${meta.path}`,
            width: meta.width,
            height: meta.height,
            caption: `${dish.name}の${dish.doNotEat ? "写真" : "料理写真"}`,
          })),
        }
      : {}),
  }

  const dateModified = dishDates[dish.id]

  const webPageLd = {
    "@type": "WebPage",
    "@id": canonicalUrl,
    url: canonicalUrl,
    name: `${dish.name}とは？`,
    description: dish.summary,
    inLanguage: "ja",
    isPartOf: { "@type": "WebSite", name: "RDish", url: SITE_URL },
    ...(dateModified ? { dateModified } : {}),
    ...(imagesMeta[0]
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: `${SITE_URL}${imagesMeta[0].path}`,
            width: imagesMeta[0].width,
            height: imagesMeta[0].height,
            caption: `${dish.name}の${dish.doNotEat ? "写真" : "料理写真"}`,
          },
        }
      : {}),
    mainEntity: { "@id": `${canonicalUrl}#term` },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "section"],
    },
  }

  const faqEntries = [
    {
      "@type": "Question",
      name: `${dish.name}とは何ですか？`,
      acceptedAnswer: { "@type": "Answer", text: dish.summary },
    },
    dish.whatComesOut.length > 0 && {
      "@type": "Question",
      name: `${dish.name}を注文すると何が出てくる？`,
      acceptedAnswer: { "@type": "Answer", text: dish.whatComesOut.join("、") },
    },
    dish.tasteAndTexture.length > 0 && {
      "@type": "Question",
      name: `${dish.name}の味・食感は？`,
      acceptedAnswer: {
        "@type": "Answer",
        text: dish.tasteAndTexture.join("、"),
      },
    },
    dish.doNotEat && {
      "@type": "Question",
      name: `${dish.name}は食べられますか？`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `食べないでください。${dish.doNotEat}`,
      },
    },
    !dish.doNotEat &&
      dish.orderAdvice && {
        "@type": "Question",
        name: `${dish.name}を注文するときのコツは？`,
        acceptedAnswer: { "@type": "Answer", text: dish.orderAdvice },
      },
    dish.caution && {
      "@type": "Question",
      name: `${dish.name}を食べるときの注意点は？`,
      acceptedAnswer: { "@type": "Answer", text: dish.caution },
    },
  ].filter(Boolean)

  const faqLd =
    faqEntries.length > 0
      ? {
          "@type": "FAQPage",
          mainEntity: faqEntries,
        }
      : null

  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [definedTermLd, webPageLd, ...(faqLd ? [faqLd] : [])],
  }

  return (
    <div className="wide" style={{ maxWidth: "64rem", margin: "0 auto" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "料理一覧", href: "/dishes/" },
          { label: dish.category, href: categoryPath(dish.category) },
          { label: dish.name, href: `/dishes/${dish.id}/` },
        ]}
      />
      <DishPageContent
        dish={dish}
        allDishes={allDishes}
        updatedAt={dateModified}
      />
    </div>
  )
}
