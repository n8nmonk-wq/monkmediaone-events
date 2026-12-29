import type { EventItem } from '@/lib/types'

/** Every photo of an event once, covers first. */
export const eventPhotos = (e: EventItem) => [...e.covers, ...e.gallery].filter((p, i, all) => p.src && all.findIndex(q => q.src === p.src) === i).map(p => ({ ...p, album: e.id }))
