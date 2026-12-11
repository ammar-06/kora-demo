import type { NextConfig } from "next";

// Static export: every page is plain HTML, CSS and JS served from Vercel's CDN.
// Cache Components and Partial Prefetching are not supported with static export.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
