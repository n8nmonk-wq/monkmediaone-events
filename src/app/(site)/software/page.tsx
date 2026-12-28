import type { Metadata } from 'next'

import Tools from '@/components/Tools'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Software', description: 'Registration, passes, questions from the hall, meetings and one live dashboard, made for each event by Monk Media One.' }

export default async function Software() {
  const { page } = await getContent()

  return (
    <>
      <header className='wrap top page-head'>
        <h1>{page.softwareTitle}</h1>
        <p className='lead'>{page.softwareText}</p>
      </header>
      <Tools tools={page.software} />
    </>
  )
}
