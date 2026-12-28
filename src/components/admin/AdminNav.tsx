'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { logout } from '@/lib/auth-actions'
import { sections } from '@/lib/fields'

export default function AdminNav({ who }: { who: string }) {
  const path = usePathname()

  return (
    <aside>
      <img src='/brand/monk-media-one-logo.webp' alt='Monk Media One' width={682} height={88} />
      <nav aria-label='Admin'>
        <Link href='/admin/enquiries' aria-current={path === '/admin/enquiries' ? 'page' : undefined}>
          Enquiries
        </Link>
        {Object.entries(sections).map(([key, s]) => (
          <Link key={key} href={`/admin/${key}`} aria-current={path === `/admin/${key}` ? 'page' : undefined}>
            {s.label}
          </Link>
        ))}
      </nav>
      <div className='who'>
        <a href='/' target='_blank' rel='noreferrer'>
          Open the website
        </a>
        <span>{who}</span>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </div>
    </aside>
  )
}
