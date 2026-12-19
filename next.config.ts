import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 목록은 첫 화면에 합쳤다. 예전에 온 알림과 즐겨찾기는 첫 화면으로 보낸다.
  async redirects() {
    return [{ source: "/list", destination: "/", permanent: false }];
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
