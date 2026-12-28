import type { Metadata } from 'next'
import Link from 'next/link'

import Gallery from '@/components/Gallery'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Gallery', description: 'Photos from the events Monk Media One has worked on, event by event.' }

export default async function GalleryPage() {
  const { events, page } = await getContent()
  const shown = events
    .map(e => ({ e, photos: [...e.covers, ...e.gallery].filter((p, i, all) => p.src && all.findIndex(q => q.src === p.src) === i) }))
    .filter(x => x.photos.length > 0)

  return (
    <>
      <header className='wrap top page-head'>
        <h1>{page.galleryTitle}</h1>
        {shown.length > 1 && (
          <nav className='jump' aria-label='Events in the gallery'>
            {shown.map(({ e, photos }) => (
              <a key={e.id} href={`#${e.id}`}>
                <strong>{e.title}</strong>
                <span>{photos.length} photos</span>
              </a>
            ))}
          </nav>
        )}
      </header>
      {shown.map(({ e, photos }) => (
        <section key={e.id} id={e.id} className='wrap album'>
          <header>
            <h2>{e.title}</h2>
            <p>{[e.place, e.dates].filter(Boolean).join(', ')}</p>
            {e.activities.length > 0 && (
              <Link className='link' href={`/events/${e.id}`}>
                What we made for it
              </Link>
            )}
          </header>
          <Gallery photos={photos} className='wall' />
        </section>
      ))}
    </>
  )
}
