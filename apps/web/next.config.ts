import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps the browser on one domain, so the session cookie needs no CORS.
  async rewrites() {
    const apiUrl = process.env.API_URL;
    if (!apiUrl) throw new Error("API_URL is required");
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
