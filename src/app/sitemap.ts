import type { MetadataRoute } from "next";

/** Only the studio's own pages are listed; concept and sample pages stay out of the sitemap. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const languages = { hu: "https://hrvtmotion.com/", en: "https://hrvtmotion.com/en" };
  return [
    { url: "https://hrvtmotion.com/", lastModified: now, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: "https://hrvtmotion.com/en", lastModified: now, changeFrequency: "monthly", priority: 0.9, alternates: { languages } },
    { url: "https://hrvtmotion.com/foto", lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];
}
