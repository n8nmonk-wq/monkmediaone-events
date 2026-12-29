'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'

import Face from '@/components/Face'
import Icon from '@/components/Icon'
import { sendEnquiry } from '@/lib/enquiry-actions'

const KINDS = ['summit', 'conference', 'expo', 'hackathon', 'delegation visit', 'round table', 'launch', 'different kind of event']
const SIZES = ['fewer than 100', '100 to 500', '500 to 2,000', '2,000 to 10,000', 'more than 10,000']

/** The enquiry as one short message with gaps to fill in. */
export default function EnquiryForm({ title, whatsapp }: { title: string; whatsapp: string }) {
  const [state, send, busy] = useActionState(sendEnquiry, null)
  const [v, setV] = useState({ name: '', org: '', kind: '', size: '', place: '', when: '', reach: '', more: '' })
  const done = useRef<HTMLDivElement>(null)
  const text = [
    `Hi, this is ${v.name || '...'}${v.org && ` from ${v.org}`}.`,
    v.kind && `We are planning a ${v.kind}${v.size && ` for ${v.size} people`}${v.place && ` in ${v.place}`}${v.when && `, ${v.when}`}.`,
    v.more
  ]
    .filter(Boolean)
    .join(' ')
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`

  useEffect(() => {
    if (state?.ok) done.current?.focus()
  }, [state])

  const gap = (key: keyof typeof v, label: string, hint: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}, end = '') => (
    <span className='gap'>
    <input name={key} aria-label={label} placeholder={hint} value={v[key]} maxLength={key === 'more' ? 2000 : key === 'reach' ? 200 : 120} style={{ width: `${Math.max(v[key].length, hint.length) + 1.5}ch` }} onChange={e => setV({ ...v, [key]: e.target.value })} {...more} />
      {end}
    </span>
  )
  const pick = (key: 'kind' | 'size', label: string, hint: string, options: string[]) => (
    <select name={key} aria-label={label} value={v[key]} data-empty={!v[key] || undefined} onChange={e => setV({ ...v, [key]: e.target.value })}>
      <option value=''>{hint}</option>
      {options.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  if (state?.ok)
    return (
      <div className='ask'>
        <div ref={done} tabIndex={-1} className='wrap ask-say' role='status'>
          <h1>Thank you, {state.name}.</h1>
          <p>We have your message.</p>
          <a className='btn' href={wa}>
            <Face icon='whatsapp'>Continue on WhatsApp</Face>
          </a>
        </div>
      </div>
    )

  return (
    <form
      className='ask'
      onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)

        // One gap takes either; the server keeps them apart.
        data.set(v.reach.includes('@') ? 'email' : 'phone', v.reach)
        startTransition(() => send(data))
      }}
    >
      <div className='wrap ask-say'>
        <h1>{title}</h1>
        <p>
          We’re planning a {pick('kind', 'Kind of event', 'kind of event', KINDS)} for {pick('size', 'How many guests', 'how many', SIZES)} guests in {gap('place', 'City or venue', 'city')} around {gap('when', 'Date or month', 'month', {}, '.')} I’m {gap('name', 'Your name', 'your name', { autoComplete: 'name', required: true })} from {gap('org', 'Your organisation', 'organisation', { autoComplete: 'organization' }, '.')} Reach me on{' '}
          {gap('reach', 'Phone number or email', 'phone or email', { required: true }, '.')} {gap('more', 'Anything else we should know', 'Anything else?')}
        </p>
        <input className='ask-trap' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true' />
      </div>
      <div className='wrap row ask-send'>
        <button className='btn' disabled={busy}>
          <Face>{busy ? 'Sending' : 'Send'}</Face>
        </button>
        <a className='round' href={wa} aria-label='Send on WhatsApp instead' title='Send on WhatsApp instead'>
          <Icon name='whatsapp' />
        </a>
        <p className='ask-error' role='alert'>
          {state?.error}
        </p>
      </div>
    </form>
  )
}
