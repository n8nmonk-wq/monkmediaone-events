import type { Metadata } from 'next'

import Icon from '@/components/Icon'
import Moving from '@/components/Moving'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Software', description: 'Sign-up, entry, guest experiences and reports for events, made by Monk Media One.' }

export default async function Software() {
  const { page } = await getContent()

  return (
    <div className='wrap does'>
      <h1>{page.softwareTitle.replaceAll('-', '-\u2060')}</h1>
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
