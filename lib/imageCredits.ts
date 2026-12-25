import imageCreditsData from "../data/image-credits.json"
import type { DishItem } from "../types/dish"
import type { ImageCredit } from "../types/imageCredit"

const credits = imageCreditsData as Record<string, ImageCredit>

// position は料理ページでの写真の並び順（1始まり）。記録のない写真は含めない
export const imageCreditsForDish = (
  dish: DishItem
): (ImageCredit & { path: string; position: number })[] =>
  (dish.images ?? []).flatMap((path, i) =>
    credits[path] ? [{ ...credits[path], path, position: i + 1 }] : []
  )
