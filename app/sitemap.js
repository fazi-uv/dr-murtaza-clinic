export default function sitemap() {
  const base = "https://dr-murtaza-clinic.vercel.app";
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/booking`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/product`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/reviews`, changeFrequency: "weekly", priority: 0.8 },
  ];
}
