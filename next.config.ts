import type { NextConfig } from "next";
import path from "node:path";
import { config } from "./src/lib/config";

const relativeIndex = path.relative(process.cwd(), config.indexDir).replaceAll("\\", "/");
if (relativeIndex.startsWith("..") || path.isAbsolute(relativeIndex)) {
  throw new Error("INDEX_DIR must be inside Portfolio RAG for a deployable build.");
}
const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": [`./${relativeIndex}/**/*`] },
  outputFileTracingExcludes: { "/*": ["./review/**/*", "./.local/**/*", "./.env", "./.env.*", "./knowledge/**/*", "./tests/**/*", "./eval/**/*"] },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
};
export default nextConfig;
