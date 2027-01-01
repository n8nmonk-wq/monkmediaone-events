/** The drawing that moves: the whole event. Its moving parts were drawn for close-ups and are set at their place in it. */
export type SceneId = 'wide'

/** Every picture is this size. */
export const PIC = { w: 1536, h: 1024 }

type Draw = CanvasRenderingContext2D
type Pics = Record<string, HTMLImageElement>
type Now = { g: Draw; t: number; pics: Pics }
/** Something for guests in a picture: the boxes its colour sits in, and what moves there. */
export type Piece = { id: string; says?: string; boxes: Box[]; draw?: (now: Now) => void }
type Box = [x: number, y: number, w: number, h: number]
type Picture = { files: string[]; pieces: Piece[] }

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
      { id: 'race', says: 'Bike race. Two guests pedal and everyone sees who is ahead.', boxes: [[495, 392, 350, 180]], draw: inWide(0.2533, 0.333, 0.5355, race) },
      { id: 'motion', says: 'Motion game. A camera copies every move onto the screen.', boxes: [[1034, 450, 100, 175]] },
      { id: 'flight', says: 'Flying game. Take the controls and fly.', boxes: [[1268, 515, 192, 122]], draw: flight }
    ]
  }
}
