import * as T from 'three'
import { group, box, ball, tube, rod, mesh, bake, put, sign, type Parent } from './shapes'
import { Resort } from './resort'
import { tree } from './park'
import { station } from './shanghai'
import { loose } from '../game/impacts'
import { arches, fairStops, lanterns, rail, type Festival } from '../game/fair'
import type { Game } from '../game/game'
const gold = '#ffb927',
  ivory = '#fff1cd',
  aqua = '#148b96',
  coral = '#ef6860',
  navy = '#273764'
const candy = [coral, aqua, '#ab63c9', '#f49528', '#408ae7']
const tau = 2 * Math.PI
function star(p: Parent, x: number, y: number, z: number, r: number, c: string) {
  const geo = new T.BufferGeometry()
  const vertices: number[] = []
  const point = (i: number, d: number) => {
    const a = (i * tau) / 10,
      l = r * (i % 2 ? 0.46 : 1)
    return [Math.sin(a) * l, Math.cos(a) * l, d]
  }
  // A raised centre catches the light on alternate facets.
  for (let i = 0; i < 10; i++) {
    const a = point(i, 0),
      b = point(i + 1, 0),
      d = point(i, r * 0.18),
      e = point(i + 1, r * 0.18)
    vertices.push(
      0,
      0,
      r * 0.39,
      ...e,
      ...d,
      0,
      0,
      -r * 0.21,
      ...a,
      ...b,
      ...a,
      ...d,
      ...b,
      ...b,
      ...d,
      ...e,
    )
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.computeVertexNormals()
  return mesh(p, geo, c, x, y, z)
}
function castle(p: Parent) {
  const body = group(p, 0, 0, -25)
  box(body, '#ffa689', 0, 4, 0, 18, 8, 11)
  for (const y of [0.6, 5.6, 7.9]) box(body, ivory, 0, y, 0, 18.6, 0.42, 11.6)
  for (let i = -8; i <= 8; i++) box(body, ivory, i, 8.5, 5.51, 0.55, 1, 0.62)
  for (const k of [-1, 1]) {
    for (const x of [4, 6]) {
      box(body, ivory, x * k, 3, 5.61, 1.2, 3.6, 0.3)
      box(body, navy, x * k, 3.1, 5.8, 0.76, 3, 0.14)
      ball(body, navy, x * k, 4.55, 5.8, 0.38, 0.52, 0.11)
      box(body, gold, x * k, 3.3, 5.95, 0.1, 3.12, 0.09)
    }
    box(body, coral, k * 2.86, 5.1, 5.94, 1, 4.8, 0.12)
    star(body, k * 2.86, 5.72, 6.04, 0.48, gold)
  }
  for (const [x, z, r, h] of [
    [0, 0, 3.2, 17],
    [-5, 0, 2.3, 13],
    [5, 0, 2.3, 13],
    [-8, 4, 1.94, 9],
    [8, 4, 1.94, 9],
    [-3, 4, 1.12, 10],
    [3, 4, 1.12, 10],
  ]) {
    tube(body, '#ffb9a4', x, h / 2, z, r, r * 1.06, h, 16)
    for (const y of [h * 0.65, h - 0.86, h]) tube(body, ivory, x, y, z, r + 0.18, r + 0.12, 0.41, 16)
    for (let j = 0; j < 8; j++) {
      const a = group(body, x, h - 2.46, z)
      a.rotation.y = (j * Math.PI) / 4
      box(a, navy, 0, 0, r, 0.47, 1.65, 0.11)
      ball(a, navy, 0, 0.79, r, 0.24, 0.34, 0.09, 1)
      box(a, gold, 0, 0, r + 0.08, 0.07, 1.48, 0.1)
    }
    tube(body, navy, x, h + 0.25, z, r * 1.18, r * 1.29, 0.5, 16)
    tube(body, aqua, x, h + r * 1.32, z, 0.08, r * 1.25, r * 2.56, 16)
    for (let l = 0; l < 4; l++) {
      const q = r * (1 - l * 0.22)
      tube(body, l ? '#59c4c3' : gold, x, h + 0.5 + r * l * 0.54, z, q * 1.2, q * 1.3, 0.2, 16)
    }
    const tip = h + r * 2.65
    ball(body, gold, x, tip, z, 0.33)
    tube(body, gold, x, tip + 0.86, z, 0.047, 0.079, 1.8)
    box(body, coral, x + 0.6, tip + 1.24, z, 1.25, 0.67, 0.088)
  }
  // Clock, fanlight and brass doors
  for (const [r, z, c] of [
    [2.42, 5.73, gold],
    [2.13, 5.92, navy],
    [1.92, 6.02, ivory],
  ] as const)
    tube(body, c, 0, 9, z, r, r, 0.25, 48).rotation.x = Math.PI / 2
  for (let j = 0; j < 12; j++) {
    const a = group(body, 0, 9, 6.2)
    a.rotation.z = (tau * j) / 12
    box(a, navy, 0, 1.62, 0, 0.11, 0.31, 0.08)
  }
  box(body, navy, 0, 2.2, 5.72, 4.34, 4.5, 0.28)
  ball(body, navy, 0, 4.4, 5.76, 2.17, 2.2, 0.24)
  for (let j = -4; j <= 4; j++) box(body, '#9c4457', j * 0.45, 2.2, 5.94, 0.42, 4.4, 0.11)
  for (let j = 0; j < 17; j++) {
    const a = ((j - 8) * Math.PI) / 17
    box(
      body,
      j % 2 ? ivory : '#ffd094',
      Math.sin(a) * 2.23,
      4.32 + 2.23 * Math.cos(a),
      6.08,
      0.43,
      0.4,
      0.44,
    ).rotation.z = -a
  }
  for (const k of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      box(body, j % 2 ? ivory : '#ffd094', k * 2.21, 0.27 + j * 0.54, 6.07, 0.38, 0.512, 0.45)
    for (const y of [0.58, 3.48]) {
      box(body, navy, 1.24 * k, y, 6.04, 1.57, 0.17, 0.1)
      for (let j = 0; j < 3; j++) ball(body, gold, k * (0.61 + 0.56 * j), y, 6.11, 0.068, 0.068, 0.05, 1)
    }
    box(body, gold, 0.094 * k, 2.17, 6.05, 0.066, 4.33, 0.09)
    mesh(body, new T.TorusGeometry(0.21, 0.046, 6, 16), gold, 0.43 * k, 1.69, 6.21)
    ball(body, gold, 0.43 * k, 1.91, 6.12, 0.114)
    for (const x of [4, 6]) {
      box(body, ivory, k * x, 1.33, 5.96, 1.61, 0.18, 0.68)
      for (let j = 0; j < 7; j++) {
        ball(body, '#357943', k * x - 0.63 + 0.21 * j, 1.54, 6.09, 0.25, 0.17, 0.22, 0)
        ball(body, j % 2 ? '#ff648a' : gold, k * x - 0.63 + 0.21 * j, 1.72, 6.14, 0.14, 0.13, 0.13, 1)
      }
    }
  }
  star(body, 0, 5.15, 6.15, 0.89, gold)
  star(body, 0, 18, 4, 1.75, gold)
}
function shop(s: Parent, p: Parent, x: number, z: number, i: number) {
  const b = group(p, x, 0, z)
  b.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2
  const c = candy[i]
  for (const side of [-1, 1]) {
    box(b, ivory, side * 3.44, 2.97, 0, 0.28, 6, 7.2)
    box(b, ivory, side * 2.37, 7.63, -1.5, 0.89, 2.1, 0.88)
    box(b, c, side * 2.37, 8.69, -1.5, 1.09, 0.22, 1.04)
    box(b, '#a45241', side * 2.12, 0.71, 3.95, 1.95, 0.51, 0.52)
    for (let j = 0; j < 8; j++) {
      const px = side * 2.12 + j * 0.23 - 0.79
      ball(b, '#358254', px, 1.04, 4, 0.22, 0.26, 0.23, 0)
      ball(b, j % 2 ? gold : coral, px, 1.22, 4.13, 0.135, 0.14, 0.14, 1)
    }
    for (let j = 0; j < 4; j++) box(b, ivory, side * 3.35, 1 + j * 1.36, 3.58, 0.55, 0.28, 0.33)
  }
  box(b, '#ffd7a7', 0, 3, 0, 7, 6, 7)
  box(b, c, 0, 6.13, 0, 7.44, 0.51, 7.42)
  tube(b, c, 0, 7, 0, 2.7, 5.16, 1.73, 4).rotation.y = Math.PI / 4
  for (const j of [-1, 0, 1]) {
    box(b, ivory, j * 2.12, 1.77, 3.51, 1.9, 3.5, 0.22)
    box(b, navy, j * 2.12, 1.8, 3.65, 1.65, 3.21, 0.13)
    for (const y of [1, 2.7]) box(b, gold, j * 2.12, y, 3.74, 1.7, 0.07, 0.08)
    box(b, gold, j * 2.12, 1.81, 3.74, 0.07, 3.2, 0.08)
    box(b, ivory, j * 2.12, 5, 3.52, 1.8, 1.68, 0.17)
    box(b, aqua, j * 2.12, 5, 3.62, 1.4, 1.36, 0.09)
  }
  for (let j = -6; j <= 6; j++) {
    box(b, j % 2 ? ivory : c, j * 0.55, 3.53, 4.16, 0.55, 0.14, 1.53).rotation.x = 0.29
    ball(b, j % 2 ? ivory : c, j * 0.55, 3.26, 4.86, 0.276, 0.3, 0.12, 1)
  }
  sign(
    s,
    ['云朵奶糖', '星光邮局', '风车工坊', '橙子剧院'][i],
    x - Math.sign(x) * 3.96,
    5.1,
    z,
    4.66,
    1.13,
    ivory,
    navy,
  ).rotation.y = b.rotation.y
}
function grounds(s: T.Scene) {
  const p = group(s)
  box(p, '#88bf61', 0, -0.11, 0, 220, 0.21, 210)
  for (let i = -8; i <= 18; i++)
    for (const x of [-6, 6]) {
      box(p, coral, x, 0.02, i * 2, 1.36, 0.016, 1.36).rotation.y = Math.PI / 4
      box(p, ivory, x, 0.032, i * 2, 0.74, 0.012, 0.74).rotation.y = Math.PI / 4
    }
  for (const z of [-11, 5, 25]) {
    tube(p, coral, 0, 0.018, z, 4.57, 4.57, 0.024, 48)
    tube(p, ivory, 0, 0.033, z, 4.16, 4.16, 0.015, 48)
    const tile = star(p, 0, 0.051, z, 3.6, gold)
    tile.rotation.x = -Math.PI / 2
    tile.scale.z = 0.018
  }
  for (const k of [-1, 1]) {
    shop(s, p, k * 12, 19, k < 0 ? 0 : 1)
    shop(s, p, k * 12, 29, k < 0 ? 2 : 3)
    for (const z of [33, 26, 15, 9, -5, -14]) {
      const a = group(s, 7.3 * k, 0, z)
      tube(a, navy, 0, 1.8, 0, 0.084, 0.125, 3.6)
      tube(a, gold, 0, 0.41, 0, 0.19, 0.31, 0.82)
      ball(a, ivory, 0, 3.78, 0, 0.38, 0.53, 0.38)
      tube(a, navy, 0, 4.28, 0, 0.04, 0.47, 0.45)
      star(a, 0, 4.63, 0, 0.29, gold)
      loose(bake(a))
    }
    for (const z of [14, 24, 34]) {
      const a = group(s, 4.46 * k, 0, z)
      tube(a, aqua, 0, 0.4, 0, 0.56, 0.43, 0.8, 16)
      for (let j = 0; j < 5; j++) {
        const x = 0.34 * Math.cos(j * 2.5),
          d = 0.34 * Math.sin(j * 2.5)
        rod(a, ivory, [0, 0.6, 0], [x, 1.86 + j * 0.21, d], 0.021)
        ball(a, candy[j], x, 1.86 + j * 0.21, d, 0.29, 0.38, 0.29, 1)
      }
      loose(bake(a))
    }
  }
  for (const z of [18, 29]) {
    for (const k of [-1, 1]) {
      tube(p, navy, k * 8, 7.13, z, 0.078, 0.117, 3.62)
      ball(p, gold, k * 8, 8.98, z, 0.19)
      if (z === 29) rod(p, gold, [k * 3.66, 7.69, z], [k * 3.66, 6.54, z], 0.044)
    }
    for (let j = -10; j <= 10; j++) {
      const y = 7.42 + 0.012 * j * j
      rod(p, navy, [j * 0.78, y, z], [(j + 1) * 0.78, 7.42 + 0.012 * (j + 1) ** 2, z], 0.023)
      tube(p, candy[(j + 10) % 5], j * 0.78, y - 0.39, z, 0.39, 0.01, 0.78, 3).rotation.y = Math.PI / 2
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = 27 + Math.sin(i * 4) * 6,
      z = 13 + i * 1.33
    for (const k of [-1, 1]) {
      const plant = group(s, x * k, 0, z)
      tree(plant, 0, 0, 4 + Math.sin(i))
      loose(bake(plant))
    }
  }
  castle(p)
  bake(p)
  const exit = group(s, 0, 0, 35)
  exit.rotation.y = Math.PI
  station(exit, 0, 0, '迪滋尼站')
  sign(s, 'DIZNEY  ·  迪滋尼乐园', 0, 6.02, 29, 7.65, 1.48, ivory, navy)
}
const luminous = (color: string) => new T.MeshBasicMaterial({ color, side: T.DoubleSide })
export class FairView {
  sun: T.DirectionalLight
  train: T.Group[] = []
  cups: T.Group[] = []
  pins: T.Group[] = []
  lamps: T.Mesh[] = []
  sparks: T.Points[] = []
  hands: T.Group[] = []
  trim: T.Group
  resort: Resort
  constructor(s: T.Scene) {
    s.fog = new T.Fog('#a1dbff', 52, 155)
    s.add(new T.HemisphereLight('#fffaff', '#ffd6b1', 1.8))
    this.sun = put(s, new T.DirectionalLight('#fff5cf', 2.1), 10, 28, 13)
    s.add(this.sun.target)
    this.sun.castShadow = true
    Object.assign(this.sun.shadow.camera, {
      left: -28,
      right: 28,
      top: 28,
      bottom: -28,
      near: 0.1,
      far: 90,
    })
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.normalBias = 0.032
    grounds(s)
    this.resort = new Resort(s)
    for (let j = 0; j < 2; j++) {
      const a = group(s, 0, 9, -18.67)
      box(a, navy, 0, j ? 0.71 : 0.47, 0, 0.16, j ? 1.52 : 1, 0.09)
      this.hands.push(a)
    }
    const p = group(s)
    for (let j = 0; j < 150; j++) {
      const a = rail.getPointAt(j / 150),
        v = rail.getTangentAt(j / 150)
      const q = group(p, a.x, a.y, a.z)
      q.lookAt(a.clone().add(v))
      box(q, ivory, 0, -0.17, 0, 1.98, 0.13, 0.22)
      for (const k of [-1, 1]) box(q, coral, 0.79 * k, 0, 0, 0.18, 0.22, 1.46)
      if (j % 6 === 0) rod(p, aqua, [a.x, 0, a.z], [a.x, a.y - 0.14, a.z], 0.16)
    }
    for (const t of arches) {
      const a = rail.getPointAt(t)
      a.y += 1.32
      const ring = mesh(s, new T.TorusGeometry(2.62, 0.16, 10, 40), luminous('#ffcf35'), a.x, a.y, a.z)
      ring.lookAt(a.clone().add(rail.getTangentAt(t)))
      star(ring, 0, 2.62, 0, 0.64, gold)
    }
    for (let i = 0; i < 3; i++) {
      const a = group(s)
      box(a, candy[i], 0, 0.27, 0, 1.65, 0.48, 1.91, 0.15)
      for (const k of [-1, 1]) {
        box(a, candy[i], 0.74 * k, 0.58, 0, 0.17, 0.66, 1.9, 0.07)
        ball(a, gold, 0.72 * k, 0.62, 0.86, 0.14)
      }
      box(a, navy, 0, 0.6, -0.77, 1.5, 0.69, 0.23, 0.09)
      this.train.push(bake(a))
    }
    tube(p, aqua, 18, 0.22, -1, 5.56, 5.78, 0.45, 48)
    tube(p, ivory, 18, 0.48, -1, 5.46, 5.46, 0.09, 48)
    tube(p, coral, 18, 2, -1, 0.56, 0.72, 4, 18)
    tube(p, ivory, 18, 4.9, -1, 0.35, 5.86, 2.16, 32)
    for (let i = 0; i < 24; i++) {
      const a = group(p, 18, 0, -1)
      a.rotation.y = (i * tau) / 24
      ball(a, i % 2 ? aqua : coral, 0, 3.88, 5.66, 0.76, 0.43, 0.36, 1)
      rod(a, gold, [0, 5.95, 0.22], [0, 3.92, 5.78], 0.069)
    }
    star(p, 18, 6.5, -1, 1.16, gold)
    for (let i = 0; i < 5; i++) {
      const c = group(s)
      tube(c, candy[i], 0, 0.32, 0, 1.2, 0.78, 0.73, 24)
      tube(c, ivory, 0, 0.7, 0, 1.22, 1.2, 0.1, 24)
      tube(c, navy, 0, 0.76, 0, 1.04, 1.04, 0.025, 24)
      mesh(c, new T.TorusGeometry(0.44, 0.095, 8, 18), gold, 1.18, 0.44, 0)
      this.cups.push(bake(c))
    }
    bake(p)
    for (const [x, z] of lanterns) {
      const a = group(s, x, 0, z)
      tube(a, navy, 0, 0.35, 0, 0.3, 0.48, 0.7)
      tube(a, gold, 0, 0.77, 0, 0.48, 0.48, 0.17)
      const light = star(a, 0, 1.6, 0, 0.83, gold)
      light.material = luminous('#ffb126')
      this.lamps.push(light)
    }
    for (const [i, spot] of fairStops.entries()) {
      const a = group(s, spot.x, 0, spot.z)
      const r = mesh(a, new T.RingGeometry(2.55, 2.74, 48), luminous('#ffc039'), 0, 0.086, 0)
      r.rotation.x = -Math.PI / 2
      sign(a, spot.name, 0, 3.1, 0, 3.26, 0.84, ivory, i === 3 ? '#ab2938' : navy)
      this.pins.push(a)
    }
    const trim = group(s)
    for (const k of [-1, 1]) {
      for (const x of [4, 6]) box(trim, '#ffdf80', x * k, 3.26, -19.03, 0.74, 3.17, 0.12)
      for (const [x, z, h, r] of [
        [8, -21, 9, 1.94],
        [5, -25, 13, 2.3],
        [3, -21, 10, 1.12],
        [0, -25, 17, 3.2],
      ]) {
        for (let j = -1; j <= 1; j++) {
          const a = group(trim, k * x, h - 2.46, z)
          a.rotation.y = (j * Math.PI) / 4
          box(a, '#ffd876', 0, 0, r + 0.1, 0.38, 1.63, 0.12)
        }
        for (let j = 0; j < 22; j++) {
          const a = (j * Math.PI) / 11
          ball(
            trim,
            '#fff4a7',
            k * x + Math.sin(a) * (r * 1.27),
            h + 0.35,
            z + Math.cos(a) * (r * 1.27),
            0.113,
            0.113,
            0.113,
            0,
          )
        }
      }
    }
    bake(trim, false)
    ;(trim.children[0] as T.Mesh).material = new T.MeshBasicMaterial({ vertexColors: true })
    this.trim = trim
    // A paw-shaped burst and spherical shells, with a ballistic fall after ignition.
    for (let n = 0; n < 7; n++) {
      const xyz = []
      for (let j = 0; j < 220; j++) {
        const a = (tau * j) / 44,
          b = Math.sin(j * 137)
        if (!n) {
          const l = Math.floor(j / 44)
          xyz.push(
            l ? (l - 2.5) * 0.53 + 0.19 * Math.sin(a) : 0.74 * Math.sin(a),
            l ? 0.56 + 0.28 * Math.cos(a) - 0.17 * Math.abs(l - 2.5) : -0.34 + 0.54 * Math.cos(a),
            0,
          )
        } else xyz.push(Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b))
      }
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      const pts = new T.Points(
        geo,
        new T.PointsMaterial({ size: 0.43, transparent: true, depthWrite: false }),
      )
      s.add(pts)
      this.sparks.push(pts)
    }
  }
  update(g: Game, f: Festival) {
    const p = g.pos,
      t = g.time
    this.resort.update(t, g.roam.stories.night)
    this.sun.position.set(p.x + 9, 30, p.z + 13)
    this.sun.target.position.copy(p)
    this.trim.visible = g.roam.stories.night
    this.hands.forEach((a, i) => (a.rotation.z = (-tau * g.roam.stories.hour) / (i ? 1 : 12)))
    this.pins.forEach((a) => {
      a.rotation.y = g.input.yaw
      a.visible = !f.ride && !f.fireworks && !f.takingPhoto && a.position.distanceTo(p) > 3.7
    })
    this.lamps.forEach((l, i) => {
      l.rotation.y = t * 2
      // The centre lantern lifts out of the sightline for the fireworks.
      const lift = i === 2 ? Math.min(1, (10 - f.fireworks) * 1.8, f.fireworks * 1.8) : 0
      l.position.y = 1.68 + 0.14 * Math.sin(t * 2 + i) + lift * 20
      l.scale.setScalar(1 - lift)
      ;(l.material as T.MeshBasicMaterial).color.set(f.lit.has(i) ? '#60fff3' : '#ffb126')
    })
    this.train.forEach((a, i) => {
      const u = (f.lap + 1 - i * 0.017) % 1
      a.position.copy(rail.getPointAt(u))
      a.lookAt(a.position.clone().add(rail.getTangentAt(u)))
    })
    this.cups.forEach((c, i) => {
      const a = f.angle + (tau * i) / 5
      c.position.set(18 + 3.7 * Math.sin(a), 0.53, -1 + 3.7 * Math.cos(a))
      c.rotation.y = f.ride === 'cups' ? tau * f.turns : a * 2
    })
    this.sparks.forEach((m, i) => {
      const elapsed = 10 - f.fireworks - i * 0.36
      const u = elapsed % 2.7
      m.visible = !!f.fireworks && elapsed >= 0
      if (!m.visible) return
      m.position.set(
        i ? (i % 2 ? 1 : -1) * (10 + i * 1.4) : 0,
        (i ? 17 + (i % 3) * 5 : 32) - 1.7 * u * u,
        -26 - i,
      )
      m.scale.setScalar((i ? 6 : 5) * (1 - Math.exp(-u * 3)))
      const material = m.material as T.PointsMaterial
      material.opacity = Math.min(1, (2.7 - u) * 0.8, f.fireworks)
      material.color.set(['#ffda54', '#ff739f', '#6dfff5', '#cc9aff'][i % (1 + f.stars.size)])
    })
    const c = g.camera
    if (f.ride === 'coaster') {
      const v = rail.getTangentAt(f.lap % 1)
      c.position.copy(p).addScaledVector(v, -4.6)
      c.position.y += 2.32
      c.lookAt(p.clone().addScaledVector(v, 2))
    } else if (f.ride === 'cups') {
      c.position.set(18, 3.18, 9.4)
      c.lookAt(p.x * 0.42 + 18 * 0.58, 1.25, p.z * 0.42)
    } else if (f.takingPhoto) {
      const wheel = p.x < 0
      c.position.set(p.x, wheel ? 1.5 : 3.1, p.z + (wheel ? 10 : 7.9))
      c.lookAt(p.x, wheel ? 3.39 : 2.49, p.z)
    } else if (f.fireworks && Math.hypot(p.x, p.z + 12) < 5) {
      c.position.set(1.6, 4, 17.5)
      c.lookAt(0, 11.65, -22)
    }
  }
}
