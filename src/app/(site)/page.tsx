import Link from 'next/link'

import Opening from '@/components/Opening'
import { getContent } from '@/lib/store'

export default async function Home() {
  const { page, events } = await getContent()

  return (
    <>
      <Opening title={page.homeTitle} text={page.homeText} />
      {events.length > 0 && (
        <section className='wrap shown'>
          <h2>{page.eventsTitle}</h2>
          <ul>
            {events.map(e => (
              <li key={e.id}>
                <Link href={e.activities.length ? `/events/${e.id}` : '/events'}>
                  <h3>{e.logo ? <img src={e.logo} alt={e.title} loading='lazy' /> : e.title}</h3>
                  <p className='lead'>{e.line}</p>
                  <p>
                    {e.place}, {e.dates}
                  </p>
                  <span className='link'>See what we made</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
