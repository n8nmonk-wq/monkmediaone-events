'use client'

import { useRef } from 'react'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import Face from '@/components/Face'
import Heading from '@/components/Heading'
import Icon from '@/components/Icon'
import { GLYPHS } from '@/lib/glyphs'
import type { Page } from '@/lib/types'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function SiteFooter({ page }: { page: Page }) {
  const root = useRef<HTMLElement>(null)
  const path = usePathname()
  const wa = `https://wa.me/${page.whatsapp}?text=${encodeURIComponent('Hi, we are organising an event.')}`

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const when = { trigger: '.foot-word', start: 'top bottom', end: 'bottom bottom', scrub: 0.4 }

        gsap.from('.foot-word text', { yPercent: 45, stagger: 0.08, ease: 'power2.out', scrollTrigger: when })
        gsap.from('.foot-word line', { strokeDashoffset: 1, stagger: 0.12, ease: 'power2.out', scrollTrigger: when })
      })
    },
    { scope: root }
  )

  return (
    <footer ref={root} className='foot'>
      <div className='wrap foot-top'>
        {/* The contact page has already asked. */}
        {path !== '/contact' && (
          <>
            <Heading text={page.contactTitle} move='swell' />
            <Link className='btn' href='/contact'>
              <Face>Contact us</Face>
            </Link>
          </>
        )}
        <nav aria-label='Contact and social'>
          {(
            [
              ['whatsapp', 'WhatsApp', wa],
              ['mail', 'Email', `mailto:${page.email}`],
              ['instagram', 'Instagram', page.instagram],
              ['linkedin', 'LinkedIn', page.linkedin],
              ['youtube', 'YouTube', page.youtube]
            ] as const
          ).map(
            ([icon, name, href]) =>
              href && (
                <a key={icon} className='round' href={href} aria-label={name} title={name}>
                  <Icon name={icon} />
                </a>
              )
          )}
        </nav>
      </div>
      <nav className='wrap foot-end' aria-label='Footer'>
        <Link href='/events'>Events</Link>
        <Link href='/software'>Software</Link>
        <Link href='/gallery'>Gallery</Link>
        {page.sites.map(s => (
          <a key={s.id} href={s.url}>
            <Icon name={s.id in GLYPHS ? s.id : 'out'} />
            {s.title}
          </a>
        ))}
        <a href='https://academy.monkmediaone.tech'>
          <Icon name='academy' />
          Academy
        </a>
      </nav>
      {/* The logo, as large as the page: three bars, then the name. */}
      <svg className='foot-word' viewBox='0 188 1440 112' aria-hidden='true'>
        <g>
          <text x='227' y='290' textLength='400'>
            MONK
          </text>
          <text x='668' y='290' textLength='430'>
            MEDIA
          </text>
          <text x='1138' y='290' textLength='288'>
            ONE
          </text>
        </g>
        <line pathLength='1' x1='21' y1='288' x2='108' y2='198' stroke='#ffc24f' />
        <line pathLength='1' x1='62' y1='288' x2='149' y2='198' stroke='#5572f9' />
        <line pathLength='1' x1='101' y1='288' x2='188' y2='198' stroke='#fd605f' />
      </svg>
    </footer>
  )
}
