'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'

import { readEventName } from '@/lib/event-name'
import { sendEnquiry } from '@/lib/enquiry-actions'

const KINDS = ['summit', 'conference', 'expo', 'hackathon', 'delegation visit', 'round table', 'launch', 'different kind of event']
const SIZES = ['up to 100', '100 to 500', '500 to 2,000', '2,000 to 10,000', 'more than 10,000']

/** The enquiry as a few sentences with gaps. The logo beside it fills up, one bar for each part. */
export default function EnquiryForm({ whatsapp, needs }: { whatsapp: string; needs: string[] }) {
  const [state, send, busy] = useActionState(sendEnquiry, null)
  const [v, setV] = useState({ kind: '', size: '', place: '', when: '', more: '', name: '', org: '', email: '', phone: '' })
  const [want, setWant] = useState<string[]>([])
  const done = useRef<HTMLDivElement>(null)
  const share = (...all: unknown[]) => all.filter(Boolean).length / all.length
  const full = [share(v.kind, v.size, v.place, v.when), want.length || v.more ? 1 : 0, share(v.name, v.org, v.email || v.phone)]
  const text = [
    `Hi, this is ${v.name || '...'}${v.org && ` from ${v.org}`}.`,
    v.kind && `We are organising a ${v.kind}${v.size && ` for ${v.size} people`}${v.place && ` in ${v.place}`}${v.when && `, ${v.when}`}.`,
    want.length > 0 && `We need: ${want.join(', ')}.`,
    v.more
  ]
    .filter(Boolean)
    .join(' ')
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`

  useEffect(() => {
    if (state?.ok) done.current?.focus()
  }, [state])

  // The name given on the home page comes along, where it can still be changed.
  useEffect(() => {
    const name = readEventName().trim()

    if (name) startTransition(() => setV(v => (v.more ? v : { ...v, more: `Our event is called ${name}.` })))
  }, [])

  const gap = (key: keyof typeof v, label: string, hint: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input name={key} aria-label={label} placeholder={hint} value={v[key]} maxLength={key === 'email' ? 200 : 120} style={{ width: `${Math.max(v[key].length, hint.length) + 1.5}ch` }} onChange={e => setV({ ...v, [key]: e.target.value })} {...more} />
  )
  const pick = (key: 'kind' | 'size', label: string, hint: string, options: string[]) => (
    <select name={key} aria-label={label} value={v[key]} data-empty={!v[key] || undefined} onChange={e => setV({ ...v, [key]: e.target.value })}>
      <option value=''>{hint}</option>
      {options.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  return (
    <div className='ask-in'>
      {state?.ok ? (
        <div ref={done} tabIndex={-1} className='ask-done' role='status'>
          <p className='ask-big'>Thank you, {state.name}. Our team has it now.</p>
          <p className='lead'>In a hurry? Send the same message on WhatsApp and talk to us today.</p>
          <a className='btn' href={wa}>
            Continue on WhatsApp
          </a>
        </div>
      ) : (
        <form
          onSubmit={e => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)

            startTransition(() => send(data))
          }}
        >
          <p className='ask-big'>
            We are organising a {pick('kind', 'Kind of event', 'kind of event', KINDS)} for {pick('size', 'Number of people', 'how many', SIZES)} people in {gap('place', 'City or venue', 'city or venue')} around {gap('when', 'Date or month', 'date or month')}.
          </p>
          <fieldset>
            <legend className='ask-big'>We need</legend>
            <div className='ask-needs'>
              {[...needs, 'The whole event, organised'].map(n => (
                <label key={n}>
                  <input type='checkbox' name='needs' value={n} checked={want.includes(n)} onChange={() => setWant(want.includes(n) ? want.filter(x => x !== n) : [...want, n])} />
                  {n}
                </label>
              ))}
            </div>
            <textarea name='more' aria-label='Anything else we should know' placeholder='Anything else we should know?' rows={2} maxLength={2000} value={v.more} onChange={e => setV({ ...v, more: e.target.value })} />
          </fieldset>
          <p className='ask-big'>
            I am {gap('name', 'Your name', 'your name', { autoComplete: 'name', required: true })} from {gap('org', 'Your organisation', 'your organisation', { autoComplete: 'organization' })}. Write to {gap('email', 'Email', 'email', { type: 'email', autoComplete: 'email' })} or call {gap('phone', 'Phone number', 'phone number', { type: 'tel', autoComplete: 'tel' })}.
          </p>
          <input className='ask-trap' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true' />
          <div className='row'>
            <button className='btn' disabled={busy}>
              {busy ? 'Sending' : 'Send'}
            </button>
            <a className='link' href={wa}>
              Send on WhatsApp instead
            </a>
          </div>
          <p className='ask-error' role='alert'>
            {state?.error}
          </p>
          <p className='note'>We use this only to reply to you.</p>
        </form>
      )}
      <svg className='ask-bars' viewBox='0 0 190 150' aria-hidden='true'>
        {['#ffc24f', '#5572f9', '#fd605f'].map((c, i) => (
          <g key={c} stroke={c} transform={`translate(${i * 48} 0)`}>
            <path d='M14 136L74 14' opacity='0.18' />
            <path d='M14 136L74 14' pathLength='1' strokeDasharray='1 2' strokeDashoffset={1 - (state?.ok ? 1 : full[i])} opacity={state?.ok || full[i] ? 1 : 0} />
          </g>
        ))}
      </svg>
    </div>
  )
}
