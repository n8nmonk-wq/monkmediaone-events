import type { Metadata } from 'next'

import Report from '@/components/Report'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Software', description: 'Sign-up, entry, guest experiences and reports for events, made by Monk Media One.' }

export default async function Software() {
  const { page } = await getContent()

  return (
    <>
      <Report title={page.softwareTitle} text={page.softwareText} items={page.software} />
      <div className='wrap holds'>
        {page.software
          .filter(t => t.parts.length > 0)
          .map(t => (
            <section key={t.id} className='split'>
              <h2>{t.title}</h2>
              <ul>
                {t.parts.map(p => (
                  <li key={p.id}>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  )
}
