'use client'

import { useEffect, useRef } from 'react'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname, useRouter } from 'next/navigation'

gsap.registerPlugin(ScrollTrigger)

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth scrolling for the public site, and the three bars of the logo that carry a visitor from one page to the next. */
export default function Motion() {
  const path = usePathname()
  const router = useRouter()
  const curtain = useRef<HTMLDivElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const covered = useRef(false)
  const reveal = useRef<() => void>(() => {})

  useEffect(() => {
    if (calm()) return
    const l = new Lenis({ lerp: 0.12, anchors: { offset: -80 } })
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
    const bars = [...box.querySelectorAll('i')]
    let stuck: ReturnType<typeof setTimeout>

    reveal.current = () => {
      if (!covered.current) return
      covered.current = false
      clearTimeout(stuck)
      gsap.to(bars, { yPercent: -102, duration: 0.75, stagger: 0.075, ease: 'power3.inOut', overwrite: true, onComplete: () => void gsap.set(box, { visibility: 'hidden' }) })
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
      gsap.fromTo(bars, { yPercent: 102 }, { yPercent: 0, duration: 0.7, stagger: 0.075, ease: 'power3.inOut', overwrite: true })
      // The last bar has closed the screen by now, though it is still settling.
      gsap.delayedCall(0.66, () => router.push(to))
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
    if (!location.hash) {
      lenis.current?.scrollTo(0, { immediate: true, force: true })
    } else {
      const el = document.getElementById(location.hash.slice(1))

      if (el) lenis.current?.scrollTo(el, { immediate: true, force: true, offset: -80 })
    }
    ScrollTrigger.refresh()
    const t = setTimeout(() => reveal.current(), 200)

    return () => clearTimeout(t)
  }, [path])

  return (
    <div ref={curtain} className='curtain' aria-hidden='true'>
      <div>
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}
