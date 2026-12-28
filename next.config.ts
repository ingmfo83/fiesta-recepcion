import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
 // cacheComponents: true,
 cacheComponents: false,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },

};

export default nextConfig;
