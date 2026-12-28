import Link from 'next/link'

import type { EventItem } from '@/lib/types'

/** Events in order, each with its pictures and everything of ours that ran there. One without a story yet is only named. */
export default function EventRows({ events }: { events: EventItem[] }) {
  return (
    <ul className='events'>
      {events.map(e => {
        const href = `/events/${e.id}`
        const pics = e.covers.slice(0, 3).map(c => <img key={c.src} src={c.src} alt={c.alt} loading='lazy' />)

        return (
          <li key={e.id}>
            <h3>{e.activities.length ? <Link href={href}>{e.title}</Link> : e.title}</h3>
            <div className='event-about'>
              <p>{[e.place, e.dates].filter(Boolean).join(', ')}</p>
              <p>{e.line}</p>
            </div>
            {pics.length > 0 && (
              <Link className='event-pics' href={href} tabIndex={-1} aria-hidden='true'>
                {pics}
              </Link>
            )}
            <EventIndex event={e} />
            {e.activities.length > 0 && (
              <Link className='link' href={href}>
                Open {e.title}
              </Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Everything of ours that ran at an event, by name, under the part of the day it belonged to. */
export function EventIndex({ event }: { event: EventItem }) {
  const parts = [...new Set(event.activities.map(a => a.part))]

  if (!parts.length) return null

  return (
    <div className='event-index' data-parts={parts.length}>
      {parts.map(p => (
        <div key={p}>
          {p && <h3>{p}</h3>}
          <ul>
            {event.activities
              .filter(a => a.part === p)
              .map(a => (
                <li key={a.id}>
                  <Link href={`/events/${event.id}#${a.id}`}>
                    <strong>{a.title}</strong>
                    <span>{a.line}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
