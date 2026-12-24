export const dynamic = "force-static"

import type { MetadataRoute } from "next"

const LINK_PREVIEW_BOTS = [
  "Twitterbot",
  "facebookexternalhit",
  "Slackbot-LinkExpanding",
  "LinkedInBot",
  "Discordbot",
]

export default function robots(): MetadataRoute.Robots {
  const publicRules = {
    allow: "/",
    disallow: [
      "/favorites/",
      "/search/",
      "/*opengraph-image*",
      "/*/og.png",
      "/*twitter-image*",
    ],
  }

  return {
    rules: [
      {
        userAgent: "*",
        ...publicRules,
      },
      // SNSのリンクカードはOG画像を取得できないと表示されないので許可する
      { userAgent: LINK_PREVIEW_BOTS, allow: "/" },
      { userAgent: "Googlebot", ...publicRules },
      { userAgent: "Google-Extended", ...publicRules },
      { userAgent: "GPTBot", ...publicRules },
      { userAgent: "OAI-SearchBot", ...publicRules },
      { userAgent: "ChatGPT-User", ...publicRules },
      { userAgent: "PerplexityBot", ...publicRules },
      { userAgent: "ClaudeBot", ...publicRules },
      { userAgent: "Claude-SearchBot", ...publicRules },
    ],
    sitemap: "https://rdish.reload.co.jp/sitemap.xml",
  }
}
