import { readFileSync } from "fs"
import { ImageResponse } from "next/og"
import path from "path"
import type { ReactElement } from "react"
import sharp from "sharp"

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

const loadFont = (file: string) =>
  readFileSync(path.join(process.cwd(), "assets/fonts", file))

// フォントを渡さないと画像1枚ごとに Google Fonts へ取りに行くため、同梱のものを使う。
// 解析結果が使い回されるよう、配列は毎回作らず同じものを渡す
const ogFonts = [
  {
    name: "Noto Sans JP",
    data: loadFont("NotoSansJP-Regular.subset.ttf"),
    weight: 400 as const,
  },
  {
    name: "Noto Sans JP",
    data: loadFont("NotoSansJP-Bold.subset.ttf"),
    weight: 700 as const,
  },
]

/** OG画像を描画し、減色して軽いPNGにする */
export async function renderOgImage(element: ReactElement): Promise<Response> {
  const image = new ImageResponse(element, { ...ogSize, fonts: ogFonts })
  const png = await sharp(Buffer.from(await image.arrayBuffer()))
    .png({ palette: true, colours: 64, effort: 1 })
    .toBuffer()
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": ogContentType },
  })
}

// 左右の余白を除いた、タイトルを1行で置ける幅
const TITLE_MAX_WIDTH = 1080

export function normalizeOgText(text: string) {
  return text.replaceAll("℃", "°C")
}

type OgImageOptions = {
  title: string | string[]
  titleSize?: number
  subtitle?: string
  badge?: string
}

export function buildOgImage({
  title,
  titleSize = 64,
  subtitle,
  badge,
}: OgImageOptions) {
  const titleLines = (Array.isArray(title) ? title : [title]).map(
    normalizeOgText
  )
  // 長い料理名が画像の外にはみ出さないように縮める
  const longestLine = Math.max(...titleLines.map((line) => line.length))
  const fittedTitleSize = Math.min(
    titleSize,
    Math.floor(TITLE_MAX_WIDTH / longestLine)
  )
  const normalizedSubtitle = subtitle ? normalizeOgText(subtitle) : undefined
  const normalizedBadge = badge ? normalizeOgText(badge) : undefined

  return renderOgImage(
    <div
      style={{
        background: "#fffdf8",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        fontFamily: "sans-serif",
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
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#a89080",
            marginBottom: 16,
          }}
        >
          RDish — 料理図鑑
        </div>
        {titleLines.map((line, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              fontSize: fittedTitleSize,
              fontWeight: 800,
              color: "#2d1f0e",
              marginBottom: i === titleLines.length - 1 ? 24 : 16,
            }}
          >
            {line}
          </div>
        ))}
        {normalizedBadge && (
          <div
            style={{
              display: "flex",
              background: "#f0e6d6",
              border: "2px solid #e8ddd0",
              borderRadius: 12,
              padding: "12px 32px",
              fontSize: 32,
              color: "#7a4f2a",
            }}
          >
            {normalizedBadge}
          </div>
        )}
        {normalizedSubtitle && (
          <div style={{ display: "flex", fontSize: 28, color: "#7a6655" }}>
            {normalizedSubtitle}
          </div>
        )}
      </div>
    </div>
  )
}
