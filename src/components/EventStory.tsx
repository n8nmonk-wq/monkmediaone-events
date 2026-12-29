'use client'

import { useEffect, useRef, useState } from 'react'

import Clip from '@/components/Clip'
import Icon from '@/components/Icon'
import Viewer from '@/components/Viewer'
import type { Activity, Frame, Step } from '@/lib/types'

const SHAPE: Record<Frame, number> = { tv: 16 / 9, laptop: 1.4, kiosk: 9 / 16, phone: 390 / 844, photo: 2 / 3 }
const wide = (l: Step[]) => l.reduce((a, s) => a + SHAPE[s.frame], 0)
const fetchSoon = (l?: Step[]) => l?.forEach(s => s.image && (new Image().src = s.image))

/** Shares the pictures of one activity out over views: one wide screen, or a few narrow ones side by side. */
function views(steps: Step[]) {
  const each = Math.ceil(steps.length / Math.ceil(wide(steps) / 2.05))

  return steps.length ? Array.from({ length: Math.ceil(steps.length / each) }, (_, i) => steps.slice(i * each, (i + 1) * each)) : [[]]
}

/** What the event was (the children), and everything we made for it as a list of names in groups. Visitors choose what they want to see; one thing shows at a time. */
export default function EventStory({ items, children }: { items: Activity[]; children: React.ReactNode }) {
  const list = items.map(a => ({ ...a, group: a.group ?? '', steps: a.steps.filter(s => s.image || s.clip) })).map(a => ({ ...a, views: views(a.steps) }))
  const groups = [...new Set(list.map(a => a.group))]
  const [[id, n], show] = useState<[string, number]>([list[0].id, 0])
  const [turn, setTurn] = useState(0)
  const [at, setAt] = useState<number | null>(null)
  const touch = useRef(0)
  const stage = useRef<HTMLDivElement>(null)
  const i = Math.max(0, list.findIndex(a => a.id === id))
  const a = list[i]
  const view = a.views[n] ?? a.views[0]
  const clips = view.filter(s => s.clip)

  const pick = (to: string, view = 0) => {
    show([to, view])
    setTurn(0)
    history.replaceState(null, '', `#${to}`)
    // On a phone the list is below the picture: bring the picture back into sight.
    if (stage.current!.getBoundingClientRect().top < 60 && innerWidth < 900) stage.current!.scrollIntoView({ behavior: 'smooth' })
  }
  /** One view on or back; after the last view of an activity comes the next activity. */
  const beside = (d: 1 | -1): [string, number] => {
    if (a.views[n + d]) return [a.id, n + d]
    const b = list[(i + d + list.length) % list.length]

    return [b.id, d > 0 ? 0 : b.views.length - 1]
  }
  const go = (d: 1 | -1) => pick(...beside(d))

  // Links from Home name an activity after the #.
  useEffect(() => {
    const read = () => {
      const to = decodeURIComponent(location.hash.slice(1))

      if (items.some(o => o.id === to)) show([to, 0])
    }
    const first = requestAnimationFrame(read)

    addEventListener('hashchange', read)

    return () => {
      cancelAnimationFrame(first)
      removeEventListener('hashchange', read)
    }
  }, [items])

  // Clips side by side take turns, so there is one thing to follow.
  useEffect(() => {
    if (clips.length < 2) return
    const t = setInterval(() => setTurn(v => v + 1), 5000)

    return () => clearInterval(t)
  }, [clips.length, id, n])

  return (
    <div className='wrap made'>
      <header>{children}</header>
      <nav className='made-list' aria-label='What we made'>
        {groups.map(g => {
          const own = list.filter(o => o.group === g)
          const open = a.group === g

          return (
            <section key={g} data-open={open || undefined}>
              {g && (
                <h2>
                  <button aria-expanded={open} onClick={() => open || pick(own[0].id)}>
                    {g}
                    <Icon name='plus' />
                  </button>
                </h2>
              )}
              <div>
                <ul inert={!open}>
                  {own.map(o => (
                    <li key={o.id}>
                      <button aria-current={o.id === a.id ? 'true' : undefined} onPointerEnter={() => fetchSoon(o.views[0])} onClick={() => pick(o.id)}>
                        {o.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )
        })}
      </nav>
      <div className='made-show' ref={stage}>
        <div
          className='stage'
          onTouchStart={e => (touch.current = e.touches[0].clientX)}
          onTouchEnd={e => {
            const d = e.changedTouches[0].clientX - touch.current

            if (Math.abs(d) > 50) go(d < 0 ? 1 : -1)
          }}
        >
          <div key={a.id + n} style={{ '--sum': wide(view), '--n': view.length } as React.CSSProperties}>
            {view.map(s => (
              <button key={s.image + s.clip} style={{ '--shape': SHAPE[s.frame] } as React.CSSProperties} aria-label={`Open: ${s.title}`} onClick={() => setAt(a.steps.indexOf(s))}>
                <Clip src={s.clip} poster={s.image} alt='' now play={s.clip ? clips[turn % clips.length] === s : undefined} />
              </button>
            ))}
          </div>
        </div>
        <div className='made-bar'>
          <p aria-live='polite'>
            <strong>{a.title}</strong>
            {a.line}
          </p>
          <button className='round' aria-label='Previous' onPointerEnter={() => fetchSoon(list.find(o => o.id === beside(-1)[0])?.views[beside(-1)[1]])} onClick={() => go(-1)}>
            <Icon name='left' />
          </button>
          <button className='round' aria-label='Next' onPointerEnter={() => fetchSoon(list.find(o => o.id === beside(1)[0])?.views[beside(1)[1]])} onClick={() => go(1)}>
            <Icon name='right' />
          </button>
        </div>
      </div>
      <Viewer photos={a.steps.map(s => ({ src: s.image, clip: s.clip, alt: `${a.title}: ${s.title}. ${s.text}` }))} at={at} setAt={setAt} />
    </div>
  )
}
