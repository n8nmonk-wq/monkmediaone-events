'use client'

import { useState } from 'react'

import Link from 'next/link'

import Living from '@/components/Living'
import { PIC, PICTURES } from '@/lib/pictures'

const pct = (n: number, of: number) => `${(n / of) * 100}%`

/** The first screen: what we do, and one event with only our part of it in colour. Pointing at a coloured piece says what it is. */
export default function Opening({ title, text }: { title: string; text: string }) {
  const [on, setOn] = useState<string | null>(null)
  const { pieces } = PICTURES.wide

  return (
    <section className='open'>
      <div className='open-say wrap'>
        <h1>{title}</h1>
        <p className='lead' key={on}>
          {pieces.find(p => p.id === on)?.says ?? text}
        </p>
        <Link className='btn' href='/contact'>
          Plan your event
        </Link>
      </div>
      <div className='open-pic'>
        <div>
          <Living id='wide' eager focus={on} alt='A large event seen from above, in greys. Only the software is in colour: the entrance readers and sign-in screen, a bike race, a motion game, a flying game and a wall of live reports.' />
          {pieces.map(p =>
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
