import Link from 'next/link'

import EventStory from '@/components/EventStory'
import Heading from '@/components/Heading'
import Icon from '@/components/Icon'
import Pins from '@/components/Pins'
import { eventPhotos } from '@/lib/photos'
import type { EventItem } from '@/lib/types'

/** One event: whose it is, what we made for it, and its photos. The logos of all events are on top; pressing one opens it. */
export default function EventView({ event: e, all }: { event: EventItem; all: EventItem[] }) {
  const photos = eventPhotos(e)

  return (
    <article>
      <header className='wrap event-head'>
        <nav aria-label='Events'>
          {all.map(o => (
            <Link key={o.id} href={`/events/${o.id}`} scroll={false} aria-current={o.id === e.id ? 'page' : undefined}>
              {o.logo ? <img src={o.logo} alt={o.title} /> : <b>{o.title}</b>}
              <span>
                {o.place}
                <br />
                {o.dates}
              </span>
              <Icon name='right' />
            </Link>
          ))}
        </nav>
        <h1>
          <span className='sr'>{e.title}. </span>
          {e.line}
        </h1>
      </header>
      <EventStory key={e.id} items={e.activities} />
      {photos.length > 0 && (
        <section className='wrap block' id='gallery'>
          <Heading text={`Photos from ${e.title}`} move='focus' />
          <Pins key={e.id} photos={photos} />
        </section>
      )}
      {e.host && <p className='wrap note event-host'>Hosted by {e.host}</p>}
    </article>
  )
}
