'use client'

import { useEffect, useRef } from 'react'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname, useRouter } from 'next/navigation'

gsap.registerPlugin(ScrollTrigger)

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth scrolling for the public site, and a white sheet with the small mark on it between one page and the next. */
export default function Motion() {
  const path = usePathname()
  const router = useRouter()
  const curtain = useRef<HTMLDivElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const covered = useRef(false)
  const reveal = useRef<() => void>(() => {})

  useEffect(() => {
    if (calm()) return
    const l = new Lenis({ lerp: 0.12, anchors: true })
    const tick = (t: number) => l.raf(t * 1000)

    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
      lenis.current = null
    }
  }, [])

  useEffect(() => {
    const box = curtain.current!
    const bars = box.querySelectorAll('line')
    let stuck: ReturnType<typeof setTimeout>

    reveal.current = () => {
      if (!covered.current) return
      covered.current = false
      clearTimeout(stuck)
      gsap.to(box, { yPercent: -101, duration: 0.6, ease: 'power3.inOut', overwrite: true, onComplete: () => void gsap.set(box, { visibility: 'hidden' }) })
    }

    const go = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm()) return
      const link = (e.target as Element).closest?.('a')

      if (!link || link.target || link.origin !== location.origin || link.pathname === location.pathname || link.pathname.startsWith('/admin')) return
      e.preventDefault()
      if (covered.current) return
      covered.current = true
      const to = link.pathname + link.search + link.hash

      router.prefetch(to)
      gsap.set(box, { visibility: 'visible' })
      gsap.fromTo(box, { yPercent: 101 }, { yPercent: 0, duration: 0.45, ease: 'power3.inOut', overwrite: true })
      gsap.fromTo(bars, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, delay: 0.25, stagger: 0.08, ease: 'power2.out', overwrite: true })
      gsap.delayedCall(0.46, () => router.push(to))
      // Never leave anyone behind a closed curtain.
      stuck = setTimeout(() => reveal.current(), 6000)
    }

    document.addEventListener('click', go, true)

    return () => {
      clearTimeout(stuck)
      document.removeEventListener('click', go, true)
    }
  }, [router])

  useEffect(() => {
    // Measure the new page first: the one before it may have been shorter.
    lenis.current?.resize()
    if (!location.hash) {
      lenis.current?.scrollTo(0, { immediate: true, force: true })
    } else {
      const el = document.getElementById(location.hash.slice(1))

      if (el) lenis.current?.scrollTo(el, { immediate: true, force: true })
    }
    ScrollTrigger.refresh()
    const t = setTimeout(() => reveal.current(), 200)

    return () => clearTimeout(t)
  }, [path])

  return (
    <div ref={curtain} className='curtain' aria-hidden='true'>
      <svg viewBox='0 0 150 75'>
        <line pathLength='1' x1='10' y1='65' x2='60' y2='10' stroke='#ffc24f' />
        <line pathLength='1' x1='47' y1='65' x2='97' y2='10' stroke='#5572f9' />
        <line pathLength='1' x1='84' y1='65' x2='134' y2='10' stroke='#fd605f' />
      </svg>
    </div>
  )
}
