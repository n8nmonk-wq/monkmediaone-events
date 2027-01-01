'use client'

import { useEffect, useRef } from 'react'

import { EVENT } from '@/lib/event-scenes'
import { HOME } from '@/lib/home-scenes'
import { SCENES } from '@/lib/scenes'

const ALL = { ...SCENES, ...HOME, ...EVENT }

/** One drawing that shows a step instead of describing it. It moves only while it is on screen. */
export default function Moving({ id, eager }: { id: string; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const scene = ALL[id]

  useEffect(() => {
    if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!
    const canvas = el.querySelector('canvas')!
    const g = canvas.getContext('2d')

    if (!g) return
    const pics: Record<string, HTMLImageElement> = {}
    let [frame, last, t] = [0, 0, scene.from ?? 0]
    let state: 'waiting' | 'loading' | 'ready' | 'gone' = 'waiting'
    let seen = false

    const show = () => {
      const k = canvas.width / scene.w

      g.setTransform(k, 0, 0, k, -scene.x * k, -scene.y * k)
      g.globalAlpha = 1
      g.imageSmoothingQuality = 'high'
      if (scene.from === undefined) g.drawImage(pics[scene.files[0]], scene.x, scene.y)
      else g.clearRect(scene.x, scene.y, scene.w, scene.h)
      scene.draw({ g, t, pics })
    }
    const paint = (now: number) => {
      frame = requestAnimationFrame(paint)
      t += Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      show()
    }
    const play = () => {
      cancelAnimationFrame(frame)
      if (seen && state === 'ready') frame = requestAnimationFrame(paint)
    }
    const load = async () => {
      state = 'loading'
      await Promise.all(
        scene.files.map(f => {
          const i = (pics[f] = new Image())

          i.src = `/scene/${f}.webp`

          return i.decode()
        })
      )
      if ((state as string) === 'gone') return
      state = 'ready'
      show()
      el.dataset.live = scene.from === undefined ? '' : 'bare'
      play()
    }
    const size = new ResizeObserver(() => {
      canvas.width = Math.min(scene.w * 1.5, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)))
      canvas.height = Math.round((canvas.width * scene.h) / scene.w)
      if (state === 'ready') show() // A canvas goes blank when its size changes.
    })
    // The pictures are fetched shortly before they are needed.
    const near = new IntersectionObserver(([e]) => e.isIntersecting && state === 'waiting' && load().catch(() => {}), { rootMargin: '60% 0px' })
    const view = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting
        play()
      },
      { threshold: 0.15 }
    )

    size.observe(canvas)
    near.observe(el)
    view.observe(el)

    return () => {
      state = 'gone'
      cancelAnimationFrame(frame)
      size.disconnect()
      near.disconnect()
      view.disconnect()
      delete el.dataset.live
    }
  }, [scene])

  if (!scene) return null

  return (
    <div ref={root} className='moving' style={{ '--w': scene.w, '--h': scene.h } as React.CSSProperties}>
      <img src={`/scene/${scene.from === undefined ? scene.files[0] : `${id}-still`}.webp`} alt={scene.alt} width={scene.w} height={scene.h} loading={eager ? undefined : 'lazy'} />
      <canvas aria-hidden='true' />
    </div>
  )
}
