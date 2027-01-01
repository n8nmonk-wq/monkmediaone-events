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
    { key: 'clip', label: 'Clip', type: 'clip', hint: 'Optional. Address of a short silent MP4 that plays in place of the photo.' },
    { key: 'wide', label: 'Wide photo', type: 'toggle', hint: 'For photos that are wider than they are tall.' }
  ]
})

const part: Field[] = [title, { key: 'text', label: 'One sentence', type: 'area' }]

/** Something we made for an event: what it is, in a name and one line. */
const activity: Field[] = [
  published,
  title,
  { key: 'group', label: 'Group', type: 'text', hint: 'The button it is found under on the event page, such as Games. Use the same word for all that belong together.' },
  { key: 'line', label: 'What it is', type: 'text' },
  { key: 'image', label: 'Picture', type: 'image', hint: 'Optional. Everything we have made so far has its own moving drawing; a new activity needs a picture here.' }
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
      { key: 'line', label: 'One line', type: 'text', hint: 'Shown on Home and as the heading of the event page.' },
      { key: 'logo', label: 'Logo', type: 'image', hint: 'Shown on Home and at the top of the event pages. A PNG or WebP without a background looks best.' },
      photos('covers', 'Cover photos', 'Shown first among the photos on the event page, and when someone shares the event’s link.'),
      {
        key: 'activities',
        label: 'Activities',
        type: 'list',
        item: 'activity',
        title: 'title',
        fields: activity
      },
      photos('gallery', 'Gallery', 'Shown at the end of the event page with the cover photos.')
    ]
  },
  page: {
    label: 'Pages and contact',
    path: '/',
    fields: [
      { key: 'homeTitle', label: 'Home heading', type: 'text', required: true },
      { key: 'homeMark', label: 'Word of the Home heading in blue', type: 'text', hint: 'Exactly as it is written in the heading. Leave empty for a plain heading.' },
      { key: 'homeText', label: 'Home text', type: 'area', hint: 'One short line. The words games, races and photo booths light up while the film shows them.' },
      { key: 'eventsTitle', label: 'Events heading', type: 'text' },
      { key: 'softwareTitle', label: 'Experiences heading', type: 'text' },
      {
        key: 'software',
        label: 'Experiences page',
        type: 'list',
        item: 'part',
        title: 'title',
        hint: 'The five parts of that page. Their names, lines and lists can be changed; the moving drawings are fixed, and a new part has none.',
        fields: [
          published,
          title,
          { key: 'line', label: 'What guests get, in one line', type: 'text' },
          { key: 'parts', label: 'What it includes', type: 'list', item: 'part', title: 'title', hint: 'A few words each. A new one gets a tick as its icon.', fields: [title] }
        ]
      },
      { key: 'stepsTitle', label: 'Heading over how we work', type: 'text' },
      { key: 'steps', label: 'How we work, on Home', type: 'list', item: 'step', title: 'title', fields: part },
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
