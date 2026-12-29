/** The drawings of the Home page: one for each event, and one for each step of working with us. Characters are cut-outs; everything else is drawn here. */
import { bar, during, ease, GREEN, inside, span, type Draw, type Now, type Scene } from '@/lib/scenes'

export const INK = '#1b1c22'
export const BLUE = '#4763f0'
export const GOLD = '#ffb937'
export const CORAL = '#ff5a50'
export const LILAC = '#cfc6fb'
const PALE = '#eef0fd'

export function box(g: Draw, x: number, y: number, w: number, h: number, r: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
export function shadow(g: Draw, x: number, y: number, w: number) {
  g.fillStyle = '#e9e9f2'
  g.beginPath()
  g.ellipse(x, y, w / 2, Math.min(15, w * 0.07), 0, 0, 7)
  g.fill()
}
/** Draws a cut-out at a size, turned a little around its feet */
function person(g: Draw, pic: HTMLImageElement, x: number, foot: number, h: number, turn = 0, flip = false) {
  const w = (pic.width / pic.height) * h

  g.save()
  g.translate(x + w / 2, foot)
  g.rotate(turn)
  g.scale(flip ? -1 : 1, 1)
  g.drawImage(pic, -w / 2, -h, w, h)
  g.restore()
}
/** Something that appears by growing from its middle */
export function pop(g: Draw, x: number, y: number, k: number, draw: () => void) {
  if (k < 0.02) return
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  draw()
  g.restore()
}

/* ---------- The two events ---------- */

const [SX, SY, SW, SH] = [90, 20, 1020, 620]

function screen(g: Draw, color: string, draw: () => void) {
  box(g, SX, SY, SW, SH, 30, INK)
  g.save()
  g.beginPath()
  g.roundRect(SX + 18, SY + 18, SW - 36, SH - 36, 16)
  g.clip()
  g.fillStyle = color
  g.fillRect(SX, SY, SW, SH)
  draw()
  g.restore()
}
/** A row of soft hills that slides to the left for ever */
function hills(g: Draw, t: number, speed: number, foot: number, tall: number, wide: number, color: string) {
  const off = (t * speed) % wide

  g.fillStyle = color
  g.beginPath()
  g.moveTo(SX, SY + SH)
  for (let x = SX; x <= SX + SW; x += 12) g.lineTo(x, foot - tall * (0.5 + 0.5 * Math.sin(((x + off) / wide) * Math.PI * 2)))
  g.lineTo(SX + SW, SY + SH)
  g.fill()
}

/** Pedal Surge: she pedals, and the country on the big screen rushes past. */
function race({ g, t, pics }: Now) {
  screen(g, '#d3dcff', () => {
    g.fillStyle = '#fff'
    ;[[200, 110, 1], [760, 160, 0.75], [1180, 90, 0.9]].forEach(([x, y, k]) => {
      const cx = SX + ((((x - t * 26) % 1300) + 1300) % 1300) - 130

      g.beginPath()
      g.ellipse(cx, y + 22 * k, 92 * k, 24 * k, 0, 0, 7)
      g.ellipse(cx - 26 * k, y, 36 * k, 34 * k, 0, 0, 7)
      g.ellipse(cx + 24 * k, y + 4 * k, 30 * k, 26 * k, 0, 0, 7)
      g.fill()
    })
    hills(g, t, 60, 470, 150, 720, '#a9b9fb')
    hills(g, t, 150, 560, 130, 560, GOLD)
    g.fillStyle = '#2a2c36'
    g.fillRect(SX, 545, SW, 110)
    g.fillStyle = '#fff'
    for (let x = -((t * 420) % 170); x < SW; x += 170) g.fillRect(SX + x, 588, 92, 9)
  })
  shadow(g, 640, 792, 860)
  const k = 0.62
  const x = 180 + 16 * Math.sin(t * 0.9)
  const y = 166 + Math.abs(Math.sin(t * 5)) * 2

  ;[337, 1150].forEach(wx => {
    g.save()
    g.translate(x + wx * k, 166 + 775 * k)
    g.fillStyle = '#d5cdfb'
    g.beginPath()
    g.arc(0, 0, 205 * k, 0, 7)
    g.fill()
    g.rotate(t * 6.5)
    g.strokeStyle = '#fff'
    g.lineWidth = 5
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 6)
      g.beginPath()
      g.moveTo(-200 * k, 0)
      g.lineTo(200 * k, 0)
      g.stroke()
    }
    g.restore()
  })
  g.drawImage(pics.rider, x, y, 1377 * k, 1006 * k)
}

const ANSWERS: [share: number, color: string][] = [[0.34, GOLD], [0.86, BLUE], [0.22, CORAL], [0.5, '#a99bf0']]
/** Raised hands in the hall, where the answers start from */
const HANDS = [[116, 440], [292, 440], [527, 410], [688, 450], [908, 435], [1080, 455]]

/** The live quiz: answers leave people's hands, the bars fill, and the right one turns green. */
function quiz({ g, t, pics }: Now) {
  const p = t % 8
  const on = 1 - span(p, 7.4, 7.8)
  const right = ease(span(p, 4.2, 4.6)) * on

  screen(g, PALE, () => {
    ANSWERS.forEach(([share, color], i) => {
      const y = 72 + i * 82
      const full = 836
      const k = ease(span(p, 0.5 + i * 0.12, 3.9 + i * 0.05)) * on

      g.globalAlpha = i === 1 ? 1 : 1 - 0.55 * right
      box(g, 182, y, full, 54, 27, '#dde1f8')
      box(g, 182, y, 54 + (full * share - 54) * k, 54, 27, color)
      if (i === 1 && right) {
        g.globalAlpha = right
        box(g, 182, y, 54 + (full * share - 54) * k, 54, 27, GREEN)
        pop(g, 182 + full * share - 30, y + 27, right, () => {
          g.strokeStyle = '#fff'
          g.lineWidth = 7
          g.lineCap = g.lineJoin = 'round'
          g.beginPath()
          g.moveTo(-13, 1)
          g.lineTo(-3, 11)
          g.lineTo(14, -10)
          g.stroke()
        })
      }
      g.globalAlpha = 1
    })
  })
  HANDS.forEach(([x, y], i) => {
    const k = span((p + i * 0.37) % 1.3, 0, 1.1)

    if (p < 0.4 || p > 4 || k <= 0 || k >= 1) return
    g.globalAlpha = Math.min(1, (1 - k) * 3, k * 6)
    g.fillStyle = [GOLD, BLUE, CORAL, '#a99bf0'][i % 4]
    g.beginPath()
    g.arc(x + (600 - x) * 0.25 * k, y - 30 - 190 * ease(k), 11, 0, 7)
    g.fill()
    g.globalAlpha = 1
  })
  const h = 400 + 5 * right * Math.abs(Math.sin(t * 6))

  g.drawImage(pics.crowd, 47, 804 - h, 1106, h)
}

/* ---------- Working with us: each drawing plays in its turn, then rests ---------- */

const TURN = 10
const turn = (t: number, i: number) => (t - i * 2.3 + TURN * 3) % TURN
/** Gone in a blink at the start of its turn, then back at its moment */
const back = (p: number, at: number, long = 0.4) => (p < 0.25 ? 1 - p / 0.25 : ease(span(p, at, at + long)))
const breathe = (t: number) => 0.006 * Math.sin(t * 1.4)

const ICONS = [
  { color: BLUE, d: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'] },
  { color: INK, d: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'] },
  { color: CORAL, d: ['M6 9H4.5a2.5 2.5 0 0 1 0-5H6', 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18', 'M4 22h16', 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22', 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22', 'M18 2H6v7a6 6 0 0 0 12 0V2Z'] }
]

/** The organiser tells us the date, the guests and what they should do. */
function ask({ g, t, pics }: Now) {
  const p = turn(t, 0)

  shadow(g, 330, 768, 400)
  person(g, pics.organiser, 150, 770, 580, breathe(t))
  g.fillStyle = '#eceefb'
  g.beginPath()
  g.roundRect(330, 14, 456, 150, 44)
  g.fill()
  g.beginPath()
  g.moveTo(372, 140)
  g.lineTo(352, 204)
  g.lineTo(436, 156)
  g.fill()
  ICONS.forEach(({ color, d }, i) =>
    pop(g, 420 + i * 138, 89, back(p, 0.4 + i * 0.5), () => {
      g.scale(3.3, 3.3)
      g.translate(-12, -12)
      g.strokeStyle = color
      g.lineWidth = 2
      g.lineCap = g.lineJoin = 'round'
      d.forEach(s => g.stroke(new Path2D(s)))
    })
  )
}

/** We put the event's screen together, piece by piece. */
function build({ g, t, pics }: Now) {
  const p = turn(t, 1)
  const piece = (x: number, y: number, w: number, h: number, color: string, at: number, draw?: () => void) => {
    const k = back(p, at, 0.5)

    pop(g, x + w / 2, y + h / 2 - 60 * (1 - k), k, () => {
      box(g, -w / 2, -h / 2, w, h, 12, color)
      draw?.()
    })
  }

  shadow(g, 530, 768, 260)
  box(g, 517, 380, 26, 384, 0, INK)
  box(g, 440, 750, 180, 18, 9, INK)
  box(g, 296, 46, 468, 344, 24, INK)
  inside(g, [[312, 62], [748, 62], [748, 374], [312, 374]], () => {
    g.fillStyle = BLUE
    g.fillRect(300, 50, 460, 340)
    piece(330, 80, 82, 76, '#fff', 0.35, () => {
      g.fillStyle = BLUE
      ;[18, 32, 46].forEach((h, i) => g.fillRect(-26 + i * 20, 24 - h, 13, h))
    })
    piece(426, 80, 304, 76, GOLD, 0.6, () => {
      bar(g, -128, -18, 150, 13, INK)
      bar(g, -128, 8, 96, 11, '#fff')
    })
    piece(426, 170, 200, 186, '#fff', 0.85, () => {
      g.fillStyle = CORAL
      g.beginPath()
      g.arc(0, 0, 46, 0, 7)
      g.fill()
      g.fillStyle = '#fff'
      g.beginPath()
      g.moveTo(-13, -21)
      g.lineTo(23, 0)
      g.lineTo(-13, 21)
      g.fill()
    })
    piece(640, 170, 90, 86, LILAC, 1.1, () => {
      g.fillStyle = INK
      g.beginPath()
      g.arc(0, -12, 13, 0, 7)
      g.fill()
      g.beginPath()
      g.ellipse(0, 26, 24, 20, 0, Math.PI, 0)
      g.fill()
    })
    piece(640, 270, 90, 86, GREEN, 1.35, () => {
      g.strokeStyle = '#fff'
      g.lineWidth = 9
      g.lineCap = g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(-19, 1)
      g.lineTo(-5, 15)
      g.lineTo(20, -14)
      g.stroke()
    })
  })
  shadow(g, 140, 768, 240)
  person(g, pics.reach, 40, 770, 600, breathe(t) - 0.055 * (1 - back(p, 1.55, 0.5)))
}

/** At the venue the lamps come on, and so does the screen. */
function setup({ g, t, pics }: Now) {
  const p = turn(t, 2)

  g.strokeStyle = INK
  g.lineWidth = 7
  g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(24, 24)
  g.lineTo(776, 24)
  g.moveTo(24, 64)
  g.lineTo(776, 64)
  for (let i = 0; i <= 16; i++) g.lineTo(776 - i * 47, i % 2 ? 24 : 64)
  g.stroke()
  ;[120, 306, 494, 680].forEach((x, i) => {
    const k = back(p, 0.35 + i * 0.25, 0.25)
    const beam = g.createLinearGradient(0, 110, 0, 420)

    beam.addColorStop(0, 'rgba(255,185,55,.5)')
    beam.addColorStop(1, 'rgba(255,185,55,0)')
    g.globalAlpha = k
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(x - 22, 112)
    g.lineTo(x + 22, 112)
    g.lineTo(x + 92, 420)
    g.lineTo(x - 92, 420)
    g.fill()
    g.globalAlpha = 1
    box(g, x - 6, 64, 12, 18, 0, INK)
    box(g, x - 26, 78, 52, 36, 10, INK)
    g.globalAlpha = k
    box(g, x - 20, 108, 40, 9, 4, GOLD)
    g.globalAlpha = 1
  })

  const lit = back(p, 1.5, 0.35)

  shadow(g, 655, 768, 270)
  box(g, 628, 700, 54, 60, 0, INK)
  box(g, 570, 748, 170, 20, 10, INK)
  box(g, 545, 288, 220, 424, 26, INK)
  box(g, 559, 302, 192, 396, 14, '#3a3c48')
  g.globalAlpha = lit
  box(g, 559, 302, 192, 396, 14, BLUE)
  g.globalAlpha = 1
  pop(g, 655, 430, lit, () => {
    box(g, -58, -58, 116, 116, 58, '#fff')
    g.fillStyle = CORAL
    g.beginPath()
    g.moveTo(-17, -29)
    g.lineTo(32, 0)
    g.lineTo(-17, 29)
    g.fill()
  })
  pop(g, 655, 590, lit, () => {
    bar(g, -62, -26, 124, 16, '#fff')
    bar(g, -42, 8, 84, 14, GOLD)
  })
  shadow(g, 265, 768, 480)
  person(g, pics.carry, 20, 770, 520, breathe(t), true)
}

const COLUMNS: [h: number, color: string][] = [[62, LILAC], [112, GOLD], [164, CORAL], [226, BLUE]]

/** The organiser again, standing on the results as they grow. */
function numbers({ g, t, pics }: Now) {
  const p = turn(t, 3)
  let top = 0

  shadow(g, 404, 770, 740)
  COLUMNS.forEach(([h, color], i) => {
    const down = 1 - 0.6 * ease(span(p, 0, 0.35))
    const k = p < 0.4 ? down : 0.4 + 0.6 * ease(span(p, 0.4 + i * 0.22, 1.5 + i * 0.22))

    top = h * k
    box(g, 64 + i * 176, 768 - top, 152, top, 14, color)
  })
  person(g, pics.tablet, 482, 772 - top, 530, breathe(t) * 2 + 0.05 * during(p, 0.4, 2))
}

const step = { w: 800, h: 790, x: 0, y: 0, from: 9.5 }

/** By the id of the event, or of the step */
export const HOME: Record<string, Scene> = {
  'ahmedabad-shopping-festival': { w: 1200, h: 812, x: 0, y: 0, from: 1, files: ['rider'], draw: race, alt: 'A woman races on a bike in front of a big screen where hills and a road rush past.' },
  'startup-conclave-2026': { w: 1200, h: 812, x: 0, y: 0, from: 5.4, files: ['crowd'], draw: quiz, alt: 'A cheering hall answers a quiz from their phones. On the big screen the right answer turns green.' },
  'you-tell-us-about-the-event': { ...step, files: ['organiser'], draw: ask, alt: 'An organiser explains the date, the guests and the prizes.' },
  'we-design-and-build': { ...step, files: ['reach'], draw: build, alt: 'One of us puts the last piece into the event’s screen.' },
  'we-set-it-up-at-the-venue': { ...step, files: ['carry'], draw: setup, alt: 'One of us carries equipment into the venue, where the lamps and a touch screen are on.' },
  'you-get-the-numbers': { ...step, files: ['tablet'], draw: numbers, alt: 'The organiser balances on top of a growing bar chart with a tablet in hand.' }
}
