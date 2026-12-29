import type { Metadata } from 'next'

import Report from '@/components/Report'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Software', description: 'Sign-up, entry, guest experiences and reports for events, made by Monk Media One.' }

export default async function Software() {
  const { page } = await getContent()

  return <Report title={page.softwareTitle} text={page.softwareText} items={page.software} />
}
