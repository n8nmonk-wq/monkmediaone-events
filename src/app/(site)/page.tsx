import Link from 'next/link'

import Story from '@/components/Story'
import { getContent } from '@/lib/store'

export default async function Home() {
  const { page, events } = await getContent()

  return (
    <>
      <Story chapters={page.chapters} />
      {events.length > 0 && (
        <section className='wrap cases'>
          <h2>{page.eventsTitle}</h2>
          <ul>
            {events.map(e => {
              const cover = [...e.covers, ...e.gallery].find(c => c.wide) ?? e.covers[0]

              return (
                <li key={e.id}>
                  <Link href={`/events/${e.id}`}>
                    <span className='case-pic'>{cover && <img src={cover.src} alt={cover.alt} loading='lazy' />}</span>
                    <h3>{e.title}</h3>
                    <p>
                      {e.place}, {e.dates}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}
