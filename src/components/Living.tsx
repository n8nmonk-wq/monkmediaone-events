'use client'

import { useEffect, useRef } from 'react'

import { PIC, PICTURES, type SceneId } from '@/lib/pictures'

/** A quiet grey drawing in which only our software is in colour, and alive. The colour comes on piece by piece when the drawing is first seen; with `focus` only that piece keeps it. */
export default function Living({ id, alt, focus, eager }: { id: SceneId; alt: string; focus?: string | null; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const only = useRef(focus)

  useEffect(() => {
    only.current = focus
  }, [focus])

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
    let gone = false

    const paint = (now: number) => {
      frame = requestAnimationFrame(paint)
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))

      last = now
      seen += dt
      const t = now / 1000
      const k = canvas.width / PIC.w

      g.setTransform(k, 0, 0, k, 0, 0)
      g.globalAlpha = 1
      g.imageSmoothingQuality = 'high'
      g.drawImage(pics[id], 0, 0)
      pieces.forEach((p, i) => {
        const want = seen < 0.5 + i * 0.32 ? 0 : !only.current || only.current === p.id ? 1 : 0

        glow[i] += (want - glow[i]) * (1 - Math.exp(-dt * 7))
        if (glow[i] < 0.01) return
        g.globalAlpha = Math.min(1, glow[i] * 1.01)
        p.boxes.forEach(([x, y, w, h]) => g.drawImage(pics[`${id}-lit`], x, y, w, h, x, y, w, h))
        p.draw?.({ g, t, pics })
      })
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
      files.map(f => {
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
      <img src={`/scene/${id}.webp`} alt={alt} width={PIC.w} height={PIC.h} loading={eager ? undefined : 'lazy'} />
      <img className='living-lit' src={`/scene/${id}-lit.webp`} alt='' width={PIC.w} height={PIC.h} loading={eager ? undefined : 'lazy'} />
      <canvas aria-hidden='true' />
    </div>
  )
}
