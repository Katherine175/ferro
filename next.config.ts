import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera una carpeta autosuficiente para el servidor (Docker)
  output: "standalone",
};

export default nextConfig;
