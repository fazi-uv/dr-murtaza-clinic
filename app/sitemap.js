export default function sitemap() {
  const base = "https://drmurtaza.ca";
  const lastModified = new Date("2026-12-24");
  return [
    { lastModified, url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { lastModified, url: `${base}/booking`, changeFrequency: "monthly", priority: 0.9 },
    { lastModified, url: `${base}/product`, changeFrequency: "monthly", priority: 0.8 },
    { lastModified, url: `${base}/reviews`, changeFrequency: "weekly", priority: 0.8 },
  ];
}
