'use client'

import { useRef } from 'react'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Link from 'next/link'

import Clip from '@/components/Clip'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const WINDOWS = [
  { to: '/software#registration', label: 'Registration', clip: '', image: '/software/registration.webp', alt: 'Guests arriving in the lobby of an event', at: '60% 50%' },
  { to: '/software#custom', label: 'Experiences', clip: '/clips/pedal.mp4', image: '/clips/pedal.webp', alt: 'Two visitors racing on our bikes', at: '60% 38%' },
  { to: '/software#hall', label: 'In the hall', clip: '/clips/quiz.mp4', image: '/clips/quiz.webp', alt: 'A hall answering a live quiz', at: '50% 55%' }
]

/** What we do, in words, and the three bars of the logo as windows onto it. */
export default function Hero({ title, text }: { title: string; text: string }) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.window-in', { yPercent: 104, duration: 1.3, stagger: 0.12, ease: 'expo.out' })
      })
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
        gsap.to('.window', { y: i => [-20, -70, -120][i], ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      })
    },
    { scope: root }
  )

  return (
    <section ref={root} className='hero'>
      <div className='wrap hero-words'>
        <h1>{title}</h1>
        <div>
          <p className='lead'>{text}</p>
          <div className='row'>
            <Link className='btn' href='/contact'>
              Plan your event
            </Link>
            <Link className='link' href='/events'>
              See our events
            </Link>
          </div>
        </div>
      </div>
      <ul className='windows'>
        {WINDOWS.map((w, i) => (
          <li key={w.label} className='window' data-tone={i}>
            <Link href={w.to}>
              <span className='window-cut'>
                <span className='window-in'>
                  <span className='window-pic' style={{ '--at': w.at } as React.CSSProperties}>
                    <Clip src={w.clip} poster={w.image} alt={w.alt} />
                  </span>
                </span>
              </span>
              <span className='window-name'>{w.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
