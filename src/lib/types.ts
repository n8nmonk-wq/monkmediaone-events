export type Activity = {
  id: string
  title: string
  line: string
  /** Shown in place of our drawing, or when there is none for this id */
  image?: string
  published: boolean
}

/** A photo, or a short clip with the photo as its first picture. */
export type Photo = { src: string; alt: string; wide?: boolean; clip?: string }

/** One part of the Experiences page. */
export type Tool = { id: string; title: string; line: string; parts: { id: string; title: string }[]; published: boolean }

/** A heading with one sentence. */
export type Part = { id: string; title: string; text: string }

/** Another website of the company. */
export type Site = { id: string; title: string; line: string; text: string; url: string; image: string; published: boolean }

export type EventItem = {
  id: string
  title: string
  place: string
  dates: string
  host: string
  line: string
  logo: string
  covers: Photo[]
  activities: Activity[]
  gallery: Photo[]
  published: boolean
}

export type Page = {
  homeTitle: string
  /** The word of the heading in blue */
  homeMark: string
  homeText: string
  eventsTitle: string
  /** The Experiences page; both keep the names they were first saved under. */
  softwareTitle: string
  software: Tool[]
  stepsTitle: string
  steps: Part[]
  contactTitle: string
  contactText: string
  sitesTitle: string
  sites: Site[]
  address: string
  hours: string
  phone: string
  whatsapp: string
  email: string
  instagram: string
  linkedin: string
  youtube: string
}

export type Content = { page: Page; events: EventItem[] }
export type Section = keyof Content

export type Enquiry = { id: string; at: string; kind: string; size: string; place: string; when: string; needs: string[]; more: string; name: string; org: string; email: string; phone: string }
