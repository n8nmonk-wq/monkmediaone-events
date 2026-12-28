'use client'

import { useRef, useState } from 'react'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Clip from '@/components/Clip'
import type { Activity } from '@/lib/types'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** One product: what it is, why it is there, and how it works. The page holds still while the steps change the screen. */
export default function Scene({ item, flip, id, tone }: { item: Activity; flip?: boolean; id?: string; tone: number }) {
  const root = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  const steps = item.steps.filter(s => s.image || s.clip)
  const n = steps.length

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: s => setAt(Math.min(n - 1, Math.floor(s.progress * n))),
        onRefresh: s => setAt(Math.max(0, Math.min(n - 1, Math.floor(s.progress * n))))
      })
      const media = gsap.matchMedia()

      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.devices', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true } })
      })
      media.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
        // The words leave before the ribbon crosses where they stood.
        gsap.to('.scene-text', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'bottom 88%', end: 'bottom 55%', scrub: true } })
        gsap.to('.scene-pin', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'bottom bottom', end: 'bottom top', scrub: true } })
      })
    },
    { scope: root, dependencies: [n] }
  )

  // A step can be opened directly; the page moves to the part of the scene that shows it.
  const open = (i: number) => {
    const el = root.current!
    const top = el.getBoundingClientRect().top + scrollY

    window.scrollTo({ top: top + ((el.offsetHeight - innerHeight) * (i + 0.5)) / n, behavior: 'smooth' })
  }

  if (!n) return null

  return (
    <section ref={root} id={id} className='scene' data-flip={flip || undefined} data-tone={tone} data-knot={flip ? '0.27' : '0.73'} style={{ '--n': n } as React.CSSProperties}>
      <div className='scene-pin wrap'>
        <div className='scene-text'>
          <h2>{item.title}</h2>
          <p className='scene-what'>{item.line}</p>
          <p className='scene-why'>{item.why}</p>
          <ol>
            {steps.map((s, i) => (
              <li key={i} data-on={i === at}>
                <button onClick={() => open(i)} aria-current={i === at ? 'step' : undefined}>
                  {s.title}
                </button>
                <div>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          {item.facts.length > 0 && (
            <p className='scene-facts'>
              {item.facts.map(f => (
                <span key={f.label}>
                  <strong>{f.value}</strong> {f.label}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className='devices'>
          {steps.map((s, i) => (
            <div key={i} className={`device device-${s.frame}`} data-pos={i < at ? 'past' : i > at ? 'next' : 'now'} aria-hidden={i !== at}>
              <Clip src={s.clip} poster={s.image} alt={`${item.title}: ${s.title}. ${s.text}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
