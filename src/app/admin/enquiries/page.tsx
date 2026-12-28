import { deleteEnquiry } from '@/lib/admin-actions'
import { requireAdmin } from '@/lib/auth'
import { listEnquiries } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function Enquiries() {
  await requireAdmin()
  const all = await listEnquiries()

  return (
    <>
      <div className='bar'>
        <h1>Enquiries</h1>
        <p>{all.length > 0 && `${all.length} in total`}</p>
      </div>
      {all.length === 0 && <p className='empty'>Nothing yet. Messages from the Contact page arrive here.</p>}
      <ul className='asks'>
        {all.map(e => (
          <li key={e.id}>
            <div>
              <h2>{e.name}</h2>
              <p>{[e.org, new Date(e.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })].filter(Boolean).join(', ')}</p>
              <p>
                {e.email && <a href={`mailto:${e.email}`}>{e.email}</a>}
                {e.phone && <a href={`tel:${e.phone.replace(/[^+\d]/g, '')}`}>{e.phone}</a>}
              </p>
            </div>
            <div>
              <p>{[e.kind, e.size && `${e.size} people`, e.place, e.when].filter(Boolean).join(', ') || 'No details about the event'}</p>
              {e.needs.length > 0 && <p>Needs: {e.needs.join(', ')}</p>}
              {e.more && <p className='more'>{e.more}</p>}
              <details>
                <summary>Delete</summary>
                <form action={deleteEnquiry}>
                  <input type='hidden' name='id' value={e.id} />
                  <button className='bad'>Yes, delete this enquiry</button>
                </form>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
