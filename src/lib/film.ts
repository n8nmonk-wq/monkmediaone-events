/** The short film on the first screen: one guest in one hall, and one screen of ours that turns into whatever they need next. The hall and its people are grey, as in the drawing the film ends in, and the view never moves. */
import { BLUE, box, CORAL, GOLD, INK, LILAC, pop, shadow } from '@/lib/home-scenes'
import { bar, ease, GREEN, span, type Draw, type Now } from '@/lib/scenes'

/** When each scene starts, in seconds, and the words beside it */
export const FILM = {
  scenes: [
    { at: 0, says: 'Your guest signs up in a few taps.' },
    { at: 3.1, says: 'Their phone opens the gate.' },
    { at: 5.4, says: 'Then they play.' },
    { at: 9.9, says: 'And you see it all, live.' }
  ],
  /** The whole event appears, */
  hall: 13.2,
  /** and stays until the film starts again. */
  end: 28,
  files: ['guest-tap', 'guest-scan', 'guest-ready', 'guest-save', 'guest-leap', 'organiser-live', 'hall-carry', 'hall-guide', 'hall-guard', 'hall-crowd']
}

const [, GATE, GAME, LIVE] = FILM.scenes.map(s => s.at)
const FLOOR = 960
/** Where the player stands, behind the crowd */
const STAGE = 900
const glide = (k: number) => (k < 0.5 ? 16 * k ** 5 : 1 - (2 - 2 * k) ** 5 / 2)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Arrives a little too big, then settles */
const spring = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2

/** The screen in each scene, and at last its place on the wall of the hall: x, y, width, height, corner */
const SHAPES = [
  [872, 116, 430, 760, 46],
  [980, 300, 190, 660, 34],
  [120, 112, 1296, 604, 40],
  [566, 112, 910, 580, 40],
  [1166, 92, 280, 106, 8]
]
const MOVES = [GATE, GAME, LIVE, FILM.hall]

function shape(t: number) {
  const n = MOVES.filter(m => t >= m).length

  if (!n) return SHAPES[0]
  const k = glide(span(t, MOVES[n - 1], MOVES[n - 1] + 0.62))

  return SHAPES[n].map((v, i) => mix(SHAPES[n - 1][i], v, k))
}

/** A character standing with their feet at (x, y); a new pose lands with a small squash. */
function pose(g: Draw, pic: HTMLImageElement, x: number, y: number, tall: number, since = 1, turn = 0) {
  const w = (pic.width / pic.height) * tall
  const s = 0.13 * (1 - spring(span(since, 0, 0.34)))

  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.scale(1 + s * 0.6, 1 - s)
  g.drawImage(pic, -w / 2, -tall, w, tall)
  g.restore()
}
function tick(g: Draw, x: number, y: number, r: number, k: number, back = GREEN, line = '#fff') {
  pop(g, x, y, k, () => {
    g.fillStyle = back
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.fill()
    g.strokeStyle = line
    g.lineWidth = r * 0.2
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(-r * 0.4, r * 0.04)
    g.lineTo(-r * 0.1, r * 0.34)
    g.lineTo(r * 0.44, -r * 0.3)
    g.stroke()
  })
}
/** The squares of a code, drawn from the middle */
function code(g: Draw, size: number, color: string) {
  const c = size / 7

  g.fillStyle = color
  for (let i = 0; i < 49; i++) {
    const [x, y] = [i % 7, Math.floor(i / 7)]
    const eye = (x < 3 && y < 3) || (x > 3 && y < 3) || (x < 3 && y > 3)
    const hole = [[1, 1], [5, 1], [1, 5]].some(([a, b]) => a === x && b === y)

    if (eye ? !hole : (i * 5 + y * 3) % 4 < 2) g.fillRect(x * c - size / 2, y * c - size / 2, c + 0.5, c + 0.5)
  }
}

/** The hall: it stays the same from the first scene to the last. */
const BACK = 772
const poly = (g: Draw, color: string, ...p: number[]) => {
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.fill()
}
function hall(g: Draw, t: number, pics: Now['pics']) {
  // Floor with its thick edge, then the three walls
  poly(g, '#c9ccd6', 12, 992, 1524, 992, 1524, 1014, 12, 1014)
  poly(g, '#e4e6ec', 132, BACK, 1404, BACK, 1524, 992, 12, 992)
  poly(g, '#f3f4f7', 132, 58, 1404, 58, 1404, BACK, 132, BACK)
  poly(g, '#dadde5', 132, 58, 132, BACK, 12, 992, 12, 14)
  poly(g, '#dadde5', 1404, 58, 1404, BACK, 1524, 992, 1524, 14)
  g.strokeStyle = '#d5d8e1'
  g.lineWidth = 2
  g.beginPath()
  for (const x of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) {
    g.moveTo(768 + x * 636, BACK)
    g.lineTo(768 + x * 756, 992)
  }
  for (const y of [828, 900]) {
    const wide = 636 + ((y - BACK) / 220) * 120

    g.moveTo(768 - wide, y)
    g.lineTo(768 + wide, y)
  }
  g.stroke()

  // The way in
  box(g, 176, 300, 250, BACK - 300, 0, '#b3b7c4')
  box(g, 194, 318, 214, BACK - 318, 0, '#fff')
  poly(g, '#f4f5f9', 194, BACK, 408, BACK, 470, 900, 190, 900)
  // Banners
  for (const x of [470, 1318]) {
    box(g, x, 128, 62, 420, 0, '#cdd1db')
    g.save()
    g.beginPath()
    g.rect(x, 128, 62, 420)
    g.clip()
    g.strokeStyle = '#eceef3'
    g.lineWidth = 26
    g.beginPath()
    for (let y = 110; y <= 570; y += 10) g.lineTo(x + 31 + Math.sin(y / 46 + t * 0.9) * 17, y)
    g.stroke()
    g.restore()
  }

  // Lights: they sway a little, and wake up for the party
  const wake = span(t, PARTY, PARTY + 0.3) * (1 - span(t, LIVE, LIVE + 0.6))

  ;[250, 560, 976, 1286].forEach((x, i) => {
    const a = (i < 2 ? -0.1 : 0.1) + Math.sin(t * (0.8 + wake * 3) + i * 1.7) * (0.05 + wake * 0.2)

    g.save()
    g.translate(x, 96)
    g.rotate(a)
    const light = g.createLinearGradient(0, 30, 0, 690)

    light.addColorStop(0, `rgba(255,255,255,${0.85 + wake * 0.15})`)
    light.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = light
    g.beginPath()
    g.moveTo(-18, 34)
    g.lineTo(18, 34)
    g.lineTo(130, 690)
    g.lineTo(-130, 690)
    g.fill()
    box(g, -22, -8, 44, 46, 9, '#4b4d57')
    g.restore()
  })
  g.strokeStyle = '#4b4d57'
  g.lineWidth = 7
  g.beginPath()
  for (const y of [54, 88]) {
    g.moveTo(60, y)
    g.lineTo(1476, y)
  }
  for (let x = 60, i = 0; x <= 1476; x += 59, i++) g.lineTo(x, i % 2 ? 54 : 88)
  g.stroke()

  // The others at the event
  const breathe = (i: number) => Math.sin(t * 2.1 + i * 2) * 3
  const walk = ease(span(t, 0.2, 2.4))

  // Small and at the back, each in a free place. They leave as the guest needs the room.
  g.save()
  g.globalAlpha *= 1 - span(t, GATE - 0.1, GATE + 0.25)
  pose(g, pics['hall-carry'], mix(130, 172, walk), 838, 300 + Math.abs(Math.sin(walk * 9)) * 5)
  pose(g, pics['hall-guide'], 774, 834, 322 + breathe(1))
  g.restore()
  g.save()
  g.globalAlpha *= 1 - span(t, GAME + 0.1, GAME + 0.45)
  pose(g, pics['hall-guard'], 1416, 838, 304 + breathe(2))
  g.restore()
}
/** The crowd comes to watch the game, and is gone when the numbers come. */
function crowd(g: Draw, t: number, pic: HTMLImageElement) {
  const k = spring(span(t, GAME + 0.35, GAME + 0.9)) * (1 - ease(span(t, LIVE - 0.1, LIVE + 0.35)))

  if (t < GAME + 0.35 || k <= 0) return
  const joy = Math.exp(-Math.max(0, t - SAVE) * 0.9) * (t > SAVE ? 1 : 0)
  const w = 1180

  g.save()
  g.beginPath()
  g.rect(12, 0, 1512, 992)
  g.clip()
  g.drawImage(pic, 768 - w / 2, 992 - 268 * k - Math.abs(Math.sin(t * 8)) * 30 * joy, w, (w * pic.height) / pic.width)
  g.restore()
}

/** 1. Each tap sends a field to the form; the form sends back a pass. */
const TAPS = [0.35, 0.8, 1.25]
const ROWS = [330, 446, 562]

function signUp(g: Draw, t: number) {
  box(g, 902, 146, 370, 700, 26, '#fff')
  pop(g, 1087, 232, 1, () => {
    g.fillStyle = '#dfe4fd'
    g.beginPath()
    g.arc(0, 0, 50, 0, 7)
    g.fill()
    g.fillStyle = BLUE
    g.beginPath()
    g.arc(0, -12, 17, 0, 7)
    g.fill()
    g.beginPath()
    g.ellipse(0, 32, 30, 22, 0, Math.PI, 0)
    g.fill()
  })
  ROWS.forEach((y, i) => {
    const k = ease(span(t, TAPS[i] + 0.28, TAPS[i] + 0.6))

    box(g, 938, y, 298, 80, 22, '#eef0fc')
    if (k) bar(g, 964, y + 29, Math.max(22, [212, 160, 236][i] * k), 22, [INK, GOLD, CORAL][i])
  })
  const done = spring(span(t, 1.85, 2.2))

  box(g, 938, 700, 298, 100, 50, t > 1.85 ? GREEN : BLUE)
  if (t > 1.85) tick(g, 1087, 750, 40, done, GREEN)
  else bar(g, 1027, 740, 120, 20, '#fff')
}
function sent(g: Draw, t: number) {
  TAPS.forEach((at, i) => {
    const k = span(t, at, at + 0.32)

    if (k <= 0 || k >= 1) return
    g.fillStyle = [INK, GOLD, CORAL][i]
    g.beginPath()
    g.arc(mix(690, 964, k), mix(262, ROWS[i] + 40, k) - Math.sin(k * Math.PI) * 50, 15, 0, 7)
    g.fill()
  })
  const k = glide(span(t, 2.3, 3.05))

  if (t > 2.1 && k < 1)
    pop(g, mix(1087, 684, k), mix(640, 262, k) - Math.sin(k * Math.PI) * 130, spring(span(t, 2.1, 2.4)) * mix(1, 0.2, k), () => {
      g.rotate(-0.1 - 0.25 * k)
      box(g, -92, -122, 184, 244, 24, INK)
      box(g, -84, -114, 168, 228, 18, '#fff')
      box(g, -84, -114, 168, 50, 18, CORAL)
      g.translate(0, 26)
      code(g, 118, INK)
    })
}

/** 2. The phone is held to the gate: green light, the glass opens. */
function gate(g: Draw, t: number) {
  const p = t - GATE
  const yes = spring(span(p, 0.85, 1.15))

  if (p < 0.4) return
  if (p < 0.85)
    pop(g, 1075, 410, spring(span(p, 0.4, 0.65)), () => {
      box(g, -62, -62, 124, 124, 18, '#fff')
      code(g, 88, INK)
    })
  else tick(g, 1075, 410, 66, yes)
}
function glass(g: Draw, t: number) {
  const p = t - GATE
  const w = 210 * ease(span(p, 0.3, 0.6)) * (1 - ease(span(p, 1.15, 1.5)))

  if (w < 2) return
  g.fillStyle = '#c9d4ff'
  g.beginPath()
  g.roundRect(1160, 520, w, 380, [0, 26, 26, 0])
  g.fill()
  g.fillStyle = 'rgba(255,255,255,.6)'
  g.beginPath()
  g.moveTo(1160 + w * 0.35, 520)
  g.lineTo(1160 + w * 0.6, 520)
  g.lineTo(1160 + w * 0.35, 900)
  g.lineTo(1160 + w * 0.1, 900)
  g.fill()
}

/** 3. The shot, the save, the party. */
const SHOT = GAME + 1.15
const SAVE = SHOT + 0.42
const PARTY = SAVE + 1.05

function goal(g: Draw, t: number) {
  const k = ease(span(t, GAME + 0.4, GAME + 0.85))
  const drop = (1 - k) * 560
  // The net shakes when the ball is caught.
  const hit = t > SAVE ? 9 * Math.exp((SAVE - t) * 5) * Math.sin((t - SAVE) * 34) : 0

  g.save()
  g.translate(0, drop)
  g.strokeStyle = 'rgba(255,255,255,.55)'
  g.lineWidth = 3
  g.beginPath()
  for (let x = 290; x <= 1246; x += 53) {
    g.moveTo(x, 176)
    g.quadraticCurveTo(x + hit * 2, 420, x, 700)
  }
  for (let y = 226; y < 700; y += 52) {
    g.moveTo(262, y)
    g.lineTo(1274, y)
  }
  g.stroke()
  g.strokeStyle = '#fff'
  g.lineWidth = 20
  g.lineJoin = g.lineCap = 'round'
  g.beginPath()
  g.moveTo(262, 760)
  g.lineTo(262, 166)
  g.lineTo(1274, 166)
  g.lineTo(1274, 760)
  g.stroke()
  g.restore()
}
function ball(g: Draw, t: number) {
  if (t < GAME + 0.7 || t > PARTY + 0.3) return
  const k = span(t, SHOT, SAVE)
  const away = span(t, PARTY - 0.1, PARTY + 0.3)
  const x = mix(1030, 1262, k ** 1.4) + away * 260
  const y = mix(290, 330, k) - Math.sin(k * Math.PI) * 60 + 700 * away ** 2 - 120 * away
  const wait = t < SHOT ? Math.abs(Math.sin((t - GAME - 0.7) * 7)) * 26 : 0

  if (away >= 1) return
  g.save()
  g.translate(x, y - wait)
  g.rotate(k * 7 + away * 5)
  const r = mix(30, 74, k) * spring(span(t, GAME + 0.7, GAME + 0.95)) * (1 - away * 0.4)

  g.scale(r / 74, r / 74)
  g.fillStyle = GOLD
  g.beginPath()
  g.arc(0, 0, 74, 0, 7)
  g.fill()
  g.strokeStyle = '#fff'
  g.lineWidth = 11
  g.beginPath()
  g.arc(-96, 0, 92, -0.72, 0.72)
  g.moveTo(74, 0)
  g.arc(96, 0, 92, Math.PI - 0.72, Math.PI + 0.72)
  g.stroke()
  g.restore()
}

/** Every piece of the party ends as one guest on the floor plan. */
const PARTS = Array.from({ length: 26 }, (_, i) => {
  const a = -Math.PI * (0.06 + 0.88 * ((i * 0.618) % 1))
  const far = 90 + ((i * 97) % 241)

  return { a, far, color: [GOLD, CORAL, '#fff', GREEN, LILAC][i % 5], x: 1170 + ((i * 0.7549) % 1) * 200, y: 254 + ((i * 0.5698) % 1) * 146, turn: i * 1.7 }
})
function party(g: Draw, t: number) {
  if (t < PARTY || t > FILM.hall + 0.1) return
  const home = LIVE + 0.35

  PARTS.forEach((c, i) => {
    const out = ease(span(t, PARTY, PARTY + 0.6))
    const fall = Math.max(0, t - PARTY - 0.3)
    const k = glide(span(t, home + i * 0.012, home + 0.65 + i * 0.012))
    const x = mix(768 + Math.cos(c.a) * c.far * 1.85 * out, c.x + (k === 1 ? 9 * Math.sin(t * 1.6 + i * 2) : 0), k)
    const y = mix(476 + Math.sin(c.a) * c.far * out + Math.min(fall, 1.4) * 46, c.y + (k === 1 ? 7 * Math.sin(t * 1.9 + i) : 0), k)
    const [w, h] = [mix(30, 21, k), mix(17, 21, k)]

    g.save()
    g.translate(x, y)
    g.rotate((c.turn + t * 2.4) * (1 - k))
    box(g, -w / 2, -h / 2, w, h, mix(4, 10.5, k), c.color)
    g.restore()
  })
}

/** 4. The same evening, as numbers. */
function live(g: Draw, t: number) {
  const p = t - LIVE

  if (p < 0.45) return
  const k = ease(span(p, 0.45, 0.8))

  g.save()
  g.translate(14, 14)
  g.strokeStyle = '#fff'
  g.lineWidth = 9
  g.lineJoin = g.lineCap = 'round'
  g.beginPath()
  const plan = [[1130, 214], [1204, 214], [1204, 152], [1424, 152], [1424, 340], [1384, 340], [1384, 414], [1130, 414], [1130, 214]]

  plan.slice(0, 1 + Math.ceil(k * (plan.length - 1))).forEach(([x, y]) => g.lineTo(x, y))
  g.stroke()
  ;[0.42, 0.6, 0.78, 1].forEach((tall, i) => {
    const h = 250 * tall * spring(span(p, 0.6 + i * 0.13, 1.05 + i * 0.13)) * (1 + 0.03 * Math.sin(t * 3 + i))

    box(g, 836 + i * 66, 414 - h, 46, h, 10, [LILAC, '#fff', CORAL, GOLD][i])
  })
  const reach = ease(span(p, 0.9, 2.1))
  const at = (x: number) => 584 - 74 * x - 28 * Math.sin(x * 9)

  g.beginPath()
  for (let i = 0; i <= 60 * reach; i++) g.lineTo(836 + (i / 60) * 560, at(i / 60))
  g.stroke()
  if (reach > 0) {
    g.fillStyle = GREEN
    g.beginPath()
    g.arc(836 + reach * 560, at(reach), 17, 0, 7)
    g.fill()
  }
  g.restore()
}

/** From the moment the drawing of the whole event appears only the screen is left, on its way to the wall. */
export function film({ g, t, pics }: Now, alone = false) {
  const [x, y, w, h, r] = shape(t)
  const last = t >= FILM.hall
  const edge = Math.min(20, h * 0.05)

  // Coming back from the hall, the first scene grows up from the floor.
  g.save()
  if (t < 0) {
    const k = Math.max(0.001, spring(span(t, -0.45, 0)))

    g.translate(800, FLOOR)
    g.scale(k, k)
    g.translate(-800, -FLOOR)
  }

  if (last) g.globalAlpha = Math.max(0, 1 - (t - FILM.hall) / 0.35)
  if (!alone && g.globalAlpha > 0) hall(g, t, pics)
  g.globalAlpha = 1

  // The foot of the screen
  if (!last && t < GATE + 0.5) {
    shadow(g, 1087, FLOOR + 4, 420)
    if (y + h < FLOOR - 30) {
      box(g, 1047, y + h - 10, 80, FLOOR - y - h, 0, INK)
      box(g, 957, FLOOR - 24, 260, 26, 13, INK)
    }
  }
  if (t >= GATE && t < GAME + 0.2) {
    shadow(g, 1120, FLOOR + 4, 420)
    glass(g, t)
  }
  box(g, x, y, w, h, r, INK)
  g.save()
  g.beginPath()
  g.roundRect(x + edge, y + edge, w - edge * 2, h - edge * 2, Math.max(3, r - edge * 0.8))
  g.clip()
  g.fillStyle = BLUE
  g.fillRect(x, y, w, h)
  // The game is pale, so that the player stands out from it.
  const pale = ease(span(t, GAME, GAME + 0.4)) * (1 - ease(span(t, LIVE, LIVE + 0.4)))

  if (pale) {
    g.globalAlpha = pale
    g.fillStyle = '#b4c1ff'
    g.fillRect(x, y, w, h)
    g.globalAlpha = 1
  }
  if (t < GATE) signUp(g, t)
  else if (t < GAME) gate(g, t)
  else if (t < LIVE) goal(g, t)
  else if (!last) live(g, t)
  g.restore()

  if (t < GATE) {
    const tap = TAPS.reduce((n, at) => n + (t > at - 0.12 && t < at + 0.1 ? 1 : 0), 0)

    shadow(g, 520, FLOOR + 4, 400)
    pose(g, pics['guest-tap'], 500, FLOOR, 806 - tap * 7)
    sent(g, t)
  } else if (t < GAME + 0.42) {
    // Up to the reader, then through the gate to the middle of the stage
    const go = glide(span(t, GATE + 1.35, GAME + 0.42))
    const by = mix(530, 768, go)

    shadow(g, by, FLOOR + 4, 780)
    pose(g, pics['guest-scan'], by, FLOOR - Math.sin(go * Math.PI) * 70, 742, t - GATE)
    const ring = span(t, GATE + 0.85, GATE + 1.5)

    if (ring > 0 && ring < 1) {
      g.globalAlpha = 1 - ring
      g.strokeStyle = GREEN
      g.lineWidth = 12
      g.beginPath()
      g.arc(916, 340, 40 + ring * 120, 0, 7)
      g.stroke()
      g.globalAlpha = 1
    }
  } else if (t < SHOT + 0.06) {
    const sway = Math.sin((t - GAME) * 7) * 16

    ball(g, t)
    shadow(g, 768, STAGE + 4, 820)
    pose(g, pics['guest-ready'], 768 + sway, STAGE, 640, t - GAME - 0.42)
    crowd(g, t, pics['hall-crowd'])
  } else if (t < PARTY) {
    const k = ease(span(t, SHOT + 0.06, SAVE))
    const hang = span(t, SAVE, PARTY)

    shadow(g, mix(700, 780, k), STAGE + 4, 620 - 160 * k)
    pose(g, pics['guest-save'], mix(600, 748, k) + hang * 10, mix(900, 836, k) + hang * hang * 40, 640, t - SHOT - 0.06, mix(-0.12, 0.02, k))
    ball(g, t)
    crowd(g, t, pics['hall-crowd'])
    const burst = span(t, SAVE, SAVE + 0.4)

    if (burst > 0 && burst < 1) {
      g.strokeStyle = '#fff'
      g.lineWidth = 11 * (1 - burst)
      g.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2

        g.moveTo(1262 + Math.cos(a) * (88 + 40 * burst), 330 + Math.sin(a) * (88 + 40 * burst))
        g.lineTo(1262 + Math.cos(a) * (100 + 90 * burst), 330 + Math.sin(a) * (100 + 90 * burst))
      }
      g.stroke()
    }
  } else if (t < LIVE + 0.2) {
    const p = t - PARTY
    const up = Math.abs(Math.sin(Math.min(p / 0.72, 2) * Math.PI))

    ball(g, t)
    shadow(g, 768, STAGE + 4, 430 - 150 * up)
    party(g, t)
    pose(g, pics['guest-leap'], 768, STAGE - 16 - 90 * up, 690, p)
    crowd(g, t, pics['hall-crowd'])
  } else if (!last) {
    const p = t - LIVE - 0.2

    shadow(g, 446, FLOOR + 4, 700)
    party(g, t)
    crowd(g, t, pics['hall-crowd'])
    pose(g, pics['organiser-live'], mix(390, 446, ease(span(p, 0, 0.45))), FLOOR, 690, p)
  }
  g.restore()
}
