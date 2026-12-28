import type { Metadata } from 'next'

import EventRows from '@/components/EventRows'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Events', description: 'Public events that ran on software made by Monk Media One.' }

export default async function Events() {
  const { events, page } = await getContent()

  return (
    <section className='wrap top'>
      <h1>{page.eventsTitle}</h1>
      {events.length === 0 && <p className='lead'>The first event story is being written.</p>}
      <EventRows events={events} />
    </section>
  )
}
