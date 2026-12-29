'use client'

import { useEffect, useRef, useState } from 'react'

import Clip from '@/components/Clip'
import Viewer from '@/components/Viewer'
import type { Activity, Frame } from '@/lib/types'

const SHAPE: Record<Frame, number> = { tv: 16 / 9, laptop: 1600 / 1142, kiosk: 9 / 16, phone: 390 / 844, photo: 3 / 4 }
/** Pictures of one thing we made; a moving one goes first, because it says most. */
const seen = (a: Activity) => a.steps.filter(s => s.image || s.clip).sort((x, y) => +!!y.clip - +!!x.clip)

/** Everything we made for one event: the names on one side, and what the chosen one looks like on the other. */
export default function Stage({ items }: { items: Activity[] }) {
  const list = items.filter(a => seen(a).length)
  const root = useRef<HTMLUListElement>(null)
  const held = useRef(false)
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [on, setOn] = useState(0)
  const [live, setLive] = useState(false)
  const [at, setAt] = useState<number | null>(null)
  const longest = Math.max(...list.map(a => a.title.length))
  const photos = list[on] ? seen(list[on]).map(s => ({ src: s.image, clip: s.clip, alt: `${list[on].title}: ${s.title}. ${s.text}` })) : []

  useEffect(() => {
    const el = root.current!
    const n = [...el.children].findIndex(li => li.id === decodeURIComponent(location.hash.slice(1)))

    if (n >= 0) {
      held.current = true
      setOn(n)
    }
    const wide = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
    let timer: ReturnType<typeof setInterval>
    const io = new IntersectionObserver(
      ([e]) => {
        clearInterval(timer)
        setLive(e.isIntersecting)
        // It moves on by itself until someone takes over. On phones that would push the page around.
        if (e.isIntersecting && wide.matches) timer = setInterval(() => !held.current && setOn(i => (i + 1) % el.children.length), 4600)
      },
      { threshold: 0.15 }
    )

    io.observe(el)

    return () => {
      clearInterval(timer)
      clearTimeout(wait.current)
      io.disconnect()
    }
  }, [])

  // On phones the pictures above close as a new one opens, which can push the opened name off the top.
  useEffect(() => {
    const li = root.current!.children[on]

    if (held.current && matchMedia('(max-width: 899px)').matches && li.getBoundingClientRect().top < 12) li.scrollIntoView({ block: 'start' })
  }, [on])

  const open = (i: number, after = 0) => {
    held.current = true
    clearTimeout(wait.current)
    wait.current = setTimeout(() => setOn(i), after)
  }

  return (
    <div className='wrap'>
      <ul ref={root} className='stage' style={{ '--n': list.length, '--long': longest } as React.CSSProperties} onPointerEnter={() => (held.current = true)}>
        {list.map((a, i) => (
          <li key={a.id} id={a.id} data-on={on === i || undefined}>
            {/* The short wait lets the mouse cross other names on its way to the pictures. */}
            <button className='stage-name' aria-expanded={on === i} onClick={() => open(i)} onFocus={e => e.target.matches(':focus-visible') && open(i)} onPointerEnter={e => e.pointerType === 'mouse' && open(i, 110)} onPointerLeave={() => clearTimeout(wait.current)}>
              {a.title}
            </button>
            {on === i && (
              <div className='stage-show'>
                <div className='stage-strip'>
                  {seen(a).map((s, n) => (
                    <button key={s.image + s.clip} aria-label={`Open: ${s.title}`} style={{ '--shape': SHAPE[s.frame], '--i': n } as React.CSSProperties} onClick={() => setAt(n)}>
                      <Clip src={s.clip} poster={s.image} alt='' play={live && at === null} />
                    </button>
                  ))}
                </div>
                <p>
                  {a.line}
                  {a.facts.length > 0 && <span>{a.facts.map(f => `${f.value} ${f.label}`).join(', ')}</span>}
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Viewer photos={photos} at={at} setAt={setAt} />
    </div>
  )
}
