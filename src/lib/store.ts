import 'server-only'

import { promises as fs } from 'node:fs'
import path from 'node:path'
import { cache } from 'react'

import { neon } from '@neondatabase/serverless'

import seed from '../../data/seed.json'
import type { Content, Enquiry, Section } from '@/lib/types'

/*
 * The whole site is two records: page and events. Enquiries from the contact form are kept beside them.
 * With DATABASE_URL set they live in Postgres (Neon); without it, in data/live.json.
 * A section nobody has edited yet is served from data/seed.json, so the public site works before any setup.
 */
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null
const DATA = path.join(process.cwd(), 'data')
const LIVE = path.join(DATA, 'live.json')

let ready: Promise<unknown> | null = null

/** Tables are made on the first save, never while someone is just reading. */
function tables() {
  ready ??= sql!
    .transaction([
      sql!`CREATE TABLE IF NOT EXISTS events_content (section text PRIMARY KEY, data jsonb NOT NULL, saved_at timestamptz NOT NULL DEFAULT now())`,
      sql!`CREATE TABLE IF NOT EXISTS events_media (id text PRIMARY KEY, type text NOT NULL, data text NOT NULL)`,
      sql!`CREATE TABLE IF NOT EXISTS events_enquiries (id text PRIMARY KEY, data jsonb NOT NULL, at timestamptz NOT NULL DEFAULT now())`
    ])
    .catch(err => {
      ready = null
      throw err
    })

  return ready
}

const missingTable = (err: unknown) => (err as { code?: string })?.code === '42P01'

async function readLive(): Promise<Partial<Content>> {
  if (sql) {
    try {
      const rows = (await sql`SELECT section, data FROM events_content`) as { section: string; data: unknown }[]

      return Object.fromEntries(rows.map(r => [r.section, r.data]))
    } catch (err) {
      if (missingTable(err)) return {}
      throw err
    }
  }

  try {
    return JSON.parse(await fs.readFile(LIVE, 'utf8'))
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return {}
    throw err
  }
}

/** Everything, drafts included. One query per render. */
export const getAll = cache(async (): Promise<Content> => {
  const first = seed as unknown as Content
  const all = { ...first, ...(await readLive()) }
  // A page saved before a field existed still gets that field from the seed.
  const page = { ...first.page, ...all.page }
  // A page saved when the heading still struck out one word for another: the new word stays.
  const old = all.page as { homeStrike?: string; homeInstead?: string }

  if (old.homeStrike && old.homeInstead) page.homeTitle = page.homeTitle.replace(old.homeStrike, (page.homeMark = old.homeInstead))
  if (page.homeText === 'Registration, games and live reports. Everything in colour is ours.') page.homeText = first.page.homeText
  // A list saved when the Experiences page was still about software does not fit it, and neither does its heading; then the seed's own are used.
  const fits = page.software?.some(t => t.id === 'custom')
  const software = fits ? page.software : first.page.software

  if (!fits) page.softwareTitle = first.page.softwareTitle
  const parts = (id: string) => first.page.software.find(t => t.id === id)?.parts ?? []

  return { ...all, page: { ...page, software: software.map(t => ({ ...t, parts: t.parts ?? parts(t.id) })) } }
})

/** What visitors may see. */
export const getContent = cache(async (): Promise<Content> => {
  const { page, events } = await getAll()
  const live = <T extends { published: boolean }>(items: T[]) => items.filter(i => i.published)

  return {
    page: { ...page, software: live(page.software), sites: live(page.sites ?? []) },
    events: live(events).map(e => ({ ...e, activities: live(e.activities) }))
  }
})

/** The events that have a page of their own, the one we made the most for first. */
export const getShown = async () => (await getContent()).events.filter(e => e.activities.length).sort((a, b) => b.activities.length - a.activities.length)

export async function saveSection<K extends Section>(section: K, data: Content[K]) {
  if (sql) {
    await tables()
    await sql`INSERT INTO events_content (section, data, saved_at) VALUES (${section}, ${JSON.stringify(data)}::jsonb, now())
      ON CONFLICT (section) DO UPDATE SET data = excluded.data, saved_at = now()`

    return
  }

  onlyLocally()
  const next = { ...(await readLive()), [section]: data }
  const tmp = `${LIVE}.tmp`

  await fs.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8')
  await fs.rename(tmp, LIVE)
}

function onlyLocally() {
  if (process.env.VERCEL) throw new Error('DATABASE_URL is not set, so changes cannot be saved.')
}

/* Pictures added from the admin */
export async function saveMedia(id: string, type: string, base64: string) {
  if (sql) {
    await tables()
    await sql`INSERT INTO events_media (id, type, data) VALUES (${id}, ${type}, ${base64})`

    return
  }

  onlyLocally()
  await fs.mkdir(path.join(DATA, 'uploads'), { recursive: true })
  await fs.writeFile(path.join(DATA, 'uploads', id), Buffer.from(base64, 'base64'))
}

export async function getMedia(id: string): Promise<{ type: string; body: Buffer } | null> {
  if (!/^[a-z0-9-]+\.(webp|jpg|png)$/.test(id)) return null

  try {
    if (sql) {
      const [row] = (await sql`SELECT type, data FROM events_media WHERE id = ${id}`) as { type: string; data: string }[]

      return row ? { type: row.type, body: Buffer.from(row.data, 'base64') } : null
    }

    return { type: `image/${id.split('.')[1].replace('jpg', 'jpeg')}`, body: await fs.readFile(path.join(DATA, 'uploads', id)) }
  } catch (err) {
    if (missingTable(err) || (err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw err
  }
}

/* Enquiries from the contact form. Only the admin reads them. */
const ENQUIRIES = path.join(DATA, 'enquiries.json')

async function localEnquiries(): Promise<Enquiry[]> {
  try {
    return JSON.parse(await fs.readFile(ENQUIRIES, 'utf8'))
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw err
  }
}

export async function listEnquiries(): Promise<Enquiry[]> {
  if (!sql) return localEnquiries()

  try {
    return ((await sql`SELECT data FROM events_enquiries ORDER BY at DESC LIMIT 500`) as { data: Enquiry }[]).map(r => r.data)
  } catch (err) {
    if (missingTable(err)) return []
    throw err
  }
}

/** False when far more arrive in an hour than people would send. */
export async function addEnquiry(e: Enquiry): Promise<boolean> {
  if (sql) {
    await tables()
    const added = await sql`INSERT INTO events_enquiries (id, data) SELECT ${e.id}, ${JSON.stringify(e)}::jsonb
      WHERE (SELECT count(*) FROM events_enquiries WHERE at > now() - interval '1 hour') < 40 RETURNING id`

    return added.length > 0
  }

  onlyLocally()
  const all = await localEnquiries()

  if (all.filter(x => Date.now() - Date.parse(x.at) < 3_600_000).length >= 40) return false
  await fs.writeFile(ENQUIRIES, JSON.stringify([e, ...all], null, 2), 'utf8')

  return true
}

export async function removeEnquiry(id: string) {
  if (sql) await sql`DELETE FROM events_enquiries WHERE id = ${id}`
  else await fs.writeFile(ENQUIRIES, JSON.stringify((await localEnquiries()).filter(e => e.id !== id), null, 2), 'utf8')
}
