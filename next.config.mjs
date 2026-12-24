/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  images: { formats: ["image/webp"], minimumCacheTTL: 31536000 },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "dr-murtaza-clinic.vercel.app" }],
        destination: "https://drmurtaza.ca/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/favicon.svg" }];
  },
  async headers() {
    return [
      { source: "/api/intro", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy-Report-Only",
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; frame-src https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me",
          },
        ],
      },
    ];
  },
};
export default nextConfig;
