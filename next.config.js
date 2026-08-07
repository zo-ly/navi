/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 自托管部署用：next build 产出自包含的 .next/standalone，Docker 镜像里
  // 不用带完整 node_modules。对 Vercel 部署无影响。
  output: 'standalone',
}

module.exports = nextConfig
