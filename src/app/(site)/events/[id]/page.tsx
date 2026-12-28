import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EventIndex } from '@/components/EventRows'
import Gallery from '@/components/Gallery'
import Scene from '@/components/Scene'
import Thread from '@/components/Thread'
import { getContent } from '@/lib/store'

type Props = { params: Promise<{ id: string }> }

export async function generateStaticParams() {
  return (await getContent()).events.filter(e => e.activities.length).map(e => ({ id: e.id }))
}

async function find(params: Props['params']) {
  const { id } = await params

  return (await getContent()).events.find(e => e.id === id && e.activities.length)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await find(params)

  return e ? { title: e.title, description: e.line, openGraph: { images: e.covers.slice(0, 1).map(c => c.src) } } : {}
}

export default async function EventPage({ params }: Props) {
  const e = await find(params)

  if (!e) notFound()

  return (
    <article>
      <header className='wrap top event-head'>
        <h1>{e.title}</h1>
        <p className='lead'>{e.line}</p>
      </header>
      <section className='wrap ran'>
        <h2>What we made for it</h2>
        <EventIndex event={e} />
      </section>
      <div className='wrap trio trio-tall'>
        {e.covers.slice(0, 3).map(c => (
          <img key={c.src} src={c.src} alt={c.alt} />
        ))}
      </div>
      <section className='wrap brief'>
        <p>{e.text}</p>
        <dl>
          <dt>Where</dt>
          <dd>{e.place}</dd>
          <dt>When</dt>
          <dd>{e.dates}</dd>
          {e.host && (
            <>
              <dt>Hosted by</dt>
              <dd>{e.host}</dd>
            </>
          )}
        </dl>
      </section>

      <Thread>
        {e.activities.map((a, i) => (
          <Scene key={a.id} id={a.id} item={a} tone={i % 3} flip={i % 2 === 1} />
        ))}
      </Thread>

      {e.gallery.length > 0 && (
        <section className='block'>
          <div className='wrap'>
            <h2>On the day</h2>
          </div>
          <Gallery photos={e.gallery.slice(0, 6)} />
          <div className='wrap'>
            <Link className='link' href={`/gallery#${e.id}`}>
              All photos from {e.title}
            </Link>
          </div>
        </section>
      )}
    </article>
  )
}
