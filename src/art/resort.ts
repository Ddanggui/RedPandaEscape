import * as T from 'three'
import { group, rod, tube, mesh, ball, box, bake, type Parent } from './shapes'
import { Beds, paving } from './gardens'
import { fairBounds, paths, pond } from '../game/fair'
import { random } from '../game/rules'

const sea = '#167584',
  wine = '#af4954',
  cream = '#fff1cd',
  gold = '#ffbf39',
  ink = '#233f5b',
  wood = '#90503b'
const paint = ['#fa7061', '#45b4ad', '#fac546', '#9374dd', '#e05485', '#3c85dd']
const tau = Math.PI * 2

function wheel(s: Parent, lights: Parent) {
  const base = group(s, -48, 0, -19),
    frame = group(s, -48, 13, -19)
  box(base, sea, 0, 0.48, 0, 15, 0.96, 6)
  box(base, cream, 0, 1, 0, 15.2, 0.2, 6.1)
  for (const k of [-1, 1]) {
    for (const side of [-1, 1]) {
      rod(base, sea, [k * 6, 1, side * 2.4], [0, 13, side * 1.4], 0.5, 0.27)
      rod(base, cream, [k * 6, 1, side * 2.7], [0, 13, side * 1.57], 0.21, 0.13)
    }
    mesh(frame, new T.TorusGeometry(10, 0.17, 6, 64), wine, 0, 0, k * 0.81)
    mesh(frame, new T.TorusGeometry(9, 0.094, 6, 64), gold, 0, 0, k * 0.81)
  }
  const cabins: T.Group[] = []
  for (let i = 0; i < 36; i++) {
    const a = (tau * i) / 36,
      x = 10 * Math.sin(a),
      y = 10 * Math.cos(a)
    for (const k of [-1, 1])
      rod(
        frame,
        cream,
        [x * 0.9, y * 0.9, 0.81 * k],
        [10 * Math.sin(a + (tau * k) / 36), 10 * Math.cos(a + (tau * k) / 36), k * 0.81],
        0.06,
      )
    if (i % 3 === 0) {
      for (const k of [-1, 1]) rod(frame, cream, [0, 0, 0], [x, y, k * 0.81], 0.095)
      rod(frame, gold, [x, y, -0.95], [x, y, 0.95], 0.12)
      const cab = group(frame, x, y, 0),
        c = paint[(i / 3) % 6]
      tube(cab, c, 0, -1.5, 0, 1.02, 0.72, 0.76, 12)
      tube(cab, cream, 0, -1.08, 0, 1.04, 1.04, 0.13, 12)
      tube(cab, ink, 0, -0.69, 0, 0.84, 0.84, 0.78, 12)
      for (let j = 0; j < 8; j++)
        tube(
          cab,
          cream,
          0.86 * Math.sin((j * tau) / 8),
          -0.7,
          0.86 * Math.cos((j * tau) / 8),
          0.05,
          0.05,
          0.79,
          5,
        )
      tube(cab, c, 0, -0.18, 0, 0.48, 1.14, 0.38, 12)
      cabins.push(bake(cab))
    }
    ball(lights, i % 3 ? gold : cream, x - 48, y + 13, -18, 0.145, 0.145, 0.15, 0)
  }
  for (const k of [-1, 1]) {
    tube(base, wine, 0, 13, k * 1.7, 2, 2, 0.43, 36).rotation.x = Math.PI / 2
    tube(base, gold, 0, 13, k * 1.97, 1.73, 1.73, 0.16, 36).rotation.x = Math.PI / 2
    ball(base, wine, 0, 12.76, k * 2.1, 0.88, 0.66, 0.09, 1)
    for (let j = 0; j < 4; j++)
      ball(base, wine, (j - 1.5) * 0.6, 13.67 - 0.27 * Math.abs(j - 1.5), k * 2.1, 0.235, 0.34, 0.09, 1)
  }
  for (const r of [1.86, 9.02, 10.04]) {
    mesh(
      lights,
      new T.TorusGeometry(r, 0.064, 5, 64),
      r < 10 ? '#ffda61' : '#ff8d83',
      -48,
      13,
      r < 2 ? -16.86 : -18,
    )
  }
  for (let j = 0; j < 36; j += 3) {
    const a = (tau * j) / 36
    for (let i = 0; i < 3; i++) {
      const d = 1.5 + i * 1.7
      ball(
        lights,
        i % 2 ? '#ff949e' : '#ffca5c',
        -48 + d * Math.sin(a),
        13 + d * Math.cos(a),
        -18.25,
        0.102,
        0.102,
        0.102,
        0,
      )
    }
  }
  bake(base)
  // Merge rigid spokes independently of the hanging cabins.
  cabins.forEach((c) => frame.remove(c))
  bake(frame)
  frame.add(...cabins)
  return { frame, cabins }
}

// Billow the canvas out towards the middle of each yard.
function sail(p: Parent, x: number, y: number, w: number, h: number, color: string) {
  const geo = new T.PlaneGeometry(w, h, 12, 8),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / w,
      v = pos.getY(i) / h
    pos.setXYZ(i, u * w * (0.92 - 0.16 * v), v * h - 0.48 * (0.25 - u * u), (0.25 - v * v) * 3)
  }
  geo.computeVertexNormals()
  mesh(p, geo, color, x, y, 0.34)
  const back = geo.clone().scale(1, 1, -1)
  mesh(p, back, color, x, y, 0.34).rotation.y = Math.PI
  rod(p, wood, [x - w * 0.57, y + h * 0.5, 0.32], [x + w * 0.57, y + h * 0.5, 0.32], 0.088)
}
function harbor(s: Parent, p: Parent, lights: Parent, b: Beds) {
  const { x, z, r } = pond
  const water = group(s, x, 0, z)
  for (let j = 0; j < 4; j++)
    tube(
      water,
      ['#ffdb93', '#83dacf', '#3cc5c3', '#209eb1'][j],
      0,
      0.014 + j * 0.008,
      0,
      r + 0.6 - j * 0.92,
      r + 0.6 - j * 0.92,
      0.02,
      72,
    )
  bake(water, false)
  const wake = group(s, x, 0.085, z)
  for (let i = 0; i < 86; i++) {
    const a = i * 2.4,
      l = 4 + 9 * (((i * 47) % 86) / 86)
    ball(
      wake,
      i % 3 ? '#81e5da' : '#fff3cf',
      l * Math.cos(a),
      0,
      l * Math.sin(a),
      0.45 + 0.32 * Math.sin(a),
      0.012,
      0.08,
      0,
    )
  }
  bake(wake, false)
  const ship = group(s, x, 0.12, z + 1)
  ship.rotation.y = -0.32
  for (const [y, rt, rb, h, c] of [
    [0.7, 1, 0.7, 2, wood],
    [1.37, 0.985, 0.99, 0.15, gold],
    [1.84, 1.04, 1, 0.4, sea],
    [2.13, 1.08, 1.04, 0.21, gold],
  ] as const) {
    tube(ship, c, 0, y, 0, rt, rb, h, 18).scale.set(8, 1, 2.63)
  }
  for (let j = -5; j <= 5; j++)
    for (const k of [-1, 1]) {
      const e = k * 2.46 * Math.sqrt(1 - (j / 7) ** 2)
      ball(ship, gold, j, 0.88, e, 0.265, 0.265, 0.16, 1)
      ball(ship, ink, j, 0.88, e + 0.087 * k, 0.19, 0.19, 0.12, 1)
    }
  rod(ship, wood, [6, 1.84, 0], [10, 3.5, 0], 0.13)
  for (const [mx, h] of [
    [-4, 10],
    [0.4, 13],
    [4.7, 8],
  ]) {
    tube(ship, wood, mx, h * 0.5, 0, 0.095, 0.2, h)
    for (const k of [-1, 1]) rod(ship, ink, [mx, 2, 2.1 * k], [mx, h - 0.6, 0], 0.031)
    rod(ship, wood, [mx, 2.13, 0], [mx + (mx > 1 ? -1 : 1) * 2, 2.13, 0], 0.09)
    const w = h === 13 ? 4.94 : 3.6
    sail(ship, mx, h * 0.36 + 2, w, (h - 4) * 0.49, cream)
    sail(ship, mx, h * 0.81, w * 0.76, (h - 4) * 0.32, h === 13 ? '#fc795f' : '#ffce67')
    box(ship, wine, mx + 0.83, h - 0.25, 0, 1.72, 0.66, 0.04)
  }
  bake(ship)
  const glow = group(ship)
  for (let j = -5; j <= 5; j++)
    for (const k of [-1, 1]) {
      const e = k * 2.46 * Math.sqrt(1 - (j / 7) ** 2)
      ball(glow, '#ffe891', j, 0.88, e + 0.147 * k, 0.188, 0.188, 0.139, 1)
    }
  for (const [mx, h] of [
    [-4, 10],
    [0.4, 13],
    [4.7, 8],
  ]) {
    for (let i = 0; i < 12; i++) {
      const f = i / 12
      ball(glow, '#ffdf7c', mx, 2 + (h - 2.5) * f, 2.1 * (1 - f), 0.077, 0.085, 0.077, 0)
    }
  }
  bake(glow, false)
  ;(glow.children[0] as T.Mesh).material = new T.MeshBasicMaterial({ vertexColors: true })
  for (let j = 0; j < 51; j++) {
    const a = j * 1.71
    ball(
      lights,
      j % 3 ? '#76ded4' : '#ffc768',
      x + Math.sin(a) * 5,
      0.082,
      z + 4 + ((j * 7) % 27) * 0.27,
      0.19 + Math.cos(a) * 0.12,
      0.009,
      0.04,
      0,
    )
  }
  for (let i = 0; i < 17; i++) box(p, i % 2 ? '#bd8052' : '#c98f57', x, 0.07, -0.39 * i, 5.8, 0.14, 0.37)
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const px = x + k * 2.84,
        pz = -i * 1.5
      tube(p, wood, px, 0.62, pz, 0.12, 0.16, 1.26)
      tube(p, cream, px, 1.08, pz, 0.14, 0.14, 0.17)
      if (i) rod(p, cream, [px, 0.87, pz], [px, 0.87, pz + 1.5], 0.042)
      if (i === 4) ball(lights, cream, px, 1.43, pz, 0.23, 0.29, 0.23, 1)
    }
    for (let j = 0; j < 14; j++) {
      const a = 0.23 + j * 0.223,
        xx = x + k * Math.sin(a) * 14.31,
        zz = z + Math.cos(a) * 14.31
      ball(p, j % 2 ? '#90887a' : '#cdb79a', xx, 0.19, zz, 1.02, 0.48 + 0.2 * Math.cos(j), 0.93, 0)
      if (j < 5) b.flowers(xx, zz + 0.6, 1, 0.62, j, 25, 0.41)
    }
  }
  return { ship, wake, glow }
}

function balloon(s: Parent, x: number, y: number, z: number, size: number, c: string) {
  const p = group(s, x, y, z)
  p.scale.setScalar(size)
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12
    const panel = new T.SphereGeometry(1, 4, 12, a, tau / 12)
    mesh(p, panel, i % 2 ? cream : c, 0, 0, 0).scale.set(3, 3.62, 3)
    if (i % 3 === 0)
      rod(
        p,
        wood,
        [Math.cos(a) * 0.73, -5.2, Math.sin(a) * 0.73],
        [Math.cos(a) * 2.1, -2.3, Math.sin(a) * 2.1],
        0.045,
      )
  }
  tube(p, c, 0, -3.34, 0, 1.73, 0.93, 1.28, 12)
  tube(p, wood, 0, -5.33, 0, 1, 0.73, 1.16, 8)
  tube(p, gold, 0, -4.85, 0, 1.03, 1.03, 0.24, 8)
  return { p: bake(p, false), y }
}

function landscape(s: Parent, p: Parent, lights: Parent, b: Beds) {
  const far = group(s),
    rng = random(710)
  function tree(x: number, z: number, h: number) {
    tube(far, '#744335', x, 0.32 * h, z, 0.18, 0.39, 0.66 * h, 7)
    b.canopy(x, z, h)
  }
  // Behind the hedgerow, layer three irregular contours instead of a flat sky edge.
  for (let j = 0; j < 52; j++) {
    const a = (tau * j) / 52,
      l = 83 + rng() * 28
    const x = Math.sin(a) * l * 1.14,
      z = Math.cos(a) * l
    const h = 9 + rng() * 18
    ball(far, j % 3 ? '#438d81' : '#618c90', x, 0, z, 16 + rng() * 9, h, 20, 1)
    if (j % 3 === 0) {
      tube(far, '#667e98', x + 5, h * 0.52, z * 1.17, 1, 19, h * 1.6, 7)
      tube(far, '#f4f3e5', x + 5, h * 1.21, z * 1.17, 0.99, 4, 0.24 * h, 7)
    }
  }
  for (const k of [-1, 1]) {
    for (const horizontal of [true, false]) {
      const n = horizontal ? fairBounds.x : fairBounds.z
      const edge = k * (horizontal ? fairBounds.z : fairBounds.x)
      b.hedge(
        horizontal ? 0 : edge,
        horizontal ? edge : 0,
        horizontal ? n * 2 : 1.3,
        horizontal ? 1.3 : n * 2,
        1.8,
      )
      for (let i = -n; i < n; i += 4.6) {
        const q = edge + k * (2 + rng() * 7)
        tree(horizontal ? i : q, horizontal ? q : i, 6 + rng() * 10)
      }
    }
    for (let j = 0; j < 16; j++) {
      const x = k * (18 + rng() * 34),
        z = j % 2 ? 48 + rng() * 4 : -48 - rng() * 4
      tree(x, z, 4 + rng() * 6)
    }
    for (let j = 0; j < 11; j++) {
      const x = k * (11 + rng() * 15),
        z = -18 - rng() * 18
      if (k === 1 || Math.abs(x) < 14) tree(x, z, 4 + rng() * 5)
    }
    for (const z of [14, 21, 28, 35]) {
      for (const x of [38, 48]) {
        b.hedge(k * x, z, 1, 5.8, 0.8)
        b.flowers(k * x, z, 0.81, 2.71, z % 5, 47, 0.68)
        tree(k * (x === 38 ? 36 : 51), z === 14 ? 17 : z, 5 + rng() * 3)
      }
    }
    for (let i = 0; i < 15; i++) {
      const x = k * (8 + 3.2 * i)
      b.flowers(x, 11.35, 1.65, 0.86, i % 4, 31)
      b.hedge(x, 12, 3.1, 0.93, 0.8)
      if (i % 3 === 1 && Math.abs(x + 48) > 5 && Math.abs(x - 43) > 5) tree(x, 13, 5 + rng() * 3)
      if (i % 3 === 2) b.flowers(x, -0.7, 1.6, 0.8, i % 5, 34)
    }
    for (const z of [-15, -8, 11, 18, 23.6, 30.5, 34]) {
      b.hedge(7.49 * k, z, 1, 3.9, 0.55)
      b.flowers(7.36 * k, z, 0.66, 1.92, Math.floor(z + 20) % 5, 42, 0.5)
    }
    for (let j = 0; j < 6; j++) {
      const x = k * (3.6 + 1.27 * j)
      b.flowers(x, -17, 1.05, 1.27, j % 2, 46, 0.36)
      b.hedge(x, -17.8, 1.2, 1.1, 0.88)
    }
    for (const z of [-38, -30, -21, -11, 0, 11, 21, 31, 39]) {
      const x = k * 55.7
      tube(p, ink, x, 1.62, z, 0.093, 0.16, 3.28)
      for (const y of [0.23, 2.86]) tube(p, gold, x, y, z, 0.22, 0.25, 0.24)
      ball(p, cream, x, 3.26, z, 0.38, 0.53, 0.38, 1)
      ball(lights, '#ffec8a', x, 3.26, z, 0.4, 0.55, 0.4, 1)
      tube(p, ink, x, 3.9, z, 0.04, 0.52, 0.58)
    }
  }
  // Forested rock outcrop above the cove.
  for (let j = 0; j < 15; j++) {
    const h = 6 + Math.cos(j * 0.83) * 4 + rng() * 6,
      x = 25 + j * 2.3
    tube(far, j % 2 ? '#907568' : '#ab8267', x, h * 0.42, -50, 2.3, 4, h, 7)
    tube(far, '#518740', x, h * 0.92, -50, 2, 2.5, 0.88, 7)
    b.canopy(x, -50, h * 1.24)
  }
  for (let j = 0; j < 7; j++) {
    const x = 34 + j * 0.64,
      h = 9 + 0.26 * Math.sin(j * 3)
    tube(far, j % 2 ? '#adebde' : '#5dcad8', x, h * 0.5, -46.5, 0.36, 0.55, h, 8)
    ball(far, '#eeffed', x, 0.48, -46.2, 0.97, 0.93, 0.91, 1)
  }
  // A formal flower carpet along the rear promenade.
  for (let j = -10; j <= 10; j++) {
    const x = j * 3.4
    b.hedge(x, -37, 3.46, 1.14, 0.8)
    b.flowers(x, -37.65, 1.78, 0.82, Math.abs(j) % 4, 26, 0.52)
  }
  bake(far, false)
}
export class Resort {
  private wheel: ReturnType<typeof wheel>
  private bay: ReturnType<typeof harbor>
  private balloons: ReturnType<typeof balloon>[]
  constructor(s: T.Scene) {
    const p = group(s),
      lights = group(s),
      b = new Beds()
    for (const [i, [x, z, w, d]] of paths.entries()) {
      box(p, '#d68265', x, 0, z, w, 0.012, d)
      paving(s, x, z, w - 0.56, d - 0.56, 0.009 + i * 0.0012, i % 3 === 0 ? 'sand' : 'clay')
    }
    landscape(s, p, lights, b)
    this.wheel = wheel(s, lights)
    this.bay = harbor(s, p, lights, b)
    this.balloons = [
      balloon(s, -22, 21, -47, 1.14, paint[0]),
      balloon(s, 25, 16, -39, 0.89, paint[3]),
      balloon(s, 52, 22, -56, 1.38, paint[4]),
      balloon(s, -55, 19, 39, 1.37, paint[1]),
      balloon(s, 21, 18, 54, 1.18, paint[2]),
    ]
    lights.name = 'illumination'
    bake(lights, false)
    bake(p)
    b.finish(s)
  }
  update(t: number, night: boolean) {
    this.bay.glow.visible = night
    const { frame, cabins } = this.wheel
    frame.rotation.z = t * 0.126
    for (const cab of cabins) cab.rotation.z = -frame.rotation.z
    const { ship, wake } = this.bay
    ship.position.y = 0.15 + 0.096 * Math.sin(t * 1.55)
    ship.rotation.z = 0.029 * Math.sin(t * 1.3)
    ship.rotation.x = 0.043 * Math.sin(t * 0.93)
    wake.position.x = 0.37 * Math.sin(t * 1.03)
    wake.rotation.y = t * 0.014
    this.balloons.forEach(({ p, y }, i) => {
      p.position.y = y + Math.sin(t * 0.28 + i) * 1.34
      p.rotation.y = t * 0.086
    })
  }
}
