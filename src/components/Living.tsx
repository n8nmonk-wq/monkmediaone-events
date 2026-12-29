'use client'

import { useEffect, useRef } from 'react'

import { film, FILM } from '@/lib/film'
import { PIC, PICTURES, type SceneId } from '@/lib/pictures'

/** A short film about one guest, which ends in the hall: a quiet grey drawing in which only our software is in colour, and alive. `onScene` says which scene is on, or nothing in the hall. With `focus` only that piece keeps its colour. */
export default function Living({ id, alt, focus, eager, onScene }: { id: SceneId; alt: string; focus?: string | null; eager?: boolean; onScene?: (scene: number | null) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const only = useRef(focus)
  const tell = useRef(onScene)

  useEffect(() => {
    only.current = focus
    tell.current = onScene
  }, [focus, onScene])

  useEffect(() => {
    const el = root.current!

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = el.querySelector('canvas')!
    const g = canvas.getContext('2d')
    const { files, pieces } = PICTURES[id]

    if (!g) return
    const pics: Record<string, HTMLImageElement> = {}
    const glow = pieces.map(() => 0)
    let [frame, last, seen] = [0, 0, 0]
    let told: number | null = null
    let gone = false

    const paint = (now: number) => {
      frame = requestAnimationFrame(paint)
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))

      last = now
      // While someone looks at one piece, the hall waits.
      if (!only.current || seen < FILM.hall) seen += dt
      if (seen > FILM.end) seen = -0.45
      const t = now / 1000
      const k = canvas.width / PIC.w
      const scene = seen >= FILM.hall ? null : Math.max(0, FILM.scenes.filter(s => seen >= s.at).length - 1)

      if (scene !== told) tell.current?.((told = scene))
      g.setTransform(k, 0, 0, k, 0, 0)
      g.globalAlpha = 1
      g.imageSmoothingQuality = 'high'
      g.clearRect(0, 0, PIC.w, PIC.h)
      if (scene !== null) return film({ g, t: seen, pics })

      // The hall rises from its floor, and sinks again at the end.
      const p = seen - FILM.hall
      const up = Math.min(1 - (1 - Math.min(1, p / 0.8)) ** 4, Math.max(0, (FILM.end - seen) / 0.4))

      if (p < 0.35) film({ g, t: seen, pics })
      g.save()
      g.beginPath()
      g.rect(0, PIC.h * (1 - up), PIC.w, PIC.h)
      g.clip()
      g.drawImage(pics[id], 0, 90 * (1 - up))
      if (p < 0.8) glow.fill(0)
      pieces.forEach((piece, i) => {
        const on = only.current ? only.current === piece.id : p > (piece.id === 'report' ? 0.6 : 0.95 + i * 0.22)

        glow[i] += ((on ? 1 : 0) - glow[i]) * (1 - Math.exp(-dt * 8))
        if (glow[i] < 0.01) return
        g.globalAlpha = Math.min(1, glow[i] * 1.01)
        piece.boxes.forEach(([x, y, w, h]) => g.drawImage(pics[`${id}-lit`], x, y, w, h, x, y, w, h))
        piece.draw?.({ g, t, pics })
      })
      g.restore()
      if (p < 0.8) film({ g, t: seen, pics }, true)
    }
    const size = new ResizeObserver(() => {
      canvas.width = Math.min(PIC.w * 1.5, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)))
      canvas.height = Math.round((canvas.width * PIC.h) / PIC.w)
    })
    // Nothing is drawn while the picture is off the screen
    const view = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(frame)
        if (e.isIntersecting) frame = requestAnimationFrame(paint)
      },
      { threshold: 0.12 }
    )

    Promise.all(
      [...files, ...FILM.files].map(f => {
        const i = (pics[f] = new Image())

        i.src = `/scene/${f}.webp`

        return i.decode()
      })
    ).then(
      () => {
        if (gone) return
        size.observe(canvas)
        view.observe(canvas)
        el.dataset.live = ''
      },
      () => {} // The still picture stays.
    )

    return () => {
      gone = true
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      delete el.dataset.live
    }
  }, [id])

  return (
    <div ref={root} className='living'>
      <img className='living-first' src='/scene/film-still.webp' alt='' width={PIC.w} height={PIC.h} />
      <img src={`/scene/${id}.webp`} alt={alt} width={PIC.w} height={PIC.h} loading={eager ? undefined : 'lazy'} />
      <img className='living-lit' src={`/scene/${id}-lit.webp`} alt='' width={PIC.w} height={PIC.h} loading={eager ? undefined : 'lazy'} />
      <canvas aria-hidden='true' />
    </div>
  )
}
