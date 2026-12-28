'use client'

import { useRef, useState } from 'react'

import type { Photo } from '@/lib/types'

export default function Gallery({ photos, className = 'strip' }: { photos: Photo[]; className?: string }) {
  const box = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState(0)
  const step = (d: number) => setAt(i => (i + d + photos.length) % photos.length)

  return (
    <>
      <div className={className}>
        {photos.map((p, i) => (
          <button
            key={p.src}
            data-wide={p.wide || undefined}
            aria-label={`Open photo: ${p.alt}`}
            onClick={() => {
              setAt(i)
              box.current?.showModal()
            }}
          >
            <img src={p.src} alt={p.alt} loading='lazy' />
          </button>
        ))}
      </div>
      <dialog
        ref={box}
        className='viewer'
        aria-label='Photo'
        onClick={e => e.target === box.current && box.current?.close()}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        <img src={photos[at].src} alt={photos[at].alt} />
        <div className='viewer-bar'>
          <p>{photos[at].alt}</p>
          <button onClick={() => step(-1)}>Previous</button>
          <button onClick={() => step(1)}>Next</button>
          <button onClick={() => box.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  )
}
