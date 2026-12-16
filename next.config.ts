import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  env: {
    NEXT_PUBLIC_ACCOUNTS_READY: String(
      Boolean(process.env.SESSION_SECRET && process.env.DATABASE_URL),
    ),
  },
  devIndicators: false,
  async redirects() {
    return [
      ["/blogs", "/blog"],
      ["/about", "/about-us"],
      ["/roadmaps", "/roadmap"],
      ["/labs/jobs", "/jobs"],
      ["/labs/jobs/:id", "/jobs/:id"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["node:sqlite"],
  webpack: (config, { isServer }) => {
    if (isServer) {
      const prev = Array.isArray(config.externals)
        ? config.externals
        : config.externals
          ? [config.externals]
          : [];
      config.externals = [...prev, "node:sqlite"];
    }
    return config;
  },
};

export default nextConfig;
