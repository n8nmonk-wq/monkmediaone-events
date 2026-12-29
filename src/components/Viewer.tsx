'use client'

import { useEffect, useRef } from 'react'

import Clip from '@/components/Clip'
import Icon from '@/components/Icon'
import type { Photo } from '@/lib/types'

/** One photo over the page, with the ones before and after it. */
export default function Viewer({ photos, at, setAt }: { photos: Photo[]; at: number | null; setAt: (at: number | null) => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const open = at !== null
  const p = open ? photos[at] : null
  const go = (d: number) => at !== null && setAt((at + d + photos.length) % photos.length)

  useEffect(() => {
    if (open) box.current?.showModal()
  }, [open])

  return (
    <dialog
      ref={box}
      className='viewer'
      aria-label='Photo'
      onClose={() => setAt(null)}
      onClick={e => e.target === box.current && box.current?.close()}
      onKeyDown={e => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
    >
      {p && (
        <>
          <Clip key={p.src} src={p.clip ?? ''} poster={p.src} alt={p.alt} />
          <div className='viewer-bar'>
            <p>{p.alt}</p>
            <button aria-label='Previous' onClick={() => go(-1)}>
              <Icon name='left' />
            </button>
            <button aria-label='Next' onClick={() => go(1)}>
              <Icon name='right' />
            </button>
            <button aria-label='Close' onClick={() => box.current?.close()}>
              <Icon name='close' />
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
