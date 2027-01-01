'use client'

import { useState } from 'react'

import Clip from '@/components/Clip'
import Viewer from '@/components/Viewer'
import type { Photo } from '@/lib/types'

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

/** Photos and clips in columns of uneven heights. Each opens large. */
export default function Pins({ photos }: { photos: Photo[] }) {
  const [at, setAt] = useState<number | null>(null)
  let upright = 0
  const talls = photos.map(p => (p.wide ? 0.72 : TALL[upright++ % TALL.length]) * 20)
  const [two, three, four] = [2, 3, 4].map(n => columns(talls, n))

  return (
    <div className='pins'>
      <div className='pins-box'>
        <ul>
          {photos.map((p, i) => (
            <li key={p.src} style={{ '--c2': two[i][0], '--s2': two[i][1], '--c3': three[i][0], '--s3': three[i][1], '--c4': four[i][0], '--s4': four[i][1]} as React.CSSProperties}>
              <button aria-label={`Open: ${p.alt}`} onClick={() => setAt(i)}>
                <Clip src={p.clip ?? ''} poster={p.src} alt='' />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Viewer photos={photos} at={at} setAt={setAt} />
    </div>
  )
}
