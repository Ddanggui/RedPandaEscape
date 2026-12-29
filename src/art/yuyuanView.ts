import * as T from 'three'
import type { Game } from '../game/game'
import { random } from '../game/rules'
import { basket, shore, court, fish, bends, lake, onBridge, rails, type Yuyuan } from '../game/yuyuan'
import { loose } from '../game/impacts'
import { ball, box, group, mesh, rod, sign, tube, bake, put, type Parent } from './shapes'
import { architecture } from './yuArchitecture'
import { Beds, paving } from './gardens'
import { jingHorizon } from './skyline'
import { station } from './shanghai'
import { lantern } from './temple'
const gold = '#ffbc32',
  ink = '#354453',
  ivory = '#ffefc7',
  cinnabar = '#bd3523',
  wood = '#793d28'
function ring(s: Parent, [x, z]: number[], r: number) {
  const a = mesh(
    s,
    new T.RingGeometry(r - 0.13, r, 48),
    new T.MeshBasicMaterial({ color: gold }),
    x,
    0.094,
    z,
  )
  a.rotation.x = -Math.PI / 2
  return a
}
function pond(p: Parent, l: Parent) {
  const rand = random(1229)
  box(p, '#379e9a', lake.x, -0.089, lake.z, lake.w, 0.226, lake.d)
  // Tile the union of the spans once, then add balusters only at its exposed edges.
  for (let x = -20; x < 16; x++)
    for (let z = -17; z < 15; z++) {
      const a = x + 0.5,
        b = z + 0.5
      if (!onBridge(a, b)) continue
      box(p, ['#ead5bd', '#e7d3bc', '#d8c6b8'][Math.floor(rand() * 3)], a, -0.062, b, 0.99, 0.201, 0.99)
    }
  for (const { x: u, z: v, w, d } of rails) {
    for (const y of [0.24, 0.76]) box(p, '#d9bda9', u, y, v, w, 0.118, d)
    box(p, '#b69888', u, 0.42, v, 0.14, 0.84, 0.14)
    box(p, ivory, u, 0.85, v, 0.23, 0.095, 0.23)
  }
  for (let i = 0; i < 420; i++) {
    const x = rand() * 35 - 19.5,
      z = rand() * 31 - 16.5
    if (onBridge(x, z)) continue
    box(
      p,
      x > -0.25 && x < 13 && z < 13 ? '#2e827b' : i % 4 === 0 ? '#91ddd0' : '#59b9ac',
      x,
      0.028 + rand() * 0.003,
      z,
      0.45 + rand() * 1.61,
      0.003,
      0.065 + rand() * 0.18,
    )
  }
  for (let j = 0; j < 115; j++) {
    const x = rand() * 34 - 19,
      z = rand() * 30 - 16
    if (onBridge(x, z)) continue
    box(p, '#77d4bf', x, 0.031, z, 0.24 + rand(), 0.009, 0.052)
    if (j % 6) continue
    for (let k = 0; k < 4; k++)
      tube(
        p,
        k % 2 ? '#83b747' : '#5b9438',
        x + 0.49 * Math.cos(k * 1.6),
        0.059,
        z + 0.54 * Math.sin(k * 1.6),
        0.37,
        0.36,
        0.04,
        8,
      )
    for (let k = 0; k < 6; k++)
      ball(
        p,
        k % 2 ? '#ff9cb2' : '#ffd1da',
        x + 0.13 * Math.cos(k),
        0.24,
        z + 0.13 * Math.sin(k),
        0.119,
        0.21,
        0.11,
        0,
      )
  }
  const boat = group(p, 6, 0, 10.36)
  boat.rotation.y = 0.11
  box(boat, wood, 0, 0.23, 0, 4.9, 0.37, 1.48)
  for (const k of [-1, 1]) box(boat, ink, k * 2.44, 0.42, 0, 1, 0.29, 1.44).rotation.z = k * 0.41
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.35
    box(
      boat,
      j % 2 ? ink : '#455570',
      0,
      0.56 + Math.cos(a) * 0.73,
      Math.sin(a) * 0.73,
      2.52,
      0.13,
      0.29,
    ).rotation.x = a
  }
  lantern(p, l, 7.72, 1.09, 10.14, 0.61)
  for (let j = 0; j < 98; j++) {
    const x = rand() * 12,
      z = 7.7 + rand() * 6.4
    box(l, j % 4 ? '#d87525' : '#ffc459', x, 0.037, z, 0.23 + rand() * 0.64, 0.015, 0.063)
  }
}
function garden(s: Parent, p: Parent, l: Parent) {
  const beds = new Beds(),
    rand = random(1958)
  paving(s, 0, 0, 122, 106, 0, 'stone')
  paving(s, -10, 33, 24, 31, 0.004, 'clay')
  paving(s, 22, 30, 10, 42, 0.007, 'sand')
  for (const k of [-1, 1]) {
    box(p, ivory, 0, 1.45, k * 52, 121, 2.91, 0.8)
    box(p, tile, 0, 3, k * 52, 121, 0.26, 1.17)
    box(p, ivory, k * 60, 1.45, 0, 0.8, 2.91, 104)
    box(p, tile, k * 60, 3, 0, 1.17, 0.26, 104)
  }
  for (const [x, z, w, d] of [
    [24, -34, 6, 4],
    [47, 5, 3, 3],
    [-9, -27, 4, 2],
    [21, -9, 2, 3],
    [-18, -7, 1.4, 2],
  ]) {
    for (let i = 0; i < 24; i++) {
      const r = 1 - i / 32
      const stone = ball(
        p,
        ['#9b9789', '#757a71', '#b1b3a4'][i % 3],
        x + (rand() - 0.5) * w * r,
        i * 0.205,
        z + (rand() - 0.5) * d * r,
        0.56 + rand() * 0.69,
        0.91,
        0.7,
        0,
      )
      stone.rotation.set(i * 0.22, i, 0.2)
    }
    beds.hedge(x, z + 1.52, w + 1, 1.26, 0.8)
    beds.flowers(x, z + 2, w, 0.7, 2, 26, 0.62)
  }
  for (const [x, z] of [
    [-20, -5],
    [-5, -17],
    [16, 12],
    [20, -17],
    [43, -32],
    [36, 8],
    [-19, 39],
    [-19, -20],
  ]) {
    const a = group(p, x, 0, z)
    beds.hedge(x, z, 2.8, 2, 0.6)
    beds.flowers(x, z + 0.73, 3, 0.92, 3, 28, 0.54)
    rod(a, wood, [0, 0, 0], [0.8, 5, 0], 0.41, 0.18)
    for (let i = 0; i < 10; i++) {
      const u = 2.35 * Math.cos(i * 2.4),
        v = 2.35 * Math.sin(i * 2.4),
        h = 5 + rand() * 2.3
      rod(a, wood, [0.6, 3, 0], [u, h, v], 0.13, 0.047, 5)
      ball(a, i % 2 ? '#70ac46' : '#9aca49', u, h, v, 1.93, 0.94, 1.49, 0)
      for (let j = -3; j <= 3; j++) {
        const dx = u + j * 0.42,
          dz = v + Math.cos(j * 7)
        rod(
          a,
          j % 2 ? '#9cc84e' : '#72ad38',
          [dx, h, dz],
          [dx + 0.19, h - 1.67 - rand() * 2.5, dz],
          0.11,
          0.013,
          4,
        )
      }
    }
  }
  for (let i = 0; i < 95; i++) {
    const k = i % 2 ? 1 : -1,
      x = i < 48 ? (rand() - 0.5) * 122 : k * (57 + rand() * 6),
      z = i < 48 ? k * (50 + rand() * 6) : rand() * 98 - 49
    const h = 5 + rand() * 9
    tube(p, wood, x, h * 0.32, z, 0.12, 0.33, h * 0.64, 6)
    beds.canopy(x, z, h)
  }
  for (const [x, z, w] of [
    [0, -21, 9],
    [-10, -22, 7],
    [37, 13, 11],
    [45, 19, 8],
    [5, 44, 10],
    [-31, 46, 9],
    [-41, -34, 9],
    [37, -36, 10],
  ]) {
    beds.hedge(x, z, w, 1.8, 0.83)
    beds.flowers(x, z + 0.84, w, 0.89, 2, 32, 0.74)
  }
  beds.finish(s)
  // Festoon strings across the shopping lanes.
  for (const [x, z, w, y] of [
    [-41, 4, 13, 6],
    [-41, 23, 13, 6],
    [-41, -16, 13, 6],
    [-10, 31, 32, 7],
    [23, 24, 14, 6],
    [-2, 23, 46, 9.35],
  ]) {
    for (let j = 0; j <= w; j += 2) {
      const h = (n: number) => y - 1.9 * Math.sin((n / w) * Math.PI)
      if (j + 2 <= w) rod(p, wood, [x + j - w / 2, h(j), z], [x + j + 2 - w / 2, h(j + 2), z], 0.024)
      if (j % 4) lantern(p, l, x + j - w / 2, h(j) - 0.49, z, 1.08)
      else {
        rod(p, gold, [x + j - w / 2, h(j), z], [x + j - w / 2, h(j) - 1, z], 0.027)
        box(p, cinnabar, x + j - w / 2, h(j) - 0.69, z, 0.66, 0.66, 0.09).rotation.z = 0.785
        box(l, gold, x + j - w / 2, h(j) - 0.69, z, 0.35, 0.35, 0.12).rotation.z = 0.785
      }
    }
  }
  // Lotus beds at the near edge frame the view across the lake.
  for (const x of [-10, -9, 9, 10, 11, 12, 13]) {
    const z = 14.25 + rand() * 0.46
    for (let i = 0; i < 6; i++) {
      const dx = x + 0.39 * Math.cos(i),
        dz = z + 0.36 * Math.sin(i)
      tube(p, i % 2 ? '#539047' : '#85bb48', dx, 0.106, dz, 0.26, 0.24, 0.074, 9)
      ball(
        p,
        i % 2 ? '#ff82a4' : '#ffbdcb',
        x + 0.145 * Math.cos(i),
        0.39,
        z + 0.15 * Math.sin(i),
        0.14,
        0.24,
        0.133,
        1,
      ).rotation.z = Math.cos(i) * 0.67
    }
  }
  for (const [x, z] of [
    [-19, 19],
    [12, 17],
    [-24, -12],
    [-23, 33],
    [25, 17],
    [23, -14],
    [-43, 16],
    [-43, -2],
    [29, 37],
    [44, -23],
    [17, 43],
    [8, -27],
  ]) {
    const a = group(s, x, 0, z)
    tube(a, ink, 0, 1.31, 0, 0.089, 0.14, 2.64)
    box(a, ink, 0, 2.8, 0, 1.1, 0.14, 1.1)
    box(a, '#ffbc53', 0, 2.35, 0, 0.75, 0.86, 0.75)
    box(a, ink, 0, 1.91, 0, 0.9, 0.13, 0.9)
    loose(bake(a))
  }
  for (const [label, x, z] of [
    ['九 曲 桥', -13.44, 16.33],
    ['南翔小笼', -24, 17],
    ['投　壶', -16, 32],
    ['玉玲珑', 44, 7],
    ['福佑路', -44, -28],
    ['方浜中路', 33, 45],
    ['文昌路', 20, 28],
  ] as const) {
    box(p, wood, x, 0.8, z, 0.13, 1.6, 0.13)
    sign(s, label, x, 1.61, z + 0.09, 2.44, 0.66, ivory, '#3e5246')
  }
}
const tile = '#374352'
function carp(s: Parent) {
  const q = group(s)
  ball(q, '#ff5e28', 0, 0, 0, 0.91, 0.59, 0.47, 1)
  ball(q, '#ffb12b', 0, -0.18, 0, 0.83, 0.43, 0.46, 1)
  for (const k of [-1, 1]) {
    ball(q, ivory, 0.57, 0.117, k * 0.34, 0.18, 0.18, 0.11, 1)
    ball(q, ink, 0.61, 0.118, k * 0.414, 0.114, 0.114, 0.074, 1)
    ball(q, '#ff3a12', -0.93, k * 0.22, 0, 0.52, 0.21, 0.1, 1).rotation.z = -k * 0.63
    ball(q, '#ff5219', -0.12, -0.12, k * 0.47, 0.33, 0.17, 0.092, 1).rotation.z = 0.42
  }
  for (let i = -2; i <= 1; i++)
    mesh(q, new T.TorusGeometry(0.52 - i * i * 0.036, 0.026, 4, 14), ivory, 0.24 * i, 0, 0).rotation.y =
      Math.PI / 2
  bake(q, false)
  return q
}
export class YuyuanView {
  private sun: T.DirectionalLight
  private markers: T.Mesh[]
  private target: T.Mesh
  private tray: T.Group
  private steam: T.Mesh[]
  private lights: T.Group[]
  private show: T.Group[]
  private koi: T.Group[]
  private needle: T.Group
  private dart: T.Group
  private meter: T.Group
  constructor(s: T.Scene) {
    s.fog = new T.Fog('#badff8', 40, 142)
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
    station(s, -49, -30, '豫园站')
    architecture(s, p, l)
    pond(p, l)
    garden(s, p, l)
    const jar = group(p, court[0], 0, court[1] - 6)
    ball(jar, '#137a70', 0, 0.53, 0, 0.71, 0.56, 0.71, 1)
    tube(jar, '#216056', 0, 1.11, 0, 0.32, 0.37, 0.83)
    tube(jar, gold, 0, 1.58, 0, 0.55, 0.33, 0.14)
    tube(jar, ink, 0, 1.66, 0, 0.48, 0.48, 0.03)
    for (const k of [-1, 1]) mesh(jar, new T.TorusGeometry(0.17, 0.062, 5, 12), gold, 0.41 * k, 1.11, 0)
    bake(p)
    l.name = 'illumination'
    bake(l, false)
    this.markers = [basket, court, shore, ...fish].map((pt) => ring(s, pt, 2.01))
    this.target = ring(s, [0, 0], 1.48)
    this.tray = group(s)
    tube(this.tray, '#e29a4d', 0, 0, 0, 0.55, 0.55, 0.33)
    for (const k of [-1, 1]) tube(this.tray, '#ffe284', 0, k * 0.14, 0, 0.57, 0.57, 0.052)
    for (let j = 0; j < 6; j++)
      ball(
        this.tray,
        ivory,
        0.315 * Math.cos(j * 1.048),
        0.17,
        0.315 * Math.sin(j * 1.048),
        0.172,
        0.17,
        0.172,
        1,
      )
    bake(this.tray)
    const mist = new T.MeshBasicMaterial({ transparent: true, opacity: 0.36, depthWrite: false })
    this.steam = Array.from({ length: 5 }, () =>
      mesh(this.tray, new T.IcosahedronGeometry(0.105, 1), mist, 0, 0, 0),
    )
    this.meter = group(s, court[0], 2.71, court[1] - 6)
    box(this.meter, ink, 0, 0, 0, 4.43, 0.32, 0.18)
    box(this.meter, gold, 0, 0, 0.122, 1.12, 0.48, 0.087)
    this.needle = group(this.meter)
    box(this.needle, ivory, 0, 0, 0.23, 0.121, 0.73, 0.15)
    this.dart = group(s)
    tube(this.dart, wood, 0, 0, 0, 0.057, 0.057, 1.37)
    tube(this.dart, cinnabar, 0, 0.56, 0, 0.127, 0.093, 0.38)
    this.lights = fish.map(() => carp(s))
    this.show = fish.map(() => {
      const a = carp(s)
      ;(a.children[0] as T.Mesh).material = new T.MeshBasicMaterial({ vertexColors: true })
      return a
    })
    this.koi = Array.from({ length: 9 }, () => {
      const a = carp(s)
      a.scale.set(0.49, 0.19, 0.45)
      return a
    })
  }
  update(g: Game, a: Yuyuan) {
    const t = g.time,
      p = g.pos
    this.sun.position.set(p.x + 9, 31, p.z + 15)
    this.sun.target.position.copy(p)
    this.markers.forEach(
      (m, i) =>
        (m.visible =
          !a.parade &&
          !a.delivery &&
          (i < 2 || (i === 2 && a.count === 3) || (i >= 3 && !a.lit.has(i - 3)))),
    )
    this.target.visible = this.tray.visible = !!a.delivery
    if (a.delivery) {
      const [x, z] = bends[a.step]
      this.target.position.set(x, 0.105, z)
      this.target.scale.setScalar(1 + 0.08 * Math.sin(t * 6))
      this.tray.position.set(p.x, p.y + 1.18, p.z)
      this.steam.forEach((v, i) => {
        const f = (t * 1.04 + i * 0.2) % 1
        v.position.set(0.24 * Math.sin(i * 7 + f), 0.31 + 0.77 * f, 0.16 * Math.cos(i * 9))
        v.scale.setScalar(1 - f * f)
      })
    }
    this.meter.visible = a.playing
    this.needle.position.x = a.offset
    this.dart.visible = !!a.flight
    if (a.flight) {
      const u = 1 - a.flight / 0.52
      this.dart.position.set(
        T.MathUtils.lerp(p.x, court[0] + a.aim, u),
        1.51 + 9 * u * (1 - u),
        T.MathUtils.lerp(p.z, court[1] - 6, u),
      )
      this.dart.rotation.x = Math.atan2(6, 18 * u - 9)
    }
    this.lights.forEach((q, i) => {
      q.position.set(fish[i][0], 1.76 + 0.22 * Math.sin(t * 2 + i), fish[i][1])
      q.rotation.y = 0.6 * Math.sin(t + i)
      ;(q.children[0] as T.Mesh).material = a.lit.has(i)
        ? (this.show[i].children[0] as T.Mesh).material
        : unlit
    })
    // Widen the shot for the procession, then return the controls smoothly.
    if (a.parade) {
      const blend = T.MathUtils.smoothstep(Math.min(10 - a.parade, a.parade), 0, 0.83)
      const cam = g.camera
      cam.position.lerp(new T.Vector3(0, 2.95, cam.aspect < 1 ? 32 : 29), blend)
      const target = new T.Vector3(0, 0, -1)
        .applyQuaternion(cam.quaternion)
        .multiplyScalar(16)
        .add(cam.position)
      cam.lookAt(target.lerp(new T.Vector3(0, 3.7, 7), blend))
    }
    this.show.forEach((q, i) => {
      q.visible = !!a.parade
      const u = (10 - a.parade) * 0.79 - i * 0.53 - 1.36
      q.position.set(12 * Math.sin(u), 7.71 + 1.47 * Math.sin(3 * u) + i * 0.73, 8 + 4.4 * Math.cos(u))
      q.rotation.y = u
      q.rotation.z = 0.34 * Math.cos(3 * u)
      q.scale.setScalar(1.76 - i * 0.19)
    })
    this.koi.forEach((q, i) => {
      const u = t * 0.6 + i * 2.38
      q.position.set((i % 2 ? 3 : -3.52) + 4.11 * Math.sin(u), 0.07, 12.35 + 1.87 * Math.cos(u))
      q.rotation.y = u
    })
  }
}
const unlit = new T.MeshStandardMaterial({ color: '#897b74', vertexColors: true })
