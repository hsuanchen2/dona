import type { NextConfig } from "next";
// 不應該把strict mode關掉，這樣會讓你的應用程式更難以debug
const nextConfig: NextConfig = {
  /* config options here */
  // reactStrictMode: false,
  output: "standalone",
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
