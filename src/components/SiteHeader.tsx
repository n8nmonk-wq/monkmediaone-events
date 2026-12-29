'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import Icon from '@/components/Icon'

const links = [
  { href: '/events', label: 'Events' },
  { href: '/software', label: 'Software' },
  { href: '/gallery', label: 'Gallery' }
]

export default function SiteHeader() {
  const path = usePathname()
  const [openOn, setOpenOn] = useState<string | null>(null)
  // The menu belongs to the page it was opened on, so moving to another page closes it.
  const open = openOn === path
  const [away, setAway] = useState(false)

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)

    window.addEventListener('keydown', close)

    return () => window.removeEventListener('keydown', close)
  }, [open])

  // Reading down, the header steps aside for the page; the first move back up brings it in again. It stays through the opening of the home page.
  useEffect(() => {
    let last = scrollY
    const step = () => {
      const d = scrollY - last

      if (Math.abs(d) < 6) return
      const opening = document.querySelector<HTMLElement>('.open')

      setAway(d > 0 && scrollY > (opening ? opening.offsetHeight * 0.6 : innerHeight * 0.4))
      last = scrollY
    }

    addEventListener('scroll', step, { passive: true })

    return () => removeEventListener('scroll', step)
  }, [])

  const nav = (
    <>
      {links.map(l => (
        <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined}>
          {l.label}
        </Link>
      ))}
    </>
  )

  return (
    <header className='head' data-away={away && !open}>
      <div className='wrap head-row'>
        <Link href='/' className='brand' aria-label='Monk Media One Events, home'>
          <img src='/brand/monk-media-one-logo.webp' alt='' width={682} height={88} />
        </Link>
        <nav className='head-nav' aria-label='Main'>
          {nav}
        </nav>
        <Link className='btn head-cta' href='/contact' aria-current={path === '/contact' ? 'page' : undefined}>
          Contact us
        </Link>
        <button className='menu-btn' aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls='menu' onClick={() => setOpenOn(open ? null : path)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      {open && (
        <nav id='menu' className='menu wrap' aria-label='Menu'>
          {nav}
          <Link href='/contact'>Contact us</Link>
        </nav>
      )}
    </header>
  )
}
