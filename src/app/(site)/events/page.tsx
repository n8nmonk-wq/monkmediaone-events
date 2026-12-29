import type { Metadata } from 'next'

import EventView from '@/components/EventView'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Events', description: 'Public events that used software made by Monk Media One.' }

/** Opens on the event we made the most for. The others are one press away. */
export default async function Events() {
  const all = (await getContent()).events.filter(e => e.activities.length)
  const event = all.toSorted((a, b) => b.activities.length - a.activities.length)[0]

  if (!event)
    return (
      <section className='wrap top'>
        <h1>Events</h1>
        <p className='lead'>Our first event will be here soon.</p>
      </section>
    )

  return <EventView event={event} all={all} />
}
