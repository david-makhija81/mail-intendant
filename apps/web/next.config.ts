import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow importing from workspace packages (packages/shared, etc.)
  transpilePackages: ["@mail-intendant/shared"],
};

export default nextConfig;
