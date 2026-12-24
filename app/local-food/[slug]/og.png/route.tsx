import { buildOgImage } from "../../../../lib/og"
import {
  allPrefectures,
  dishesForPrefecture,
  prefectureBySlug,
} from "../../../../lib/prefectures"

export const dynamic = "force-static"
export const contentType = "image/png"

export function generateStaticParams() {
  return allPrefectures.map(({ slug }) => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const prefecture = prefectureBySlug(slug)
  if (!prefecture) return new Response("Not found", { status: 404 })

  return buildOgImage({
    title: `${prefecture.name}の郷土料理`,
    titleSize: 72,
    badge: `${dishesForPrefecture(prefecture).length}品を紹介`,
  })
}
