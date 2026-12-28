import { useSyncExternalStore } from 'react'

/* The name a visitor gives their event. It stays in this browser tab until they send the contact form. */
const KEY = 'event-name'
const told = new Set<() => void>()
let name: string | undefined

export const readEventName = () => {
  if (name === undefined) {
    try {
      name = sessionStorage.getItem(KEY) ?? ''
    } catch {
      name = ''
    }
  }

  return name
}

export function setEventName(v: string) {
  name = v.slice(0, 42)
  try {
    sessionStorage.setItem(KEY, name)
  } catch {
    // Private windows may refuse; the name then lasts until the page is closed.
  }
  told.forEach(f => f())
}

const listen = (f: () => void) => {
  told.add(f)

  return () => void told.delete(f)
}

export const useEventName = () => useSyncExternalStore(listen, readEventName, () => '')
