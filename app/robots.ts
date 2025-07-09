import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/", // API 端點
          "/_next/", // Next.js 內部資源
          "/*.json$", // JSON 檔案
        ],
      },
    ],
    sitemap: "https://dona.tw/sitemap.xml",
  };
}
