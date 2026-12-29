import type { MetadataRoute } from "next";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://193.242.208.208:8510";
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/wholesale`, lastModified: new Date(), priority: 0.85 },
    { url: `${baseUrl}/affiliate`, lastModified: new Date(), priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), priority: 0.8 },
  ];

  try {
    const [prodRes, brandRes] = await Promise.all([
      query<{ slug: string; updated_at: Date }>(
        `SELECT slug, updated_at FROM products WHERE is_active = TRUE ORDER BY id DESC LIMIT 1000`
      ),
      query<{ slug: string }>(
        `SELECT slug FROM brands ORDER BY sort_order ASC, id ASC LIMIT 200`
      ).catch(() => ({ rows: [] as Array<{ slug: string }> })),
    ]);
    return [
      ...staticPages,
      ...brandRes.rows.map((b) => ({
        url: `${baseUrl}/brand/${b.slug}`,
        lastModified: new Date(),
        priority: 0.8,
      })),
      ...prodRes.rows.map((p) => ({
        url: `${baseUrl}/product/${p.slug}`,
        lastModified: p.updated_at || new Date(),
        priority: 0.85,
      })),
    ];
  } catch {
    return staticPages;
  }
}
