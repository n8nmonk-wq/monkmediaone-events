import Link from 'next/link'

import Icon from '@/components/Icon'
import Opening from '@/components/Opening'
import { getContent } from '@/lib/store'

export default async function Home() {
  const { page, events } = await getContent()

  return (
    <>
      <Opening title={page.homeTitle} text={page.homeText} />
      {events.length > 0 && (
        <section className='wrap block'>
          <h2>{page.eventsTitle}</h2>
          {events.map(e => (
            <article key={e.id} className='split shown'>
              <header>
                <h3>{e.logo ? <img src={e.logo} alt={e.title} loading='lazy' /> : e.title}</h3>
                <p>
                  {e.place}
                  <br />
                  {e.dates}
                </p>
              </header>
              <div>
                <p className='shown-line'>{e.line}</p>
                {e.activities.length > 0 && (
                  <>
                    <ul className='shown-names'>
                      {e.activities.map(a => (
                        <li key={a.id}>
                          <Link href={`/events/${e.id}#${a.id}`}>{a.title}</Link>
                        </li>
                      ))}
                    </ul>
                    <Link className='link' href={`/events/${e.id}`}>
                      See the whole event
                      <Icon name='right' />
                    </Link>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
      {page.steps.length > 0 && (
        <section className='wrap block'>
          <h2>{page.stepsTitle}</h2>
          <ol className='steps'>
            {page.steps.map(s => (
              <li key={s.id}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  )
}
