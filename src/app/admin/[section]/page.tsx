import { notFound } from 'next/navigation'

import Editor from '@/components/admin/Editor'
import { requireAdmin } from '@/lib/auth'
import { sections, type Values } from '@/lib/fields'
import { getAll } from '@/lib/store'
import type { Section } from '@/lib/types'

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params

  if (!Object.hasOwn(sections, section)) notFound()
  await requireAdmin()
  const all = await getAll()

  return <Editor key={section} section={section as Section} initial={all[section as Section] as unknown as Values | Values[]} />
}
