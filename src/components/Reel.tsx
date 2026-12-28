'use client'

import { useRef } from 'react'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Link from 'next/link'

import Clip from '@/components/Clip'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export type Made = { href: string; title: string; line: string; clip: string; image: string }

/** What visitors played with. On a computer the row moves sideways with the scroll; on a phone it is swiped. */
export default function Reel({ title, text, items }: { title: string; text: string; items: Made[] }) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
        const row = root.current!.querySelector<HTMLElement>('.made-row')!
        const far = () => Math.max(0, row.scrollWidth - innerWidth)

        root.current!.dataset.move = ''
        gsap.to(row, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${far()}`, pin: '.made-pin', scrub: true, invalidateOnRefresh: true } })

        return () => void delete root.current?.dataset.move
      })
    },
    { scope: root }
  )

  return (
    <section ref={root} className='made'>
      <div className='made-pin'>
        <div className='made-row'>
          <div className='made-words'>
            <h2>{title}</h2>
            <p className='lead'>{text}</p>
            <Link className='link' href='/software#custom'>
              Tell us your idea
            </Link>
          </div>
          <ul>
          {items.map(m => (
            <li key={m.href}>
              <Link href={m.href}>
                <Clip src={m.clip} poster={m.image} alt={m.title} />
                <h3>{m.title}</h3>
                <p>{m.line}</p>
              </Link>
            </li>
          ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
