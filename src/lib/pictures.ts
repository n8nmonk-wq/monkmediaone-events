/** The drawing that moves: the whole event. Its moving parts were drawn for close-ups and are set at their place in it. */
export type SceneId = 'wide'

/** Every picture is this size. */
export const PIC = { w: 1536, h: 1024 }

type Draw = CanvasRenderingContext2D
type Pics = Record<string, HTMLImageElement>
type Now = { g: Draw; t: number; pics: Pics }
/** A piece of our software in a picture: the boxes its colour sits in, and what moves there. */
export type Piece = { id: string; says?: string; boxes: Box[]; draw?: (now: Now) => void }
type Box = [x: number, y: number, w: number, h: number]
type Picture = { files: string[]; pieces: Piece[] }

const BLUE = '#2640c4'

const wave = (t: number, every: number, shift = 0) => 0.5 + 0.5 * Math.sin((t / every + shift) * Math.PI * 2)

function trace(g: Draw, points: number[][]) {
  g.beginPath()
  points.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
}

/** Draws only inside a shape. */
function inside(g: Draw, points: number[][], draw: () => void) {
  g.save()
  trace(g, points)
  g.clip()
  draw()
  g.restore()
}

/** A ring leaves each reader in turn, as a pass is accepted. */
const readers = (at: number[][], size: number) => ({ g, t }: Now) => {
  const base = g.globalAlpha

  g.strokeStyle = '#1ecd7d'
  at.forEach(([x, y], i) => {
    const p = ((t / 2.4 + i * 0.27) % 1) * 1.6

    if (p > 1) return
    g.globalAlpha = base * (1 - p)
    g.lineWidth = 5 * size
    g.beginPath()
    g.ellipse(x, y, (9 + p * 40) * size, (6 + p * 27) * size, -0.25, 0, 7)
    g.stroke()
  })
  g.globalAlpha = base
}

/** The two riders on the big screen: where each stands in the sheet of cut-outs */
const RIDERS = [
  { x: 422, y: 168, w: 122, h: 196 },
  { x: 584, y: 162, w: 92, h: 160 }
]
const ROAD = [[217, 152], [420, 120], [640, 110], [833, 134], [833, 340], [650, 340], [578, 335], [562, 366], [432, 368], [426, 335], [217, 340]]

/** The race on the big screen: the empty road, and two riders who keep changing the gap between them */
function race({ g, t, pics }: Now) {
  inside(g, ROAD, () => {
    g.drawImage(pics['play-land-lit'], 0, 0)
    RIDERS.forEach((r, i) => {
      // Along the road: right and a little up, smaller as it goes
      const far = i ? 34 + 22 * Math.sin(t * 0.8) : 14 + 26 * Math.sin(t * 0.8 + 2.4)
      const k = 1 - far * 0.0016
      const y = -far * 0.42 + Math.abs(Math.sin(t * 5 + i)) * 1.6

      g.drawImage(pics.riders, r.x, r.y, r.w, r.h, r.x + far + (r.w * (1 - k)) / 2, r.y + y + r.h * (1 - k), r.w * k, r.h * k)
    })
  })
}

/** The view from the cockpit leans gently as the pilot steers. */
function flight({ g, t, pics }: Now) {
  const lean = Math.sin(t * 0.9)

  inside(g, [[1277, 533], [1300, 527], [1330, 524], [1365, 526], [1403, 534], [1396, 586], [1300, 586], [1292, 576], [1275, 576]], () => {
    g.translate(1338, 556)
    g.rotate(lean * 0.05)
    g.scale(1.14, 1.14)
    g.translate(-1338 + lean * 3, -556)
    g.drawImage(pics['wide-lit'], 0, 0)
  })
}

const BARS: [x: number, foot: number, tall: number, color: string][] = [
  [656, 265, 38, '#fff'],
  [693, 268, 56, '#fbd58c'],
  [729, 271, 74, '#fd605f'],
  [766, 274, 100, '#ffc24f']
]
/** The report on the wall: the bars and the line keep moving. */
function charts({ g, t }: Now) {
  const fill = (pts: number[][]) => {
    g.beginPath()
    pts.forEach(([x, y]) => g.lineTo(x, y))
    g.closePath()
    g.fill()
  }

  g.fillStyle = BLUE
  fill([[641, 152], [813, 161], [813, 287], [641, 274]])
  fill([[641, 286], [968, 307], [968, 408], [641, 391]])
  BARS.forEach(([x, foot, tall, color], i) => {
    const h = tall * (0.72 + 0.32 * wave(t, 3.4, i * 0.21))

    g.fillStyle = color
    fill([[x, foot - h], [x + 24, foot + 1.5 - h], [x + 24, foot + 1.5], [x, foot]])
  })
  // The line walks to the left, one reading at a time
  const step = (t / 1.5) % 1
  const n = Math.floor(t / 1.5)
  const at = (i: number) => {
    const k = n + i

    return [668 + (i - step) * 44, 344 + (i - step) * 1.6 - 22 * Math.sin(k * 2.4) - 9 * Math.sin(k * 1.1)]
  }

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
}

/** Something drawn for a close-up, set at its place in the picture of the whole event */
const inWide = (x: number, y: number, k: number, draw: (now: Now) => void) => (now: Now) => {
  now.g.save()
  now.g.translate(x * PIC.w, y * PIC.h)
  now.g.scale(k, k)
  draw(now)
  now.g.restore()
}

export const PICTURES: Record<SceneId, Picture> = {
  wide: {
    files: ['wide', 'wide-lit', 'play-land-lit', 'riders'],
    pieces: [
      {
        id: 'registration',
        says: 'Registration. Guests sign up, get a pass and scan it to come in.',
        boxes: [[395, 428, 52, 58], [130, 625, 310, 80]],
        draw: readers([[152, 645], [231, 637], [334, 658], [413, 687]], 0.45)
      },
      { id: 'race', says: 'Bike race. Two guests pedal and everyone sees who is ahead.', boxes: [[495, 392, 350, 180]], draw: inWide(0.2533, 0.333, 0.5355, race) },
      { id: 'motion', says: 'Motion game. A camera copies every move onto the screen.', boxes: [[1034, 450, 100, 175]] },
      { id: 'flight', says: 'Flying game. Take the controls and fly.', boxes: [[1268, 515, 192, 122]], draw: flight },
      { id: 'report', says: 'Live report. See who came and which areas are busy.', boxes: [[1160, 82, 292, 128]], draw: inWide(0.612, 0.032, 0.361, charts) }
    ]
  }
}
