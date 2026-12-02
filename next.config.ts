import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/veteran-support",
        destination: "/request-support",
        permanent: true,
      },
      {
        source: "/veteran-support-request",
        destination: "/request-support",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
