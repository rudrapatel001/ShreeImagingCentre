import type { MetadataRoute } from "next";
import { CLINIC_CONFIG } from "@/lib/clinic-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = CLINIC_CONFIG.siteUrl;
  const now = new Date();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/services/ultrasound-sonography`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services/digital-xray`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}