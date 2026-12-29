import Motion from '@/components/Motion'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import { getContent } from '@/lib/store'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { page } = await getContent()

  return (
    <>
      <a className='skip' href='#main'>
        Skip to content
      </a>
      <SiteHeader page={page} />
      <main id='main'>{children}</main>
      <SiteFooter page={page} />
      <Motion />
    </>
  )
}
