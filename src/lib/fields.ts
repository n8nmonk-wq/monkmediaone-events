import type { Section } from '@/lib/types'

/** One description of the content, used to draw the admin forms and to clean what they send back. */
export type Field =
  | { key: string; label: string; type: 'text' | 'area' | 'image' | 'clip' | 'link'; hint?: string; required?: boolean }
  | { key: string; label: string; type: 'toggle'; hint?: string }
  | { key: string; label: string; type: 'choice'; options: { value: string; label: string }[]; hint?: string }
  | { key: string; label: string; type: 'list'; item: string; title: string; fields: Field[]; hint?: string }

const published: Field = { key: 'published', label: 'Show on the website', type: 'toggle' }
const title: Field = { key: 'title', label: 'Title', type: 'text', required: true }
const photos = (key: string, label: string, hint?: string): Field => ({
  key,
  label,
  type: 'list',
  item: 'photo',
  title: 'alt',
  hint,
  fields: [
    { key: 'src', label: 'Photo', type: 'image' },
    { key: 'alt', label: 'What the photo shows', type: 'text' },
    { key: 'wide', label: 'Wide photo', type: 'toggle', hint: 'Takes two places in the gallery.' }
  ]
})

/** A product or a service: what it is, why it matters and how it works. */
const activity: Field[] = [
  published,
  title,
  { key: 'part', label: 'Heading it is listed under', type: 'text', hint: 'For example Games. Leave empty when an event has only a few activities.' },
  { key: 'line', label: 'What it is', type: 'text' },
  { key: 'why', label: 'Why it matters', type: 'area' },
  { key: 'text', label: 'Longer description', type: 'area' },
  {
    key: 'steps',
    label: 'How it works, step by step',
    type: 'list',
    item: 'step',
    title: 'title',
    hint: 'Two or three steps read best.',
    fields: [
      { key: 'title', label: 'Step', type: 'text' },
      { key: 'text', label: 'What happens', type: 'area' },
      {
        key: 'frame',
        label: 'Shown on',
        type: 'choice',
        options: [
          { value: 'photo', label: 'Upright photo' },
          { value: 'tv', label: 'Big screen' },
          { value: 'kiosk', label: 'Upright kiosk' },
          { value: 'phone', label: 'Phone' },
          { value: 'laptop', label: 'Laptop' }
        ]
      },
      { key: 'image', label: 'Picture', type: 'image' },
      { key: 'clip', label: 'Clip', type: 'clip', hint: 'Optional. Address of a short silent MP4.' }
    ]
  },
  {
    key: 'facts',
    label: 'Numbers',
    type: 'list',
    item: 'number',
    title: 'label',
    fields: [
      { key: 'value', label: 'Number', type: 'text' },
      { key: 'label', label: 'What it counts', type: 'text' }
    ]
  }
]

export const sections: Record<Section, { label: string; item?: string; path: string; fields: Field[] }> = {
  events: {
    label: 'Events',
    item: 'event',
    path: '/events',
    fields: [
      published,
      title,
      { key: 'place', label: 'Place', type: 'text' },
      { key: 'dates', label: 'Dates', type: 'text' },
      { key: 'host', label: 'Hosted by', type: 'text' },
      { key: 'line', label: 'One line', type: 'text' },
      { key: 'text', label: 'Story', type: 'area' },
      photos('covers', 'Cover photos', 'The first three are shown.'),
      {
        key: 'activities',
        label: 'Activities',
        type: 'list',
        item: 'activity',
        title: 'title',
        fields: activity
      },
      photos('gallery', 'Gallery', 'Shown on the Gallery page after the cover photos. The event page shows the first six.')
    ]
  },
  page: {
    label: 'Pages and contact',
    path: '/',
    fields: [
      { key: 'heroTitle', label: 'First heading on the home page', type: 'text' },
      { key: 'heroText', label: 'Text under it', type: 'area' },
      {
        key: 'chapters',
        label: 'Services on the home page',
        type: 'list',
        item: 'service',
        title: 'title',
        hint: 'Change the words, reorder or remove services. Use each sample only once.',
        fields: [
          {
            key: 'id',
            label: 'Sample beside the words',
            type: 'choice',
            options: [
              { value: 'register', label: 'Registration form' },
              { value: 'entry', label: 'Entry screen' },
              { value: 'hall', label: 'Live question' },
              { value: 'meetings', label: 'Meetings' },
              { value: 'report', label: 'Report' }
            ]
          },
          { key: 'title', label: 'Heading', type: 'text', required: true },
          { key: 'text', label: 'Text', type: 'area' }
        ]
      },
      { key: 'gamesTitle', label: 'Games heading', type: 'text' },
      { key: 'gamesText', label: 'Games text', type: 'area' },
      { key: 'eventsTitle', label: 'Events heading', type: 'text' },
      { key: 'softwareTitle', label: 'Software heading', type: 'text' },
      { key: 'softwareText', label: 'Software text', type: 'area' },
      {
        key: 'software',
        label: 'Software page',
        type: 'list',
        item: 'part',
        title: 'title',
        hint: 'Use pictures without a client’s name or logo. Those belong on the event’s own page.',
        fields: [
          published,
          title,
          { key: 'line', label: 'What it does, in one line', type: 'text' },
          { key: 'text', label: 'Description', type: 'area' },
          { key: 'points', label: 'Details', type: 'area', hint: 'One on each line. Three read best.' },
          { key: 'image', label: 'Picture', type: 'image' },
          { key: 'alt', label: 'What the picture shows', type: 'text' },
          { key: 'tall', label: 'Upright picture', type: 'toggle', hint: 'Stands beside the words instead of above them.' }
        ]
      },
      { key: 'galleryTitle', label: 'Gallery heading', type: 'text' },
      { key: 'contactTitle', label: 'Contact heading', type: 'text' },
      { key: 'contactText', label: 'Contact text', type: 'area' },
      { key: 'sitesTitle', label: 'Heading over our other websites', type: 'text' },
      {
        key: 'sites',
        label: 'Our other websites',
        type: 'list',
        item: 'website',
        title: 'title',
        fields: [
          published,
          { key: 'title', label: 'Address as people read it', type: 'text', required: true },
          { key: 'line', label: 'What it is for', type: 'text' },
          { key: 'text', label: 'Description', type: 'area' },
          { key: 'url', label: 'Link', type: 'link' },
          { key: 'image', label: 'Picture', type: 'image' }
        ]
      },
      { key: 'address', label: 'Office address', type: 'area' },
      { key: 'hours', label: 'Office hours', type: 'text' },
      { key: 'whatsapp', label: 'WhatsApp number', type: 'text', hint: 'Country code first, digits only.' },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'instagram', label: 'Instagram', type: 'link' },
      { key: 'linkedin', label: 'LinkedIn', type: 'link' },
      { key: 'youtube', label: 'YouTube', type: 'link' }
    ]
  }
}

export type Values = { [key: string]: string | boolean | Values[] }

export function blank(fields: Field[]): Values {
  return Object.fromEntries(
    fields.map(f => [f.key, f.type === 'toggle' ? false : f.type === 'list' ? [] : f.type === 'choice' ? f.options[0].value : ''])
  )
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

const okUrl = (s: string) => s === '' || /^\/(?!\/)/.test(s) || /^https:\/\/[^\s]+$/.test(s)

/** Keeps known fields only, and stops with a readable message when something cannot be shown. */
export function clean(fields: Field[], input: unknown, where = ''): Values {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const out: Values = {}

  for (const f of fields) {
    const v = src[f.key]
    const name = where ? `${where}: ${f.label}` : f.label

    if (f.type === 'toggle') out[f.key] = v === true
    else if (f.type === 'list') {
      const list = Array.isArray(v) ? v.slice(0, 200) : []

      out[f.key] = withIds(f.fields, list, `${name}`)
    } else {
      const s = typeof v === 'string' ? v.trim().slice(0, 4000) : ''

      if (f.type === 'choice') out[f.key] = f.options.some(o => o.value === s) ? s : f.options[0].value
      else {
        if ('required' in f && f.required && !s) throw new Error(`${name} is empty.`)
        if (['image', 'clip', 'link'].includes(f.type) && !okUrl(s)) throw new Error(`${name} must start with https:// or /`)
        out[f.key] = s
      }
    }
  }

  return out
}

/** Things with a title get a stable id. It is also the address of an event page, so it never changes once made. */
export function withIds(fields: Field[], list: unknown[], where: string): Values[] {
  const titled = fields.some(f => f.key === 'title')
  const used = new Set<string>()

  return list.map((raw, i) => {
    const label = (raw as { title?: string })?.title || `${where} ${i + 1}`
    const item = clean(fields, raw, label)

    if (!titled) return item
    const kept = String((raw as { id?: unknown })?.id ?? '')
    const base = /^[a-z0-9-]{1,60}$/.test(kept) ? kept : slugify(String(item.title)) || 'item'
    let id = base

    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)

    return { id, ...item }
  })
}
