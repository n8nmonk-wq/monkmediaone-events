'use client'

import { useEffect, useRef } from 'react'

/** Everything inside shares one ribbon: the three logo bars in 3D, running through each [data-knot] in turn. */
export default function Thread({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    // A fresh canvas each time: a graphics context cannot be reused once it is released.
    const canvas = document.createElement('canvas')
    let stop: (() => void) | undefined
    let gone = false

    canvas.setAttribute('aria-hidden', 'true')
    el.prepend(canvas)
    import('@/lib/stripes')
      .then(m => {
        if (!gone) stop = m.startStripes(canvas, el)
      })
      // Without 3D graphics the page still reads in full; the hero shows the flat logo instead.
      .catch(() => el.classList.add('flat'))

    return () => {
      gone = true
      stop?.()
      canvas.remove()
    }
  }, [])

  return (
    <div ref={root} className='thread'>
      {children}
    </div>
  )
}
