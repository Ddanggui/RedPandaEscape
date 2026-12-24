import * as T from 'three'
import { group, box, tube, rod, sign, mesh, ball, bake, type Parent } from './shapes'
import { tree } from './park'
import { bundFront } from './river'
import { bridges, parkTrees, riverX as rx } from '../game/roam'
import type { Game } from '../game/game'
import { random } from '../game/rules'
const white = '#fff4d9',
  blue = '#1c5367',
  teal = '#187365',
  red = '#c63035',
  gold = '#ffb726'
function arch(s: Parent, x: number, z: number, label: string, yaw = 0) {
  const a = group(s, x, 0, z)
  a.rotation.y = yaw
  const p = group(a)
  for (const k of [-1, 1]) {
    box(p, '#9d7751', k * 3.91, 2.24, 0, 0.61, 4.5, 0.61)
    box(p, white, k * 3.91, 0.53, 0, 0.88, 1.06, 0.88)
    box(p, teal, k * 3.91, 4.54, 0, 0.98, 0.25, 0.98)
    ball(p, gold, k * 3.91, 4.89, 0, 0.24)
  }
  box(p, teal, 0, 4.21, 0, 8.96, 0.34, 0.46)
  box(p, teal, 0, 4.81, 0, 5.43, 1.41, 0.35)
  bake(p)
  for (const k of [-1, 1])
    sign(a, label, 0, 4.84, k * 0.19, 5.3, 1.27, white, teal).rotation.y = k === 1 ? 0 : Math.PI
}
function lawn(s: Parent) {
  const p = group(s)
  box(p, '#94c761', -5, -0.1, 70.52, 96, 0.19, 47.1)
  for (const x of [0, -31, 29]) box(p, '#f4d6a2', x, 0, 70.5, 5.7, 0.01, 47)
  for (const z of [57, 68, 83]) box(p, '#f8dfb0', -6, 0, z, 94, 0.012, 3.6)
  tube(p, '#d38966', 0, 0, 68, 8.8, 8.8, 0.027, 44)
  tube(p, '#f4e1bb', 0, 0, 68, 8.1, 8.1, 0.032, 44)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    box(p, '#e99556', Math.sin(a) * 6.9, 0.02, 68 + Math.cos(a) * 6.9, 0.21, 0.01, 2.1).rotation.y = a
  }
  for (const [x, z] of parkTrees) tree(p, x, z, 4.8 + Math.abs(Math.sin(x + z)) * 2.6)
  for (const [x, z] of [
    [-13, 73],
    [22, 72],
  ]) {
    const hall = group(p, x, 0, z)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      tube(hall, red, Math.sin(a) * 2.31, 1.8, Math.cos(a) * 2.31, 0.13, 0.19, 3.6)
    }
    tube(hall, white, 0, 0, 0, 2.92, 3.1, 0.45, 6)
    tube(hall, teal, 0, 4.16, 0, 0.26, 3.9, 1.88, 6)
    tube(hall, '#28665d', 0, 3.25, 0, 3.92, 3.64, 0.29, 6)
    ball(hall, gold, 0, 5.19, 0, 0.24)
  }
  const rand = random(530)
  const pool = group(p, 16, 0, 70)
  const lake = tube(pool, '#40b9b6', 0, 0, 0, 1, 1, 0.06, 42)
  lake.scale.set(10.6, 1, 8.1)
  for (let j = 0; j < 42; j++) {
    const a = rand() * Math.PI * 2,
      r = 0.58 + rand() * 0.36
    const x = Math.sin(a) * r * 10,
      z = Math.cos(a) * r * 7.8
    tube(pool, '#479b56', x, 0.067, z, 0.44, 0.46, 0.08, 9)
    if (j % 3 === 0) {
      for (let k = 0; k < 6; k++)
        ball(pool, '#f77fa5', x + 0.14 * Math.sin(k), 0.24, z + 0.14 * Math.cos(k), 0.14, 0.18, 0.14, 1)
      ball(pool, '#fff2a1', x, 0.34, z, 0.14)
    }
  }
  for (let n = 0; n < 8; n++) {
    const x = -24 + n * 4.6,
      z = 79
    tube(p, blue, x, 0.73, z, 0.04, 0.04, 1.47)
    tube(p, [red, '#47b8a5', '#f8ae43', '#7c85d9'][n % 4], x, 1.63, z, 0.04, 1.15, 0.62, 10)
    box(p, white, x, 0.93, z - 0.29, 0.58, 0.77, 0.04)
    for (let j = 0; j < 3; j++) box(p, blue, x, 0.72 + 0.14 * j, z - 0.32, 0.34, 0.03, 0.01)
  }
  for (let i = 0; i < 210; i++) {
    const x = rand() * 76 - 41,
      z = rand() * 41 + 49
    if (Math.abs(x) < 6 || Math.abs(z - 68) < 3 || (x > 4 && x < 28 && z > 59 && z < 79)) continue
    ball(p, ['#fff4c2', '#fc657c', '#ffb539'][i % 3], x, 0.15, z, 0.16, 0.21, 0.16, 0)
  }
  bake(p)
  arch(s, 0, 54, '人民公园', Math.PI)
  sign(s, '广场舞 · 加入', 0, 1.44, 74.4, 3.3, 0.78, white, red).rotation.y = Math.PI
  sign(s, '荷花池', 10, 1.22, 62, 2.62, 0.71).rotation.y = Math.PI
  const dancers = []
  for (let i = 0; i < 6; i++) {
    const b = group(s, ((i % 3) - 1) * 3.27, 0, 69 + Math.floor(i / 3) * 3.3)
    const body = group(b),
      c = ['#dd3856', '#128785', '#9143c0'][i % 3]
    tube(body, c, 0, 0.98, 0, 0.24, 0.39, 0.74, 9)
    ball(body, '#ffc297', 0, 1.54, 0, 0.27, 0.29, 0.25, 1)
    ball(body, '#49343a', 0, 1.71, 0.039, 0.31, 0.21, 0.29, 1)
    for (const k of [-1, 1]) {
      ball(body, blue, k * 0.105, 1.54, -0.23, 0.028)
      box(body, blue, k * 0.15, 0.35, 0, 0.19, 0.66, 0.23)
      box(body, white, k * 0.15, 0.085, -0.08, 0.24, 0.17, 0.4)
    }
    bake(body)
    for (const k of [-1, 1]) {
      const arm = group(b, k * 0.24, 1.21, 0)
      rod(arm, c, [0, 0, 0], [k * 0.55, 0, 0], 0.12, 0.1)
      ball(arm, '#ffbf95', k * 0.6, 0, 0, 0.11)
      ball(arm, red, k * 0.84, 0, 0, 0.28, 0.23, 0.05, 1)
      bake(arm)
    }
    dancers.push(b)
  }
  return dancers
}
function creek(s: Parent) {
  const p = group(s)
  box(p, '#cea780', -47, -0.14, 23.5, 18, 0.265, 141)
  box(p, '#e0bf8e', -84, -0.17, 23.5, 24, 0.32, 141)
  box(p, '#2f9cae', rx, -0.09, 23.5, 16, 0.24, 141)
  for (let j = 0; j < 188; j++)
    box(
      p,
      '#87d8d7',
      rx + 7 * Math.sin(j * 7.36),
      0.039,
      -46 + j * 0.74,
      0.4 + (j % 4) * 0.29,
      0.012,
      0.12,
    )
  for (const k of [-1, 1]) {
    const x = rx + k * 8.12
    for (let z = -46; z < 94; z += 1.5) {
      if (bridges.some((v) => Math.abs(v - z) < 4.4)) continue
      box(p, blue, x, 0.52, z, 0.081, 1.1, 0.081)
      for (const h of [0.43, 1.02]) box(p, blue, x, h, z, 0.12, 0.081, 1.61)
      if ((z + 46) % 9 === 0) {
        tube(p, blue, x + k * 1.2, 1.92, z, 0.07, 0.13, 3.84)
        ball(p, '#fff5c5', x + k * 1.2, 3.99, z, 0.26, 0.35, 0.26)
      }
    }
    for (const z of bridges) {
      const b = group(p, rx, 0, z)
      box(b, '#828c98', 0, 0.039, 0, 17.1, 0.02, 7.84)
      for (let n = -8; n <= 8; n++) box(b, white, n, 0.058, k * 2.74, 0.61, 0.01, 0.1)
      for (const h of [0.42, 1.05]) box(b, steel, 0, h, k * 3.92, 17, 0.09, 0.08)
      for (let j = -4; j <= 4; j++) box(b, steel, j * 2, 0.56, k * 3.92, 0.15, 1.1, 0.15)
      if (z !== -30) continue
      for (let j = -4; j <= 4; j++) {
        const x = j * 2,
          y = 5.8 - 0.46 * Math.abs(j)
        rod(b, steel, [x, 0, k * 3.94], [x, y, k * 3.94], 0.13)
        box(b, steel, x, y, 0, 0.23, 0.21, 8.3)
        if (j === 4) continue
        const yy = 5.8 - 0.46 * Math.abs(j + 1)
        rod(b, steel, [x, y, k * 3.94], [x + 2, yy, k * 3.94], 0.17)
        rod(b, steel, [x, 0, k * 3.94], [x + 2, yy, k * 3.94], 0.103)
        rod(b, steel, [x, y, k * 3.94], [x + 2, 0, k * 3.94], 0.103)
      }
    }
  }
  bake(p)
  for (const z of [-30, -15, 10, 24, 48, 62]) {
    bundFront(s, -91, z, z === 10 ? 1 : z === -30 ? 2 : 0, Math.PI / 2)
  }
  for (const z of [10, 24])
    sign(s, '上海邮政博物馆', -86.05, 6.84, z, 7, 1.33, white, teal).rotation.y = Math.PI / 2
  sign(s, '外白渡桥', -55.8, 3.61, -30, 4.48, 0.86, white, blue).rotation.y = Math.PI / 2
  const mail = group(s, -83, 0, 17)
  tube(mail, teal, 0, 0.85, 0, 0.54, 0.59, 1.67, 14)
  tube(mail, gold, 0, 1.52, 0, 0.58, 0.58, 0.16)
  ball(mail, teal, 0, 1.79, 0, 0.64, 0.31, 0.64)
  box(mail, blue, 0.53, 1.26, 0, 0.05, 0.16, 0.56)
  bake(mail)
  const boat = group(s, rx, 0, 0)
  box(boat, blue, 0, 0.33, 0, 3.28, 0.48, 7.6, 0.23)
  box(boat, white, 0, 1, 0, 2.92, 1.15, 6.7)
  box(boat, red, 0, 1.66, 0, 3.34, 0.19, 7.19)
  for (let j = -3; j <= 3; j++) box(boat, '#367098', 0, 1.13, j * 0.86, 3.03, 0.62, 0.72)
  bake(boat)
  return boat
}
const steel = '#626f7c'
export class District {
  dancers: T.Group[]
  boat: T.Group
  constructor(s: Parent) {
    this.dancers = lawn(s)
    this.boat = creek(s)
  }
  update(g: Game) {
    const t = g.time
    this.dancers.forEach((d, i) => {
      const a = t * (g.roam.dance ? 10 : 3) + i * 0.31
      d.rotation.y = Math.sin(a) * 0.43
      d.position.y = Math.abs(Math.sin(a)) * (g.roam.dance ? 0.56 : 0.065)
      for (const k of [1, 2])
        d.children[k].rotation.z = (k === 1 ? -1 : 1) * (0.45 + 0.82 * Math.sin(a + k))
    })
    this.boat.position.z = g.roam.wave ? -20 + Math.sin(t) * 1.2 : 0.2 + Math.sin(t * 0.13) * 18.2
    this.boat.position.y = Math.sin(t * 3) * 0.04
  }
}
export class EastLife {
  fish: T.Group[] = []
  jets: T.Mesh[] = []
  constructor(s: Parent) {
    const p = group(s)
    const lake = tube(p, '#39b6d1', 20, 0, -31, 1, 1, 0.048, 48)
    lake.scale.set(7.8, 1, 5.55)
    for (let j = 0; j < 10; j++) {
      const a = (2 * Math.PI * j) / 10
      this.jets.push(
        tube(s, '#99e6f8', 20 + Math.cos(a) * 2.5, 0, -31 + Math.sin(a) * 2.5, 0.069, 0.16, 1),
      )
    }
    for (let j = 0; j < 11; j++) {
      const a = j * 0.39
      if (a > 1.4 && a < 2.55) continue
      const x = 20 + Math.cos(a) * 10,
        z = -31 + Math.sin(a) * 7.4
      tube(p, wood, x, 1.36, z, 0.12, 0.21, 2.74)
      ball(p, '#ffb6c3', x, 3, z, 1.67, 1.22, 1.63, 1)
      ball(p, '#ffdee1', x - 0.4, 3.61, z, 1.16, 0.92, 1.11, 1)
    }
    sign(s, '陆家嘴中心绿地', 20, 2.06, -37.1, 6.3, 1.26)
    bake(p)
    const tank = group(s, 0, 0, -57)
    const walls = group(tank)
    box(walls, '#10588a', -20, 2.52, 17.31, 15, 5.06, 0.54)
    box(walls, '#16a4bc', -20, 2.34, 17.6, 14.76, 4.36, 0.09)
    for (const k of [-1, 1]) box(walls, blue, -20 + k * 7.36, 2.41, 19, 0.42, 4.82, 4.27)
    box(walls, blue, -20, 4.82, 19, 15.3, 0.5, 4.52)
    box(walls, white, -20, 0.31, 19, 15.12, 0.62, 4.38)
    const pane = mesh(
      tank,
      new T.BoxGeometry(14.3, 4, 0.07),
      new T.MeshBasicMaterial({ color: '#76edfc', transparent: true, opacity: 0.19, depthWrite: false }),
      -20,
      2.57,
      21.11,
    )
    pane.castShadow = false
    for (let j = 0; j < 37; j++) {
      const x = -26.6 + j * 0.368
      rod(
        walls,
        j % 3 ? '#329577' : '#e98260',
        [x, 0.56, 18.4],
        [x + 0.32, 1.21 + 0.42 * Math.sin(j), 18.62],
        0.16,
        0.081,
      )
    }
    // Twin glass pyramids, set back behind the viewing window.
    for (const [x, width] of [
      [-22.8, 4.55],
      [-15.18, 2.74],
    ]) {
      const roof = group(walls, x, 5.01, 18.9)
      roof.scale.z = 0.51
      const height = width * 0.94
      tube(roof, '#3187a2', 0, height / 2, 0, 0, width * Math.SQRT2, height, 4).rotation.y = Math.PI / 4
      for (let j = -4; j <= 4; j++)
        rod(roof, '#9ad8dc', [(width * j) / 4, 0, width + 0.03], [0, height, 0], 0.045)
      for (let j = 1; j < 5; j++) {
        const w = width * (1 - j / 5)
        box(roof, '#9ad8dc', 0, (height * j) / 5, w + 0.056, w * 2, 0.064, 0.07)
      }
    }
    bake(walls)
    sign(tank, '上海海洋水族馆', -20, 5.14, 21.3, 7.6, 1.41, white, '#12649b')
    for (let j = 0; j < 28; j++) {
      const f = group(j < 20 ? tank : s)
      const c = [gold, '#ff6330', white, '#e94662'][j % 4]
      ball(f, c, 0, 0, 0, 0.42, 0.24, 0.16, 1)
      ball(f, white, 0, 0, 0, 0.082, 0.23, 0.17, 1)
      ball(f, c, -0.41, 0, 0, 0.15, 0.24, 0.08, 0)
      for (const k of [-1, 1]) ball(f, blue, 0.24, 0.04, k * 0.13, 0.038)
      this.fish.push(bake(f))
    }
  }
  update(g: Game) {
    const t = g.time
    this.jets.forEach((m, j) => {
      const h = (g.roam.spray ? 9.7 : 1.38) * (0.7 + 0.3 * Math.sin(t * 4 + j * 1.89))
      m.scale.y = h
      m.position.y = h / 2
    })
    this.fish.forEach((f, j) => {
      const a = t * (0.44 + (j % 4) * 0.05) + j * 2.39
      const feed = g.roam.feed > 0 && j < 20
      if (j < 20)
        f.position.set(
          -20 + Math.sin(a) * (feed ? 1.94 : 6.42),
          (feed ? 3.41 : 2.64) + Math.cos(a * 3 + j) * (feed ? 0.55 : 1.26),
          19.33 + Math.sin(j) * 1.08,
        )
      else f.position.set(20 + Math.sin(a) * 4.85, 0.16, -31 + Math.cos(a) * 3.99)
      f.rotation.y = j < 20 ? (Math.cos(a) > 0 ? 0 : Math.PI) : a
    })
  }
}
const wood = '#744835'
