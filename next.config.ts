import type { NextConfig } from 'next'

const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]

const config: NextConfig = {
  // Pictures are already sized for the web, so nothing is spent on image transforms.
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [{ source: '/builds', destination: '/software', permanent: true }]
  },
  async headers() {
    return ['/clips/:f*', '/photos/:f*', '/reels-media/:f*', '/screens/:f*', '/brand/:f*'].map(source => ({ source, headers: immutable }))
  }
}

export default config
