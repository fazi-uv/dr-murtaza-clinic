/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  images: { formats: ["image/webp"], minimumCacheTTL: 31536000 },
  async headers() {
    return [
      { source: "/api/intro", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};
export default nextConfig;
