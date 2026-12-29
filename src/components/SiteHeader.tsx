'use client'

import { useEffect, useRef, useState } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import Face from '@/components/Face'
import Icon from '@/components/Icon'
import type { Page } from '@/lib/types'

const links = [
  { href: '/events', label: 'Events' },
  { href: '/software', label: 'Software' },
  { href: '/gallery', label: 'Gallery' }
]

export default function SiteHeader({ page }: { page: Page }) {
  const path = usePathname()
  const nav = useRef<HTMLElement>(null)
  const [openOn, setOpenOn] = useState<string | null>(null)
  // The menu belongs to the page it was opened on, so moving to another page closes it.
  const open = openOn === path
  const [away, setAway] = useState(false)
  const [afloat, setAfloat] = useState(false)

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)

    window.addEventListener('keydown', close)

    return () => window.removeEventListener('keydown', close)
  }, [open])

  // Once the page moves, the bar draws together and floats. Reading down, it steps aside; the first move back up brings it in again. It stays through the opening of the home page.
  useEffect(() => {
    let last = scrollY
    const step = () => {
      const d = scrollY - last

      setAfloat(scrollY > 24)
      if (Math.abs(d) < 6) return
      const opening = document.querySelector<HTMLElement>('.open')

      setAway(d > 0 && scrollY > (opening ? opening.offsetHeight * 0.6 : innerHeight * 0.4))
      last = scrollY
    }

    step()
    addEventListener('scroll', step, { passive: true })

    return () => removeEventListener('scroll', step)
  }, [])

  /** Moves the soft light behind the links to one of them, or lets it rest */
  const light = (a: HTMLElement | null) => {
    const el = nav.current!

    el.dataset.lit = a ? 'true' : 'false'
    if (!a) return
    el.style.setProperty('--x', `${a.offsetLeft}px`)
    el.style.setProperty('--w', `${a.offsetWidth}px`)
  }

  return (
    <header className='head' data-away={away && !open} data-afloat={afloat} data-open={open}>
      <div className='head-bar'>
        <Link href='/' className='brand' aria-label='Monk Media One Events, home'>
          <img src='/brand/monk-media-one-logo.webp' alt='' width={682} height={88} />
        </Link>
        <nav
          ref={nav}
          className='head-nav'
          aria-label='Main'
          onPointerOver={e => e.pointerType === 'mouse' && light((e.target as HTMLElement).closest('a'))}
          onPointerLeave={() => light(null)}
          onFocus={e => light(e.target.closest('a'))}
          onBlur={() => light(null)}
        >
          {links.map(l => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link className='btn head-cta' href='/contact' aria-current={path === '/contact' ? 'page' : undefined}>
          <Face>Contact us</Face>
        </Link>
        <button className='menu-btn' aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls='menu' onClick={() => setOpenOn(open ? null : path)}>
          <span />
          <span />
        </button>
      </div>
      <nav id='menu' className='menu' aria-label='Menu' inert={!open} data-lenis-prevent>
        {links.map(l => (
          <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined} onClick={() => path === l.href && setOpenOn(null)}>
            <span>{l.label}</span>
            <Icon name='right' />
          </Link>
        ))}
        <Link className='btn' href='/contact' onClick={() => path === '/contact' && setOpenOn(null)}>
          <Face>Contact us</Face>
        </Link>
        <div>
          {(
            [
              ['whatsapp', 'WhatsApp', page.whatsapp && `https://wa.me/${page.whatsapp}`],
              ['mail', 'Email', page.email && `mailto:${page.email}`],
              ['instagram', 'Instagram', page.instagram],
              ['linkedin', 'LinkedIn', page.linkedin],
              ['youtube', 'YouTube', page.youtube]
            ] as const
          ).map(
            ([icon, name, href]) =>
              href && (
                <a key={icon} className='round' href={href} aria-label={name}>
                  <Icon name={icon} />
                </a>
              )
          )}
        </div>
      </nav>
    </header>
  )
}
