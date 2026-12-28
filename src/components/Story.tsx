'use client'

import { useEffect, useRef } from 'react'

import Link from 'next/link'

import type { Chapter } from '@/lib/types'

type Id = Chapter['id']
/** One bar on the stage: centre, width and height as parts of the screen, how far it leans (1 is the logo), and its corners in rem. */
type Bar = [x: number, y: number, w: number, h: number, lean: number, r: number]
type Pic = { src: string; clip?: string; at?: [number, number] }
/** What the three bars are at one moment. `one` spreads a single picture across all three; `own` gives each its own; without either they are plain colour. */
type Shape = { wide: [Bar, Bar, Bar]; tall: [Bar, Bar, Bar]; one?: Pic; own?: (Pic | null)[] }

const logo: Pick<Shape, 'wide' | 'tall'> = {
  wide: [
    [0.575, 0.54, 0.105, 0.62, 1, 1.6],
    [0.7, 0.54, 0.105, 0.62, 1, 1.6],
    [0.825, 0.54, 0.105, 0.62, 1, 1.6]
  ],
  tall: [
    [0.3, 0.31, 0.16, 0.36, 1, 1],
    [0.5, 0.31, 0.16, 0.36, 1, 1],
    [0.7, 0.31, 0.16, 0.36, 1, 1]
  ]
}
const SHAPES: Record<Id, Shape> = {
  open: logo,
  // Windows: everybody arriving, seen through the logo
  register: {
    wide: [
      [0.17, 0.5, 0.165, 0.74, 1, 1.6],
      [0.35, 0.5, 0.165, 0.74, 1, 1.6],
      [0.53, 0.5, 0.165, 0.74, 1, 1.6]
    ],
    tall: [
      [0.22, 0.28, 0.25, 0.44, 1, 1],
      [0.5, 0.28, 0.25, 0.44, 1, 1],
      [0.78, 0.28, 0.25, 0.44, 1, 1]
    ],
    one: { src: '/software/registration.webp', at: [0.5, 0.6] }
  },
  // Gates: the outer two stand aside
  enter: {
    wide: [
      [0.485, 0.5, 0.035, 0.84, 0, 1],
      [0.72, 0.5, 0.4, 0.84, 0, 1.6],
      [0.955, 0.5, 0.035, 0.84, 0, 1]
    ],
    tall: [
      [0.07, 0.27, 0.05, 0.45, 0, 0.6],
      [0.5, 0.27, 0.74, 0.45, 0, 1.2],
      [0.93, 0.27, 0.05, 0.45, 0, 0.6]
    ],
    own: [null, { src: '/software/entry.webp', at: [0.5, 0.35] }, null]
  },
  // Screens
  play: {
    wide: [
      [0.178, 0.34, 0.3, 0.62, 0, 1.6],
      [0.5, 0.34, 0.3, 0.62, 0, 1.6],
      [0.822, 0.34, 0.3, 0.62, 0, 1.6]
    ],
    tall: [
      [0.18, 0.27, 0.29, 0.46, 0, 1],
      [0.5, 0.27, 0.29, 0.46, 0, 1],
      [0.82, 0.27, 0.29, 0.46, 0, 1]
    ],
    own: [
      { src: '/screens/race.webp', at: [0.2, 0.6] },
      { src: '/clips/pedal.webp', clip: '/clips/pedal.mp4', at: [0.5, 0.35] },
      { src: '/software/custom.webp', at: [0.5, 0.3] }
    ]
  },
  // One stage, edge to edge
  stage: {
    wide: [
      [1 / 6, 0.34, 0.3345, 0.68, 0, 0],
      [0.5, 0.34, 0.3345, 0.68, 0, 0],
      [5 / 6, 0.34, 0.3345, 0.68, 0, 0]
    ],
    tall: [
      [1 / 6, 0.26, 0.336, 0.52, 0, 0],
      [0.5, 0.26, 0.336, 0.52, 0, 0],
      [5 / 6, 0.26, 0.336, 0.52, 0, 0]
    ],
    one: { src: '/photos/story-stage.webp', at: [0.5, 0.33] }
  },
  // The count of the day
  count: {
    wide: [
      [0.585, 0.49, 0.115, 0.74, 0, 1.2],
      [0.73, 0.55, 0.115, 0.62, 0, 1.2],
      [0.875, 0.645, 0.115, 0.43, 0, 1.2]
    ],
    tall: [
      [0.2, 0.27, 0.24, 0.42, 0, 0.9],
      [0.5, 0.305, 0.24, 0.35, 0, 0.9],
      [0.8, 0.36, 0.24, 0.24, 0, 0.9]
    ]
  },
  yours: logo
}
const COUNTS = ['Registered', 'Came in', 'Took part']
const LEAN = 0.464

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const pic = (s: Shape, k: number) => s.one ?? s.own?.[k] ?? null

/** The three bars of the logo act out an event: windows, gates, screens, a stage, a count, and the logo again. */
export default function Story({ chapters }: { chapters: Chapter[] }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    const box = el.querySelector<HTMLElement>('.story-stage')!
    const bars = [...el.querySelectorAll<HTMLElement>('.bar')].map(b => ({
      b,
      inner: b.firstElementChild as HTMLElement,
      cover: b.querySelector<HTMLElement>('.bar-cover')!,
      pics: [...b.querySelectorAll<HTMLImageElement | HTMLVideoElement>('[data-at]')]
    }))
    const words = [...el.querySelectorAll<HTMLElement>('.story-words')]
    const counts = [...el.querySelectorAll<HTMLElement>('.story-count')]
    const shapes = chapters.map(c => SHAPES[c.id])
    const counting = chapters.findIndex(c => c.id === 'count')
    const end = shapes.length - 1
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    let t = -1
    let born = 0
    let id = 0
    let last = 0
    let drawn = ''

    const draw = (now: number) => {
      id = requestAnimationFrame(draw)
      const W = box.clientWidth
      const H = box.clientHeight
      const at = clamp((scrollY - el.offsetTop) / (el.offsetHeight - innerHeight)) * end
      const dt = Math.min(0.05, (now - last) / 1000)

      last = now
      if (scrollY > el.offsetTop + el.offsetHeight) return
      born ||= now
      t = t < 0 || still ? at : Math.abs(at - t) < 0.0004 ? at : mix(t, at, 1 - Math.pow(0.0006, dt))
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      // Nothing moved, nothing to draw
      const key = [t.toFixed(4), W, H, mouse.x.toFixed(3), mouse.y.toFixed(3), now - born < 2000 && now].join()

      if (key === drawn) return
      drawn = key
      const small = W < 900
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const i = Math.min(end - 1, Math.floor(t))
      const f = still ? Math.round(t - i) : t - i
      const [A, B] = [shapes[i], shapes[i + 1]]
      const now3 = bars.map((_, k) => {
        // The bars move one after another
        const u = soft(span(f, 0.22 + k * 0.035, 0.7 + k * 0.035))
        const [a, b] = small ? [A.tall[k], B.tall[k]] : [A.wide[k], B.wide[k]]
        const [x, y, w, h, lean, r] = a.map((v, n) => mix(v, b[n], u))
        const grow = still ? 1 : 1 - Math.pow(1 - span(now - born, 150 + k * 130, 1350 + k * 130), 4)

        return { x: x * W, y: y * H + (1 - grow) * h * H * 0.5, w: w * W, h: Math.max(1, h * H * grow), lean: lean * LEAN, r: r * rem, u }
      })
      const sides = now3.map(g => [g.x - g.w / 2 - (g.lean * g.h) / 2, g.x + g.w / 2 + (g.lean * g.h) / 2])
      const left = Math.min(...sides.map(s => s[0]))
      const right = Math.max(...sides.map(s => s[1]))

      bars.forEach(({ b, inner, cover, pics }, k) => {
        const g = now3[k]
        const x = g.x - g.w / 2
        const y = g.y - g.h / 2

        b.style.width = `${g.w}px`
        b.style.height = `${g.h}px`
        b.style.borderRadius = `${g.r}px`
        b.style.transform = `translate(${x}px,${y}px) skewX(${-Math.atan(g.lean)}rad)`
        inner.style.transform = `skewX(${Math.atan(g.lean)}rad)`
        const a = pic(A, k)
        const c = pic(B, k)
        const turn = g.u >= 0.5

        // Colour climbs over the old picture, then lifts off the new one
        cover.style.transform = `translateY(${a && c ? (turn ? -(g.u - 0.5) * 2 : 1 - g.u * 2) * 101 : a ? (1 - g.u) * 101 : c ? -g.u * 101 : 0}%)`
        for (const p of pics) {
          const n = Number(p.dataset.at)
          const on = n === (a && c ? (turn ? i + 1 : i) : a ? i : i + 1)

          p.style.visibility = on ? 'visible' : 'hidden'
          if (p instanceof HTMLVideoElement) {
            if (on && !still) {
              if (!p.src) p.src = p.dataset.src!
              if (p.paused) void p.play().catch(() => {})
            } else if (!p.paused) p.pause()
          }
          if (!on) continue
          const s = shapes[n]
          const q = pic(s, k)!
          const [iw, ih] = p instanceof HTMLVideoElement ? [p.videoWidth || 720, p.videoHeight || 1280] : [p.naturalWidth || 16, p.naturalHeight || 10]
          const f4 = s.one ? { x: left, y, w: right - left, h: g.h } : { x: x - (g.lean * g.h) / 2, y, w: g.w + g.lean * g.h, h: g.h }
          // A slow push in while the picture is there
          const z = Math.max(f4.w / iw, f4.h / ih) * (still ? 1.02 : 1.1 - 0.06 * clamp(t - n + 0.5))
          const [px, py] = q.at ?? [0.5, 0.5]
          const ox = f4.x + (f4.w - iw * z) * px + mouse.x * 0.02 * (iw * z - f4.w > 40 ? 20 : 8)
          const oy = f4.y + (f4.h - ih * z) * py

          p.style.width = `${iw}px`
          p.style.height = `${ih}px`
          p.style.transform = `translate(${ox - x}px,${oy - y}px) scale(${z})`
        }
      })
      words.forEach((w, k) => {
        const into = k ? soft(span(t, k - 0.36, k - 0.14)) : 1
        const out = k < end ? soft(span(t, k + 0.16, k + 0.36)) : 0
        const o = still ? Number(Math.round(t) === k) : into * (1 - out)

        w.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        w.style.setProperty('--in', String(still ? 1 : into))
        w.style.setProperty('--out', String(still ? 0 : out))
      })
      counts.forEach((c, k) => {
        const g = now3[k]

        c.style.transform = `translate(${g.x}px,${g.y + g.h / 2 + 0.7 * rem}px) translateX(-50%)`
        c.style.opacity = String(counting < 0 ? 0 : span(1 - Math.abs(t - counting), 0.74, 0.9))
      })
    }
    const aim = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || still) return
      mouse.tx = (0.5 - e.clientX / innerWidth) * 50
    }

    // Pictures that finish loading change the layout of their bar
    const fresh = () => void (drawn = '')

    el.addEventListener('load', fresh, true)
    el.addEventListener('loadeddata', fresh, true)
    addEventListener('pointermove', aim, { passive: true })
    id = requestAnimationFrame(draw)
    el.dataset.ready = ''

    return () => {
      cancelAnimationFrame(id)
      el.removeEventListener('load', fresh, true)
      el.removeEventListener('loadeddata', fresh, true)
      removeEventListener('pointermove', aim)
    }
  }, [chapters])

  if (chapters.length < 2) return null

  return (
    <section ref={root} className='story' style={{ '--n': chapters.length } as React.CSSProperties}>
      <div className='story-stage'>
        <div aria-hidden='true'>
          {[0, 1, 2].map(k => (
            <div key={k} className='bar' data-tone={k}>
              <div>
                {chapters.map((c, i) => {
                  const p = pic(SHAPES[c.id], k)

                  if (!p) return null

                  return p.clip ? (
                    <video key={c.id} data-at={i} data-src={p.clip} poster={p.src} muted loop playsInline preload='none' />
                  ) : (
                    <img key={c.id} data-at={i} src={p.src} alt='' />
                  )
                })}
                <i className='bar-cover' />
              </div>
            </div>
          ))}
          {COUNTS.map(c => (
            <span key={c} className='story-count'>
              {c}
            </span>
          ))}
        </div>
        {chapters.map((c, i) => {
          const Title = i ? 'h2' : 'h1'

          return (
            <div key={c.id} className='story-words wrap' data-id={c.id}>
              <Title>
                {c.title.split(' ').map((w, n) => (
                  <span key={n} style={{ '--k': n } as React.CSSProperties}>
                    <b>{w}</b>{' '}
                  </span>
                ))}
              </Title>
              <div>
                <p className='lead'>{c.text}</p>
                {(c.id === 'open' || c.id === 'yours') && (
                  <Link className='btn' href='/contact'>
                    Plan your event
                  </Link>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
