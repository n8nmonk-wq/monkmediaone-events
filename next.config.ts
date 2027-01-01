import type { NextConfig } from 'next'

const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]

const config: NextConfig = {
  // Pictures are already sized for the web, so nothing is spent on image transforms.
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [
      { source: '/gallery', destination: '/events', permanent: true },
      { source: '/software', destination: '/experiences', permanent: true },
      { source: '/builds', destination: '/experiences', permanent: true }
    ]
  },
  async headers() {
    return ['/clips/:f*', '/photos/:f*', '/reels-media/:f*', '/brand/:f*'].map(source => ({ source, headers: immutable }))
  }
}

export default config
