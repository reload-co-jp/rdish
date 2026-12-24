import { buildOgImage } from "../../../lib/og"
import { localFoodDishCount } from "../../../lib/prefectures"

export const dynamic = "force-static"
export const contentType = "image/png"

export function GET() {
  return buildOgImage({
    title: "47都道府県の郷土料理",
    titleSize: 72,
    badge: `${localFoodDishCount}品の郷土料理・名物`,
  })
}
