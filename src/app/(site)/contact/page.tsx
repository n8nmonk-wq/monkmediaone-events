import type { Metadata } from 'next'

import EnquiryForm from '@/components/EnquiryForm'
import Icon from '@/components/Icon'
import { GLYPHS } from '@/lib/glyphs'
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
          <a href={`tel:${page.phone.replace(/[^+\d]/g, '')}`}>
            <Icon name='phone' />
            {page.phone}
          </a>
          <a href={`mailto:${page.email}`}>
            <Icon name='mail' />
            {page.email}
          </a>
        </div>
        <address>
          <a className='round' aria-label='Open in Google Maps' title='Open in Google Maps' href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Monk Media One, ${page.address}`)}`}>
            <Icon name='maps' />
          </a>
          <p>{page.address}</p>
          <p>{page.hours}</p>
        </address>
      </section>
      {page.sites.length > 0 && (
        <section className='wrap block'>
          <h2>{page.sitesTitle}</h2>
          <ul className='sites'>
            {page.sites.map(s => (
              <li key={s.id}>
                <a href={s.url} aria-label={`${s.line}: ${s.title}`} title={s.title}>
                  <strong>{s.line}</strong>
                  <span>{s.text}</span>
                  <span className='round'>
                    <Icon name={s.id in GLYPHS ? s.id : 'out'} />
                  </span>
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
