import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 관리자 화면은 로그인 후 브라우저에서만 그리므로 Cache Components 를 쓰지 않는다.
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
