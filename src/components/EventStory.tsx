'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import Icon from '@/components/Icon'
import Moving from '@/components/Moving'
import type { Activity } from '@/lib/types'

/** As many as this simply stand side by side, with nothing to press. */
const FEW = 3

/** What we set up at an event: one list of names, and the chosen one shown. It stands beside the list, or on a phone inside it. */
export default function EventStory({ items }: { items: Activity[] }) {
  const [at, setAt] = useState(0)
  const pressed = useRef<{ row: HTMLElement; top: number } | null>(null)
  const show = (a: Activity, name?: boolean) => (
    <div className='made-show'>
      <div key={a.id}>
        {a.image ? <img src={a.image} alt='' loading='lazy' /> : <Moving id={a.id} />}
        {name && <h3>{a.title}</h3>}
        <p>{a.line}</p>
      </div>
    </div>
  )

  // On a phone the row above closes as this one opens, so the page is moved to keep the pressed row under the thumb.
  useLayoutEffect(() => {
    if (!pressed.current) return
    const { row, top } = pressed.current
    const moved = row.getBoundingClientRect().top - top

    pressed.current = null
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' })
  }, [at])

  return (
    <section className='wrap made'>
      <h2 className='sr'>What we set up</h2>
      {items.length <= FEW ? (
        <ul className='made-few'>
          {items.map(a => (
            <li key={a.id}>{show(a, true)}</li>
          ))}
        </ul>
      ) : (
        <div>
          <ul style={{ '--rows': Math.ceil(items.length / 2) } as React.CSSProperties}>
            {items.map((a, i) => (
              <li key={a.id}>
                <button
                  aria-expanded={i === at}
                  onClick={e => {
                    pressed.current = { row: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top }
                    setAt(i)
                  }}
                >
                  {a.title}
                  <Icon name='right' />
                </button>
                {i === at && show(a)}
              </li>
            ))}
          </ul>
          {show(items[at])}
        </div>
      )}
    </section>
  )
}
