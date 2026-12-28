import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'

import './globals.css'

const outfit = localFont({ src: './fonts/Outfit.ttf', variable: '--font-outfit', weight: '100 900', display: 'swap' })
const dmSans = localFont({ src: './fonts/DMSans.ttf', variable: '--font-dm', weight: '100 1000', display: 'swap' })

const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Monk Media One Events', template: '%s | Monk Media One Events' },
  description: 'Monk Media One organises events and builds the software behind them, from the first invitation to the final report.',
  openGraph: { siteName: 'Monk Media One Events', type: 'website', images: ['/brand/share.jpg'] },
  icons: { icon: '/brand/logo-512.png', apple: '/brand/apple-touch-icon.png' }
}

export const viewport: Viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en-IN' className={`${outfit.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
