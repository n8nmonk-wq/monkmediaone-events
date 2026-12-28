import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import './admin.css'

import AdminNav from '@/components/admin/AdminNav'
import { currentAdmin } from '@/lib/auth'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const who = await currentAdmin()

  if (!who) redirect('/admin-login')

  return (
    <div className='adm shell'>
      <AdminNav who={who} />
      <main>{children}</main>
    </div>
  )
}
