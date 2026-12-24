import { allDishes } from "../../../../lib/dishes"
import { normalizeOgText, renderOgImage } from "../../../../lib/og"
import { shortDishName } from "../../../../lib/prefectures"

export const dynamic = "force-static"
export const contentType = "image/png"

export function generateStaticParams() {
  // 写真のある料理は写真をそのままOG画像に使うので、写真のない料理だけ作る
  return allDishes.filter((d) => !d.images?.length).map((d) => ({ id: d.id }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const dish = allDishes.find((d) => d.id === id)
  if (!dish) return new Response("Not found", { status: 404 })

  const name = normalizeOgText(shortDishName(dish.name))
  const nameSize = name.length > 26 ? 48 : name.length > 13 ? 64 : 80
  const rawSummary =
    dish.summary.length > 60 ? dish.summary.slice(0, 60) + "…" : dish.summary
  const summary = normalizeOgText(rawSummary)

  return renderOgImage(
    <div
      style={{
        background: "#fffdf8",
        width: "100%",
        height: "100%",
        display: "flex",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
        }}
      >
        <div style={{ display: "flex", background: "#b45309", height: 8 }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            padding: "0 80px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 24,
              color: "#a89080",
              marginBottom: 16,
            }}
          >
            RDish — 料理図鑑
          </div>
          <div
            style={{
              display: "flex",
              fontSize: nameSize,
              fontWeight: 800,
              color: "#2d1f0e",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            {name}
          </div>
          {dish.kana && (
            <div
              style={{
                display: "flex",
                fontSize: 28,
                color: "#a89080",
                marginBottom: 20,
              }}
            >
              {dish.kana}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "#7a6655",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            {summary}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            padding: "0 40px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              background: "#f0e6d6",
              border: "2px solid #e8ddd0",
              borderRadius: 8,
              padding: "6px 20px",
              fontSize: 22,
              color: "#7a4f2a",
            }}
          >
            {dish.category}
          </div>
        </div>
      </div>
    </div>
  )
}
