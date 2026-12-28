export type Fact = { value: string; label: string }

export type Frame = 'tv' | 'laptop' | 'kiosk' | 'phone' | 'photo'

export type Step = { title: string; text: string; frame: Frame; image: string; clip: string }

export type Activity = {
  id: string
  title: string
  line: string
  why: string
  text: string
  steps: Step[]
  clip: string
  image: string
  facts: Fact[]
  part: string
  published: boolean
}

export type Photo = { src: string; alt: string; wide?: boolean }

/** One job our software does at an event, with one picture of it. */
export type Tool = { id: string; title: string; line: string; text: string; points: string; image: string; alt: string; tall: boolean; published: boolean }

/** Another website of the company. */
export type Site = { id: string; title: string; line: string; text: string; url: string; image: string; published: boolean }

export type EventItem = {
  id: string
  title: string
  place: string
  dates: string
  host: string
  line: string
  text: string
  covers: Photo[]
  activities: Activity[]
  gallery: Photo[]
  published: boolean
}

/** One service on the home page. The id picks the sample beside the words. */
export type Chapter = { id: 'register' | 'entry' | 'hall' | 'meetings' | 'report'; title: string; text: string }

export type Page = {
  heroTitle: string
  heroText: string
  chapters: Chapter[]
  gamesTitle: string
  gamesText: string
  eventsTitle: string
  softwareTitle: string
  softwareText: string
  software: Tool[]
  galleryTitle: string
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
