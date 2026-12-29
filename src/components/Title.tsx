'use client'

import { useEffect, useRef, type CSSProperties } from 'react'

const SVG = 'http://www.w3.org/2000/svg'

/** Turns one letter into its own technical drawing: a moving dashed outline in a selection box, with its real size. */
function inspect(el: HTMLElement) {
  if (el.dataset.on) return
  el.dataset.on = 'true'
  el.querySelector('svg')?.remove()
  const css = getComputedStyle(el)
  const size = parseFloat(css.fontSize)
  const g = document.createElement('canvas').getContext('2d')!

  g.font = `${css.fontWeight} ${size}px ${css.fontFamily}`
  const m = g.measureText(el.dataset.ch!)
  // Where the letters stand inside a line of this height
  const base = (el.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
  const pad = size * 0.05
  const [x, y] = [-m.actualBoundingBoxLeft - pad, base - m.actualBoundingBoxAscent - pad]
  const [w, h] = [m.actualBoundingBoxRight + m.actualBoundingBoxLeft + pad * 2, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + pad * 2]
  const svg = document.createElementNS(SVG, 'svg')
  const add = (tag: string, at: Record<string, string | number>, text = '') => {
    const n = document.createElementNS(SVG, tag)

    Object.entries(at).forEach(([k, v]) => n.setAttribute(k, String(v)))
    n.textContent = text
    svg.append(n)
  }

  add('rect', { class: 'box', x, y, width: w, height: h })
  add('text', { class: 'line', x: 0, y: base, style: `stroke-width:${Math.min(3, 1 + size / 50)}` }, el.dataset.ch)
  // Covers the inside half of the line, and with it the seams where a letter's strokes cross
  add('text', { class: 'body', x: 0, y: base }, el.dataset.ch)
  for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) add('rect', { class: 'dot', x: a - 3, y: b - 3, width: 6, height: 6 })
  // Small letters have no room for their size above them.
  if (size > 60) add('text', { class: 'size', x, y: y - 8 }, `${Math.round(w - pad * 2)} × ${Math.round(h - pad * 2)}`)
  el.append(svg)
}
function release(el: HTMLElement) {
  if (!el.dataset.on) return
  delete el.dataset.on
  setTimeout(() => !el.dataset.on && el.querySelector('svg')?.remove(), 450)
}

function Letters({ text, from = 0 }: { text: string; from?: number }) {
  let n = from

  return text.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className='tw'>
        {[...word].map((c, j) => (
          <span className='tc' key={j} data-ch={c} style={{ '--n': n++ } as CSSProperties}>
            <span>{c}</span>
          </span>
        ))}
      </span>
    </span>
  ))
}

/** The heading of the first screen: its letters rise into place and can be inspected one by one. Left alone, it inspects itself. With `strike`, that word is struck out and `instead` written in its place, over and over. */
export default function Title({ text, strike, instead }: { text: string; strike?: string; instead?: string }) {
  const root = useRef<HTMLHeadingElement>(null)
  const at = strike && instead ? text.indexOf(strike) : -1

  useEffect(() => {
    const el = root.current!

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const swap = el.querySelector<HTMLElement>('.swap')
    let [seen, held] = [false, false]
    let on: HTMLElement | null = null
    let step = 0
    const pick = (next: HTMLElement | null) => {
      if (next === on) return
      if (on) release(on)
      on = next
      if (on) inspect(on)
    }
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const next = (e.target as HTMLElement).closest<HTMLElement>('.tc')

      held = true
      if (next && !next.closest('[data-off]')) pick(next)
    }
    const out = () => {
      held = false
      pick(null)
    }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) el.dataset.in = 'true'
      else pick(null)
    }, { threshold: 0.3 })
    const walk = setInterval(() => {
      if (!seen || held) return
      const all = [...el.querySelectorAll<HTMLElement>('.tc')].filter(c => !c.closest('.swap'))

      // Every other beat rests, so that the heading stays easy to read.
      pick(step++ % 2 ? null : all[(step * 5 + 3) % all.length])
    }, 1300)

    // software, struck out, experience, and round again
    const stages: [string, number][] = [['old', 2400], ['strike', 900], ['new', 4200]]
    let [stage, timer] = [0, 0]
    const go = () => {
      const [name, wait] = stages[stage++ % stages.length]

      if (swap) swap.dataset.stage = name
      timer = window.setTimeout(go, wait)
    }

    // Beside other words the place is as wide as the word in it.
    swap?.querySelectorAll<HTMLElement>(':scope > span').forEach((w, i) => swap.style.setProperty(i ? '--new' : '--old', `${w.offsetWidth / parseFloat(getComputedStyle(w).fontSize)}em`))
    if (swap) go()
    el.addEventListener('pointerover', over)
    el.addEventListener('pointerleave', out)
    io.observe(el)

    return () => {
      clearInterval(walk)
      clearTimeout(timer)
      io.disconnect()
      if (on) release(on)
      el.removeEventListener('pointerover', over)
      el.removeEventListener('pointerleave', out)
    }
  }, [])

  return (
    <h1 className='title' ref={root}>
      <span className='sr'>{text}</span>
      <span aria-hidden='true'>
        {at < 0 ? (
          <Letters text={text} />
        ) : (
          <>
            <span className='part'>
              <Letters text={text.slice(0, at).trim()} />
            </span>
            <span className='swap' data-stage='old'>
              <span className='swap-old'>
                <Letters text={strike!} />
                <svg viewBox='0 0 100 10' preserveAspectRatio='none'>
                  <path d='M1 6.4 C 22 3.4, 47 7.6, 68 4.6 S 92 4.4, 99 5.2' />
                </svg>
              </span>
              <span className='swap-new'>
                <Letters text={instead!} />
              </span>
            </span>
            <span className='part'>
              <Letters text={text.slice(at + strike!.length).trim()} from={at} />
            </span>
          </>
        )}
      </span>
    </h1>
  )
}
