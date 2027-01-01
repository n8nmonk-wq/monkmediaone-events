import type { Metadata } from 'next'

import EventView from '@/components/EventView'
import { getShown } from '@/lib/store'

export const metadata: Metadata = { title: 'Events', description: 'Events by Monk Media One: what we made for guests, and photos from the day.' }

/** Opens on the event we made the most for. The others are one press away. */
export default async function Events() {
  const all = await getShown()
  const event = all[0]

  if (!event)
    return (
      <section className='wrap top'>
        <h1>Events</h1>
        <p className='lead'>Our first event will be here soon.</p>
      </section>
    )

  return <EventView event={event} all={all} />
}
