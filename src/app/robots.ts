import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/my-courses",
        "/profile",
        "/api/",
        "/checkout",
        "/learn",
        "/messages",
        "/calendar",
      ],
    },
    sitemap: "https://www.sheegowacademy.com/sitemap.xml",
  };
}
