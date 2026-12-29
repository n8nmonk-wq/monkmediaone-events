'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

import Heading from '@/components/Heading'
import Clip from '@/components/Clip'
import Viewer from '@/components/Viewer'
import type { Photo } from '@/lib/types'

type Pin = Photo & { album: string }

/** Upright pictures are cut to different heights, so that the columns never line up. */
const TALL = [1.62, 1.2, 1.4, 1, 1.75, 1.3, 1.5]

/** Puts each picture in the shortest column, then evens the columns out, so that all of them end on one line. */
function columns(talls: number[], n: number) {
  const cols: number[][] = Array.from({ length: n }, () => [])
  const sum = (c: number[]) => c.reduce((a, i) => a + talls[i], 0)
  const at: [column: number, rows: number][] = []

  talls.forEach((_, i) => cols.reduce((a, c) => (sum(c) < sum(a) ? c : a)).push(i))
  const end = Math.round(talls.reduce((a, t) => a + t, 0) / n)

  cols.forEach((c, x) => {
    const k = end / (sum(c) || 1)
    let [exact, used] = [0, 0]

    c.forEach(i => {
      exact += talls[i] * k
      at[i] = [x + 1, Math.round(exact) - used]
      used = Math.round(exact)
    })
  })

  return at
}

/** Photos and clips in columns of uneven heights. With a title they can be narrowed down to one event. */
export default function Pins({ title, albums = [], photos }: { title?: string; albums?: { id: string; title: string }[]; photos: Pin[] }) {
  const [only, setOnly] = useState('')
  const [at, setAt] = useState<number | null>(null)
  const shown = only ? photos.filter(p => p.album === only) : photos
  let upright = 0
  const talls = shown.map(p => (p.wide ? 0.72 : TALL[upright++ % TALL.length]) * 20)
  const [two, three, four] = [2, 3, 4].map(n => columns(talls, n))

  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))

    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (albums.some(a => a.id === id)) setOnly(id)
  }, [albums])

  const show = (id: string) => {
    const set = () => flushSync(() => setOnly(id))

    history.replaceState(null, '', id ? `#${id}` : location.pathname)
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(set)
    else set()
  }

  return (
    <section className='wrap pins'>
      {title && (
        <header>
          <Heading as='h1' text={title} move='focus' />
          {albums.length > 1 && (
            <div>
              {[{ id: '', title: 'All' }, ...albums].map(a => (
                <button key={a.id} aria-pressed={only === a.id} onClick={() => show(a.id)}>
                  {a.title}
                </button>
              ))}
            </div>
          )}
        </header>
      )}
      <div className='pins-box'>
        <ul>
          {shown.map((p, i) => (
            <li key={p.album + p.src} style={{ '--c2': two[i][0], '--s2': two[i][1], '--c3': three[i][0], '--s3': three[i][1], '--c4': four[i][0], '--s4': four[i][1], viewTransitionName: title ? `pin-${photos.indexOf(p)}` : undefined } as React.CSSProperties}>
              <button aria-label={`Open: ${p.alt}`} onClick={() => setAt(i)}>
                <Clip src={p.clip ?? ''} poster={p.src} alt='' />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Viewer photos={shown} at={at} setAt={setAt} />
    </section>
  )
}
