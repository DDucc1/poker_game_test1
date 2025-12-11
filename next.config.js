/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Docker 환경에서 호스트 바인딩
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  // Netlify 호환성
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;

