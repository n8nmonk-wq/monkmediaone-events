/*
 * The three bars of the logo as one flat ribbon. They stand in the hero, can be pulled and raced,
 * then run down the page through every [data-knot]: whichever section is on screen, its own bar opens
 * wide and becomes the ground that section stands on. All positions are CSS pixels.
 */

/** Shared with the hero game: how far up each bar has climbed (0 to 1), and how many bursts to throw. */
export const race = { on: false, climb: [0, 0, 0], burst: 0, winner: 0 }

const COLORS = [
  [1, 0.761, 0.31],
  [0.298, 0.408, 0.961],
  [0.992, 0.376, 0.373]
]
/** The same colours in shade. */
const DEEP = [
  [0.875, 0.55, 0.08],
  [0.17, 0.25, 0.74],
  [0.78, 0.16, 0.2]
]
const CAP = 14
const MAX = 700 // cross-sections per bar
const DISCS = 60
const ROUND = 40

/** A place on the ribbon: position, how wide each bar is (half), the gap between them, and the direction across. */
type Node = { x: number; y: number; a: number; b: number; c: number; gap: number; nx: number; ny: number; reach: number }
type Stop = Pick<Node, 'x' | 'y' | 'a' | 'b' | 'c' | 'gap'>

const VERT = 'attribute vec2 p;attribute vec3 c;uniform vec2 size;varying vec3 v;void main(){v=c;gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}'
const FRAG = 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'

export function startStripes(canvas: HTMLCanvasElement, root: HTMLElement) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true })

  if (!gl) throw new Error('No WebGL')
  const program = gl.createProgram()!

  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG]
  ] as const) {
    const s = gl.createShader(type)!

    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(program, s)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Ribbon shader failed')
  gl.useProgram(program)
  const size = gl.getUniformLocation(program, 'size')
  const data = new Float32Array((MAX * 2 + 4) * 3 * 5 + DISCS * ROUND * 3 * 5)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
  ;[
    ['p', 2, 0],
    ['c', 3, 8]
  ].forEach(([name, n, from]) => {
    const l = gl.getAttribLocation(program, name as string)

    gl.enableVertexAttribArray(l)
    gl.vertexAttribPointer(l, n as number, gl.FLOAT, false, 20, from as number)
  })

  const bars = COLORS.map(() => ({ dx: new Float32Array(0), dy: new Float32Array(0), vx: new Float32Array(0), vy: new Float32Array(0), shade: new Float32Array(0), head: 0, headV: 0, tail: 0, tailV: 0 }))
  const discs = Array.from({ length: DISCS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0 }))
  let flying = false
  let W = 1
  let H = 1
  let nodes: Node[] = []
  let ds = 20
  let hero: { top: number; height: number; base: number } | null = null
  let burst = race.burst
  let started = false
  /** How far ahead of the reader the ribbon runs, in screens. */
  let lead = 0

  /** How far along the ribbon the reader has got when this height of the page is reached. Keeps moving through the loops. */
  const find = (y: number) => {
    let lo = 0
    let hi = nodes.length - 1

    while (lo < hi) {
      const m = (lo + hi) >> 1

      if (nodes[m].reach < y) lo = m + 1
      else hi = m
    }

    return lo ? lo - 1 + (y - nodes[lo - 1].reach) / Math.max(0.01, nodes[lo].reach - nodes[lo - 1].reach) : 0
  }
  /** How far a bar's middle sits from the middle of the ribbon. */
  const across = (a: number, b: number, c: number, gap: number, k: number) => {
    const left = -(a + b + c + gap)

    return k === 0 ? left + a : k === 1 ? left + 2 * a + gap + b : left + 2 * a + 2 * gap + 2 * b + c
  }

  const layout = () => {
    W = document.documentElement.clientWidth
    H = window.innerHeight
    const ratio = Math.min(devicePixelRatio || 1, 2, 3200 / W)

    canvas.width = Math.round(W * ratio)
    canvas.height = Math.round(H * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(size, W, H)

    const small = W < 900
    const stand = root.querySelector<HTMLElement>('[data-stripes]')
    const stops: Stop[] = []
    const even = small ? W * 0.095 : Math.min(W * 0.05, H * 0.1)
    /** The three bars are always equally wide, as in the logo. */
    const level = { a: even, b: even, c: even, gap: even * 0.34 }
    hero = null
    if (stand) {
      const b = stand.getBoundingClientRect()
      const y = b.top + scrollY
      const x = b.left + b.width * (small ? 0.52 : 0.47)

      hero = { top: y, height: b.height, base: stand.closest('.hero')!.getBoundingClientRect().top + scrollY }
      // The slant of the logo, then a slow turn into the page.
      for (const f of [-0.3, 0.1, 0.5]) stops.push({ x: x + (0.5 - f) * b.height * 0.46, y: y + b.height * f, ...level })
      stops.push({ x: x - b.height * 0.03, y: y + b.height * 0.98, ...level })
    }
    const knots = [...root.querySelectorAll<HTMLElement>('[data-knot]')]
    let scene = 0

    knots.forEach((k, i) => {
      const b = k.getBoundingClientRect()
      const y = b.top + scrollY
      const isScene = k.classList.contains('scene')
      const x = b.left + b.width * Number(k.dataset.knot)

      if (small) {
        // On a phone words need the width: the bars leave to the side after the hero.
        if (i === 0 && stops.length) stops.push({ x: W * 1.5, y: y + H * 0.1, ...level }, { x: W * 2, y: y + H * 0.2, ...level })

        return
      }

      if (isScene) {
        const lean = W * 0.028
        const from = y + H * 0.34
        const to = y + b.height - H * 0.5
        const n = Math.max(2, Math.round((to - from) / (H * 0.7)))
        const before = stops[stops.length - 1]

        // Between two scenes the ribbon draws itself in and crosses over, clear of the words above and below.
        if (scene && before) stops.push({ x: (x + before.x) / 2, y: (from + before.y) / 2, ...level })
        // A page without the hero lets the ribbon come in from the side.
        if (!before) stops.push({ x: W * 1.35, y: y - H * 0.1, ...level })
        for (let j = 0; j <= n; j++) stops.push({ x: x + (j % 2 ? lean : -lean), y: from + ((to - from) * j) / n, ...level })
        scene++
      } else if (i === knots.length - 1 && i) {
        stops.push({ x: W + even * 3.4, y: y - H * 0.3, ...level }, { x: W + even * 14, y: y - H * 0.1, ...level })
      } else {
        stops.push({ x, y: y + b.height * 0.5, ...level })
      }
    })
    if (stops.length < 2) return (nodes = [])
    const end = stops[stops.length - 1]

    // A page that ends on a scene lets the ribbon run off the side.
    if (end.x < W) stops.push({ ...end, x: end.x + (end.x > W / 2 ? 1 : -1) * W * 0.4, y: end.y + H * 0.62 }, { ...end, x: end.x > W / 2 ? W * 1.6 : -W * 0.6, y: end.y + H * 0.7 })

    // A smooth line through the stops (centripetal Catmull-Rom), cut into equal steps.
    const raw: Stop[] = []
    const mix = (p: number, q: number, t: number) => p + (q - p) * t

    for (let k = 0; k < stops.length - 1; k++) {
      const p = [stops[k - 1] ?? { ...stops[k], x: 2 * stops[k].x - stops[k + 1].x, y: 2 * stops[k].y - stops[k + 1].y }, stops[k], stops[k + 1], stops[k + 2] ?? stops[k + 1]]
      const d = [0, 1, 2].map(i => Math.max(1, Math.sqrt(Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y))))
      const slope = (key: 'x' | 'y') => {
        const m1 = d[1] * ((p[1][key] - p[0][key]) / d[0] - (p[2][key] - p[0][key]) / (d[0] + d[1]) + (p[2][key] - p[1][key]) / d[1])
        const m2 = d[1] * ((p[2][key] - p[1][key]) / d[1] - (p[3][key] - p[1][key]) / (d[1] + d[2]) + (p[3][key] - p[2][key]) / d[2])

        return [m1, m2]
      }
      const sx = slope('x')
      const sy = slope('y')

      for (let j = 0; j < 48; j++) {
        const t = j / 48
        const h = [2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t]
        const e = t * t * (3 - 2 * t)
        const [, q, z] = p

        raw.push({
          x: h[0] * q.x + h[1] * sx[0] + h[2] * z.x + h[3] * sx[1],
          y: h[0] * q.y + h[1] * sy[0] + h[2] * z.y + h[3] * sy[1],
          a: mix(q.a, z.a, e),
          b: mix(q.b, z.b, e),
          c: mix(q.c, z.c, e),
          gap: mix(q.gap, z.gap, e)
        })
      }
    }
    ds = Math.max(9, W / 110)
    const cut = (raw: Stop[]) => {
    nodes = [{ ...raw[0], nx: 0, ny: 0, reach: 0 }]
    let left = ds

    for (let i = 1; i < raw.length; i++) {
      let from: Stop = raw[i - 1]
      const to = raw[i]
      let d = Math.hypot(to.x - from.x, to.y - from.y)

      while (d >= left) {
        const t = left / d
        const n = { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), a: mix(from.a, to.a, t), b: mix(from.b, to.b, t), c: mix(from.c, to.c, t), gap: mix(from.gap, to.gap, t), nx: 0, ny: 0, reach: 0 }

        nodes.push(n)
        from = n
        d -= left
        left = ds
      }
      left -= d
    }
    }

    cut(raw)
    // Corners are rounded off, and where a bend is still tighter than the ribbon is wide, the ribbon narrows: it never creases.
    const blur = (key: 'x' | 'y' | 'reach', w: number) => {
      const v = nodes.map(n => n[key])

      nodes.forEach((n, i) => {
        const r = Math.min(w, i, nodes.length - 1 - i)
        let sum = 0

        for (let j = i - r; j <= i + r; j++) sum += v[j]
        n[key] = sum / (2 * r + 1)
      })
    }
    const span = Math.round((W * 0.075) / ds)

    for (let pass = 0; pass < 3; pass++) for (const key of ['x', 'y'] as const) blur(key, span)
    // Wherever the line still turns tighter than the ribbon is wide, it is drawn straighter until it does not.
    const arm = 5
    const bends = (i: number) => {
      const n = nodes[i]
      const p = nodes[i - arm]
      const q = nodes[i + arm]
      const turn = Math.abs(Math.atan2((n.x - p.x) * (q.y - n.y) - (n.y - p.y) * (q.x - n.x), (n.x - p.x) * (q.x - n.x) + (n.y - p.y) * (q.y - n.y)))

      return Math.hypot(q.x - p.x, q.y - p.y) / 2 / Math.max(0.0001, turn) / (n.a + n.b + n.c + n.gap)
    }

    for (let pass = 0; pass < 500; pass++) {
      const pull = new Float32Array(nodes.length)
      let calm = true

      for (let i = arm; i < nodes.length - arm; i++) {
        const over = 1.3 - bends(i)

        if (over <= 0) continue
        calm = false
        for (let j = -arm * 2; j <= arm * 2; j++) if (i + j >= arm && i + j < nodes.length - arm) pull[i + j] = Math.max(pull[i + j], Math.min(1, over * 2) * (1 - Math.abs(j) / (arm * 2 + 1)))
      }
      if (calm) break
      const at = nodes.map(n => [n.x, n.y])

      pull.forEach((f, i) => {
        if (!f) return
        nodes[i].x += ((at[i - arm][0] + at[i + arm][0]) / 2 - at[i][0]) * f * 0.5
        nodes[i].y += ((at[i - arm][1] + at[i + arm][1]) / 2 - at[i][1]) * f * 0.5
      })
    }
    cut(nodes.slice())
    nodes.forEach((n, i) => {
      const p = nodes[Math.max(0, i - 4)]
      const q = nodes[Math.min(nodes.length - 1, i + 4)]
      const u = Math.atan2(n.y - p.y, n.x - p.x)
      const v = Math.atan2(q.y - n.y, q.x - n.x)
      const turn = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)))
      const radius = Math.hypot(q.x - p.x, q.y - p.y) / 2 / Math.max(0.001, turn)

      n.reach = i < 4 || i > nodes.length - 5 ? 1 : Math.min(1, radius / ((n.a + n.b + n.c + n.gap) * 1.15))
    })
    const tight = nodes.map(n => n.reach)

    nodes.forEach((n, i) => (n.reach = Math.min(...tight.slice(Math.max(0, i - span * 2), i + span * 2 + 1))))
    for (let pass = 0; pass < 2; pass++) blur('reach', span)
    // Flat colour, a touch deeper where the ribbon turns. On a phone it has to match the page exactly, so it stays plain.
    const bend = nodes.map((_, i) => (small || i < arm || i >= nodes.length - arm ? 0 : Math.max(0, Math.min(0.16, 0.45 / bends(i) - 0.1))))

    for (const n of nodes) for (const key of ['a', 'b', 'c', 'gap'] as const) n[key] *= n.reach
    nodes.forEach((n, i) => {
      const w = Math.round((W * 0.05) / ds)
      const p = nodes[Math.max(0, i - w)]
      const q = nodes[Math.min(nodes.length - 1, i + w)]
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1

      n.nx = (q.y - p.y) / l
      n.ny = -(q.x - p.x) / l
      n.reach = i ? Math.max(nodes[i - 1].reach + ds * 0.34, n.y) : n.y
    })
    bars.forEach(b => {
      for (const key of ['dx', 'dy', 'vx', 'vy', 'shade'] as const) b[key] = new Float32Array(nodes.length)
      if (!started) b.head = b.tail = hero ? find(hero.top + hero.height * 1.1) : 0
      nodes.forEach((_, i) => (b.shade[i] = bend[i]))
    })
    for (let pass = 0; pass < 2; pass++) bars.forEach(b => b.shade.set(b.shade.map((_, i) => (b.shade[Math.max(0, i - span)] + b.shade[i] * 2 + b.shade[Math.min(nodes.length - 1, i + span)]) / 4)))
    lead = small ? 0.5 : 0
    started = true
    wake = 60
  }

  // The visitor's hand: moving past a bar brushes it, pressing on one grabs it.
  const hand = { x: -9999, y: -9999, vx: 0, vy: 0, bar: -1, node: 0, ox: 0, oy: 0 }
  const half = (n: Node, k: number) => (k ? (k === 1 ? n.b : n.c) : n.a)
  const spot = (i: number, k: number) => {
    const n = nodes[i]
    const o = across(n.a, n.b, n.c, n.gap, k)

    return [n.x + n.nx * o + bars[k].dx[i], n.y + n.ny * o + bars[k].dy[i]]
  }
  const nearest = (x: number, y: number) => {
    let best = { k: -1, i: 0, d: 1e9 }

    for (let k = 0; k < 3; k++)
      for (let i = Math.max(0, Math.ceil(bars[k].head)); i < Math.min(nodes.length - 1, bars[k].tail); i++) {
        if (Math.abs(nodes[i].y - y) > H * 0.3) continue
        const [p, q] = spot(i, k)
        const d = Math.hypot(p - x, q - y) / half(nodes[i], k)

        if (d < best.d) best = { k, i, d }
      }

    return best
  }
  const busy = (e: PointerEvent) => !!(e.target as Element).closest?.('a,button,input,dialog,header')
  const move = (e: PointerEvent) => {
    const x = e.clientX
    const y = e.clientY + scrollY

    if (hand.x > -999) {
      hand.vx += (x - hand.x) * 0.5
      hand.vy += (y - hand.y) * 0.5
    }
    hand.x = x
    hand.y = y
    wake = 90
    if (hero && hand.bar < 0 && e.pointerType === 'mouse') document.documentElement.classList.toggle('can-grab', !busy(e) && y < hero.top + hero.height && nearest(x, y).d < 1.05)
  }
  const down = (e: PointerEvent) => {
    if (busy(e) || !nodes.length || still) return
    hand.x = e.clientX
    hand.y = e.clientY + scrollY
    const n = nearest(hand.x, hand.y)

    if (n.d > 1.15) return
    hand.bar = n.k
    hand.node = n.i
    hand.ox = hand.x - bars[n.k].dx[n.i]
    hand.oy = hand.y - bars[n.k].dy[n.i]
    // A press alone already moves it, so a tap on a phone gets an answer too.
    bars[n.k].vx[n.i] += e.pointerType === 'mouse' ? 0 : (n.k % 2 ? -1 : 1) * W * 0.06
    if (e.pointerType === 'mouse') {
      e.preventDefault()
      document.documentElement.classList.add('grabbing')
    }
    wake = 240
  }
  const up = () => {
    hand.bar = -1
    document.documentElement.classList.remove('grabbing')
  }

  let wake = 60
  let last = scrollY
  let time = 0
  let empty = false

  const simulate = (sv: number) => {
    const y0 = scrollY - H
    const y1 = scrollY + H * 2
    const reach = W * 0.1
    let energy = 0

    for (let k = 0; k < 3; k++) {
      const { dx, dy, vx, vy } = bars[k]

      for (let i = 1; i < nodes.length - 1; i++) {
        const n = nodes[i]

        if (n.y < y0 || n.y > y1) {
          dx[i] *= 0.9
          dy[i] *= 0.9
          vx[i] = vy[i] = 0
          continue
        }
        const stiff = 0.0085 + k * 0.0012

        vx[i] += (dx[i - 1] + dx[i + 1] - 2 * dx[i]) * 0.4 - dx[i] * stiff
        vy[i] += (dy[i - 1] + dy[i + 1] - 2 * dy[i]) * 0.4 - dy[i] * stiff
        // Scrolling sends one long, slow wave through all three together.
        if (sv) vx[i] += sv * 0.007 * Math.max(0, Math.min(1, (n.y - y0) / (H * 0.7), (y1 - n.y) / (H * 0.7))) * Math.sin((i * ds) / (H * 0.34) + k * 0.16 + time * 0.7)
        const hx = n.x + dx[i] - hand.x
        const hy = n.y + dy[i] - hand.y
        const d2 = hx * hx + hy * hy

        if (hand.bar < 0 && d2 < reach * reach && (hand.vx || hand.vy)) {
          const f = (1 - Math.sqrt(d2) / reach) * 0.03

          vx[i] += hand.vx * f
          vy[i] += hand.vy * f * 0.5
        }
        // Neighbours calm each other, so only long waves travel and never small ripples.
        vx[i] += (vx[i - 1] + vx[i + 1] - 2 * vx[i]) * 0.3
        vy[i] += (vy[i - 1] + vy[i + 1] - 2 * vy[i]) * 0.3
        vx[i] *= 0.95
        vy[i] *= 0.95
      }
      if (hand.bar === k) {
        const tx = hand.x - hand.ox
        const ty = hand.y - hand.oy
        const l = Math.hypot(tx, ty) || 1
        const soft = (H * 0.34 * Math.tanh(l / (H * 0.34))) / l // the further it is pulled, the harder it resists

        // A wide bar gives way along a longer stretch, so a pull bows it and never folds it.
        const soften = Math.max(5.5, half(nodes[hand.node], k) / ds)
        const far = Math.ceil(soften * 2.6)

        for (let j = -far; j <= far; j++) {
          const i = hand.node + j

          if (i < 1 || i >= nodes.length - 1) continue
          const f = Math.exp((-j * j) / (2 * soften * soften))

          dx[i] += (tx * soft - dx[i]) * f * 0.5
          dy[i] += (ty * soft - dy[i]) * f * 0.5
          vx[i] *= 0.6
          vy[i] *= 0.6
        }
      }
      for (let i = 1; i < nodes.length - 1; i++) {
        dx[i] += vx[i]
        dy[i] += vy[i]
        energy += Math.abs(vx[i]) + Math.abs(vy[i])
      }
      dx[0] = dx[1]
      dy[0] = dy[1]
    }
    hand.vx *= 0.6
    hand.vy *= 0.6

    return energy
  }

  let p = 0
  const put = (x: number, y: number, k: number, s: number) => {
    data[p++] = x
    data[p++] = y - scrollY
    for (let j = 0; j < 3; j++) data[p++] = COLORS[k][j] + (DEEP[k][j] - COLORS[k][j]) * s
  }

  /** Middle, half width and shade of a bar at a place on the ribbon, then the line all three share, with this bar's own sway. */
  const P = [0, 0, 0, 0, 0, 0]
  const middle = (k: number, s: number) => {
    const b = bars[k]
    const q = Math.max(0, Math.min(nodes.length - 1.001, s))
    const i = Math.floor(q)
    const t = q - i
    const n = nodes[i]
    const m = nodes[i + 1]
    const mix = (u: number, v: number) => u + (v - u) * t
    const y = mix(n.y, m.y)
    const near = hero && !still ? Math.max(0, 1 - (y - hero.top) / hero.height) : 0
    const o = mix(across(n.a, n.b, n.c, n.gap, k), across(m.a, m.b, m.c, m.gap, k)) + near * n.b * 0.16 * Math.sin(time * 0.9 + q * 0.05 + k * 0.7)

    P[4] = mix(n.x, m.x) + mix(b.dx[i], b.dx[i + 1])
    P[5] = y + mix(b.dy[i], b.dy[i + 1])
    P[0] = P[4] + mix(n.nx, m.nx) * o
    P[1] = P[5] + mix(n.ny, m.ny) * o
    P[2] = mix(half(n, k), half(m, k))
    P[3] = mix(b.shade[i], b.shade[i + 1])
  }
  /** One bar, from the top of the screen (or its rounded head) to its rounded tail, as a single strip. */
  const build = (k: number) => {
    const b = bars[k]
    const lo = Math.max(b.head, find(scrollY - H * 0.9))
    const hi = Math.min(b.tail, nodes.length - 1.01)
    const from = p / 5

    if (hi - lo < 1) return [from, 0]
    const rs = half(nodes[Math.floor(lo)], k) / ds
    const re = half(nodes[Math.floor(hi)], k) / ds
    const cuts: [number, number][] = []

    for (let i = 0; i <= CAP; i++) cuts.push([lo + rs * (1 - Math.cos(((i / CAP) * Math.PI) / 2)), Math.sin(((i / CAP) * Math.PI) / 2)])
    for (let s = Math.ceil(lo + rs); s < hi - re && cuts.length < MAX - CAP - 3; s++) {
      if (nodes[s].reach > scrollY + H * 2.2) break
      cuts.push([s, 1])
    }
    if (cuts[cuts.length - 1][0] >= hi - re - 1.5) for (let i = 0; i <= CAP; i++) cuts.push([hi - re * (1 - Math.sin(((i / CAP) * Math.PI) / 2)), Math.cos(((i / CAP) * Math.PI) / 2)])

    let px = 0
    let py = 0
    const edge = [NaN, 0, 0, 0]

    for (const [s, w] of cuts) {
      const c = Math.max(1.5, Math.min(nodes.length - 2.6, s))

      // Direction comes from the shared line, so a bar that opens never pinches the gap to its neighbours.
      const arm = Math.min(c - 1, nodes.length - 2.1 - c, Math.max(1.5, (P[2] * 0.4) / ds))

      middle(k, c - arm)
      const ax = P[4]
      const ay = P[5]

      middle(k, c + arm)
      let tx = P[4] - ax
      let ty = P[5] - ay
      const l = Math.hypot(tx, ty)

      // On the inside of a tight bend the line can stand still for a step; keep the last direction there.
      if (l > 0.5) {
        tx /= l
        ty /= l
        px = tx
        py = ty
      } else {
        tx = px
        ty = py
      }
      middle(k, s)
      const h = P[2] * w

      const next = [P[0] + ty * h, P[1] - tx * h, P[0] - ty * h, P[1] + tx * h]

      // An edge only ever moves forward: on the inside of a bend it waits for the outside, so the ribbon cannot fold over itself.
      if (edge[0] === edge[0]) for (const e of [0, 2]) if ((next[e] - edge[e]) * tx + (next[e + 1] - edge[e + 1]) * ty < 0) [next[e], next[e + 1]] = [edge[e], edge[e + 1]]
      next.forEach((v, i) => (edge[i] = v))
      put(next[0], next[1], k, P[3])
      put(next[2], next[3], k, P[3])
    }

    return [from, p / 5 - from]
  }

  const throwDiscs = () => {
    const k = race.winner

    middle(k, bars[k].head)
    discs.forEach(f => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4
      const v = H * (0.008 + Math.random() * 0.021)

      Object.assign(f, { x: P[0], y: P[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (W < 900 ? 5 : W / 200) * (0.5 + Math.random() * 1.8) })
    })
    flying = true
    wake = 400
  }

  let before = 0
  let owed = 0
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016)

    before = now
    if (!nodes.length || document.hidden) return
    const sv = Math.max(-90, Math.min(90, scrollY - last))

    last = scrollY
    if (sv) wake = 120
    const seen = nodes[0].y < scrollY + H * 1.4 && nodes[nodes.length - 1].y > scrollY - H * 0.6
    const inHero = hero && scrollY < hero.top + hero.height

    if (!seen) {
      if (!empty) gl.clear(gl.COLOR_BUFFER_BIT)
      empty = true

      return
    }
    empty = false
    if (!inHero && wake <= 0) return
    wake--
    if (!still) time += dt

    if (burst !== race.burst) {
      burst = race.burst
      if (!still) throwDiscs()
    }

    // Heads climb in the race; at rest they stand like the logo. Tails lead the way down the page.
    const ahead = Math.min(1, scrollY / (H * 0.6))

    bars.forEach((b, k) => {
      const head = hero ? find(hero.top + hero.height * (race.on ? 0.9 - 0.58 * race.climb[k] : [0.56, 0.44, 0.33][k])) : 0
      const tail = find(scrollY + H * (lead + (hero ? 1.7 - 0.7 * ahead : 1))) - ([k * 5, 0, 10][k] * W) / 1440 / ds

      if (still) {
        b.head = head
        b.tail = nodes.length - 1
      } else {
        const f = dt * 60

        b.headV = (b.headV + (head - b.head) * 0.04 * f) * Math.pow(0.78, f)
        b.head += b.headV * f
        b.tailV = (b.tailV + (tail - b.tail) * 0.07 * f) * Math.pow(0.68, f)
        b.tail += b.tailV * f
        if (Math.abs(tail - b.tail) > 0.1) wake = Math.max(wake, 20)
      }
    })
    if (!still) {
      owed = Math.min(4, owed + dt * 60)
      let first = true

      while (owed >= 1) {
        if (simulate(first ? sv : 0) > 2) wake = Math.max(wake, 20)
        first = false
        owed--
      }
    }

    p = 0
    const runs = [0, 1, 2].map(build)
    const loose = p / 5

    if (flying) {
      flying = false
      discs.forEach((f, i) => {
        f.vy += H * 0.00062 * dt * 60
        f.x += f.vx * dt * 60
        f.y += f.vy * dt * 60
        if (f.y > scrollY + H * 1.2) return
        flying = true
        for (let j = 0; j < ROUND; j++) {
          put(f.x, f.y, i % 3, 0)
          for (const u of [j, j + 1]) put(f.x + Math.cos((u / ROUND) * Math.PI * 2) * f.r, f.y + Math.sin((u / ROUND) * Math.PI * 2) * f.r, i % 3, 0)
        }
      })
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, p))
    runs.forEach(([from, n]) => n && gl.drawArrays(gl.TRIANGLE_STRIP, from, n))
    if (p / 5 > loose) gl.drawArrays(gl.TRIANGLES, loose, p / 5 - loose)
  }

  let pending = 0
  let loop = 0
  const run = (now: number) => {
    loop = requestAnimationFrame(run)
    frame(now)
  }
  const refit = () => {
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(layout)
  }
  const watch = new ResizeObserver(refit)

  layout()
  watch.observe(root)
  addEventListener('resize', refit)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', down)
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  loop = requestAnimationFrame(run)

  return () => {
    cancelAnimationFrame(loop)
    cancelAnimationFrame(pending)
    watch.disconnect()
    removeEventListener('resize', refit)
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', down)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', up)
    document.documentElement.classList.remove('can-grab', 'grabbing')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
