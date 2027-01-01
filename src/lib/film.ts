/** The short film on the first screen: one hall and one big screen that never move, and three things guests enjoy there, one after the other. Each pushes the last one out to the right. The film ends in the drawing of the whole event. */
import { bike, BLUE, box, CORAL, GOLD, INK, land, LILAC, pop, shadow, spring, tick } from '@/lib/home-scenes'
import { ease, GREEN, span, type Draw, type Now } from '@/lib/scenes'

/** When each scene starts, in seconds, and the words of the Home text that light up with it */
export const FILM = {
  scenes: [
    { at: 0, word: 'games' },
    { at: 4.4, word: 'races' },
    { at: 8.8, word: 'photo booths' }
  ],
  /** The whole event appears, */
  hall: 13.6,
  /** and stays until the film starts again. */
  end: 24,
  files: ['guest-ready', 'guest-save', 'guest-leap', 'rider', 'hall-crowd']
}

const [, RACE, PHOTO] = FILM.scenes.map(s => s.at)
/** Where people stand, behind the crowd */
const STAGE = 900
const glide = (k: number) => (k < 0.5 ? 16 * k ** 5 : 1 - (2 - 2 * k) ** 5 / 2)
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** The big screen, and its place in the drawing of the whole event: x, y, width, height, corner */
const SCREEN = [120, 112, 1296, 604, 40]
const SMALL = [500, 398, 340, 144, 10]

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

/** The hall: it stays the same from the first scene to the last. */
const BACK = 772
const poly = (g: Draw, color: string, ...p: number[]) => {
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.fill()
}
function hall(g: Draw, t: number) {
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
  const wake = span(t, SAVE + 0.3, SAVE + 0.6) * (1 - span(t, RACE, RACE + 0.6))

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
}
/** The crowd enjoys all of it. For the riders it makes a little room. */
function crowd(g: Draw, t: number, pic: HTMLImageElement) {
  const room = span(t, RACE, RACE + 0.5) * (1 - span(t, PHOTO, PHOTO + 0.5))
  const k = spring(span(t, 0, 0.5)) * (1 - 0.3 * ease(room))
  const joy = [SAVE, WIN, FLASH].reduce((n, at) => n + (t > at ? Math.exp((at - t) * 0.9) : 0), 0)
  const w = 1180

  g.drawImage(pic, 768 - w / 2, 992 - 268 * k - Math.abs(Math.sin(t * 8)) * 30 * Math.min(1, joy), w, (w * pic.height) / pic.width)
}

/** 1. The shot, the save, the cheer. */
const SHOT = 1.2
const SAVE = SHOT + 0.42
const DOWN = SAVE + 0.95

function goal(g: Draw, t: number) {
  // The net shakes when the ball is caught.
  const hit = t > SAVE ? 9 * Math.exp((SAVE - t) * 5) * Math.sin((t - SAVE) * 34) : 0

  g.save()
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
  if (t < 0.45 || t > DOWN + 0.3) return
  const k = span(t, SHOT, SAVE)
  const away = span(t, DOWN - 0.1, DOWN + 0.3)
  const x = mix(1030, 1262, k ** 1.4) + away * 260
  const y = mix(290, 330, k) - Math.sin(k * Math.PI) * 60 + 700 * away ** 2 - 120 * away
  const wait = t < SHOT ? Math.abs(Math.sin((t - 0.45) * 7)) * 26 : 0

  if (away >= 1) return
  g.save()
  g.translate(x, y - wait)
  g.rotate(k * 7 + away * 5)
  const r = mix(30, 74, k) * spring(span(t, 0.45, 0.7)) * (1 - away * 0.4)

  g.scale(r / 74, r / 74)
  g.fillStyle = GOLD
  g.beginPath()
  g.arc(0, 0, 74, 0, 7)
  g.fill()
  g.strokeStyle = '#fff'
  g.lineWidth = 11
  g.beginPath()
  g.arc(-96, 0, 92, -0.72, 0.72)
  g.moveTo(26.8, 60.7)
  g.arc(96, 0, 92, Math.PI - 0.72, Math.PI + 0.72)
  g.stroke()
  g.restore()
}

const PARTS = Array.from({ length: 26 }, (_, i) => ({ a: -Math.PI * (0.06 + 0.88 * ((i * 0.618) % 1)), far: 90 + ((i * 97) % 241), color: [GOLD, CORAL, '#fff', GREEN, LILAC][i % 5], turn: i * 1.7 }))

function confetti(g: Draw, p: number) {
  if (p < 0) return
  const out = ease(span(p, 0, 0.6))

  PARTS.forEach(c => {
    g.save()
    g.translate(768 + Math.cos(c.a) * c.far * 1.85 * out, 476 + Math.sin(c.a) * c.far * out + Math.max(0, p - 0.3) * 60)
    g.rotate(c.turn + p * 2.4)
    box(g, -15, -8.5, 30, 17, 4, c.color)
    g.restore()
  })
}
function game(g: Draw, t: number, pics: Now['pics']) {
  if (t < SHOT + 0.06) {
    ball(g, t)
    shadow(g, 768, STAGE + 4, 820)
    pose(g, pics['guest-ready'], 768 + Math.sin(t * 7) * 16, STAGE, 620)
  } else if (t < DOWN) {
    const k = ease(span(t, SHOT + 0.06, SAVE))
    const hang = span(t, SAVE, DOWN)

    shadow(g, mix(700, 780, k), STAGE + 4, 620 - 160 * k)
    pose(g, pics['guest-save'], mix(600, 748, k) + hang * 10, mix(900, 836, k) + hang * hang * 40, 640, t - SHOT - 0.06, mix(-0.12, 0.02, k))
    ball(g, t)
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
  } else {
    const up = Math.abs(Math.sin((t - DOWN) * 5)) * Math.exp((DOWN - t) * 0.9)

    ball(g, t)
    shadow(g, 768, STAGE + 4, 820 - 200 * up)
    confetti(g, t - DOWN)
    pose(g, pics['guest-ready'], 768, STAGE - 60 * up, 620, t - DOWN)
  }
}

/** 2. She rides, the country rushes past, and on the line above the two riders race to the flag. */
const WIN = RACE + 3

function lead(g: Draw, t: number) {
  const p = span(t, RACE + 0.4, WIN)
  const at = (k: number) => 470 + 570 * k

  box(g, 430, 158, 676, 76, 38, '#fff')
  box(g, 470, 191, 570, 10, 5, '#dfe3f5')
  // The flag at the end of the line
  box(g, 1052, 168, 6, 56, 3, INK)
  for (let i = 0; i < 6; i++) box(g, 1058 + (i % 3) * 10, 170 + Math.floor(i / 3) * 10 + (i % 3 === 1 ? 1 : 0), 10, 10, 0, (i + Math.floor(i / 3)) % 2 ? '#fff' : INK)
  ;[[0.9 * ease(p) ** 1.1, CORAL], [p ** 1.25, GOLD]].forEach(([k, color]) => {
    g.fillStyle = color as string
    g.beginPath()
    g.arc(at(k as number), 196, 20, 0, 7)
    g.fill()
  })
  tick(g, 1160, 196, 34, spring(span(t, WIN, WIN + 0.3)))
}
function ride(g: Draw, t: number, pics: Now['pics']) {
  shadow(g, 768, STAGE - 12, 820)
  bike(g, pics.rider, 768 - 410 + 18 * Math.sin(t * 0.9), STAGE - 602 + Math.abs(Math.sin(t * 5)) * 2, 820, t)
}

/** 3. Three, two, one: she jumps, and the picture is on the screen. */
const JUMP = PHOTO + 2
const FLASH = JUMP + 0.3

function view(g: Draw, t: number, pics: Now['pics']) {
  const done = t >= FLASH

  land(g, 0, 120, 112, 1296, 604, 0, false)
  if (!done) {
    const jump = t >= JUMP

    // The screen is a mirror until the picture is taken.
    pose(g, pics[jump ? 'guest-leap' : 'guest-ready'], 1010, jump ? 650 : 690, jump ? 430 : 400)
    g.strokeStyle = '#fff'
    g.lineWidth = 12
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    for (const [x, y, a, b] of [[700, 176, 1, 1], [1320, 176, -1, 1], [700, 652, 1, -1], [1320, 652, -1, -1]]) {
      g.moveTo(x + 64 * a, y)
      g.lineTo(x, y)
      g.lineTo(x, y + 64 * b)
    }
    g.stroke()
    // Three dots go out one by one.
    ;[0, 1, 2].forEach(i => {
      const on = t < PHOTO + 0.9 + i * 0.4

      g.fillStyle = on ? CORAL : 'rgba(255,255,255,.75)'
      g.beginPath()
      g.arc(966 + i * 44, 200, 13, 0, 7)
      g.fill()
    })

    return
  }
  const k = spring(span(t, FLASH, FLASH + 0.4))

  g.fillStyle = 'rgba(71,99,240,.35)'
  g.fillRect(120, 112, 1296, 604)
  pop(g, 1010, 410, k, () => {
    g.rotate(0.05)
    box(g, -250, -262, 500, 524, 18, '#fff')
    g.save()
    g.beginPath()
    g.roundRect(-226, -238, 452, 420, 8)
    g.clip()
    land(g, 0, -226, -238, 452, 420, 0, false)
    g.drawImage(pics['guest-leap'], -130, -222, 257, 390)
    g.restore()
    box(g, -226, 204, 190, 16, 8, INK)
    box(g, -226, 230, 120, 12, 6, '#c9cddd')
  })
  tick(g, 1236, 176, 42, spring(span(t, FLASH + 0.45, FLASH + 0.75)))
  const flash = 1 - span(t, FLASH, FLASH + 0.5)

  if (flash <= 0) return
  g.fillStyle = `rgba(255,255,255,${flash})`
  g.fillRect(120, 112, 1296, 604)
}
function snap(g: Draw, t: number, pics: Now['pics']) {
  const up = Math.sin(span(t, JUMP, JUMP + 0.85) * Math.PI)
  const air = t >= JUMP && t < JUMP + 0.85

  shadow(g, 420, STAGE + 4, 560 - 220 * up)
  if (air) pose(g, pics['guest-leap'], 420, STAGE - 10 - 80 * up, 600)
  else pose(g, pics['guest-ready'], 420, STAGE - Math.abs(Math.sin(t * 4)) * 8, 480, t < JUMP ? 1 : t - JUMP - 0.85)
}

const SCENES = [
  {
    screen: (g: Draw, t: number) => {
      // Pale, so that the player stands out from it
      g.fillStyle = '#b4c1ff'
      g.fillRect(120, 112, 1296, 604)
      goal(g, t)
    },
    people: game
  },
  {
    screen: (g: Draw, t: number) => {
      land(g, t, 120, 112, 1296, 604)
      lead(g, t)
    },
    people: ride
  },
  { screen: view, people: snap }
]

/** From the moment the drawing of the whole event appears only the screen is left, on its way to its place there. */
export function film({ g, t, pics }: Now, alone = false) {
  const last = t >= FILM.hall
  const n = FILM.scenes.filter(s => t >= s.at).length - 1
  const now = Math.max(0, n)
  /** How far the next scene has pushed the last one out */
  const push = now ? glide(span(t, FILM.scenes[now].at, FILM.scenes[now].at + 0.8)) : 1
  const each = (wide: number, draw: (scene: (typeof SCENES)[number], x: number) => void) => {
    if (push < 1) draw(SCENES[now - 1], wide * push)
    draw(SCENES[now], -wide * (1 - push))
  }
  const go = last ? glide(span(t, FILM.hall, FILM.hall + 0.62)) : 0
  const [x, y, w, h, r] = SCREEN.map((v, i) => mix(v, SMALL[i], go))
  const edge = Math.min(20, h * 0.05)

  g.save()
  // Coming back from the whole event, the first scene grows up from the floor.
  if (t < 0) {
    const k = Math.max(0.001, spring(span(t, -0.45, 0)))

    g.translate(768, 992)
    g.scale(k, k)
    g.translate(-768, -992)
  }
  if (last) g.globalAlpha = Math.max(0, 1 - (t - FILM.hall) / 0.35)
  if (!alone && g.globalAlpha > 0) hall(g, t)
  g.globalAlpha = last ? 1 - span(t, FILM.hall + 0.6, FILM.hall + 0.8) : 1

  box(g, x, y, w, h, r, INK)
  g.save()
  g.beginPath()
  g.roundRect(x + edge, y + edge, w - edge * 2, h - edge * 2, Math.max(3, r - edge * 0.8))
  g.clip()
  g.fillStyle = BLUE
  g.fillRect(x, y, w, h)
  // The last picture stays on the screen as it shrinks.
  g.translate(x, y)
  g.scale(w / SCREEN[2], h / SCREEN[3])
  g.translate(-SCREEN[0], -SCREEN[1])
  if (last) view(g, FILM.hall, pics)
  else
    each(1296, (scene, by) => {
      g.save()
      g.translate(by, 0)
      g.beginPath()
      g.rect(120, 112, 1296, 604)
      g.clip()
      scene.screen(g, t, pics)
      g.restore()
    })
  g.restore()

  if (!last) {
    g.beginPath()
    g.rect(12, 0, 1512, 992)
    g.clip()
    each(1530, (scene, by) => {
      g.save()
      g.translate(by, 0)
      scene.people(g, t, pics)
      g.restore()
    })
    crowd(g, t, pics['hall-crowd'])
  }
  g.restore()
}
