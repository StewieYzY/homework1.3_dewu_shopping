import path from "node:path";
import type { NextConfig } from "next";

const projectDir = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: {
    // 避免因上层目录存在 package-lock.json 被误判为 workspace root
    root: projectDir,
  },
  // 强制 webpack/PostCSS 从项目目录解析模块，避免 resolve 到 /Users/admin/Desktop/coding
  webpack: (config, { dir }) => {
    config.context = dir ?? projectDir;
    config.resolve = config.resolve ?? {};
    config.resolve.modules = [
      path.join(projectDir, "node_modules"),
      ...(Array.isArray(config.resolve.modules) ? config.resolve.modules : ["node_modules"]),
    ];
    return config;
  },
};

export default nextConfig;
