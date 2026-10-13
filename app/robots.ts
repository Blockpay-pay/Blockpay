import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://blockpayy.com"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/app/", "/login", "/register", "/account-created", "/connect-wallet"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
