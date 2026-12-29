'use client'

import { useEffect, useRef, useState } from 'react'

import Clip from '@/components/Clip'
import Viewer from '@/components/Viewer'
import type { Activity, Frame, Step } from '@/lib/types'

const SHAPE: Record<Frame, number> = { tv: 16 / 9, laptop: 1.4, kiosk: 9 / 16, phone: 390 / 844, photo: 2 / 3 }
const wide = (l: Step[]) => l.reduce((a, s) => a + SHAPE[s.frame], 0)

/** Shares the pictures out over as few rows as keep them readable. Each row takes the full width by the shapes of its pictures, so nothing is cut and no gap is left. */
function rows(steps: Step[]) {
  // Of several full screens the first gets a row to itself, large enough to read.
  if (steps.length > 2 && steps.every(s => s.frame === 'tv')) return [steps.slice(0, 1), steps.slice(1)]
  const n = Math.ceil(wide(steps) / 5.5)
  const each = Math.ceil(steps.length / n)

  return Array.from({ length: n }, (_, i) => steps.slice(i * each, (i + 1) * each))
}

/** Everything we made for one event, one after the other, with the names at the side to jump between. */
export default function EventStory({ items }: { items: Activity[] }) {
  const root = useRef<HTMLDivElement>(null)
  const [here, setHere] = useState(items[0]?.id)
  const [turn, setTurn] = useState('')
  const [at, setAt] = useState<number | null>(null)
  const list = items.map(a => ({ ...a, steps: a.steps.filter(s => s.image || s.clip) }))
  const all = list.flatMap(a => a.steps.map(s => ({ src: s.image, clip: s.clip, alt: `${a.title}: ${s.title}. ${s.text}` })))
  const first = list.map((_, i) => list.slice(0, i).reduce((n, a) => n + a.steps.length, 0))

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setHere(e.target.id)), { rootMargin: '-35% 0px -60% 0px' })

    root.current!.querySelectorAll('.story > section').forEach(s => io.observe(s))

    return () => io.disconnect()
  }, [])

  // One clip plays at a time. Those on screen take turns, so the eye has one thing to follow and scrolling stays smooth.
  useEffect(() => {
    const seen = new Set<string>()
    let now = ''
    const next = () => {
      const l = [...seen].sort()

      now = l[(l.indexOf(now) + 1) % l.length] ?? ''
      setTurn(now)
    }
    const io = new IntersectionObserver(
      es => {
        es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete']((e.target as HTMLElement).dataset.clip!))
        if (!seen.has(now)) next()
      },
      { threshold: 0.6 }
    )

    root.current!.querySelectorAll('[data-clip]').forEach(b => io.observe(b))
    const t = setInterval(next, 5000)

    return () => {
      io.disconnect()
      clearInterval(t)
    }
  }, [])

  return (
    <div ref={root} className='wrap split'>
      <nav className='index' aria-label='What we made'>
        <ul>
          {list.map(a => (
            <li key={a.id}>
              <a href={`#${a.id}`} aria-current={here === a.id ? 'true' : undefined}>
                {a.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className='story'>
        {list.map((a, i) => (
          <section key={a.id} id={a.id} data-beside={(a.steps.length > 0 && wide(a.steps) < 1.8) || undefined}>
            <header>
              <h2>{a.title}</h2>
              <p className='lead'>{a.line}</p>
            </header>
            {a.steps.length > 0 && (
              <div className='shots'>
                {rows(a.steps).map((r, n) => (
                  <div key={n} style={{ '--sum': wide(r) } as React.CSSProperties}>
                    {r.map(s => (
                      <figure key={s.image + s.clip} style={{ '--shape': SHAPE[s.frame] } as React.CSSProperties}>
                        <button data-clip={s.clip || undefined} aria-label={`Open: ${s.title}`} onClick={() => setAt(first[i] + a.steps.indexOf(s))}>
                          <Clip src={s.clip} poster={s.image} alt='' play={turn === s.clip} />
                        </button>
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
      <Viewer photos={all} at={at} setAt={setAt} />
    </div>
  )
}
