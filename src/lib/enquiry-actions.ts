'use server'

import { randomUUID } from 'node:crypto'

import { addEnquiry } from '@/lib/store'
import type { Enquiry } from '@/lib/types'

export type EnquiryState = { ok: boolean; error?: string; name?: string } | null

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string, max = 120) => String(form.get(k) ?? '').trim().slice(0, max)
  const e: Enquiry = {
    id: randomUUID(),
    at: new Date().toISOString(),
    kind: get('kind'),
    size: get('size'),
    place: get('place'),
    when: get('when'),
    needs: form.getAll('needs').slice(0, 20).map(n => String(n).slice(0, 80)),
    more: get('more', 2000),
    name: get('name'),
    org: get('org'),
    email: get('email', 200),
    phone: get('phone', 40)
  }

  // A field people never see. Whoever fills it in is not a person.
  if (get('website')) return { ok: true, name: e.name }
  if (!e.name) return { ok: false, error: 'Please add your name.' }
  if (!e.email && !e.phone) return { ok: false, error: 'Please add an email or a phone number, so we can reply.' }
  if (e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) return { ok: false, error: 'That email address looks incomplete.' }
  if (e.phone && e.phone.replace(/\D/g, '').length < 7) return { ok: false, error: 'That phone number looks too short.' }

  try {
    if (await addEnquiry(e)) return { ok: true, name: e.name }
  } catch (err) {
    console.error('Enquiry not saved', err instanceof Error ? err.message : err)
  }

  return { ok: false, error: 'We could not save this just now. Your answers are still here. Try again, or send them on WhatsApp.' }
}
