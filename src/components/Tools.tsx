'use client'

import { useEffect, useRef, useState } from 'react'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import type { Tool } from '@/lib/types'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** The software, one job after another, with a list beside it that keeps the reader's place. */
export default function Tools({ tools }: { tools: Tool[] }) {
  const root = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(tools[0]?.id)

  useEffect(() => {
    const all = [...root.current!.querySelectorAll('article')]
    // The current job is the last one that has passed the middle of the screen.
    const seen = new IntersectionObserver(() => setAt((all.findLast(a => a.getBoundingClientRect().top < innerHeight / 2) ?? all[0])?.id), { rootMargin: '0px 0px -50%' })

    all.forEach(a => seen.observe(a))

    return () => seen.disconnect()
  }, [tools])

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // Each picture opens like a shutter, and drifts a little inside its frame.
        gsap.utils.toArray<HTMLElement>('.tool-pic').forEach(p => {
          gsap.from(p, { clipPath: 'inset(14% 7% 14% 7% round 2.5rem)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 96%', end: 'top 35%', scrub: true } })
          gsap.fromTo(p.firstElementChild, { scale: 1.12, yPercent: -3 }, { scale: 1.02, yPercent: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })
    },
    { scope: root, dependencies: [tools.length] }
  )

  return (
    <div ref={root} className='wrap tools-page'>
      <nav className='tool-nav' aria-label='On this page'>
        {tools.map(t => (
          <a key={t.id} href={`#${t.id}`} aria-current={t.id === at ? 'true' : undefined}>
            {t.title}
          </a>
        ))}
      </nav>
      <div>
        {tools.map(t => (
          <article key={t.id} id={t.id} className='tool' data-tall={t.tall || undefined}>
            <div className='tool-pic'>
              <img src={t.image} alt={t.alt} loading={t === tools[0] ? undefined : 'lazy'} />
            </div>
            <div className='tool-text'>
              <div>
                <h2>{t.title}</h2>
                <p className='tool-line'>{t.line}</p>
              </div>
              <div>
                <p>{t.text}</p>
                <ul>
                {t.points.split('\n').filter(Boolean).map(p => (
                  <li key={p}>{p}</li>
                ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
