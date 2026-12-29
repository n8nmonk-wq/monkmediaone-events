import Link from 'next/link'

import EventStory from '@/components/EventStory'
import Icon from '@/components/Icon'
import type { EventItem } from '@/lib/types'

/** One event, with the logos of all of them on top to change between. */
export default function EventView({ event: e, all }: { event: EventItem; all: EventItem[] }) {
  return (
    <article>
      <header className='wrap event-head'>
        <nav aria-label='Events'>
          {all.map(o => (
            <Link key={o.id} href={`/events/${o.id}`} scroll={false} aria-current={o.id === e.id ? 'page' : undefined}>
              {o.logo ? <img src={o.logo} alt={o.title} /> : o.title}
            </Link>
          ))}
        </nav>
        <div className='split'>
          <p>
            {e.place}
            <br />
            {e.dates}
          </p>
          <div>
            <h1>
              <span className='sr'>{e.title}. </span>
              {e.line}
            </h1>
            {e.host && <p className='note'>Hosted by {e.host}</p>}
          </div>
        </div>
      </header>
      <EventStory key={e.id} items={e.activities} />
      <div className='wrap split'>
        <Link className='link more' href={`/gallery#${e.id}`}>
          See photos from the event
          <Icon name='right' />
        </Link>
      </div>
    </article>
  )
}
