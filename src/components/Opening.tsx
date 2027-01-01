'use client'

import { useState } from 'react'

import Link from 'next/link'

import Face from '@/components/Face'
import Living from '@/components/Living'
import Title from '@/components/Title'
import { FILM } from '@/lib/film'
import { PIC, PICTURES } from '@/lib/pictures'

const pct = (n: number, of: number) => `${(n / of) * 100}%`

/** The first screen: what we do, and a short film that ends in the whole event, with only what guests enjoy in colour. The text stays; the words for what is happening light up. Pointing at a coloured piece says what it is. */
export default function Opening({ title, mark, text }: { title: string; mark: string; text: string }) {
  const [on, setOn] = useState<string | null>(null)
  const [scene, setScene] = useState<number | null>(null)
  const { pieces } = PICTURES.wide

  const says = pieces.find(p => p.id === on)?.says
  const words = FILM.scenes.map(s => s.word)

  return (
    <section className='open'>
      <div className='open-say wrap'>
        <Title text={title} mark={mark} />
        <p className='lead'>
          {says ??
            text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((w, i) => {
              const n = words.indexOf(w.toLowerCase())

              return n < 0 ? (
                w
              ) : (
                <span key={i} data-on={scene === null || scene === n || undefined}>
                  {w}
                </span>
              )
            })}
        </p>
        <Link className='btn' href='/contact'>
          <Face>Plan your event</Face>
        </Link>
      </div>
      <div className='open-pic'>
        <div>
          <Living id='wide' eager focus={on} onScene={setScene} alt='A large event seen from above, in greys. Only what guests enjoy is in colour: a bike race, a motion game and a flying game.' />
          {(scene === null ? pieces : []).map(p =>
            p.boxes.map(([x, y, w, h], i) => (
              <button
                key={p.id + i}
                aria-label={p.says}
                tabIndex={i ? -1 : undefined}
                style={{ left: pct(x, PIC.w), top: pct(y, PIC.h), width: pct(w, PIC.w), height: pct(h, PIC.h) }}
                onPointerEnter={e => e.pointerType === 'mouse' && setOn(p.id)}
                onPointerLeave={e => e.pointerType === 'mouse' && setOn(null)}
                onFocus={e => e.target.matches(':focus-visible') && setOn(p.id)}
                onBlur={() => setOn(null)}
                onClick={() => setOn(p.id)}
              />
            ))
          )}
        </div>
      </div>
    </section>
  )
}
