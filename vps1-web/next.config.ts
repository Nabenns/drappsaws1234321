import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Semua CDN dari 6 platform DramaBoss
    remotePatterns: [
      { protocol: 'https', hostname: '**.dramaboxdb.com' },
      { protocol: 'https', hostname: '**.netshort.com' },
      { protocol: 'https', hostname: '**.mydramawave.com' },
      { protocol: 'https', hostname: '**.wolftv.online' },
      { protocol: 'https', hostname: '**.vividshort.com' },
      { protocol: 'https', hostname: '**.cloudflarestream.com' },
      { protocol: 'https', hostname: '**.farsunpteltd.com' },
      // fallback wildcard
      { protocol: 'https', hostname: '**' },
    ],
  },
  // Supress dynamic server usage warning di development
  experimental: {},
}

export default nextConfig
