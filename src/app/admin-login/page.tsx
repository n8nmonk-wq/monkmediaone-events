import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import '../admin/admin.css'

import LoginForm from '@/components/admin/LoginForm'
import { isAdmin } from '@/lib/auth'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin')

  return (
    <main className='adm login'>
      <img src='/brand/monk-media-one-logo.webp' alt='Monk Media One' width={682} height={88} />
      <h1>Sign in</h1>
      <LoginForm />
    </main>
  )
}
