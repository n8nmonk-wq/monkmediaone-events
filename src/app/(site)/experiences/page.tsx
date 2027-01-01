import type { Metadata } from 'next'

import Icon from '@/components/Icon'
import Moving from '@/components/Moving'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Experiences', description: 'Games, photo booths, quizzes and a smooth welcome, made for your event by Monk Media One.' }

/** What guests can enjoy at any event, made to order. What we made for one event stands on that event's page. */
export default async function Experiences() {
  const { page } = await getContent()

  return (
    <div className='wrap does'>
      <h1>{page.softwareTitle}</h1>
      {page.software.map((t, i) => (
        <section key={t.id} className='split'>
          <div className='does-say'>
            <h2>{t.title}</h2>
            <p className='lead'>{t.line}</p>
            <ul>
              {t.parts.map(p => (
                <li key={p.id}>
                  <Icon name={p.id} />
                  {p.title}
                </li>
              ))}
            </ul>
          </div>
          <Moving id={t.id} eager={i === 0} />
        </section>
      ))}
    </div>
  )
}
