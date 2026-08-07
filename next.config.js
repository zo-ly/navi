/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 自托管部署用：next build 产出自包含的 .next/standalone，Docker 镜像里
  // 不用带完整 node_modules。Vercel 构建器与 standalone 的文件追踪路径冲突
  // （next-server.js.nft.json ENOENT），故在 Vercel 上禁用。
  output: process.env.VERCEL ? undefined : 'standalone',
}

module.exports = nextConfig
