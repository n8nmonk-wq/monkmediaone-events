import Link from 'next/link'

export default function NotFound() {
  return (
    <main className='wrap top'>
      <h1>This page is not here.</h1>
      <p className='lead'>It may have moved, or the link has a typing slip.</p>
      <p>
        <Link className='btn' href='/'>
          Go to the home page
        </Link>
      </p>
    </main>
  )
}
