/** The drawings of the event pages: one for each thing we made, by its id. Each shows the software as a simple mockup, never as a screenshot. Characters are cut-outs; everything else is drawn here. */
import { bike, BLUE, box, CORAL, GOLD, INK, land, LILAC, pop, shadow, spring, tick } from '@/lib/home-scenes'
import { bar, ease, GREEN, span, type Draw, type Now, type Scene } from '@/lib/scenes'

const PALE = '#eef0fd'
const SOFT = '#dde1f8'
const wave = (t: number, every: number, shift = 0) => 0.5 + 0.5 * Math.sin((t / every + shift) * Math.PI * 2)
const mix = (a: number, b: number, k: number) => a + (b - a) * k

let outfit = ''
/** A word in the headings' typeface */
function word(g: Draw, text: string, x: number, y: number, size: number, color = INK, align: CanvasTextAlign = 'left') {
  outfit ||= getComputedStyle(document.body).getPropertyValue('--font-outfit') || 'sans-serif'
  g.font = `600 ${size}px ${outfit}`
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(text, x, y)
}
function dot(g: Draw, x: number, y: number, r: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, Math.max(0, r), 0, 7)
  g.fill()
}
/** A dark frame with a lit screen in it */
function screen(g: Draw, [x, y, w, h]: number[], edge: number, r: number, color: string, draw: () => void) {
  box(g, x, y, w, h, r, INK)
  g.save()
  g.beginPath()
  g.roundRect(x + edge, y + edge, w - edge * 2, h - edge * 2, Math.max(4, r - edge))
  g.clip()
  g.fillStyle = color
  g.fillRect(x, y, w, h)
  draw()
  g.restore()
}
function tv(g: Draw, at: number[], color: string, draw: () => void) {
  const [x, y, w, h] = at

  shadow(g, x + w / 2, 566, w * 0.62)
  box(g, x + w / 2 - 13, y + h - 6, 26, 560 - y - h, 0, INK)
  box(g, x + w / 2 - 100, 550, 200, 16, 8, INK)
  screen(g, at, 13, 24, color, draw)
}
function laptop(g: Draw, at: number[], color: string, draw: () => void) {
  const [x, y, w, h] = at

  shadow(g, x + w / 2, y + h + 34, w * 1.24)
  screen(g, at, 13, 22, color, draw)
  box(g, x - 52, y + h - 4, w + 104, 28, 14, '#c9cde2')
  box(g, x + w / 2 - 56, y + h - 4, 112, 11, 5, '#a9aecb')
}
const phone = (g: Draw, at: number[], color: string, draw: () => void) => screen(g, at, 11, 34, color, draw)
/** A face in a circle, cut from a character: the middle and half the width of the cut */
function face(g: Draw, pic: HTMLImageElement, [sx, sy, s]: number[], x: number, y: number, r: number, color: string) {
  dot(g, x, y, r, color)
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  g.drawImage(pic, x - (sx * r) / s, y - (sy * r) / s, (pic.width * r) / s, (pic.height * r) / s)
  g.restore()
}
const ORGANISER = [250, 128, 128]
const GUEST = [215, 165, 165]
const BUILDER = [250, 190, 112]
const CARRIER = [385, 125, 125]

/** A code to scan, drawn once from a fixed pattern */
function code(g: Draw, x: number, y: number, size: number, color = INK) {
  const u = size / 11

  g.fillStyle = color
  for (let i = 0; i < 121; i++) {
    const [cx, cy] = [i % 11, Math.floor(i / 11)]
    const corner = (cx < 4 && cy < 4) || (cx > 6 && cy < 4) || (cx < 4 && cy > 6)

    if (!corner && (i * i * 7 + i * 13) % 5 < 2) g.fillRect(x + cx * u, y + cy * u, u + 0.4, u + 0.4)
  }
  ;[[0, 0], [8, 0], [0, 8]].forEach(([a, b]) => {
    g.fillStyle = color
    g.fillRect(x + a * u, y + b * u, u * 3, u * 3)
    g.fillStyle = '#fff'
    g.fillRect(x + (a + 0.75) * u, y + (b + 0.75) * u, u * 1.5, u * 1.5)
  })
}

/* ---------- Arrival ---------- */

/** The event's website, and the form filling in on a phone. */
function registration({ g, t, pics }: Now) {
  const p = t % 6
  const on = 1 - span(p, 5.6, 5.9)
  const sent = ease(span(p, 3.1, 3.4)) * on

  laptop(g, [70, 92, 520, 344], '#fff', () => {
    g.fillStyle = BLUE
    g.fillRect(70, 92, 520, 236)
    dot(g, 108, 130, 11, GOLD)
    bar(g, 470, 124, 90, 14, 'rgba(255,255,255,.45)')
    bar(g, 384, 124, 64, 14, 'rgba(255,255,255,.45)')
    bar(g, 108, 182, 250, 30, '#fff')
    bar(g, 108, 226, 180, 30, '#fff')
    bar(g, 108, 280, 112, 26, GOLD)
    ;[LILAC, '#ffd9d6', '#ffe6b8'].forEach((c, i) => box(g, 104 + i * 124, 348, 108, 62, 12, c))
  })
  phone(g, [516, 166, 216, 388], '#fff', () => {
    face(g, pics['guest-tap'], GUEST, 624, 238, 38, LILAC)
    ;[0, 1, 2].forEach(i => {
      const k = ease(span(p, 0.5 + i * 0.75, 1.1 + i * 0.75)) * on

      box(g, 548, 296 + i * 54, 152, 40, 12, PALE)
      if (k > 0.02) bar(g, 562, 309 + i * 54, [112, 84, 98][i] * k + 14 * k, 14, INK)
    })
    box(g, 548, 466, 152, 48, 24, BLUE)
    g.globalAlpha = 1 - sent
    bar(g, 592, 484, 64, 12, '#fff')
    g.globalAlpha = 1
    if (sent) {
      g.globalAlpha = sent
      box(g, 548, 466, 152, 48, 24, GREEN)
      g.globalAlpha = 1
      tick(g, 624, 490, 18, spring(sent), GREEN)
    }
  })
}

/** Found in the list, and the badge comes out of the printer. */
function desk({ g, t, pics }: Now) {
  const p = t % 6
  const out = ease(span(p, 1.6, 2.8)) * (1 - span(p, 5.5, 5.9))

  laptop(g, [66, 110, 430, 318], '#fff', () => {
    box(g, 100, 142, 362, 46, 23, PALE)
    g.strokeStyle = BLUE
    g.lineWidth = 6
    g.lineCap = 'round'
    g.beginPath()
    g.arc(126, 163, 9, 0, 7)
    g.moveTo(133, 170)
    g.lineTo(140, 177)
    g.stroke()
    bar(g, 156, 158, 130 * ease(span(p, 0.2, 0.9)) + 14, 14, INK)
    ;[0, 1, 2].forEach(i => {
      const lit = i === 1 ? span(p, 1, 1.25) * (1 - span(p, 5.5, 5.9)) : 0
      const y = 206 + i * 68

      box(g, 92, y, 378, 60, 16, lit ? '#fff' : '#fff')
      if (lit) {
        g.globalAlpha = lit
        box(g, 92, y, 378, 60, 16, PALE)
        g.globalAlpha = 1
      }
      face(g, pics[['organiser', 'guest-tap', 'carry'][i]], [ORGANISER, GUEST, CARRIER][i], 128, y + 30, 22, [LILAC, '#fff', '#ffe6b8'][i])
      bar(g, 166, y + 16, [120, 148, 104][i], 12, INK)
      bar(g, 166, y + 36, [70, 92, 84][i], 9, '#c3c8e0')
      if (i === 1) tick(g, 436, y + 30, 17, spring(lit))
    })
  })
  // The printer: the badge slides out from under its lip.
  shadow(g, 640, 560, 260)
  box(g, 536, 200, 208, 112, 24, INK)
  dot(g, 712, 228, 8, GREEN)
  g.save()
  g.beginPath()
  g.rect(520, 290, 240, 280)
  g.clip()
  const y = 300 - 232 * (1 - out)

  box(g, 566, y, 148, 224, 16, '#fff')
  box(g, 566, y, 148, 62, 16, CORAL)
  g.fillStyle = '#fff'
  g.fillRect(566, y + 46, 148, 30)
  face(g, pics['guest-tap'], GUEST, 640, y + 72, 36, LILAC)
  bar(g, 596, y + 122, 88, 14, INK)
  code(g, 612, y + 150, 56)
  g.restore()
  box(g, 522, 282, 236, 24, 12, '#3a3c48')
}

/** One pass opens the door, the next does not. */
function gate({ g, t, pics }: Now) {
  const p = t % 7
  const second = p > 3.5
  const q = p % 3.5
  const k = spring(span(q, 1.3, 1.6)) * (1 - span(q, 3.1, 3.4))
  const glide = ease(span(q, 0, 0.6)) - 1 + ease(span(q, 3.1, 3.5))

  const w = 350
  const pic = pics['guest-scan']

  shadow(g, 190, 562, 320)
  g.drawImage(pic, 8, 566 - (w * 1.16 * pic.height) / pic.width, w * 1.16, (w * 1.16 * pic.height) / pic.width)
  g.save()
  g.translate(600 + glide * 260, 0)
  g.globalAlpha = 1 - Math.abs(glide)
  box(g, -12, 20, 24, 66, 0, CORAL)
  box(g, -130, 76, 260, 372, 26, '#fff')
  g.strokeStyle = SOFT
  g.lineWidth = 4
  g.beginPath()
  g.roundRect(-130, 76, 260, 372, 26)
  g.stroke()
  box(g, -34, 94, 68, 14, 7, SOFT)
  face(g, pics[second ? 'organiser' : 'carry'], second ? ORGANISER : CARRIER, 0, 172, 52, LILAC)
  bar(g, -66, 240, 132, 16, INK)
  code(g, -70, 280, 140)
  if (q > 0.6 && q < 1.35) {
    // The reader's line runs over the code.
    box(g, -92, 282 + 136 * wave(q, 0.9, 0.1), 184, 6, 3, BLUE)
  }
  g.restore()
  pop(g, 600, 500, k, () => {
    box(g, -140, -38, 280, 76, 38, second ? CORAL : GREEN)
    word(g, second ? 'Not allowed' : 'Allowed', 0, 2, 36, '#fff', 'center')
  })
}

/* ---------- Games ---------- */

/** Two lanes, two riders, and the lead keeps changing. */
function pedal({ g, t, pics }: Now) {
  tv(g, [50, 34, 700, 448], BLUE, () => {
    ;[0, 1].forEach(i => {
      const y = 47 + i * 213
      const x = 210 + 120 * Math.sin(t * 0.7 + i * Math.PI)

      g.save()
      g.beginPath()
      g.rect(63, y, 674, 209)
      g.clip()
      land(g, t + i * 4, 63, y, 674, 209, 1.6)
      bike(g, pics.rider, x, y + 26 + Math.abs(Math.sin(t * 5 + i)) * 2, 236, t, i ? '#ffd0cc' : undefined)
      dot(g, 104, y + 42, 24, i ? CORAL : BLUE)
      word(g, String(i + 1), 104, y + 44, 28, '#fff', 'center')
      g.restore()
    })
    g.fillStyle = INK
    g.fillRect(63, 256, 674, 6)
  })
}

const FRUIT: [x: number, at: number, r: number, skin: string, flesh: string][] = [[170, 0, 42, CORAL, '#ffb3ad'], [610, 0.9, 38, GOLD, '#ffe3a6'], [290, 1.8, 36, GREEN, '#bdf0d6'], [520, 2.7, 42, CORAL, '#ffb3ad']]

/** Fruit flies up, and falls in two when a hand meets it. */
function arena({ g, t, pics }: Now) {
  tv(g, [50, 30, 700, 440], '#b4c1ff', () => {
    FRUIT.forEach(([x, at, r, skin, flesh]) => {
      const p = (t - at + 3.6) % 3.6

      if (p > 1.9) return
      const cut = span(p, 0.75, 1.9)
      const y = 500 - 860 * p + 560 * p * p

      ;[-1, 1].forEach(side => {
        g.save()
        g.translate(x + side * (cut * 90 + 1), y)
        g.rotate(0.6 + p * 1.4 + side * cut * 0.9)
        g.fillStyle = skin
        g.beginPath()
        g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, side < 0)
        g.fill()
        if (cut) {
          g.fillStyle = flesh
          g.beginPath()
          g.ellipse(0, 0, r * 0.34, r * 0.86, 0, 0, 7)
          g.fill()
        }
        g.restore()
      })
      if (cut > 0 && cut < 0.3) {
        g.strokeStyle = '#fff'
        g.lineWidth = 9 * (1 - cut / 0.3)
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(x - 80, y + 56)
        g.lineTo(x + 80, y - 56)
        g.stroke()
      }
    })
  })
  const pic = pics['guest-ready']
  const h = 340

  g.save()
  g.translate(400 + Math.sin(t * 1.75) * 26, 580)
  g.rotate(Math.sin(t * 1.75) * 0.04)
  g.drawImage(pic, (-h * pic.width) / pic.height / 2, -h, (h * pic.width) / pic.height, h)
  g.restore()
}

/** A foot, seen from above */
function foot(g: Draw, x: number, y: number, side: number, lit: number) {
  g.save()
  g.translate(x, y)
  g.transform(1, 0, -0.12, 0.62, 0, 0)
  g.scale(side * 1.45, 1.45)
  g.globalAlpha = 0.35 + 0.65 * lit
  g.fillStyle = '#fff'
  g.beginPath()
  g.ellipse(0, -14, 19, 30, 0.1, 0, 7)
  g.ellipse(2, 32, 14, 19, 0, 0, 7)
  g.fill()
  g.restore()
}
/** The faster the steps, the fuller the battery. */
function charge({ g, t }: Now) {
  const p = t % 7
  const full = (i: number) => span(p, 0.3, i ? 5.6 : 4.8) * (1 - span(p, 6.5, 6.9))

  screen(g, [110, 24, 580, 316], 13, 24, '#fff', () => {
    ;[0, 1].forEach(i => {
      const x = 170 + i * 250
      const k = full(i)

      box(g, x + 196, 152, 18, 60, 6, i ? CORAL : BLUE)
      box(g, x, 108, 200, 148, 26, i ? CORAL : BLUE)
      box(g, x + 13, 121, 174, 122, 15, '#fff')
      box(g, x + 22, 130, Math.max(24, 156 * k), 104, 9, k > 0.98 ? GREEN : i ? '#ffb3ad' : '#b4c1ff')
      g.fillStyle = INK
      g.beginPath()
      ;[[108, 140], [76, 190], [97, 190], [90, 226], [124, 174], [102, 174]].forEach(([a, b]) => g.lineTo(x + a, b))
      g.fill()
    })
  })
  ;[0, 1].forEach(i => {
    const x = 220 + i * 360
    const step = Math.floor(t * (i ? 3.4 : 4)) % 2

    shadow(g, x, 566, 320)
    g.fillStyle = INK
    g.beginPath()
    ;[[-112, 412], [112, 412], [146, 548], [-146, 548]].forEach(([a, b]) => g.lineTo(x + a, b))
    g.fill()
    box(g, x - 146, 546, 292, 16, 5, i ? CORAL : BLUE)
    foot(g, x - 54, 478, -1, step ? 1 : 0)
    foot(g, x + 54, 478, 1, step ? 0 : 1)
  })
}

/** An office in miniature: walk to a desk, and decide. */
function founder({ g, t, pics }: Now) {
  const p = t % 7
  const walk = ease(span(p, 0.2, 1.5)) * (1 - span(p, 6.4, 6.9))
  const ask = spring(span(p, 1.7, 2)) * (1 - span(p, 6.1, 6.4))
  const chosen = span(p, 3.3, 3.5)
  /** A place on the floor, seen from a corner */
  const at = (x: number, y: number, z = 0) => [280 + (x - y) * 52, 250 + (x + y) * 30 - z * 54]
  const side = (pts: number[][], color: string) => {
    g.fillStyle = color
    g.beginPath()
    pts.forEach(([x, y, z]) => g.lineTo(...(at(x, y, z) as [number, number])))
    g.fill()
  }
  const block = (x: number, y: number, w: number, d: number, h: number, [top, left, right]: string[]) => {
    side([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], left)
    side([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], right)
    side([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]], top)
  }

  side([[0, 0, 0], [5, 0, 0], [5, 5, 0], [0, 5, 0]], SOFT)
  side([[0, 0, 0], [5, 0, 0], [5, 0, 2.2], [0, 0, 2.2]], BLUE)
  side([[0, 0, 0], [0, 5, 0], [0, 5, 2.2], [0, 0, 2.2]], '#3650d6')
  side([[1.2, 0, 0.9], [2.6, 0, 0.9], [2.6, 0, 1.75], [1.2, 0, 1.75]], GOLD)
  side([[0, 1.3, 0.9], [0, 2.6, 0.9], [0, 2.6, 1.75], [0, 1.3, 1.75]], '#fff')
  block(3, 0.5, 1.5, 0.9, 0.7, ['#fff', '#cfd5f5', '#e3e7fb'])
  block(0.6, 3, 0.9, 1.5, 0.7, ['#fff', '#cfd5f5', '#e3e7fb'])
  const [x, y] = at(mix(4, 2.3, walk), mix(4.3, 1.9, walk))
  const hop = walk > 0.01 && walk < 0.99 ? Math.abs(Math.sin(p * 11)) * 7 : 0

  g.strokeStyle = CORAL
  g.lineWidth = 6
  g.beginPath()
  g.ellipse(x, y, 42, 24, 0, 0, 7)
  g.stroke()
  box(g, x - 23, y - 72 - hop, 46, 68, 20, CORAL)
  dot(g, x, y - 92 - hop, 30, '#a5633f')
  g.fillStyle = INK
  g.beginPath()
  g.arc(x, y - 98 - hop, 31, Math.PI * 0.94, Math.PI * 2.06)
  g.fill()

  pop(g, 582, 244, ask, () => {
    box(g, -176, -196, 352, 392, 30, '#fff')
    g.strokeStyle = SOFT
    g.lineWidth = 4
    g.beginPath()
    g.roundRect(-176, -196, 352, 392, 30)
    g.stroke()
    face(g, pics.reach, BUILDER, -122, -140, 30, LILAC)
    bar(g, -78, -158, 210, 14, INK)
    bar(g, -78, -134, 150, 14, INK)
    ;[0, 1, 2].forEach(i => {
      const pick = i === 1 ? chosen : 0

      box(g, -148, -78 + i * 84, 296, 68, 18, pick > 0.5 ? BLUE : PALE)
      dot(g, -114, -44 + i * 84, 17, pick > 0.5 ? '#fff' : BLUE)
      word(g, 'ABC'[i], -114, -42 + i * 84, 20, pick > 0.5 ? BLUE : '#fff', 'center')
      bar(g, -82, -51 + i * 84, [170, 140, 156][i], 14, pick > 0.5 ? '#fff' : '#a9b1d6')
    })
  })
  // What the company is worth goes up.
  pop(g, 250, 92, spring(span(p, 3.9, 4.2)) * (1 - span(p, 6.1, 6.4)), () => {
    box(g, -84, -36, 168, 72, 36, GREEN)
    g.strokeStyle = '#fff'
    g.lineWidth = 9
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    ;[[-46, 15], [-14, -9], [8, 7], [46, -18]].forEach(([a, b]) => g.lineTo(a, b))
    g.moveTo(22, -18)
    g.lineTo(46, -18)
    g.lineTo(46, 5)
    g.stroke()
  })
}

const SECTORS: [color: string, icon: string[]][] = [
  [GREEN, ['M12 20V10', 'M12 12c0-4 3-6 7-6 0 4-3 6-7 6z', 'M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z']],
  [CORAL, ['M12 20s-7-4.6-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.4 12 20 12 20z']],
  [BLUE, ['M7 7h10v10H7z', 'M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4']],
  [GOLD, ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5']],
  ['#8f7ff0', ['M3 9.5L12 5l9 4.5-9 4.5z', 'M7 12v4.5c3 2 7 2 10 0V12']],
  [INK, ['M4 20V9l5 3V9l5 3V5h6v15z']]
]
function rocket(g: Draw, x: number, y: number, size: number, t: number) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  g.fillStyle = GOLD
  g.beginPath()
  g.ellipse(0, 78 + 8 * wave(t, 0.18), 17, 34 + 12 * wave(t, 0.18), 0, 0, 7)
  g.fill()
  g.fillStyle = CORAL
  g.beginPath()
  g.moveTo(-30, 14)
  g.lineTo(-62, 66)
  g.lineTo(-24, 58)
  g.moveTo(30, 14)
  g.lineTo(62, 66)
  g.lineTo(24, 58)
  g.fill()
  g.fillStyle = '#fff'
  g.beginPath()
  g.moveTo(0, -96)
  g.bezierCurveTo(52, -44, 46, 26, 28, 66)
  g.lineTo(-28, 66)
  g.bezierCurveTo(-46, 26, -52, -44, 0, -96)
  g.fill()
  dot(g, 0, -18, 20, INK)
  dot(g, 0, -18, 12, '#b4c1ff')
  g.restore()
}
/** Pick an industry, and the company takes off. */
function startup({ g, t }: Now) {
  const p = t % 7
  const pick = span(p, 1.3, 1.5)
  const go = ease(span(p, 2.1, 2.5)) * (1 - span(p, 6.2, 6.6))

  tv(g, [50, 34, 700, 448], '#fff', () => {
    SECTORS.forEach(([color, icon], i) => {
      const [x, y] = [180 + (i % 3) * 220, 158 + Math.floor(i / 3) * 196]
      const on = i === 2 ? pick * (1 - span(p, 6.2, 6.6)) : 0

      box(g, x - 92, y - 80, 184, 160, 26, on > 0.5 ? color : PALE)
      g.save()
      g.translate(x, y)
      g.scale(3.7, 3.7)
      g.translate(-12, -12)
      g.strokeStyle = on > 0.5 ? '#fff' : color
      g.lineWidth = 2
      g.lineCap = g.lineJoin = 'round'
      icon.forEach(d => g.stroke(new Path2D(d)))
      g.restore()
    })
    if (go < 0.01) return
    g.save()
    g.beginPath()
    g.arc(620 - 220 * go, 158 + 100 * go, 560 * go, 0, 7)
    g.clip()
    g.fillStyle = BLUE
    g.fillRect(50, 34, 700, 448)
    for (let i = 0; i < 16; i++) {
      const y = (i * 137 + t * 210) % 520

      box(g, 90 + ((i * 211) % 620), 20 + y, 5, 26, 3, 'rgba(255,255,255,.45)')
    }
    rocket(g, 400 + Math.sin(t * 2) * 7, mix(560, 244, ease(span(p, 2.3, 3.5))), 1.45, t)
    g.restore()
  })
}

/* ---------- Around the venue ---------- */

const ANSWERS = [CORAL, BLUE, GOLD, '#8f7ff0']
/** The clock runs on the big screen while the answers come in from phones. */
function quiz({ g, t }: Now) {
  const p = t % 6
  const left = 1 - span(p, 0.3, 3.6)
  const right = spring(span(p, 3.8, 4.1)) * (1 - span(p, 5.5, 5.8))
  const press = span(p, 1.5, 1.65) * (1 - span(p, 5.5, 5.8))

  tv(g, [50, 34, 590, 388], BLUE, () => {
    word(g, '?', 206, 196, 190, '#fff', 'center')
    g.lineWidth = 15
    g.strokeStyle = 'rgba(255,255,255,.28)'
    g.beginPath()
    g.arc(430, 188, 74, 0, 7)
    g.stroke()
    g.strokeStyle = GOLD
    g.lineCap = 'round'
    g.beginPath()
    g.arc(430, 188, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, left))
    g.stroke()
    word(g, String(Math.ceil(left * 10)), 430, 192, 66, '#fff', 'center')
    box(g, 110, 340, 400, 22, 11, 'rgba(255,255,255,.28)')
    box(g, 110, 340, 22 + 378 * ease(span(p, 0.7, 3.6)), 22, 11, '#fff')
  })
  phone(g, [508, 150, 222, 410], '#fff', () => {
    bar(g, 570, 190, 98, 14, INK)
    bar(g, 590, 214, 58, 14, INK)
    ANSWERS.forEach((color, i) => {
      const [x, y] = [574 + (i % 2) * 90, 306 + Math.floor(i / 2) * 142]

      g.globalAlpha = i === 1 ? 1 : 1 - 0.65 * press
      pop(g, x, y, i === 1 ? 1 - 0.1 * Math.sin(span(p, 1.45, 1.8) * Math.PI) : 1, () => box(g, -39, -64, 78, 128, 20, color))
      g.globalAlpha = 1
    })
    tick(g, 664, 306, 27, right)
  })
}

/** Backdrops change behind the same jump. */
function view(g: Draw, n: number, x: number, y: number, w: number, h: number) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  if (n === 0) land(g, 1.2, x, y, w, h, 0, false)
  else if (n === 1) {
    // A lake at sunset
    g.fillStyle = '#ffd0b8'
    g.fillRect(x, y, w, h)
    dot(g, x + w * 0.66, y + h * 0.55, h * 0.17, CORAL)
    g.fillStyle = BLUE
    g.fillRect(x, y + h * 0.62, w, h * 0.38)
    for (let i = 0; i < 4; i++) bar(g, x + w * (0.5 + 0.05 * i), y + h * (0.67 + i * 0.07), w * (0.32 - i * 0.05), h * 0.018, '#ffd0b8')
  } else {
    // An old gate with three arches
    g.fillStyle = '#cfe0ff'
    g.fillRect(x, y, w, h)
    g.fillStyle = GOLD
    g.fillRect(x + w * 0.06, y + h * 0.3, w * 0.88, h * 0.7)
    for (let i = 0; i < 9; i++) g.fillRect(x + w * (0.06 + i * 0.1), y + h * 0.26, w * 0.08, h * 0.05)
    g.fillStyle = '#cfe0ff'
    ;[0.24, 0.5, 0.76].forEach((c, i) => {
      const r = w * (i === 1 ? 0.12 : 0.085)
      const top = y + h * (i === 1 ? 0.52 : 0.6)

      g.beginPath()
      g.arc(x + w * c, top, r, Math.PI, 0)
      g.lineTo(x + w * c + r, y + h)
      g.lineTo(x + w * c - r, y + h)
      g.fill()
    })
  }
  g.restore()
}
function booth({ g, t, pics }: Now) {
  const p = t % 9
  const n = Math.floor(p / 3)
  const flash = 1 - span(p % 3, 0, 0.5)
  const pic = pics['guest-leap']

  shadow(g, 270, 578, 300)
  box(g, 244, 530, 52, 40, 0, INK)
  box(g, 170, 562, 200, 15, 7, INK)
  screen(g, [114, 14, 312, 528], 13, 28, '#fff', () => {
    view(g, n, 127, 27, 286, 388)
    g.drawImage(pic, 142, 76, 210 * 1.2, (210 * 1.2 * pic.height) / pic.width)
    g.fillStyle = '#fff'
    g.fillRect(127, 415, 286, 120)
    ;[0, 1, 2].forEach(i => {
      const x = 145 + i * 88

      if (i === n) box(g, x - 6, 431, 86, 86, 16, BLUE)
      g.save()
      g.beginPath()
      g.roundRect(x, 437, 74, 74, 11)
      g.clip()
      view(g, i, x, 437, 74, 74)
      g.restore()
    })
    if (flash > 0) {
      g.fillStyle = `rgba(255,255,255,${flash})`
      g.fillRect(114, 14, 312, 402)
    }
  })
  // The print to take home
  g.save()
  g.translate(590, 300)
  g.rotate(0.07)
  const k = spring(span(p % 3, 0.5, 0.9))

  g.scale(k, k)
  box(g, -124, -158, 248, 316, 14, '#fff')
  g.strokeStyle = SOFT
  g.lineWidth = 4
  g.beginPath()
  g.roundRect(-124, -158, 248, 316, 14)
  g.stroke()
  view(g, n, -106, -140, 212, 220)
  g.drawImage(pic, -66, -132, 138, (138 * pic.height) / pic.width)
  code(g, 56, 94, 50)
  bar(g, -106, 100, 120, 14, INK)
  bar(g, -106, 126, 78, 11, '#c3c8e0')
  g.restore()
}

/** Gujarat in dots, and the cities where its startups are */
const MAP = [
  '.............######..........',
  '.........##.##########.......',
  '...####################......',
  '.######################......',
  '########################.....',
  '.#######################.....',
  '..########################...',
  '...######..################..',
  '..........##################.',
  '........##################...',
  '.......######.############...',
  '....###############.######...',
  '.....#############..######...',
  '......############..#####....',
  '.......###########..#####....',
  '........#####.####..#####....',
  '.........########...#####....',
  '..........#####.....###.#....',
  '.....................####....',
  '.....................##......',
  '....................#.#......'
]
const CITIES = [[0.62, 0.36, 30], [0.58, 0.46, 24], [0.3, 0.56, 17], [0.72, 0.58, 20], [0.68, 0.79, 20]]

function wall({ g, t }: Now) {
  const p = t % 8
  const now = Math.floor(p / 1.6)
  const u = 15.4

  tv(g, [50, 30, 700, 452], BLUE, () => {
    MAP.forEach((row, y) => [...row].forEach((c, x) => c === '#' && dot(g, 92 + x * u, 76 + y * u, 4.6, 'rgba(255,255,255,.42)')))
    CITIES.forEach(([cx, cy, r], i) => {
      const [x, y] = [92 + cx * MAP[0].length * u, 76 + cy * MAP.length * u]
      const on = i === now
      const q = (p % 1.6) / 1.6

      if (on) {
        g.strokeStyle = GOLD
        g.lineWidth = 5
        g.globalAlpha = 1 - q
        g.beginPath()
        g.arc(x, y, r + 34 * ease(q), 0, 7)
        g.stroke()
        g.globalAlpha = 1
      }
      dot(g, x, y, r, '#fff')
      dot(g, x, y, r - 6, on ? GOLD : CORAL)
    })
    ;[0, 1, 2, 3, 4].forEach(i => {
      const y = 104 + i * 66

      bar(g, 548, y, 150, 30, 'rgba(255,255,255,.2)')
      bar(g, 548, y, [140, 118, 96, 76, 62][i], 30, i === now ? GOLD : '#fff')
    })
  })
}

/** A finger on the corner, and the page turns. */
function library({ g, t }: Now) {
  const p = t % 5
  const k = span(p, 1, 2.1)
  const e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
  const [x, y, w, h] = [400, 118, 256, 292]
  const page = (n: number, side: number, wide: number, lift = 0) => {
    if (wide < 2) return
    g.save()
    g.translate(x, y)
    g.transform(side * wide, side * 0 - lift, 0, 1, 0, 0)
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 1, h)
    g.beginPath()
    g.rect(0, 0, 1, h)
    g.clip()
    // Inside a page one unit is its whole width, and words read the right way on both sides.
    const at = (a: number, b: number) => (side > 0 ? a : 1 - a - b)
    const part = (a: number, top: number, b: number, tall: number, color: string) => {
      g.fillStyle = color
      g.fillRect(at(a, b), top, b, tall)
    }

    if (n % 2) {
      part(0.1, 28, 0.8, 120, [GOLD, CORAL, LILAC][n % 3])
      ;[0, 1, 2, 3].forEach(i => part(0.1, 170 + i * 26, [0.8, 0.72, 0.78, 0.5][i], 11, '#c9cee6'))
    } else {
      part(0.1, 32, 0.6, 24, INK)
      part(0.1, 66, 0.42, 24, INK)
      ;[0, 1, 2, 3, 4, 5].forEach(i => part(0.1, 116 + i * 26, [0.78, 0.8, 0.7, 0.8, 0.74, 0.4][i], 11, '#c9cee6'))
    }
    g.restore()
  }
  const n = Math.floor(t / 5) * 2

  tv(g, [50, 34, 700, 448], LILAC, () => {
    box(g, x - w - 14, y - 12, w * 2 + 28, h + 26, 14, INK)
    page(n, -1, w)
    page(n + (k > 0 ? 3 : 1), 1, w)
    if (k > 0 && k < 1) {
      const c = Math.cos(e * Math.PI)

      page(c > 0 ? n + 1 : n + 2, c > 0 ? 1 : -1, w * Math.abs(c), 34 * Math.sin(e * Math.PI))
    } else if (k >= 1) page(n + 2, -1, w)
    g.fillStyle = 'rgba(27,28,34,.14)'
    g.fillRect(x - 3, y, 6, h)
  })
  const press = span(p, 0.5, 0.9) * (1 - span(p, 2.1, 2.5))
  const fx = mix(x + w - 24, x - w + 90, e)

  if (press > 0) {
    g.globalAlpha = press
    dot(g, fx, y + h - 34, 32, 'rgba(71,99,240,.3)')
    dot(g, fx, y + h - 34, 17, BLUE)
    g.globalAlpha = 1
  }
}

/* ---------- Meetings ---------- */

/** Two people, one free hour. */
function meetings({ g, t, pics }: Now) {
  const p = t % 6
  const on = 1 - span(p, 5.5, 5.8)
  const join = ease(span(p, 0.3, 1)) * on
  const book = span(p, 1.7, 1.9) * on

  laptop(g, [110, 56, 580, 400], '#fff', () => {
    face(g, pics.organiser, ORGANISER, mix(190, 222, join), 168, 64, LILAC)
    face(g, pics['guest-tap'], GUEST, mix(354, 322, join), 168, 64, '#ffe6b8')
    bar(g, 176, 262, 192, 18, INK)
    bar(g, 206, 294, 132, 14, '#c3c8e0')
    const k = spring(span(p, 2.3, 2.6)) * on

    box(g, 176, 344, 192, 58, 29, BLUE)
    g.globalAlpha = 1 - Math.min(1, k)
    bar(g, 226, 366, 92, 14, '#fff')
    g.globalAlpha = 1
    if (k > 0.02) pop(g, 272, 373, Math.max(0.4, k), () => box(g, -96, -29, 192, 58, 29, GREEN))
    tick(g, 272, 373, 22, k)
    for (let i = 0; i < 12; i++) {
      const [x, y] = [424 + (i % 3) * 80, 98 + Math.floor(i / 3) * 80]
      const taken = [0, 4, 5, 9].includes(i)

      box(g, x, y, 68, 68, 15, taken ? SOFT : PALE)
      if (i === 7 && book) pop(g, x + 34, y + 34, spring(book), () => box(g, -34, -34, 68, 68, 15, BLUE))
    }
  })
}

/** Requests come in, and the day fills up. */
function organisers({ g, t, pics }: Now) {
  const day = (i: number) => 62 + 74 * Math.sin(i * 1.25) ** 2 + i * 13
  const k = ease(span(t % 8, 0.2, 2.4)) * (1 - span(t % 8, 7.5, 7.9))

  laptop(g, [90, 56, 440, 400], '#fff', () => {
    bar(g, 128, 98, 138, 18, INK)
    for (let i = 0; i < 6; i++) {
      const h = day(i) * k

      box(g, 128 + i * 62, 410 - 200, 42, 200, 12, PALE)
      if (h > 4) box(g, 128 + i * 62, 410 - h, 42, h, 12, i === 5 ? GOLD : BLUE)
    }
    bar(g, 128, 138, 210, 12, '#c3c8e0')
  })
  const turn = (t * 0.55) % 3

  // Each request in turn gets its tick.
  ;[0, 1, 2].forEach(i => {
    const y = 108 + i * 124

    shadow(g, 620, y + 110, 210)
    box(g, 486, y, 270, 104, 26, '#fff')
    g.strokeStyle = SOFT
    g.lineWidth = 4
    g.beginPath()
    g.roundRect(486, y, 270, 104, 26)
    g.stroke()
    face(g, pics[['carry', 'reach', 'organiser'][i]], [CARRIER, BUILDER, ORGANISER][i], 540, y + 52, 32, [LILAC, '#ffe6b8', '#ffd9d6'][i])
    bar(g, 588, y + 34, [84, 70, 92][i], 14, INK)
    bar(g, 588, y + 60, [58, 76, 50][i], 11, '#c3c8e0')
    tick(g, 714, y + 52, 21, spring(span(turn, i * 0.8, i * 0.8 + 0.16)) * (1 - span(turn, 2.8, 2.95)))
  })
}

const size = { w: 800, h: 600, x: 0, y: 0 }

export const EVENT: Record<string, Scene> = {
  registration: { ...size, from: 4.5, files: ['guest-tap'], draw: registration, alt: 'The event website on a laptop, and its sign-up form on a phone.' },
  'registration-desk': { ...size, from: 4, files: ['organiser', 'guest-tap', 'carry'], draw: desk, alt: 'A guest is found in the list and the badge comes out of the printer.' },
  'gate-security': { ...size, from: 2, files: ['guest-scan', 'carry', 'organiser'], draw: gate, alt: 'A phone scans a pass, and the answer is green for allowed or red for not allowed.' },
  'pedal-surge': { ...size, from: 1, files: ['rider'], draw: pedal, alt: 'Two riders race each other on a big screen.' },
  'phygital-arena': { ...size, from: 4.7, files: ['guest-ready'], draw: arena, alt: 'A player with arms wide open cuts fruit that flies across the big screen.' },
  'active-charge': { ...size, from: 3.4, files: [], draw: charge, alt: 'Two floor pads, and a battery on the screen that fills with every step.' },
  'future-founder-score': { ...size, from: 5, files: ['reach'], draw: founder, alt: 'A small office, a player at a desk, and a question with three answers.' },
  'build-your-startup': { ...size, from: 4.5, files: [], draw: startup, alt: 'An industry is chosen and a rocket takes off.' },
  'live-quiz': { ...size, from: 2.2, files: [], draw: quiz, alt: 'A question and a clock on the big screen, and four coloured answers on a phone.' },
  'ai-photo-booth': { ...size, from: 2, files: ['guest-leap'], draw: booth, alt: 'A booth that puts one guest in front of three different places, and the picture to take home.' },
  'innovation-wall': { ...size, from: 2.2, files: [], draw: wall, alt: 'A map of Gujarat in dots, with one city after another lit up.' },
  'digital-library': { ...size, from: 0, files: [], draw: library, alt: 'A book open on a touch screen, with a page turning.' },
  'b2b-meetings': { ...size, from: 4, files: ['organiser', 'guest-tap'], draw: meetings, alt: 'Two people find a free hour in a calendar and book it.' },
  'organiser-view': { ...size, from: 4.3, files: ['carry', 'reach', 'organiser'], draw: organisers, alt: 'Meetings per day as bars, and three requests being approved.' }
}
