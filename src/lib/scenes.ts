/** Four of the moving drawings of the Experiences page. Each is a still picture; what our software does in it is drawn on top. */
export type Draw = CanvasRenderingContext2D
type Pics = Record<string, HTMLImageElement>
export type Now = { g: Draw; t: number; pics: Pics }
export type Scene = {
  /** Size of the picture, and where its corner sits in the drawing it was cut from. All points below are places in that drawing. */
  w: number
  h: number
  x: number
  y: number
  files: string[]
  /** Drawn on nothing, starting from this second. Its still picture is `<id>-still.webp`, taken at that same second. */
  from?: number
  alt: string
  draw: (now: Now) => void
}

const BLUE = '#2640c4'
export const GREEN = '#1fbf75'
export const span = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)))
export const ease = (k: number) => 1 - (1 - k) ** 3
/** 1 between two moments, with a very short blend at both ends */
export const during = (p: number, from: number, to: number) => Math.max(0, Math.min(1, (p - from) / 0.12, (to - p) / 0.12))

function trace(g: Draw, points: number[][]) {
  g.beginPath()
  points.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
}
export function inside(g: Draw, points: number[][], draw: () => void) {
  g.save()
  trace(g, points)
  g.clip()
  draw()
  g.restore()
}
export function bar(g: Draw, x: number, y: number, w: number, h: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.roundRect(x, y, w, h, h / 2)
  g.fill()
}

/** The form fills in, the guest sends it, and the desk prints the pass. */
function signup({ g, t, pics }: Now) {
  const p = t % 6
  const on = 1 - span(p, 5.5, 5.8)
  const sent = ease(span(p, 2.35, 2.6)) * on

  g.save()
  g.transform(0.94, -0.212, 0.212, 0.958, 1116, 135)
  g.fillStyle = '#eef1fc'
  g.fillRect(-1, -1, 101, 122)
  g.globalAlpha = on
  const face = ease(span(p, 0.2, 0.6))

  g.fillStyle = '#5572f9'
  g.beginPath()
  g.arc(20, 24, 12 * face, 0, 7)
  g.fill()
  g.fillStyle = '#fff'
  g.beginPath()
  g.arc(20, 21, 4.2 * face, 0, 7)
  g.ellipse(20, 32, 7 * face, 4.5 * face, 0, Math.PI, 0)
  g.fill()
  g.globalAlpha = 1
  ;[0, 1, 2].forEach(i => {
    const y = i ? 26 + i * 27 : 19
    const x = i ? 9 : 40
    const w = i ? 82 : 50
    const k = ease(span(p, 0.5 + i * 0.6, 1.05 + i * 0.6)) * on

    bar(g, x, y, w, 10, '#d5dbf2')
    if (k > 0.02) bar(g, x, y, Math.max(10, w * k * (i === 1 ? 0.7 : 0.92)), 10, '#2c3cab')
  })
  g.restore()

  // The button
  trace(g, [[1164, 272], [1207, 262], [1213, 286], [1170, 296]])
  g.fillStyle = '#5c6fc4'
  g.fill()
  g.globalAlpha = sent
  g.fillStyle = GREEN
  g.fill()
  g.strokeStyle = '#fff'
  g.lineWidth = 3.4
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(1176, 281)
  g.lineTo(1181, 286)
  g.lineTo(1189, 274)
  g.stroke()
  g.globalAlpha = 1
  g.drawImage(pics.hand, 1185, 228)

  // The pass comes out in small pushes, as printers do.
  const run = span(p, 2.9, 4.1)
  const out = Math.min(1, (Math.floor(run * 6) + ease((run * 6) % 1)) / 6)

  if (run > 0)
    inside(g, [[400, 351], [470, 337], [510, 430], [410, 430]], () => {
      g.globalAlpha = on
      g.translate(-22 * (1 - out), -58 * (1 - out))
      g.drawImage(pics.pass, 400, 330)
      g.transform(0.98, -0.19, 0.36, 0.93, 417, 355)
      bar(g, 5, 8, 11, 11, '#5572f9')
      bar(g, 20, 9, 16, 3.4, '#2b2c32')
      bar(g, 20, 15, 11, 3, '#b9bfd2')
      g.fillStyle = '#2b2c32'
      for (let i = 0; i < 16; i++) if ((i * 7 + (i >> 2) * 5) % 3) g.fillRect(11 + (i % 4) * 4.4, 24 + (i >> 2) * 3.7, 4, 3.4)
    })
}

/** Two guests, each at their own gate: the reader turns green, the glass opens and they walk in. */
const LANES = [
  { from: 0, x: 325, w: 296, reader: [644, 556] },
  { from: 2.3, x: 621, w: 779, reader: [1038, 588] }
]

function entry({ g, t, pics }: Now) {
  LANES.forEach(({ from, x, w, reader: [rx, ry] }) => {
    const p = (t + 4.6 - from) % 4.6
    const open = during(p, 1.25, 3.4)

    if (open) {
      g.save()
      g.beginPath()
      g.rect(x, 405, w, 619)
      g.clip()
      g.globalAlpha = open
      g.drawImage(pics['entry-open'], 0, 405)
      g.restore()
    }
    const yes = during(p, 0.75, 3.4)

    g.fillStyle = '#7f8bb8'
    g.beginPath()
    g.ellipse(rx, ry, 8.5, 6.2, -0.1, 0, 7)
    g.fill()
    g.globalAlpha = yes
    g.fillStyle = '#1ecd7d'
    g.fill()
    const ring = span(p, 0.75, 1.75)

    if (ring > 0 && ring < 1) {
      g.globalAlpha = 1 - ring
      g.strokeStyle = '#1ecd7d'
      g.lineWidth = 5
      g.beginPath()
      g.ellipse(rx, ry, 10 + ring * 44, 7 + ring * 30, -0.25, 0, 7)
      g.stroke()
    }
    g.globalAlpha = 1
  })
}

/** The two riders on the big screen: where each stands in the sheet of cut-outs */
const RIDERS = [
  { x: 422, y: 168, w: 122, h: 196 },
  { x: 584, y: 162, w: 92, h: 160 }
]
const ROAD = [[217, 152], [420, 120], [640, 110], [833, 134], [833, 340], [650, 340], [578, 335], [562, 366], [432, 368], [426, 335], [217, 340]]
/** The player, her raised fingertips, and the screen that copies her */
const JUMP = [[898, 150, 306, 590], [1204, 150, 14, 52], [1204, 202, 204, 338]]

function join({ g, t, pics }: Now) {
  const land = pics['play-land']

  inside(g, ROAD, () => {
    g.drawImage(land, 0, 70)
    RIDERS.forEach((r, i) => {
      // Along the road: right and a little up, smaller as they go
      const far = i ? 34 + 22 * Math.sin(t * 0.8) : 14 + 26 * Math.sin(t * 0.8 + 2.4)
      const k = 1 - far * 0.0016
      const y = -far * 0.42 + Math.abs(Math.sin(t * 5 + i)) * 1.6

      g.drawImage(pics.riders, r.x, r.y, r.w, r.h, r.x + far + (r.w * (1 - k)) / 2, r.y + y + r.h * (1 - k), r.w * k, r.h * k)
    })
  })
  // The wheels of the two bikes turn
  g.strokeStyle = '#a9b8ff'
  g.lineWidth = 3.5
  g.lineCap = 'round'
  ;[[479, 618, 6.2], [699, 613, 5.6]].forEach(([x, y, speed]) => {
    for (let i = 0; i < 3; i++) {
      const a = t * speed + (i * Math.PI * 2) / 3

      g.beginPath()
      g.ellipse(x, y, 24, 30, 0, a, a + 0.55)
      g.stroke()
    }
  })
  if (t % 1.8 > 0.9) JUMP.forEach(([x, y, w, h]) => g.drawImage(land, x, y - 70, w, h, x, y, w, h))
}

const BARS: [x: number, foot: number, tall: number, color: string][] = [
  [656, 265, 38, '#fff'],
  [693, 268, 56, '#fbd58c'],
  [729, 271, 74, '#fd605f'],
  [766, 274, 100, '#ffc24f']
]
const DOTS: [x: number, y: number, color: string][] = [
  [1171, 234, '#f59ab0'],
  [1244, 240, '#fd605f'],
  [1128, 267, '#ffc24f'],
  [1195, 272, '#ffc24f'],
  [1249, 277, '#fd605f'],
  [1309, 270, '#ffc24f'],
  [1090, 304, '#fbd58c'],
  [1135, 312, '#fbd58c'],
  [1323, 306, '#fd605f'],
  [1059, 327, '#fbd58c'],
  [1179, 332, '#ffc24f'],
  [1237, 333, '#fd605f'],
  [1078, 349, '#dcb8f5'],
  [1127, 354, '#fd605f'],
  [1278, 353, '#fbd58c'],
  [1310, 357, '#dcd9ff'],
  [1262, 385, '#dcd9ff']
]

/** The results: bars and the line keep moving, and the guests walk about on the floor plan. */
function report({ g, t }: Now) {
  const fill = (pts: number[][]) => {
    trace(g, pts)
    g.fill()
  }

  g.fillStyle = BLUE
  fill([[641, 152], [813, 161], [813, 287], [641, 274]])
  fill([[641, 286], [968, 307], [968, 408], [641, 391]])
  BARS.forEach(([x, foot, tall, color], i) => {
    const h = tall * ease(span(t, 0.2 + i * 0.15, 1.1 + i * 0.15)) * (0.88 + 0.16 * Math.sin(t * 1.8 + i * 1.3))

    g.fillStyle = color
    fill([[x, foot - h], [x + 24, foot + 1.5 - h], [x + 24, foot + 1.5], [x, foot]])
  })
  // The line walks to the left, one reading at a time.
  const n = Math.floor(t / 1.5)
  const step = (t / 1.5) % 1
  const at = (i: number) => [668 + (i - step) * 44, 344 + (i - step) * 1.6 - 22 * Math.sin((n + i) * 2.4) - 9 * Math.sin((n + i) * 1.1)]

  g.save()
  g.beginPath()
  g.rect(650, 286, 302, 125)
  g.clip()
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineWidth = 5
  g.lineJoin = 'round'
  g.beginPath()
  for (let i = -1; i < 9; i++) g.lineTo(at(i)[0], at(i)[1])
  g.stroke()
  for (let i = -1; i < 9; i++) {
    g.beginPath()
    g.arc(at(i)[0], at(i)[1], 8, 0, 7)
    g.fill()
  }
  g.restore()
  g.fillStyle = BLUE
  DOTS.forEach(([x, y]) => {
    g.beginPath()
    g.arc(x, y, 12, 0, 7)
    g.fill()
  })
  DOTS.forEach(([x, y, color], i) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(x + 11 * Math.sin(t * 0.7 + i * 2.1), y + 8 * Math.sin(t * 0.9 + i * 1.3), 9, 0, 7)
    g.fill()
  })
}

/** By the id of the part on the Experiences page */
export const SCENES: Record<string, Scene> = {
  signup: {
    w: 1200, h: 660, x: 200, y: 60, files: ['signup', 'pass', 'hand'], draw: signup,
    alt: 'A guest fills in a form on a screen. At the desk the printer makes the pass, and another guest is handed theirs.'
  },
  entry: { w: 1400, h: 619, x: 0, y: 405, files: ['entry', 'entry-open'], draw: entry, alt: 'Guests hold their phones to the gates. The light turns green, the glass opens and they walk in.' },
  join: {
    w: 1536, h: 954, x: 0, y: 70, files: ['play', 'play-land', 'riders'], draw: join,
    alt: 'Two guests race on bikes in front of a big screen. Another jumps and a screen copies her, while people film and clap.'
  },
  report: { w: 1020, h: 780, x: 430, y: 110, files: ['report'], draw: report, alt: 'Three organisers at their laptops watch charts and a floor plan with moving dots on a wall screen.' }
}
