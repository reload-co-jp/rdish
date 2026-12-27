import {
  comparisonThemeBySlug,
  comparisonThemes,
} from "../../../../../lib/featuredComparisons"
import { buildOgImage } from "../../../../../lib/og"

export const dynamic = "force-static"
export const contentType = "image/png"

export function generateStaticParams() {
  return comparisonThemes.map(({ slug }) => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const theme = comparisonThemeBySlug(slug)
  if (!theme) return new Response("Not found", { status: 404 })
  return buildOgImage({
    title: [theme.title, "の違い"],
    titleSize: theme.title.length > 10 ? 48 : 64,
    badge: "違いを比較",
  })
}
