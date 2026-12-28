'use server'

import { randomUUID } from 'node:crypto'

import { revalidatePath } from 'next/cache'

import { isAdmin } from '@/lib/auth'
import { clean, sections, withIds, type Values } from '@/lib/fields'
import { removeEnquiry, saveMedia, saveSection } from '@/lib/store'
import type { Content, Section } from '@/lib/types'

type Result<T> = { ok: true; data: T } | { ok: false; error: string }

const signedOut = { ok: false as const, error: 'You are signed out. Sign in again in another tab, then save.' }

export async function save(section: Section, input: unknown): Promise<Result<Values | Values[]>> {
  if (!(await isAdmin())) return signedOut
  if (!Object.hasOwn(sections, section)) return { ok: false, error: 'Unknown section.' }
  const def = sections[section]

  try {
    const data = def.item ? withIds(def.fields, Array.isArray(input) ? input : [], def.item) : clean(def.fields, input)

    await saveSection(section, data as unknown as Content[Section])
    // Pages are static; this rebuilds them on the next visit and nothing else ever touches the database.
    revalidatePath('/', 'layout')

    return { ok: true, data }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Could not save.' }
  }
}

export async function upload(form: FormData): Promise<Result<string>> {
  if (!(await isAdmin())) return signedOut
  const file = form.get('file')

  if (!(file instanceof Blob) || file.size > 3_500_000) return { ok: false, error: 'That picture is too large.' }
  const buf = Buffer.from(await file.arrayBuffer())
  // Trust the bytes, not the name.
  const type = buf.subarray(8, 12).toString() === 'WEBP' ? 'webp' : buf[0] === 0xff && buf[1] === 0xd8 ? 'jpg' : null

  if (!type) return { ok: false, error: 'Use a JPG, PNG or WebP picture.' }

  try {
    const id = `${randomUUID()}.${type}`

    await saveMedia(id, type === 'jpg' ? 'image/jpeg' : 'image/webp', buf.toString('base64'))

    return { ok: true, data: `/media/${id}` }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Could not upload.' }
  }
}

export async function deleteEnquiry(form: FormData) {
  if (!(await isAdmin())) return
  await removeEnquiry(String(form.get('id')))
  revalidatePath('/admin/enquiries')
}
