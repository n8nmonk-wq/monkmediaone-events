import type { Metadata } from 'next'

import Pins from '@/components/Pins'
import { eventPhotos } from '@/lib/photos'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Gallery', description: 'Photos and clips from the events Monk Media One has worked on.' }

export default async function GalleryPage() {
  const { events, page } = await getContent()
  // Events are mixed, each spread evenly over the page.
  const photos = events
    .flatMap(e => eventPhotos(e).map((p, i, all) => ({ p, at: (i + 0.5) / all.length })))
    .sort((a, b) => a.at - b.at)
    .map(x => x.p)

  return <Pins title={page.galleryTitle} albums={events.filter(e => eventPhotos(e).length).map(e => ({ id: e.id, title: e.title }))} photos={photos} />
}
