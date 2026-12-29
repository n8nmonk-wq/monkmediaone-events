'use client'

import { useEffect, useRef } from 'react'

/** A silent looping clip. With `play` its parent decides when it runs. With `now` a still picture loads at once. The file is fetched only when it comes into view, and never for people who ask for less motion or data. */
export default function Clip({ src, poster, alt, className, play, now }: { src: string; poster: string; alt: string; className?: string; play?: boolean; now?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current

    if (!v || !src) return
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (play !== undefined) {
      if (!play) return v.pause()
      if (!v.src) v.src = src
      v.play().catch(() => {})

      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return v.pause()
        if (!v.src) v.src = src
        v.play().catch(() => {})
      },
      { threshold: 0.25 }
    )

    io.observe(v)

    return () => io.disconnect()
  }, [src, play])

  if (!src) return <img className={className} src={poster} alt={alt} loading={now ? 'eager' : 'lazy'} />

  return <video ref={ref} className={className} poster={poster} aria-label={alt} muted loop playsInline preload='none' />
}
