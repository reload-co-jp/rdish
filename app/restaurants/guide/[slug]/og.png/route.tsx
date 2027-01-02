import { buildOgImage } from "../../../../../lib/og"
import {
  restaurantGuideBySlug,
  restaurantGuides,
} from "../../../../../lib/restaurantGuides"

export const dynamic = "force-static"
export const contentType = "image/png"

export function generateStaticParams() {
  return restaurantGuides.map(({ slug }) => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const guide = restaurantGuideBySlug(slug)
  if (!guide) return new Response("Not found", { status: 404 })
  return buildOgImage({
    title: [guide.title, `のお店${guide.shops.length}選`],
    badge: "食べられるお店",
  })
}
