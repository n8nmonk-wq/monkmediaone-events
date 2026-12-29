'use client'

import { useEffect, useRef, type CSSProperties } from 'react'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * A heading that arrives quietly, each in its own way:
 * rise: the words come up from behind their own line; read: they turn from grey to ink as the page is read;
 * swell: thin letters grow to full weight, and lean in under the pointer; focus: the words come into focus.
 */
export default function Heading({ as: Tag = 'h2', text, move }: { as?: 'h1' | 'h2'; text: string; move: 'rise' | 'read' | 'swell' | 'focus' }) {
  const root = useRef<HTMLHeadingElement>(null)
  let n = 0

  useEffect(() => {
    const el = root.current!

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (move === 'read') {
      const t = gsap.fromTo(el.querySelectorAll('.hw > span'), { opacity: 0.16 }, { opacity: 1, stagger: 0.5, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 58%', scrub: 0.5 } })

      return () => {
        t.scrollTrigger?.kill()
        t.kill()
      }
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      el.dataset.in = 'true'
      io.disconnect()
    }, { threshold: 0.35 })
    const letters = [...el.querySelectorAll<HTMLElement>('.hc')]
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const size = parseFloat(getComputedStyle(el).fontSize)

      // Read every place first, then write, so that the line is laid out once.
      letters
        .map(c => {
          const r = c.getBoundingClientRect()

          return Math.max(0, 1 - Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) / (size * 1.8))
        })
        .forEach((k, i) => letters[i].style.setProperty('--w', String(Math.round(500 + 260 * k))))
    }
    const rest = () => letters.forEach(c => c.style.removeProperty('--w'))

    io.observe(el)
    if (move === 'swell') {
      el.addEventListener('pointermove', lean)
      el.addEventListener('pointerleave', rest)
    }

    return () => {
      io.disconnect()
      el.removeEventListener('pointermove', lean)
      el.removeEventListener('pointerleave', rest)
    }
  }, [move])

  return (
    <Tag ref={root} className='heading' data-move={move}>
      <span className='sr'>{text}</span>
      <span aria-hidden='true'>
        {text.split(' ').map((w, i) => (
          <span key={i}>
            {i > 0 && ' '}
            <span className='hw' style={{ '--n': i } as CSSProperties}>
              {move === 'swell' ? (
                [...w].map((c, j) => (
                  <span key={j} className='hc' style={{ '--n': n++ } as CSSProperties}>
                    {c}
                  </span>
                ))
              ) : (
                <span>{w}</span>
              )}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
