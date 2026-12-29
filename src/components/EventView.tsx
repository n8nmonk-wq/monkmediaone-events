import Link from 'next/link'

import Stage from '@/components/Stage'
import type { EventItem } from '@/lib/types'

/** One event, with the logos of all of them on top to change between. */
export default function EventView({ event: e, all }: { event: EventItem; all: EventItem[] }) {
  return (
    <article>
      <header className='wrap event-head'>
        <h1 className='sr'>{e.title}</h1>
        <nav aria-label='Events'>
          {all.map(o => (
            <Link key={o.id} href={`/events/${o.id}`} scroll={false} aria-current={o.id === e.id ? 'page' : undefined}>
              {o.logo ? <img src={o.logo} alt={o.title} /> : o.title}
            </Link>
          ))}
        </nav>
        <p>
          {e.place}
          <br />
          {e.dates}
        </p>
      </header>
      <Stage key={e.id} items={e.activities} />
      <p className='wrap note host'>
        <Link className='link' href={`/gallery#${e.id}`}>
          Photos from the event
        </Link>
        {e.host && <span>Hosted by {e.host}</span>}
      </p>
    </article>
  )
}
