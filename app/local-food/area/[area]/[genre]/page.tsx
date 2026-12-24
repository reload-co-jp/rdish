import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  LocalFoodGenrePageContent,
  genrePageMetadata,
} from "../../../../../components/features/LocalFoodGenrePageContent"
import {
  findGenrePage,
  localFoodGenrePages,
} from "../../../../../lib/localFoodPages"

export const dynamicParams = false

type Props = { params: Promise<{ area: string; genre: string }> }

export function generateStaticParams() {
  return localFoodGenrePages
    .filter((p) => p.scope === "area")
    .map((p) => ({ area: p.placeSlug, genre: p.genre.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area, genre } = await params
  const page = findGenrePage(area, genre)
  return page ? genrePageMetadata(page) : {}
}

export default async function Page({ params }: Props) {
  const { area, genre } = await params
  const page = findGenrePage(area, genre)
  if (!page) notFound()
  return <LocalFoodGenrePageContent page={page} />
}
