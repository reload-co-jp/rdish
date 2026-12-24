import type { Metadata } from "next"
import Link from "next/link"
import AdSense from "../../components/elements/AdSense"
import { Breadcrumb } from "../../components/elements/Breadcrumb"
import { LocalFoodLinks } from "../../components/features/LocalFoodListPage"
import {
  areaPath,
  genrePath,
  localFoodAreas,
  localFoodGenres,
} from "../../lib/localFoodPages"
import {
  LOCAL_FOOD_PATH,
  allPrefectures,
  dishesForPrefecture,
  localFoodDishCount,
  prefecturePath,
  prefectureRegions,
  shortDishName,
  signatureDishes,
} from "../../lib/prefectures"

const SITE_URL = "https://rdish.reload.co.jp"

const title = `47都道府県の郷土料理一覧【全${localFoodDishCount}品】`
const description = `全国47都道府県の郷土料理・名物を都道府県別に一覧で紹介。石狩鍋、きりたんぽ鍋、芋煮、ほうとう、鯛めしなど全${localFoodDishCount}品。どんな料理か・味・由来がわかる料理図鑑 RDish。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: LOCAL_FOOD_PATH },
  openGraph: {
    title,
    description,
    url: LOCAL_FOOD_PATH,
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

export default function LocalFoodPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "47都道府県の郷土料理一覧",
    url: `${SITE_URL}${LOCAL_FOOD_PATH}`,
    numberOfItems: allPrefectures.length,
    itemListElement: allPrefectures.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name}の郷土料理`,
      url: `${SITE_URL}${prefecturePath(p.slug)}`,
    })),
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumb items={[{ label: "郷土料理", href: LOCAL_FOOD_PATH }]} />
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          marginBottom: "0.375rem",
        }}
      >
        47都道府県の郷土料理一覧
      </h1>
      <p
        style={{
          color: "var(--c-text-sub)",
          fontSize: "0.875rem",
          marginBottom: "0.75rem",
        }}
      >
        全{localFoodDishCount}品
      </p>
      <p
        style={{
          color: "var(--c-text-2)",
          fontSize: "0.9375rem",
          lineHeight: 1.8,
        }}
      >
        各地の気候や産物、行事から生まれた郷土料理と名物を、都道府県ごとにまとめました。旅行先で何を食べるか迷ったときや、地元の味を調べたいときに。都道府県を選ぶと、代表的な料理と種類別の一覧を見られます。
      </p>
      <nav
        aria-label="地方"
        className="tag-list"
        style={{ margin: "1.25rem 0 0" }}
      >
        {prefectureRegions.map(({ region }) => (
          <a key={region} href={`#${region}`}>
            {region}
          </a>
        ))}
      </nav>
      <LocalFoodLinks
        title="ジャンルから探す"
        links={localFoodGenres.map((g) => ({
          href: genrePath(g.slug),
          label: g.label,
        }))}
      />
      <LocalFoodLinks
        title="地方から探す"
        links={localFoodAreas.map((a) => ({
          href: areaPath(a.slug),
          label: `${a.name}の郷土料理`,
        }))}
      />
      {prefectureRegions.map(({ region, prefectures }) => (
        <section key={region} id={region} style={{ marginTop: "2.5rem" }}>
          <h2
            style={{
              fontSize: "1.125rem",
              fontWeight: 700,
              borderBottom: "2px solid var(--c-border)",
              paddingBottom: "0.375rem",
              marginBottom: "1rem",
            }}
          >
            {region}の郷土料理
          </h2>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
              gap: "1.25rem 1.5rem",
            }}
          >
            {prefectures.map((p) => (
              <li key={p.slug}>
                <Link href={prefecturePath(p.slug)} className="story">
                  <span className="story__title" style={{ display: "block" }}>
                    {p.name}{" "}
                    <span className="meta">
                      {dishesForPrefecture(p).length}品
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: "0.8125rem",
                      color: "var(--c-text-sub)",
                    }}
                  >
                    {signatureDishes(p)
                      .slice(0, 4)
                      .map((d) => shortDishName(d.name))
                      .join("、")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AdSense />
    </div>
  )
}
