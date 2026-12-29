import Link from 'next/link'

import Heading from '@/components/Heading'
import Icon from '@/components/Icon'
import Moving from '@/components/Moving'
import Opening from '@/components/Opening'
import { getContent } from '@/lib/store'

export default async function Home() {
  const { page, events } = await getContent()

  return (
    <>
      <Opening title={page.homeTitle} strike={page.homeStrike} instead={page.homeInstead} text={page.homeText} />
      {events.length > 0 && (
        <section className='wrap block'>
          <Heading text={page.eventsTitle} move='rise' />
          <div className='shown'>
            {events.map(e => (
              <Link key={e.id} href={`/events/${e.id}`}>
                <Moving id={e.id} />
                <div>
                  <h3>{e.logo ? <img src={e.logo} alt={e.title} loading='lazy' /> : e.title}</h3>
                  <p className='note'>
                    {e.place}
                    <br />
                    {e.dates}
                  </p>
                  <span className='round'>
                    <Icon name='right' />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {page.steps.length > 0 && (
        <section className='wrap block'>
          <Heading text={page.stepsTitle} move='read' />
          <ol className='steps'>
            {page.steps.map(s => (
              <li key={s.id}>
                <Moving id={s.id} />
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
