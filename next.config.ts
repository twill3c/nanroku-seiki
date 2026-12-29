import type { NextConfig } from "next";

// 静的エクスポート。サーバ関数を持たないので Cloudflare では静的なファイルだけを配る(SPEC N-01 / N-07)。
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
