import { getMedia } from '@/lib/store'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const file = await getMedia((await params).id)

  if (!file) return new Response('Not found', { status: 404 })

  return new Response(new Uint8Array(file.body), {
    // The id never changes meaning, so the CDN keeps it and the database is asked once.
    headers: { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }
  })
}
