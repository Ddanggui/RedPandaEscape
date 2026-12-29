import * as T from 'three'
import type { Game } from '../game/game'
import type { CityRun } from '../game/cityRun'
import { autumn, tea, threshold, chimes, bellZ, names, boulevard } from '../game/jingan'
import { carX, walkSignal } from '../game/city'
import { random } from '../game/rules'
import { loose, flying } from '../game/impacts'
import { group, box, mesh, tube, ball, rod, bake, sign, blob, put, type Parent } from './shapes'
import { station } from './shanghai'
import { car } from './transit'
import { Beds, paving } from './gardens'
import { temple, lantern } from './temple'
import { neighborhood } from './jingBlocks'
import { jingHorizon } from './skyline'
const bark = '#774630',
  cream = '#fff1cb',
  gold = '#ffbf2b',
  jade = '#0c7267',
  ink = '#273544',
  red = '#ac3521'
const autumnColors = ['#e98b1c', '#ffb926', '#fbd741', '#f8a62e', '#ffdf60']
function ginkgo(p: Parent, x: number, z: number, h: number) {
  const a = group(p, x, 0, z)
  tube(a, bark, 0, h * 0.4, 0, 0.152, 0.44, h * 0.8, 9)
  for (let j = 0; j < 13; j++) {
    const d = j * 2.4,
      t = j / 13,
      r = h * (0.32 - 0.21 * t),
      y = h * (0.55 + 0.45 * t)
    const dx = r * Math.sin(d),
      dz = r * Math.cos(d)
    rod(a, bark, [0, y * 0.61, 0], [dx, y, dz], 0.128, 0.06, 6)
    ball(a, autumnColors[j % 5], dx, y, dz, h * 0.226, h * 0.138, h * 0.2, 0)
    ball(a, autumnColors[(j + 2) % 5], dx * 0.81, y + 0.6, dz * 0.81, h * 0.183, h * 0.114, h * 0.18, 0)
  }
}
function garden(s: Parent, p: Parent, l: Parent) {
  const b = new Beds(),
    rnd = random(701)
  box(p, '#95b662', 0, -0.21, 0, 200, 0.4, 200)
  paving(s, 0, -17, 57, 46, 0.006, 'stone')
  paving(s, 0, 21, 56, 7, 0.008, 'clay')
  paving(s, 0, 27, 9, 27, 0.012, 'sand')
  for (const k of [-1, 1]) {
    paving(s, k * 26, 0, 4, 79, 0.004, 'sand')
    for (const z of [15.6, 26.1, 34]) {
      for (const x of [z === 15.6 ? (k > 0 ? 10.3 : 14.2) : 9.5, 23.4]) {
        ginkgo(p, x * k, z, (z === 15.6 ? 5.2 : 6.8) + rnd() * 2.4)
        b.flowers(x * k, z, 1.82, 1.25, 0, 48)
      }
      b.hedge(k * 15.4, z, 12.4, 1, 0.71)
      b.flowers(k * 15.4, z + 0.36, 6.46, 0.68, z > 20 ? 3 : 1, 118, 0.61)
    }
    for (let j = 0; j < 10; j++) {
      const z = -32 + j * 3.96
      b.hedge(21.4 * k, z, 1.17, 3.3, 0.86)
      b.flowers(20.86 * k, z, 0.54, 1.82, j % 4, 26, 0.65)
      if (j % 3 === 1) {
        const h = 5 + rnd() * 2
        tube(p, bark, 21.4 * k, h * 0.3, z, 0.17, 0.25, h * 0.61)
        b.canopy(21.4 * k, z, h)
      }
    }
    for (const x of [13, 21]) {
      b.hedge(x * k, 0.84, 5.6, 1.28, 0.84)
      b.flowers(x * k, 1.42, 2.93, 0.6, 0, 64, 0.64)
    }
    for (let j = 0; j < 29; j++) {
      const z = -21 + 2 * j
      if (Math.abs(z - 10) < 4.9) continue
      box(p, '#b7884a', k * 3.17, 0.027, z, 0.067, 0.014, 2)
      box(p, '#c57242', k * 3.17, 0.04, z, 0.37, 0.012, 0.37).rotation.y = Math.PI / 4
      box(p, cream, k * 3.17, 0.05, z, 0.17, 0.011, 0.17).rotation.y = Math.PI / 4
    }
    for (const x of [11, 15, 23]) {
      for (const z of [2.9, 27.7]) {
        const a = group(s, x * k, 0, z)
        tube(a, ink, 0, 1.76, 0, 0.084, 0.135, 3.52)
        tube(a, ink, 0, 0.34, 0, 0.197, 0.32, 0.68)
        box(a, bark, 0, 3.43, 0, 1.88, 0.16, 0.16)
        for (const u of [-0.69, 0.69]) {
          ball(a, '#ef4921', u, 2.93, 0, 0.37, 0.446, 0.37, 1)
          tube(a, gold, u, 2.42, 0, 0.13, 0.075, 0.31)
          tube(a, gold, u, 3.32, 0, 0.16, 0.16, 0.15)
        }
        tube(a, gold, 0, 3.8, 0, 0.05, 0.18, 0.72)
        loose(bake(a))
      }
    }
    for (const x of [11, 19]) {
      const a = group(s, k * x, 0, 30)
      for (let i = 0; i < 4; i++) box(a, bark, 0, 0.56, i * 0.2, 3.25, 0.13, 0.177)
      for (const u of [-1.21, 1.21]) {
        box(a, ink, u, 0.29, 0.3, 0.18, 0.56, 0.63)
        box(a, ink, u, 0.91, -0.1, 0.153, 0.83, 0.13)
      }
      for (let j = 0; j < 2; j++) box(a, bark, 0, 0.93 + j * 0.28, -0.1, 3.25, 0.24, 0.092)
      loose(bake(a))
    }
  }
  ginkgo(p, -16, 15.96, 10.3)
  for (let j = 0; j < 215; j++) {
    const x = (rnd() - 0.5) * 49,
      z = 15 + rnd() * 22
    if (Math.abs(x) < 4 && j % 4) continue
    ball(p, autumnColors[j % 5], x, 0.038, z, 0.14, 0.016, 0.079, 0).rotation.y = j
  }
  for (const x of [-20, -18]) ginkgo(p, x, 16, 7.1)
  // Street-front tea counter and striped fabric valance.
  box(p, bark, 17, 2.3, 16.4, 11, 4.6, 4)
  box(p, '#ffe2a6', 17, 2.3, 18.44, 10.85, 4.47, 0.11)
  box(p, '#583229', 17, 2.42, 18.54, 8.3, 2.56, 0.12)
  for (let j = -3; j <= 3; j++) {
    tube(p, jade, 17 + j, 1.68, 18.77, 0.34, 0.35, 1.14, 12)
    tube(p, gold, 17 + j, 2.26, 18.77, 0.38, 0.38, 0.13, 12)
    box(p, cream, 17 + j, 1.74, 19.1, 0.37, 0.48, 0.09)
  }
  for (let i = 0; i < 14; i++) {
    const x = 12.43 + i * 0.7
    box(p, i % 2 ? '#85452e' : '#965233', x, 0.57, 19.31, 0.674, 1.07, 0.066)
    if (i % 2 === 1) box(p, gold, x, 0.61, 19.36, 0.23, 0.23, 0.05).rotation.z = Math.PI / 4
  }
  box(p, '#bd7442', 17, 1.22, 18.86, 10.3, 0.15, 1.25)
  for (let j = -3; j <= 3; j++) {
    const x = 17 + j
    box(p, red, x, 1.72, 19.16, 0.17, 0.17, 0.016).rotation.z = Math.PI / 4
    for (const k of [-1, 1]) tube(p, gold, x, 1.72 + k * 0.39, 18.77, 0.361, 0.361, 0.05, 12)
  }
  for (let i = 0; i < 24; i++)
    box(p, i % 2 ? '#e5b065' : '#f5d17a', 17, 0.039, 20.23 + i * 0.076, 4.7, 0.041, 0.078)
  for (const k of [-1, 1]) box(p, jade, 17 + k * 2.3, 0.067, 21.1, 0.13, 0.026, 1.89)
  box(p, bark, 17, 0.61, 18.79, 10, 1.22, 1)
  for (let i = -6; i <= 6; i++) {
    box(p, i % 2 ? jade : '#e1deb0', 17 + i * 0.84, 3.64, 19, 0.83, 0.13, 1.74).rotation.x = 0.21
    box(p, i % 2 ? jade : '#e1deb0', 17 + i * 0.84, 3.27, 19.84, 0.83, 0.42, 0.09)
  }
  for (const x of [12.4, 21.6]) lantern(p, l, x, 2.78, 19.62, 1.19)
  box(p, jade, 17, 4.74, 16.4, 11.7, 0.4, 4.74)
  sign(s, '桂 花 茶 铺', 17, 4.29, 19.27, 5.56, 1.25, cream, jade)
  sign(s, '静安公园', -16, 2.32, 16.62, 4.6, 1.16, cream, jade)
  for (const x of [-17.8, -14.2]) box(p, bark, x, 1.16, 16.52, 0.14, 2.32, 0.12)
  b.finish(s)
}
function street(s: Parent, p: Parent) {
  const signals: T.Mesh[] = []
  box(p, '#596170', 0, 0, 10, 220, 0.054, 8.1)
  for (let i = -5; i <= 5; i++) box(p, cream, 0, 0.039, 10 + i * 0.73, 5.63, 0.014, 0.42)
  for (const k of [-1, 1]) {
    box(p, cream, 0, 0.04, 10 + k * 3.87, 220, 0.022, 0.12)
    for (let i = 0; i < 33; i++) box(p, gold, k * (4 + i * 3.2), 0.05, 10, 2.24, 0.018, 0.116)
    const a = group(s, k * 9.84, 0, 10 + k * 4.45)
    tube(a, ink, 0, 1.67, 0, 0.087, 0.12, 3.34)
    box(a, ink, 0, 3.22, 0, 0.81, 1.78, 0.4, 0.09)
    for (const dir of [-1, 1])
      for (let j = 0; j < 2; j++) {
        const m = tube(a, ink, 0, 3.62 - 0.84 * j, 0.249 * dir, 0.299, 0.299, 0.132, 16)
        m.rotation.x = Math.PI / 2
        signals.push(m)
      }
    loose(a)
    if (k < 0) sign(s, '南京西路', k * 8.36, 3.54, 14.68, 3.52, 0.86, cream, '#186c9a')
    if (k < 0) tube(p, ink, k * 8.36, 1.82, 14.57, 0.06, 0.081, 3.68)
  }
  const stationGroup = group(s, 0, 0, 35.3)
  stationGroup.rotation.y = Math.PI
  station(stationGroup, 0, 0, '静安寺站')
  return signals
}

function tabby(s: Parent) {
  const cat = group(s, tea.x, 0, tea.z)
  const paws: T.Group[] = [],
    eyes: T.Group[] = []
  const body = group(cat),
    orange = '#ef8126',
    stripe = '#af4122'
  ball(body, orange, 0, 0.413, -0.15, 0.36, 0.364, 0.574, 1)
  ball(body, cream, 0, 0.417, 0.18, 0.28, 0.298, 0.3, 1)
  ball(body, orange, 0, 0.705, 0.26, 0.445, 0.401, 0.386)
  for (const k of [-1, 1]) {
    tube(body, orange, k * 0.269, 1, 0.242, 0.022, 0.186, 0.41, 4).rotation.z = -k * 0.24
    ball(body, cream, k * 0.099, 0.611, 0.62, 0.124, 0.089, 0.061, 1)
    const eye = group(cat, k * 0.195, 0.76, 0.59)
    ball(eye, '#32212b', 0, 0, 0, 0.06, 0.082, 0.032)
    ball(eye, cream, -k * 0.015, 0.034, 0.027, 0.019)
    eyes.push(bake(eye))
    for (let i = 0; i < 2; i++)
      rod(body, bark, [k * 0.17, 0.62, 0.603], [k * 0.546, 0.59 + i * 0.104, 0.577], 0.009)
    for (const z of [0.2, -0.4]) {
      const leg = group(cat, k * 0.21, 0.39, z)
      ball(leg, orange, 0, -0.11, 0, 0.11, 0.23, 0.122, 1)
      ball(leg, cream, 0, -0.256, 0.053, 0.126, 0.132, 0.156, 1)
      paws.push(bake(leg))
    }
  }
  for (const k of [-1, 0, 1]) ball(body, stripe, 0.14 * k, 0.961, 0.521, 0.04, 0.104, 0.039, 1)
  ball(body, '#bc5753', 0, 0.68, 0.671, 0.057, 0.046, 0.043, 1)
  tube(body, jade, 0, 0.469, 0.22, 0.342, 0.317, 0.085, 12)
  ball(body, gold, 0, 0.431, 0.555, 0.067)
  bake(body)
  const tail = group(cat, 0, 0.36, -0.55)
  for (let j = 0; j < 8; j++)
    ball(
      tail,
      j === 7 ? cream : j % 2 ? stripe : orange,
      -j * j * 0.009,
      0.104 * j,
      -0.175 * Math.sin(j * 0.48),
      0.095,
      0.124,
      0.11,
      1,
    )
  bake(tail)
  blob(cat, 0, 0, 0.62, 0.8)
  return { cat, tail, paws, eyes }
}
const shine = (color: string) => new T.MeshBasicMaterial({ color, side: T.DoubleSide })
function halo(s: Parent, x: number, z: number, r: number, color: string) {
  const ring = mesh(s, new T.RingGeometry(r - 0.13, r, 56), shine(color), x, 0.082, z)
  ring.rotation.x = -Math.PI / 2
  return ring
}
function leaf(s: Parent) {
  const a = group(s)
  for (let j = -5; j <= 5; j++) {
    const t = j * 0.237
    rod(a, '#ffbd19', [0, -0.5, 0], [Math.sin(t) * 0.64, Math.cos(t) * 0.72 - 0.12, 0], 0.013, 0.116, 6)
  }
  rod(a, bark, [0, -0.46, 0], [0.04, -0.89, 0.04], 0.037)
  return bake(a)
}
// A gilded top and bottom edge and a lit centre share one instanced draw.
function paperLantern() {
  const geo = new T.LatheGeometry(
    [
      [0, -0.78],
      [0.046, -0.76],
      [0.048, -0.43],
      [0.24, -0.4],
      [0.29, -0.32],
      [0.38, -0.2],
      [0.41, 0.05],
      [0.35, 0.26],
      [0.23, 0.36],
      [0.24, 0.43],
      [0, 0.43],
    ].map(([x, y]) => new T.Vector2(x, y)),
    10,
  )
  const pos = geo.attributes.position,
    tints = []
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    tints.push(
      ...new T.Color(
        Math.abs(y) > 0.33 ? '#9a5033' : Math.abs(y) > 0.15 ? '#ffbf7e' : '#fffad7',
      ).toArray(),
    )
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  return geo
}
function chime(s: Parent, x: number, i: number) {
  const p = group(s, x, 0, bellZ)
  const color = [red, jade, '#465194'][i]
  tube(p, ink, 0, 0.25, 0, 0.44, 0.53, 0.51, 8)
  tube(p, bark, 0, 1.52, 0, 0.083, 0.134, 2.61)
  box(p, gold, 0, 2.91, 0, 1.56, 0.11, 0.18)
  tube(p, gold, 0, 2.14, 0.35, 0.26, 0.57, 0.68, 12)
  tube(p, ink, 0, 1.8, 0.35, 0.58, 0.59, 0.086, 12)
  ball(p, gold, 0, 1.65, 0.35, 0.14)
  box(p, color, 0, 1.17, 0.36, 0.42, 0.76, 0.07)
  bake(p)
  sign(p, names[i], 0, 1.14, 0.414, 1.12, 0.69, cream, color)
  const light = mesh(p, new T.TorusGeometry(0.87, 0.103, 6, 32), shine('#fff261'), 0, 2.16, 0.47)
  const ring = halo(p, 0, 0, 1.64, '#ffd76b')
  return { light, ring }
}
export class JinganView {
  private sun: T.DirectionalLight
  private feline: ReturnType<typeof tabby>
  private signals: T.Mesh[]
  private vehicles: T.Group[]
  private markers: T.Mesh[]
  private bells: ReturnType<typeof chime>[]
  private target: T.Mesh
  private falling: T.Group
  private drift: T.InstancedMesh
  private festival: T.InstancedMesh
  private prev = 0
  private bright = shine('#52ff82')
  private stop = shine('#ff4330')
  private off = new T.MeshStandardMaterial({ color: '#303033' })
  constructor(s: T.Scene) {
    s.fog = new T.Fog('#badff8', 42, 141)
    s.add(new T.HemisphereLight('#fff9eb', '#ffcf9d', 1.81))
    this.sun = put(s, new T.DirectionalLight('#fff7d5', 2.1), 10, 30, 15)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.normalBias = 0.035
    this.sun.shadow.bias = -0.00016
    Object.assign(this.sun.shadow.camera, {
      left: -25,
      right: 25,
      top: 25,
      bottom: -25,
      near: 0.1,
      far: 88,
    })
    s.add(this.sun.target)
    jingHorizon(s)
    const p = group(s),
      l = group(s)
    temple(s, p, l)
    garden(s, p, l)
    neighborhood(s, p, l)
    this.signals = street(s, p)
    bake(p)
    l.name = 'illumination'
    bake(l, false)
    this.vehicles = boulevard.map((v, i) => {
      const a = car(s, v.bus, i)
      a.rotation.y = v.dir === 1 ? 0 : Math.PI
      return loose(a, i)
    })
    this.feline = tabby(s)
    this.bells = chimes.map((x, i) => chime(s, x, i))
    this.markers = [autumn, tea, threshold].map(({ x, z }) => halo(s, x, z, 2.55, '#ffc537'))
    this.falling = leaf(s)
    this.target = halo(s, 0, autumn.z, 1.46, '#ffb400')
    this.drift = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), 133)
    this.festival = new T.InstancedMesh(
      paperLantern(),
      new T.MeshBasicMaterial({ vertexColors: true }),
      88,
    )
    for (const layer of [this.drift, this.festival]) {
      layer.frustumCulled = false
      for (let i = 0; i < layer.count; i++)
        layer.setColorAt(
          i,
          new T.Color(
            (layer === this.drift ? autumnColors : ['#ffdc61', '#ff6944', '#ffaf33', '#fff8b0'])[
              i % (layer === this.drift ? 5 : 4)
            ],
          ),
        )
      s.add(layer)
    }
  }
  update(g: Game, run: CityRun) {
    const t = g.time,
      p = g.pos,
      a = run.autumn,
      dt = Math.max(0, t - this.prev)
    this.prev = t
    this.sun.position.set(p.x + 9, 31, p.z + 15)
    this.sun.target.position.copy(p)
    const green = walkSignal(run.time, 0)
    this.signals.forEach(
      (m, i) => (m.material = green === (i % 2 === 1) ? (green ? this.bright : this.stop) : this.off),
    )
    this.vehicles.forEach((v, i) => {
      if (flying(g.scene, i)) return
      const entry = boulevard[i]
      v.position.set(carX(run.time, entry), 0, entry.z)
    })
    this.bells.forEach(({ ring, light }, i) => {
      const done = a.order.slice(0, a.strikes).includes(i)
      light.visible = a.current === i
      light.scale.setScalar(1 + 0.13 * Math.cos(a.flash * 8))
      ;(ring.material as T.MeshBasicMaterial).color.set(
        done ? '#54ffb8' : light.visible ? '#ffffc2' : '#ffbe2b',
      )
    })
    this.markers[0].visible = !a.leafTime
    this.markers[1].visible = !a.friend
    this.markers[2].visible = a.count === 3 && !a.posing
    this.falling.visible = this.target.visible = a.falling
    if (a.falling) {
      this.falling.position.set(a.leafX + 0.3 * Math.sin(t * 5), a.leafY, autumn.z)
      this.falling.rotation.z = 0.51 * Math.sin(t * 5)
      this.target.position.x = a.leafX
    }
    const { cat, tail, paws, eyes } = this.feline
    let moving = false
    const sleep = !a.friend || g.dead
    if (!a.friend) {
      cat.position.set(tea.x + 1.15, 0.048, tea.z)
      cat.rotation.y = -0.39
    } else {
      const dest = new T.Vector3(p.x + 1.48, 0, p.z + (a.posing ? 0 : 0.29))
      const gap = cat.position.distanceTo(dest)
      if (gap > 7 || a.posing) cat.position.copy(dest)
      else cat.position.lerp(dest, 1 - Math.exp(-dt * 5))
      moving = gap > 0.32 && !sleep && !a.posing
      cat.rotation.y = a.posing
        ? 0
        : moving
          ? Math.atan2(dest.x - cat.position.x, dest.z - cat.position.z)
          : Math.atan2(p.x - cat.position.x, p.z - cat.position.z)
      cat.position.y = gap > 0.3 && !a.posing && !sleep ? 0.076 * Math.abs(Math.sin(14 * t)) : 0
    }
    cat.scale.set(0.86, sleep ? 0.57 + 0.029 * Math.sin(3 * t) : 0.86, 0.86)
    eyes.forEach((eye) => (eye.scale.y = (sleep && g.dead) || t % 4.75 < 0.16 ? 0.16 : 1))
    paws.forEach((leg, i) => {
      leg.rotation.x = moving ? 0.63 * Math.sin(14 * t) * (i === 0 || i === 3 ? 1 : -1) : 0
      const wave = a.posing && i === 2
      leg.rotation.z = wave ? 2.14 + 0.28 * Math.cos(t * 7) : 0
      leg.scale.y = wave ? 1.92 : 1
    })
    tail.rotation.z = 0.34 * Math.sin(3 * t) + (sleep ? 1.3 : 0)
    const mat = new T.Matrix4()
    for (let j = 0; j < this.drift.count; j++) {
      const x = ((j * 37) % 51) - 25 + Math.sin(j + t * 0.94) * 1.3,
        y = 7 - ((t * (0.75 + (j % 5) * 0.09) + j * 1.71) % 7)
      mat
        .makeRotationZ(t * 2 + j)
        .scale(new T.Vector3(0.11, 0.052, 0.09))
        .setPosition(x, y, 15 + ((j * 13) % 22) + Math.cos(t + j))
      this.drift.setMatrixAt(j, mat)
    }
    this.drift.instanceMatrix.needsUpdate = true
    this.festival.visible = a.parade > 0
    if (a.parade) {
      const age = 7 - a.parade
      for (let j = 0; j < this.festival.count; j++) {
        const u = age - (j % 9) * 0.23
        const r = Math.min(1, Math.max(0, u * 2), a.parade * 1.2)
        const x = (j % 2 ? 1 : -1) * (3.6 + ((j * 17) % 19) + Math.sin(t + j) * 1.9)
        this.festival.setMatrixAt(
          j,
          mat
            .makeScale(r, r, r)
            .setPosition(
              x,
              3.2 + u * (2.82 + (j % 5) * 0.69),
              j % 3 === 0 ? -0.1 : -5 - ((j * 19) % 17),
            ),
        )
      }
      this.festival.instanceMatrix.needsUpdate = true
    }
    if (a.leafTime) {
      g.camera.position.set(autumn.x, g.camera.aspect < 0.9 ? 13 : 5.8, autumn.z + 9)
      g.camera.lookAt(autumn.x, 1.95, autumn.z)
    } else if (a.order.length && Math.abs(p.z - bellZ) < 6.6) {
      const narrow = g.camera.aspect < 1.15
      g.camera.position.set(narrow ? 0 : p.x * 0.22, narrow ? 20 : 6.1, bellZ + 8.2)
      g.camera.lookAt(narrow ? 0 : p.x * 0.16, 1.21, bellZ + 1.67)
    } else if (a.posing) {
      g.camera.position.set(0, 5.45, 20.5)
      g.camera.lookAt(0, 6.24, -1)
    } else if (g.dead && Math.hypot(p.x - tea.x, p.z - tea.z) < 3.5) {
      const x = (p.x + cat.position.x) / 2,
        z = (p.z + cat.position.z) / 2
      g.camera.position.set(x, 2.31, z + 4.84)
      g.camera.lookAt(x, 0.56, z)
    } else if (p.z > 15 && Math.abs(p.x) < 10 && g.input.pitch < 0.22) {
      const smooth = T.MathUtils.smoothstep
      const lift =
        smooth(p.z, 15, 29) *
        (1 - smooth(p.z, 31, 34)) *
        (1 - smooth(Math.abs(p.x), 3, 10)) *
        smooth(Math.cos(g.input.yaw), 0.82, 0.98) *
        (1 - smooth(g.input.pitch, 0.08, 0.22))
      g.camera.position.y += lift * 0.54
      g.camera.lookAt(
        g.aim.x,
        g.aim.y +
          (g.camera.aspect < 1 ? 0.22 : 0.53) * Math.min(1, g.aim.distanceTo(g.camera.position) / 4.5) +
          lift * 0.51,
        g.aim.z,
      )
    }
  }
}
