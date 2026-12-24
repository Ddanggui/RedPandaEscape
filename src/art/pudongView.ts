import * as T from 'three'
import { districtLights } from './architecture'
import { group, box, ball, tube, sign, bake, rod, mesh, put, type Parent } from './shapes'
import type { Game } from '../game/game'
import type { CityRun } from '../game/cityRun'
import { baseZ, metro, rings, peak, cabAt } from '../game/pudong'
import { random, clamp } from '../game/rules'
import { EastLife } from './neighborhood'
import { station } from './shanghai'
import { tree } from './park'
import { bundFront, wharf } from './river'
import { car } from './transit'

const white = '#fff2da',
  steel = '#37597a',
  pink = '#dc295e',
  gold = '#ffb828'
function pearl(s: Parent) {
  const p = group(s, 0, 0, baseZ)
  for (let j = 0; j < 3; j++) {
    const a = (j * Math.PI * 2) / 3,
      x = Math.sin(a),
      z = Math.cos(a)
    rod(p, '#fff4d8', [8 * x, 0, 8 * z], [1.2 * x, 14, 1.2 * z], 1.16, 0.81, 16)
    rod(p, '#dfdce2', [1.42 * x, 0, 1.42 * z], [1.42 * x, 35, 1.42 * z], 0.84, 0.67, 16)
    for (let n = 0; n < 4; n++) tube(p, '#c0a7a1', x * 1.42, 20.5 + n * 2.43, z * 1.42, 0.9, 0.91, 0.34)
  }
  for (const [y, r] of [
    [13, 6],
    [34, 4.6],
    [43, 1.85],
  ]) {
    ball(p, pink, 0, y, 0, r, r * 0.94, r)
    for (const k of [-1, 1]) {
      const trim = r * 0.95
      tube(p, '#fe8a9a', 0, y + k * r * 0.32, 0, trim, trim, 0.12, 40)
      tube(p, white, 0, y + k * r * 0.18, 0, r * 1.01, r * 1.01, 0.14, 40)
    }
    tube(p, '#392e50', 0, y, 0, r * 1.015, r * 1.015, r * 0.32, 40)
    for (let j = 0; j < 40; j++) {
      const a = (j * Math.PI) / 20
      box(
        p,
        j % 2 ? '#67375a' : '#96516d',
        Math.sin(a) * r * 1.017,
        y,
        Math.cos(a) * r * 1.017,
        r * 0.132,
        0.27 * r,
        0.04,
      ).rotation.y = a
    }
  }
  for (let i = 0; i < 5; i++) ball(p, '#c47285', 0, 19.2 + 2.42 * i, 0, 1.68, 1.25, 1.68)
  tube(p, white, 0, 44, 0, 0.13, 1.38, 19, 18)
  for (let i = 0; i < 5; i++)
    tube(p, '#c13a4c', 0, 46 + i * 1.59, 0, 0.71 - i * 0.11, 0.76 - i * 0.11, 0.74)
  tube(p, white, 0, 35.79, 0, 6.13, 5.99, 0.39, 48)
  tube(p, pink, 0, 35.6, 0, 6.15, 6.15, 0.16, 48)
  for (const k of [-1, 1])
    for (let j = 0; j < 5; j++)
      box(p, gold, k * 0.17, 1.36 + j * 1.4, 8.59 - j * 0.7, 0.47, 0.14, 0.25).rotation.z = -0.6 * k
  bake(p)
  const ring = mesh(
    s,
    new T.RingGeometry(2.9, 3.23, 60),
    new T.MeshBasicMaterial({ color: gold, side: T.DoubleSide }),
    0,
    0.04,
    -10,
  )
  ring.rotation.x = -Math.PI / 2
  const label = sign(s, '东方明珠 · 攀爬', 0, 3.6, -10, 4.65, 0.94, '#fff', '#b61952')
  return [ring, label]
}
function cityscape(s: Parent) {
  const rand = random(71)
  const g = group(s)
  box(g, '#dfd4c0', 0, -0.18, -28, 215, 0.35, 144)
  box(g, '#37adc4', 0, -0.5, 70, 245, 0.45, 54)
  box(g, '#c2b798', 0, -0.32, 110, 235, 0.68, 30)
  for (let j = -7; j <= 7; j++) {
    const facade = group(s, j * 15, 0, 105 + 3 * Math.cos(j))
    facade.scale.y = 0.75 + rand() * 0.34
    bundFront(facade, 0, 0, j === 0 ? 1 : j === 2 ? 2 : 0, Math.PI)
  }
  for (let j = 0; j < 320; j++)
    box(g, '#a0e2e1', rand() * 168 - 84, -0.258, 44 + rand() * 51, 0.66 + rand() * 4, 0.01, 0.19)
  for (let i = -8; i <= 8; i++)
    for (const a of [-1, 0, 1]) {
      const x = a ? a * (52 + rand() * 10) : i * 10,
        z = a ? i * 9 - 31 : -76
      const h = 9 + rand() * 32
      const b = group(g, x, 0, z)
      b.rotation.y = (-a * Math.PI) / 2
      box(b, ['#78a8bc', '#9aabbd', '#83bcca'][Math.floor(rand() * 3)], 0, h / 2, 0, 8.6, h, 9)
      for (let y = 1; y < h; y += 1.76) box(b, '#c4deeb', 0, y, 4.5, 8.24, 0.54, 0.13)
    }
  for (const [x, z, h, w] of [
    [-22, 5, 12, 14],
    [26, -15, 26, 14],
    [26, 15, 18, 12],
  ]) {
    const b = group(g, x, 0, z)
    box(b, '#40718c', 0, h / 2, 0, w, h, w)
    for (let y = 1; y < h; y += 1.16) box(b, '#91cdd5', 0, y, 0, w + 0.16, 0.7, w + 0.16)
    for (const a of [-1, 1]) box(b, white, (a * w) / 2, h / 2, 0, 0.36, h, w + 0.3)
    box(b, white, 0, h, 0, w + 0.63, 0.5, w + 0.63)
  }
  sign(s, '正大广场', -22, 9, 12.13, 7, 1.5, '#fff', '#b72737')
  sign(s, '世纪大道', 26, 4, 21.12, 5, 1.06)
  // The twist, trapezoid opening and stepped crown frame the east bank.
  for (let j = 0; j < 30; j++) {
    const b = group(g, 22, 1.2 + 2.4 * j, -47),
      w = 13 - j * 0.198
    b.rotation.y = j * 0.057
    box(b, '#3b92bf', 0, 0, 0, w, 2.4, w * 0.82)
    box(b, '#93dcec', 0, 1.07, 0, w + 0.04, 0.21, w * 0.82 + 0.06)
  }
  box(g, '#2c6386', -20, 24, -53, 10, 48, 7)
  box(g, '#5c96b6', -20, 56, -53, 10, 1.5, 7)
  for (const k of [-1, 1]) {
    box(g, '#468abb', -20 + 4 * k, 51, -53, 2, 9, 7)
    box(g, '#a0d5e8', -20 + 4.6 * k, 28, -49.44, 0.63, 56, 0.28)
  }
  for (let j = 0; j < 14; j++) {
    const w = 11 - j * 0.63
    box(g, '#677c99', 10, j * 3.4, -58, w, 3.48, w)
    for (let n = 0; n < 4; n++)
      box(g, '#bbd5df', 10, j * 3.4 + 0.78 * n - 1, -58, w + 0.23, 0.2, w + 0.23)
  }
  tube(g, steel, 10, 48, -58, 0.08, 0.67, 9)
  for (let j = 0; j < 30; j++) {
    const a = rand() * 6.28
    ball(g, '#fff8e2', Math.sin(a) * 96, 22 + rand() * 31, Math.cos(a) * 96, 7, 2.5, 5, 1)
  }
  for (let j = -20; j <= 20; j++) {
    const x = j * 4.6
    ball(g, '#45855c', x, 1.7, 95, 2.2, 1.9, 1.9, 1)
    box(g, '#f0d6b9', x, 0.7, 93, 4.6, 1.4, 0.6)
  }
  for (const x of [-27, 14, 38]) {
    const vessel = group(g, x, 0, 68 + x * 0.34)
    box(vessel, steel, 0, 0, 0, 10, 0.87, 2.8)
    box(vessel, white, 0, 0.92, 0, 8.8, 1.03, 2.55)
    box(vessel, '#d44036', 0, 1.54, 0, 9, 0.2, 2.76)
    box(vessel, white, -2.3, 2, 0, 2.3, 1, 2.4)
    for (let j = -4; j <= 4; j++) box(vessel, steel, j * 0.88, 1, -1.3, 0.66, 0.55, 0.1)
  }
  bake(g, false)
}
function plaza(s: Parent) {
  const p = group(s)
  for (let j = -42; j < 44; j += 2) {
    box(p, '#beaf9a', 0, 0, j, 75, 0.007, 0.027)
    box(p, '#beaf9a', j, 0, 0, 0.027, 0.007, 87)
  }
  for (const k of [-1, 1]) {
    box(p, '#b38a7d', 4.3 * k, 0.008, 16, 0.56, 0.01, 54)
    box(p, '#77b86c', 13 * k, 0.01, 29, 10, 0.014, 17)
    box(p, '#72b875', 19 * k, 0.01, -31, 25, 0.014, 14)
    for (const z of [31, 23, -5, -29]) {
      tree(p, 9 * k, z, 5.4)
      tube(p, white, 9 * k, 0.27, z, 1.1, 0.93, 0.54)
      tube(p, '#74a34a', 9 * k, 0.57, z, 1, 1, 0.11)
    }
    for (const z of [35, 20, 1, -10, -27]) {
      const x = k * 5.6
      tube(p, steel, x, 1.9, z, 0.062, 0.134, 3.8)
      box(p, white, x, 3.85, z, 0.28, 0.14, 1.13)
      box(p, '#bd275d', x + k * 0.42, 2.76, z, 0.74, 1.32, 0.09)
      ball(p, white, x + k * 0.42, 2.87, z + 0.05, 0.2, 0.2, 0.07, 1)
    }
    for (let n = -6; n <= 6; n++) tree(p, k * 37, n * 6, 6.4)
  }
  for (let i = -36; i <= 36; i += 2) box(p, steel, i, 0.51, 42.8, 0.08, 1.04, 0.08)
  for (const y of [0.36, 0.97]) box(p, steel, 0, y, 42.8, 74, 0.07, 0.08)
  // Raised pedestrian ring over the roundabout, beside the station.
  const loop = group(p, -22, 0, -13)
  for (let i = 0; i < 48; i++) {
    const n = group(loop)
    n.rotation.y = (i * Math.PI) / 24
    box(n, '#4e6079', 0, 0.011, 10, 1.94, 0.018, 6.2)
    box(n, white, 0, 4.24, 10, 1.6, 0.59, 2.65)
    box(n, '#83bfcc', 0, 4.9, 11.24, 1.52, 0.82, 0.12)
    box(n, white, 0, 5.35, 11.24, 1.53, 0.13, 0.15)
    if (i % 6 === 0) tube(n, '#dfdad4', 0, 2.1, 10, 0.71, 0.57, 4.2)
  }
  tube(loop, '#68b06c', 0, 0, -0.1, 6.9, 6.9, 0.048, 40)
  bake(p)
  station(s, metro.x, metro.z, '陆家嘴站')
  const berth = group(s, 0, 0, 42.1)
  berth.rotation.y = Math.PI
  wharf(berth, 0, 0, '东昌路渡口')
}
export class PudongView {
  sun: T.DirectionalLight
  markers: T.Object3D[]
  life: EastLife
  gates: T.Mesh[]
  taxis: T.Group[]
  constructor(s: T.Scene) {
    s.background = new T.Color('#87d8fd')
    s.fog = new T.Fog('#d2effd', 57, 168)
    s.add(new T.HemisphereLight('#fff7ed', '#e3c2a9', 1.85))
    this.sun = put(s, new T.DirectionalLight('#ffefcf', 2.14), 11, 28, 12)
    const light = this.sun
    s.add(light.target)
    light.castShadow = true
    Object.assign(light.shadow.camera, {
      left: -25,
      right: 25,
      top: 25,
      bottom: -25,
      near: 0.1,
      far: 86,
    })
    light.shadow.mapSize.set(2048, 2048)
    light.shadow.normalBias = 0.024
    light.shadow.bias = -0.00016
    districtLights(s, true)
    cityscape(s)
    plaza(s)
    this.life = new EastLife(s)
    this.markers = pearl(s)
    this.taxis = [0, 1, 2].map((j) => car(s, false, j))
    this.gates = rings.map((r) =>
      mesh(
        s,
        new T.TorusGeometry(2.68, 0.155, 9, 48),
        new T.MeshBasicMaterial({ color: gold }),
        r.x,
        r.y,
        r.z,
      ),
    )
  }
  update(g: Game, run: CityRun) {
    const p = g.pos,
      c = g.camera,
      t = run.time,
      state = run.pearl
    this.life.update(g)
    this.sun.position.set(p.x + 14, p.y + 30, p.z + 10)
    this.sun.target.position.copy(p)
    this.taxis.forEach((taxi, i) => {
      const { x, z, angle } = cabAt(t, i)
      taxi.position.set(x, 0, z)
      taxi.rotation.y = angle
      // Occlude only the taxi between the chase camera and the player, never its collision.
      const dx = c.position.x - p.x,
        dz = c.position.z - p.z
      const u = clamp(((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))
      taxi.visible = !(
        u > 0.08 &&
        p.y + u * (c.position.y - p.y) < 2.5 &&
        Math.hypot(x - p.x - u * dx, z - p.z - u * dz) < 2.45
      )
    })
    this.markers[1].visible =
      p.distanceTo(this.markers[0].position) > 4 && !state.height && !state.flying
    this.gates.forEach(
      (m, i) => (m.visible = !!(state.height === peak || state.flying) && i >= state.passed),
    )
    if (state.height) {
      const a = state.height / peak,
        pan = 0.56 * Math.sin(a * 5.6)
      c.position.set(9 * Math.sin(pan), p.y + 2.6, p.z + 9 * Math.cos(pan))
      c.lookAt(0, p.y + 0.85, p.z)
      g.panda.root.rotation.z = Math.sin(t * 11) * 0.09 * (a === 1 ? 0 : 1)
      g.shadow.position.y = -2
      if (a === 1) {
        c.position.set(-4.6, p.y + 3.15, p.z + 7.2)
        c.lookAt(0, p.y + 0.9, p.z)
      }
    } else if (state.flying) {
      c.position.set(p.x, p.y + 4.7, p.z - 6.4)
      c.lookAt(p.x, p.y - 1.7, p.z + 3)
      g.panda.root.rotation.x = 0.18
      g.panda.root.rotation.z = -g.facing * 0.62
    } else {
      const lift = clamp((p.z + 8) / 39)
      if (g.input.pitch < 0.17 && lift > 0 && Math.cos(g.input.yaw) > 0.8)
        c.lookAt(g.aim.x, g.aim.y + 0.53 + lift * 0.93, g.aim.z)
    }
  }
}
