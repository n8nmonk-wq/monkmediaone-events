import type { Metadata } from 'next'

import EnquiryForm from '@/components/EnquiryForm'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Contact', description: 'Tell Monk Media One about your event, or visit our creative, tech and portfolio websites.' }

export default async function Contact() {
  const { page } = await getContent()

  return (
    <>
      <EnquiryForm title={page.contactTitle} whatsapp={page.whatsapp} />
      <section className='wrap block direct'>
        <div className='direct-ways'>
          {page.contactText && <p className='lead'>{page.contactText}</p>}
          <a href={`tel:${page.phone.replace(/[^+\d]/g, '')}`}>{page.phone}</a>
          <a href={`mailto:${page.email}`}>{page.email}</a>
        </div>
        <address>
          <p>{page.address}</p>
          <p>{page.hours}</p>
          <a className='link' href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Monk Media One, ${page.address}`)}`}>
            Open in Maps
          </a>
        </address>
      </section>
      {page.sites.length > 0 && (
        <section className='wrap block'>
          <h2>{page.sitesTitle}</h2>
          <ul className='sites'>
            {page.sites.map(s => (
              <li key={s.id}>
                <a href={s.url}>
                  <strong>{s.line}</strong>
                  <span>{s.text}</span>
                  <span className='link'>{s.title}</span>
                  <img src={s.image} alt='' loading='lazy' />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
