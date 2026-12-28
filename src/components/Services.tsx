'use client'

import { useEffect, useRef, useState } from 'react'

import Link from 'next/link'

import type { Chapter, Tool } from '@/lib/types'

/* Everything in these screens is a sample. Nothing typed here is sent or stored. */
const KINDS = [
  { id: 'Student', asks: ['College', 'Year of study'], hints: ['Where you study', 'Second year'], door: 'Student entrance' },
  { id: 'Speaker', asks: ['Your topic', 'What you need on stage'], hints: ['What you will talk about', 'Clicker, own laptop'], door: 'Stage entrance' },
  { id: 'Press', asks: ['Publication', 'People in your team'], hints: ['Newspaper, channel or website', '2'], door: 'Press desk' },
  { id: 'Delegate', asks: ['Company', 'Who you want to meet'], hints: ['Where you work', 'Investors, partners'], door: 'Main gate' }
]
type Guest = { name: string; kind: string }

function Register({ guest, onGuest }: { guest: Guest | null; onGuest: (g: Guest | null) => void }) {
  const [kind, setKind] = useState(0)
  const [name, setName] = useState('')
  const k = KINDS[kind]

  if (guest)
    return (
      <div className='ui ui-done' role='status'>
        <svg viewBox='0 0 48 48' aria-hidden='true'>
          <path d='M12 25l8 8 16-18' pathLength='1' />
        </svg>
        <h3>{guest.kind === 'Press' ? `Thanks, ${guest.name}. We’ll confirm shortly.` : `You’re registered, ${guest.name}.`}</h3>
        <p>{guest.kind === 'Press' ? 'Press goes to your team for approval first.' : `Come in by the ${KINDS.find(x => x.id === guest.kind)!.door.toLowerCase()}. The gate is expecting you.`}</p>
        <button type='button' className='link' onClick={() => onGuest(null)}>
          Register someone else
        </button>
      </div>
    )

  return (
    <form
      className='ui'
      onSubmit={e => {
        e.preventDefault()
        onGuest({ name: name.trim().split(/\s+/)[0] || 'Riya', kind: k.id })
      }}
    >
      <h3>Register</h3>
      <div className='ui-tabs' role='group' aria-label='Coming as'>
        {KINDS.map((x, i) => (
          <button key={x.id} type='button' aria-pressed={i === kind} onClick={() => setKind(i)}>
            {x.id}
          </button>
        ))}
      </div>
      <label>
        Full name
        <input value={name} onChange={e => setName(e.target.value)} placeholder='Riya Shah' maxLength={30} autoComplete='off' />
      </label>
      {k.asks.map((a, i) => (
        <label key={k.id + a} className='ui-new'>
          {a}
          <input placeholder={k.hints[i]} maxLength={60} autoComplete='off' />
        </label>
      ))}
      <button className='btn'>Register</button>
    </form>
  )
}

const QUEUE = [
  { name: 'Arjun', kind: 'Student', ok: true },
  { name: 'Neha', kind: 'Speaker', ok: true },
  { name: 'Kabir', kind: 'Delegate', ok: false },
  { name: 'Sara', kind: 'Delegate', ok: true },
  { name: 'Dev', kind: 'Press', ok: true }
]

function Entry({ guest, on }: { guest: Guest | null; on: boolean }) {
  const [n, setN] = useState(0)
  const queue = guest ? [{ ...guest, ok: true }, ...QUEUE] : QUEUE
  const who = queue[n % queue.length]
  const inside = (kind: string) => queue.filter((q, i) => q.ok && q.kind === kind && i <= n % queue.length).length + Math.floor(n / queue.length) * queue.filter(q => q.ok && q.kind === kind).length
  const base = [268, 31, 24, 412]

  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setN(v => v + 1), 2600)

    return () => clearInterval(t)
  }, [on])

  return (
    <div className='ui ui-gate'>
      <div className='gate-now' data-ok={who.ok} key={n}>
        <svg viewBox='0 0 48 48' aria-hidden='true'>
          <path d={who.ok ? 'M12 25l8 8 16-18' : 'M15 15l18 18M33 15L15 33'} pathLength='1' />
        </svg>
        <h3>{who.ok ? `Welcome, ${who.name}` : 'Already used'}</h3>
        <p>{who.ok ? `${who.kind}, ${KINDS.find(k => k.id === who.kind)!.door.toLowerCase()}` : `${who.name} came in at 9:42`}</p>
      </div>
      <ul className='ui-rows'>
        {KINDS.map((k, i) => (
          <li key={k.id}>
            {k.door}
            <strong>{base[i] + inside(k.id)}</strong>
          </li>
        ))}
      </ul>
      <button type='button' className='btn' onClick={() => setN(v => v + 1)}>
        Scan the next guest
      </button>
    </div>
  )
}

const ANSWERS = ['To learn something new', 'To meet people', 'To show our work']

function Hall({ on }: { on: boolean }) {
  const [votes, setVotes] = useState([86, 104, 41])
  const [mine, setMine] = useState(-1)
  const all = votes.reduce((a, b) => a + b)

  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    const t = setInterval(() => {
      const k = [1, 0, 1, 2, 0, 0, 1][i++ % 7]

      setVotes(v => v.map((x, n) => (n === k ? x + 1 + (i % 3) : x)))
    }, 900)

    return () => clearInterval(t)
  }, [on])

  return (
    <div className='ui ui-poll'>
      <h3>What brought you here today?</h3>
      {ANSWERS.map((a, i) => (
        <button
          key={a}
          type='button'
          aria-pressed={mine === i}
          style={{ '--v': votes[i] / Math.max(...votes) } as React.CSSProperties}
          onClick={() => {
            setVotes(v => v.map((x, n) => x + Number(n === i) - Number(n === mine)))
            setMine(i)
          }}
        >
          <span>{a}</span>
          <strong>{Math.round((votes[i] / all) * 100)}%</strong>
        </button>
      ))}
      <p>{all} people have answered</p>
    </div>
  )
}

const PEOPLE = [
  { name: 'Meera Joshi', what: 'Investor, clean energy', at: '11:40', table: 6 },
  { name: 'Rohan Patel', what: 'Founder, farm software', at: '12:20', table: 2 },
  { name: 'Aisha Khan', what: 'Head of partnerships', at: '3:00', table: 9 }
]

function Meetings() {
  const [asked, setAsked] = useState<Record<number, 'sent' | 'yes'>>({ 0: 'yes' })

  const ask = (i: number) => {
    setAsked(a => ({ ...a, [i]: 'sent' }))
    setTimeout(() => setAsked(a => ({ ...a, [i]: 'yes' })), 1100)
  }

  return (
    <div className='ui ui-people'>
      <h3>People to meet</h3>
      <ul>
        {PEOPLE.map((p, i) => (
          <li key={p.name}>
            <div>
              <strong>{p.name}</strong>
              <p>{p.what}</p>
            </div>
            <div aria-live='polite'>
              {asked[i] === 'yes' ? (
                <p className='people-yes'>
                  <strong>{p.at}</strong> Table {p.table}
                </p>
              ) : (
                <button type='button' className='btn' disabled={asked[i] === 'sent'} onClick={() => ask(i)}>
                  {asked[i] ? 'Asking' : 'Ask to meet'}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const HOURS = [
  ['9', 148],
  ['10', 264],
  ['11', 182],
  ['12', 74],
  ['1', 38],
  ['2', 121],
  ['3', 96],
  ['4', 29]
] as const

function Report() {
  const [at, setAt] = useState(1)

  return (
    <div className='ui ui-report'>
      <h3>Arrivals today</h3>
      <p className='report-now' aria-live='polite'>
        <strong>{HOURS[at][1]}</strong> came in between {HOURS[at][0]} and {HOURS[at + 1]?.[0] ?? 5}
      </p>
      <div className='report-bars'>
        {HOURS.map(([h, v], i) => (
          <button key={h} type='button' aria-label={`${h} o’clock, ${v} people`} aria-pressed={i === at} onClick={() => setAt(i)} onPointerEnter={() => setAt(i)}>
            <i style={{ '--v': v / 264 } as React.CSSProperties} />
            {h}
          </button>
        ))}
      </div>
      <ul className='ui-rows'>
        <li>
          Registered<strong>1,140</strong>
        </li>
        <li>
          Came<strong>952</strong>
        </li>
        <li>
          Meetings held<strong>94</strong>
        </li>
      </ul>
    </div>
  )
}

const TOOL: Record<Chapter['id'], string> = { register: 'registration', entry: 'entry', hall: 'hall', meetings: 'meetings', report: 'dashboard' }

/** One event from the first form to the last report. Each sheet slides over the one before and can be tried. */
export default function Services({ chapters, tools }: { chapters: Chapter[]; tools: Tool[] }) {
  const root = useRef<HTMLElement>(null)
  const [guest, setGuest] = useState<Guest | null>(null)
  const [on, setOn] = useState('')

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setOn((e.target as HTMLElement).dataset.id!)), { rootMargin: '-45% 0px -45% 0px' })

    root.current!.querySelectorAll('.sheet').forEach(s => io.observe(s))

    return () => io.disconnect()
  }, [chapters])

  return (
    <section ref={root} className='sheets'>
      {chapters.map(c => {
        const tool = tools.find(t => t.id === TOOL[c.id])

        return (
          <article key={c.id} className='sheet' data-id={c.id} data-on={on === c.id || undefined}>
            <div className='wrap sheet-in'>
              <div className='sheet-words'>
                <h2>{c.title}</h2>
                <p className='lead'>{c.text}</p>
                {tool && (
                  <Link className='link' href={`/software#${tool.id}`}>
                    {tool.title}
                  </Link>
                )}
              </div>
              <div className='sheet-try'>
                {c.id === 'register' && <Register guest={guest} onGuest={setGuest} />}
                {c.id === 'entry' && <Entry key={guest?.name ?? ''} guest={guest} on={on === 'entry'} />}
                {c.id === 'hall' && <Hall on={on === 'hall'} />}
                {c.id === 'meetings' && <Meetings />}
                {c.id === 'report' && <Report />}
                <p className='sheet-note'>Try it. This is a sample, so nothing is saved.</p>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
