/** @type {import('next').NextConfig} */
const consoleOrigins = (
  process.env.ADMIN_CONSOLE_ORIGINS ||
  "https://commercia-admin-console.vercel.app http://localhost:3000 http://localhost:3001"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean)
  .join(" ");

const commonSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    dangerouslyAllowSVG: false,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/((?!preview).*)",
        headers: [
          ...commonSecurityHeaders,
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
      {
        source: "/preview/:path*",
        headers: [
          ...commonSecurityHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors 'self' ${consoleOrigins}`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;