import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Allow warnings but not errors during build
    ignoreDuringBuilds: false,
  },
  typescript: {
    // Check types during build
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
