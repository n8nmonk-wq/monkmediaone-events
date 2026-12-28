import type { Metadata } from 'next'

import EnquiryForm from '@/components/EnquiryForm'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Contact', description: 'Tell Monk Media One about your event, or visit our creative, tech and portfolio websites.' }

export default async function Contact() {
  const { page } = await getContent()

  return (
    <>
      <section className='wrap top ask'>
        <h1>{page.contactTitle}</h1>
        <p className='lead'>{page.contactText}</p>
        <EnquiryForm whatsapp={page.whatsapp} needs={page.software.map(t => t.title)} />
      </section>
      {page.sites.length > 0 && (
        <section className='wrap block'>
          <h2>{page.sitesTitle}</h2>
          <ul className='sites'>
            {page.sites.map(s => (
              <li key={s.id}>
                <a href={s.url}>
                  <span className='site-pic'>
                    <img src={s.image} alt='' loading='lazy' />
                  </span>
                  <strong>{s.line}</strong>
                  <span>{s.text}</span>
                  <span className='link'>{s.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className='wrap block office'>
        <h2>Come and see us</h2>
        <address>
          <p>{page.address}</p>
          <p>{page.hours}</p>
          <a className='link' href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Monk Media One, ${page.address}`)}`}>
            Open in Maps
          </a>
        </address>
        <address>
          <p>
            <a className='link' href={`tel:${page.phone.replace(/[^+\d]/g, '')}`}>
              {page.phone}
            </a>
          </p>
          <p>
            <a className='link' href={`mailto:${page.email}`}>
              {page.email}
            </a>
          </p>
        </address>
      </section>
    </>
  )
}
