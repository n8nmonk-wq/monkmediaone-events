import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import EventView from '@/components/EventView'
import { getContent } from '@/lib/store'

type Props = { params: Promise<{ id: string }> }

export async function generateStaticParams() {
  return (await getContent()).events.filter(e => e.activities.length).map(e => ({ id: e.id }))
}

async function find(params: Props['params']) {
  const { id } = await params

  return (await getContent()).events.find(e => e.id === id && e.activities.length)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await find(params)

  return e ? { title: e.title, description: e.line, openGraph: { images: e.covers.slice(0, 1).map(c => c.src) } } : {}
}

export default async function EventPage({ params }: Props) {
  const e = await find(params)

  if (!e) notFound()

  return <EventView event={e} all={(await getContent()).events.filter(o => o.activities.length)} />
}
