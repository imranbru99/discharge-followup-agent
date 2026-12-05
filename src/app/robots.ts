import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/dashboard",
        "/discharges",
        "/items",
        "/notes",
        "/progress",
        "/questions",
        "/follow-ups",
        "/pharmacy-pickup",
        "/export",
        "/settings",
        "/profile",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
