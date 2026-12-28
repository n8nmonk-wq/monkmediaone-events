import Link from 'next/link'

import Hero from '@/components/Hero'
import Reel, { type Made } from '@/components/Reel'
import Services from '@/components/Services'
import { getContent } from '@/lib/store'

export default async function Home() {
  const { page, events } = await getContent()
  const seen = new Set<string>()
  // Whatever people played, filmed at a real event. The same game at two events is shown once.
  const made: Made[] = events
    .flatMap(e => e.activities.map(a => ({ e, a })))
    .flatMap(({ e, a }) => {
      const step = a.steps.find(s => s.clip) ?? a.steps.find(s => s.frame === 'photo' && s.image)

      if (!step || seen.has(a.title)) return []
      seen.add(a.title)

      return [{ href: `/events/${e.id}#${a.id}`, title: a.title, line: a.line, clip: step.clip, image: step.image }]
    })

  return (
    <>
      <Hero title={page.heroTitle} text={page.heroText} />
      <Services chapters={page.chapters} tools={page.software} />
      {made.length > 0 && <Reel title={page.gamesTitle} text={page.gamesText} items={made} />}
      {events.length > 0 && (
        <section className='wrap cases'>
          <h2>{page.eventsTitle}</h2>
          {events.map(e => {
            const wide = [...e.covers, ...e.gallery].find(c => c.wide) ?? e.covers[0]
            const small = e.covers.find(c => c !== wide)

            return (
              <article key={e.id} className='case'>
                <Link href={`/events/${e.id}`} className='case-pics' tabIndex={-1} aria-hidden='true'>
                  {wide && <img src={wide.src} alt='' loading='lazy' />}
                  {small && <img src={small.src} alt='' loading='lazy' />}
                </Link>
                <div className='case-words'>
                  <h3>
                    <Link href={`/events/${e.id}`}>{e.title}</Link>
                  </h3>
                  <p>
                    {e.place}
                    <br />
                    {e.dates}
                  </p>
                  <ul>
                    {e.activities.slice(0, 6).map(a => (
                      <li key={a.id}>
                        <Link href={`/events/${e.id}#${a.id}`}>{a.title}</Link>
                      </li>
                    ))}
                  </ul>
                  <Link className='link' href={`/events/${e.id}`}>
                    {e.activities.length > 6 ? `See all ${e.activities.length}` : 'See the event'}
                  </Link>
                </div>
              </article>
            )
          })}
        </section>
      )}
    </>
  )
}
