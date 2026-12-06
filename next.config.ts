import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  experimental: { cpus: 1 },
  devIndicators: false,
  turbopack: {
    root: process.cwd(),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};
export default nextConfig;
