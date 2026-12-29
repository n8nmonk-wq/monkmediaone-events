'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import Link from 'next/link'

import type { Tool } from '@/lib/types'

/** Sample figures for one event of 1,200 guests, always the same. They belong to no client. */
const N = 48
const bell = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2))
const jag = (n: number) => {
  const x = Math.sin(n * 91.7 + 4.1) * 43758.5453

  return x - Math.floor(x)
}
/** Whole numbers with the shape of f that add up to `total` */
function share(total: number, f: (x: number, i: number) => number) {
  const raw = Array.from({ length: N }, (_, i) => f(i / (N - 1), i))
  const sum = raw.reduce((a, b) => a + b)
  let run = 0
  let given = 0

  return raw.map(v => {
    run += v
    const now = Math.round((run / sum) * total) - given

    given += now

    return now
  })
}
const add = (list: number[]) => list.map((_, i) => list.slice(0, i + 1).reduce((a, b) => a + b))
const SIGNED = 1200
const CAME = 1043
const signed = add(share(SIGNED, (x, i) => 0.35 + x * 0.7 + bell(x, 0.3, 0.05) * 2.2 + bell(x, 0.93, 0.09) * 2.6 + jag(i) * 0.5))
const arrived = share(CAME, (x, i) => bell(x, 0.3, 0.14) * 1.5 + bell(x, 0.62, 0.1) * 0.7 + 0.05 + jag(i + 60) * 0.18)
const inside = add(arrived)
const PARTS = [
  { name: 'Live quiz', colour: '#5572f9' },
  { name: 'Games', colour: '#2b2c32' },
  { name: 'Photo booth', colour: '#8f96a8' },
  { name: 'Touch screens', colour: '#cdd1dc' }
]
const taking = Array.from({ length: N }, (_, i) => {
  const x = i / (N - 1)
  const lunch = 1 - bell(x, 0.39, 0.07) * 0.55
  const day = Math.min(1, x * 7 + 0.1, (1 - x) * 5 + 0.08) * lunch

  return [bell(x, 0.68, 0.06) * 410 + 2, (92 + jag(i) * 34) * day, (54 + jag(i + 200) * 20) * day, (70 + jag(i + 300) * 24) * day].map(Math.round)
})
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0)
const busiest = taking.reduce((best, l, i) => (sum(l) > sum(taking[best]) ? i : best), 0)
const top = [signed, arrived, taking.map(sum)].map(l => Math.max(...l))

const nice = (n: number) => n.toLocaleString('en-IN')
const clock = (start: number, minutes: number) => {
  const m = start * 60 + minutes
  const h = Math.floor(m / 60)

  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
const daysLeft = (i: number) => Math.round((1 - i / (N - 1)) * 21)
const day = (n: number) => (n === 0 ? 'on the last day' : `${n} ${n === 1 ? 'day' : 'days'} before the event`)

/** What the large line says when the marker is at one point of a step */
const says = [
  (i: number) => [nice(signed[i]), 'signed up', day(daysLeft(i))],
  (i: number) => [nice(inside[i]), 'inside', `at ${clock(8, i * 5)}`],
  (i: number) => [nice(sum(taking[i])), 'taking part', `at ${clock(10, i * 10)}, most of them ${['in the live quiz', 'playing games', 'at the photo booth', 'at the touch screens'][taking[i].indexOf(Math.max(...taking[i]))]}`]
]
const ENDS = [
  ['3 weeks before', 'The day before'],
  [clock(8, 0), clock(8, (N - 1) * 5)],
  [clock(10, 0), clock(10, (N - 1) * 10)]
]
/** Where the marker comes to rest */
const REST = [N - 1, N - 1, busiest]

type Rgb = [number, number, number]
const rgb = (h: string): Rgb => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as Rgb
const BLUE = rgb('#5572f9')
const PALE = rgb('#e4e7ef')
const LAYERS = PARTS.map(p => rgb(p.colour))

/** One event from the first sign-up to the final report, told by its own figures. Scrolling changes the step; pointing reads any moment. */
export default function Report({ title, text, items }: { title: string; text: string; items: Tool[] }) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  /** Step, and how far the marker has come. Read by the drawing on every frame. */
  const now = useRef({ step: 0, at: 0, held: false })
  const [step, setStep] = useState(0)
  const [at, setAt] = useState(REST[0])
  const last = items.length - 1

  useEffect(() => {
    const el = root.current!
    const c = canvas.current!
    const g = c.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    /** For each of the three charts: left edge, width, and how far it has grown. In parts of the whole. */
    const box = [0, 1, 2].map(() => ({ x: 0, w: 1, up: 0 }))
    let frame = 0
    let seen = false
    let before = performance.now()
    let since = before
    let shown = -1

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - before) / 1000)
      const { step, held } = now.current
      const all = step === 3
      const w = c.clientWidth
      const h = c.clientHeight
      const d = Math.min(2, devicePixelRatio)
      const ease = calm ? 1 : 1 - Math.exp(-dt * 7)
      const gap = w < 600 ? 0.05 : 0.04

      before = time
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
        c.width = Math.round(w * d)
        c.height = Math.round(h * d)
      }
      // The marker walks through the step by itself, until someone points.
      if (!held && !all) now.current.at = calm ? REST[step] : Math.min(REST[step], Math.max(0, ((time - since) / 1000 - 0.25) / 2.6) * REST[step])
      const mark = Math.round(now.current.at)

      if (mark !== shown && !all) setAt((shown = mark))
      g.setTransform(d, 0, 0, d, 0, 0)
      g.clearRect(0, 0, w, h)
      box.forEach((b, k) => {
        const third = (1 - 2 * gap) / 3
        const to = all ? { x: k * (third + gap), w: third, up: 1 } : { x: 0, w: 1, up: +(k === step) }

        // A chart that is not on screen takes its next place before it rises.
        if (b.up < 0.02) Object.assign(b, { x: to.x, w: to.w })
        b.x += (to.x - b.x) * ease
        b.w += (to.w - b.w) * ease
        b.up += (to.up - b.up) * ease
        if (b.up < 0.004) return
        const one = (b.w * w) / N
        // Too narrow to tell apart, the bars close up into one shape.
        const bar = one < 3.5 ? one + 0.3 : one * 0.74
        const high = (h - 6) * b.up * (all ? 0.86 : 1)

        for (let i = 0; i < N; i++) {
          const x = b.x * w + i * one + (one - bar) / 2
          const past = all || k !== step || i <= mark
          const parts = k === 2 ? taking[i] : [k === 0 ? signed[i] : arrived[i]]
          let y = h

          parts.forEach((v, n) => {
            const tall = Math.max(n ? 0 : 1.5, (v / top[k]) * high)
            const [r, gr, bl] = past ? (k === 2 ? LAYERS[n] : BLUE) : PALE

            y -= tall
            g.fillStyle = `rgb(${r},${gr},${bl})`
            g.beginPath()
            g.roundRect(x, y, bar, tall, n === parts.length - 1 ? [Math.min(bar / 2, 5), Math.min(bar / 2, 5), 0, 0] : 0)
            g.fill()
          })
        }
      })
      if (seen) frame = requestAnimationFrame(draw)
    }
    const run = (on: boolean) => {
      cancelAnimationFrame(frame)
      seen = on
      before = performance.now()
      if (on) frame = requestAnimationFrame(draw)
    }
    const follow = () => {
      const r = el.getBoundingClientRect()
      const n = Math.min(3, Math.max(0, Math.round((-r.top / Math.max(1, r.height - innerHeight)) * 3)))

      if (n === now.current.step) return
      now.current = { step: n, at: 0, held: false }
      since = performance.now()
      setStep(n)
    }
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting))

    follow()
    io.observe(c)
    addEventListener('scroll', follow, { passive: true })

    return () => {
      run(false)
      io.disconnect()
      removeEventListener('scroll', follow)
    }
  }, [])

  const point = (e: React.PointerEvent) => {
    if (now.current.step === 3) return
    const r = e.currentTarget.getBoundingClientRect()

    now.current.held = true
    now.current.at = Math.min(N - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * N)))
  }
  const go = useCallback((n: number) => {
    const r = root.current!.getBoundingClientRect()

    scrollTo({ top: scrollY + r.top + ((r.height - innerHeight) * n) / 3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])
  const all = step === 3
  const [figure, what, when] = all ? [nice(CAME), `of ${nice(SIGNED)} came`, `busiest at ${clock(10, busiest * 10)}, in the live quiz`] : says[step](at)

  return (
    <section ref={root} className='report'>
      <div className='wrap report-stage'>
        {/* Keeps "sign-up" on one line */}
        <h1>{title.replaceAll('-', '-\u2060')}</h1>
        <ol className='report-steps'>
          {items.slice(0, 4).map((t, i) => (
            <li key={t.id} data-on={step === i || undefined}>
              <button aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}>
                {t.title}
              </button>
              <p>{t.line}</p>
            </li>
          ))}
        </ol>
        <p className='report-say'>
          <strong>
            {figure} <span>{what}</span>
          </strong>
          <span>{when}</span>
        </p>
        <canvas ref={canvas} aria-hidden='true' onPointerMove={point} onPointerDown={point} />
        <div className='report-axis' data-all={all || undefined}>
          {all ? (
            [items[0], items[1], items[2]].map(t => t && <span key={t.id}>{t.title}</span>)
          ) : (
            <>
              <span>{ENDS[step][0]}</span>
              {step === 2 && (
                <ul>
                  {PARTS.map(p => (
                    <li key={p.name} style={{ '--c': p.colour } as React.CSSProperties}>
                      {p.name}
                    </li>
                  ))}
                </ul>
              )}
              <span>{ENDS[step][1]}</span>
            </>
          )}
        </div>
        <p className='note report-note'>
          {text}{' '}
          {last >= 0 && (
            <Link className='link' href='/events'>
              See our real events
            </Link>
          )}
        </p>
      </div>
    </section>
  )
}
