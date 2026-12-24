import * as T from 'three'
import { bundDetails } from './architecture'
import { group, box, ball, tube, sign, bake, rod, mesh, type Parent } from './shapes'
import { voyage } from '../game/pudong'
import type { Game } from '../game/game'
import type { CityRun } from '../game/cityRun'
const white = '#fff3dc',
  blue = '#164668',
  red = '#d54137',
  brass = '#eba948'
// Limestone colonnades, customs clock and the copper roof along Zhongshan East First Road.
const clocks = new WeakMap<Parent, T.Group[]>()
export function setClocks(scene: T.Scene, hour: number) {
  clocks.get(scene)?.forEach((hand, i) => (hand.rotation.z = (-Math.PI * 2 * hour) / (i % 2 ? 1 : 12)))
}
export function bundFront(p: Parent, x: number, z: number, type: number, rotation = 0) {
  const f = group(p, x, 0, z)
  f.rotation.y = rotation
  const h = type === 2 ? 15 : 11,
    w = 14
  bundDetails(f, type, h)
  box(f, '#c8ab8a', 0, h / 2, 0, w, h, 9)
  for (const y of [0.6, 3.4, 8.9, h, h + 0.5]) box(f, white, 0, y, 0, w + 0.65, 0.35, 9.7)
  for (let j = -3; j <= 3; j++) {
    for (let y = 2; y < h; y += 2.4) {
      box(f, '#37546a', j * 1.95, y, 4.53, 1.1, 1.72, 0.13)
      box(f, '#dbc6a3', j * 1.95, y, 4.62, 0.06, 1.72, 0.09)
    }
    if (j < 3) {
      tube(f, '#fae7c6', j * 1.95 + 0.98, 6.1, 4.79, 0.24, 0.32, 5.25)
      box(f, white, j * 1.95 + 0.98, 8.52, 4.8, 0.77, 0.48, 0.7)
    }
  }
  if (type === 1) {
    box(f, '#e6c59a', 0, h + 4, 0, 5, 8, 5)
    for (let j = 0; j < 4; j++) {
      const a = group(f, 0, h + 6, 0)
      a.rotation.y = (j * Math.PI) / 2
      tube(a, blue, 0, 0, 2.57, 1.81, 1.81, 0.18, 32).rotation.x = Math.PI / 2
      tube(a, white, 0, 0, 2.7, 1.61, 1.61, 0.14, 32).rotation.x = Math.PI / 2
      for (let n = 0; n < 12; n++)
        box(
          a,
          blue,
          Math.sin((n * Math.PI) / 6) * 1.37,
          Math.cos((n * Math.PI) / 6) * 1.37,
          2.79,
          0.09,
          0.23,
          0.03,
        ).rotation.z = (-n * Math.PI) / 6
      let scene = p
      while (scene.parent) scene = scene.parent
      if (!clocks.has(scene)) clocks.set(scene, [])
      const face = group(p, x, h + 6, z)
      face.rotation.y = rotation + a.rotation.y
      for (const length of [0.91, 1.27]) {
        const hand = group(face, 0, 0, 2.84)
        rod(hand, blue, [0, 0, 0], [0, length, 0], length < 1 ? 0.09 : 0.067)
        clocks.get(scene)!.push(hand)
      }
    }
    for (let n = 0; n < 4; n++) box(f, white, 0, h + 8 + n * 0.58, 0, 6 - n, 0.6, 6 - n)
    tube(f, brass, 0, h + 11, 0, 0.07, 0.15, 4)
  } else if (type === 2) {
    tube(f, '#39766c', 0, h + 3.5, 0, 0.6, 6, 7, 4).rotation.y = Math.PI / 4
  } else {
    ball(f, '#56847b', 0, h + 1.3, 0, 3.4, 3.1, 3.4)
    tube(f, brass, 0, h + 4.5, 0, 0.17, 0.54, 1.1)
  }
  bake(f)
}
export function wharf(s: Parent, x: number, z: number, title: string) {
  const p = group(s, x, 0, z)
  for (const k of [-1, 1]) {
    box(p, blue, k * 2.53, 1.8, 0, 0.21, 3.6, 0.21)
    for (const j of [-1, 1]) tube(p, j > 0 ? red : white, k * 2.53, 2 + j * 0.24, 0, 0.2, 0.2, 0.5)
  }
  box(p, blue, 0, 3.53, 0, 5.65, 1.17, 0.36)
  box(p, brass, 0, 4.15, 0, 5.8, 0.11, 0.52)
  bake(p)
  sign(s, title, x, 3.52, z + 0.19, 5.53, 1.13, '#fff', '#144e78')
}
export class Crossing {
  root: T.Group
  gulls: T.Group[] = []
  constructor(s: Parent) {
    this.root = group(s)
    const f = group(this.root)
    box(f, blue, 0, 0.21, 0, 5.8, 1.12, 10.4, 0.48)
    box(f, white, 0, 0.78, 0, 5.9, 0.3, 10.3, 0.11)
    box(f, '#67a9a3', 0, 0.95, 0, 5.7, 0.08, 10.18)
    box(f, white, 0, 1.94, -3.63, 4.6, 2, 2.55, 0.12)
    box(f, red, 0, 3, -3.63, 4.91, 0.2, 2.85)
    box(f, blue, 0, 2.18, -3.63, 4.63, 0.9, 2.57)
    for (let j = -2; j <= 2; j++) box(f, white, j * 1.02, 2.18, -2.32, 0.1, 0.95, 0.1)
    for (const k of [-1, 1]) {
      tube(f, blue, k * 1.66, 3.51, -3.8, 0.25, 0.33, 1.07)
      tube(f, red, k * 1.66, 3.92, -3.8, 0.31, 0.31, 0.27)
      for (let n = -4; n <= 4; n++) box(f, white, 2.74 * k, 1.43, n, 0.069, 0.95, 0.069)
      for (const y of [1.33, 1.89]) box(f, white, 2.74 * k, y, 0, 0.073, 0.064, 9.8)
      for (const z of [-0.65, 3.25]) {
        const ring = mesh(f, new T.TorusGeometry(0.39, 0.104, 8, 24), red, k * 2.72, 1.54, z)
        ring.rotation.y = 0.88 * k
      }
      for (let n = 0; n < 8; n++)
        box(f, '#e0ffff', k * (3.1 + n * 0.18), -0.17, 3 + n * 1.34, 0.26, 0.06, 1.1).rotation.y =
          k * 0.16
    }
    bake(f)
    sign(this.root, '上海轮渡 · 东金线', 0, 1.47, -2.29, 3.58, 0.67, '#fff', '#1b5984')
    for (let j = 0; j < 5; j++) {
      const b = group(this.root)
      ball(b, white, 0, 0, 0, 0.14, 0.12, 0.32, 1)
      ball(b, brass, 0, 0.04, 0.32, 0.067, 0.06, 0.15, 1)
      for (const k of [-1, 1]) ball(b, '#fcfdff', 0.39 * k, 0.06, 0, 0.47, 0.05, 0.13, 1)
      this.gulls.push(b)
    }
    this.root.visible = false
  }
  update(g: Game, run: CityRun) {
    const a = 1 - run.ride / voyage,
      t = run.time,
      u = run.returning ? 1 - a : a
    const root = this.root
    root.visible = true
    root.position.set(10 - 11 * u, 0.05 * Math.sin(t * 3), run.returning ? -53 - 19 * u : -59 - 20 * u)
    const dir = run.returning ? -1 : 1
    root.rotation.y = run.returning ? Math.PI : 0
    root.rotation.z = 0.018 * Math.sin(t * 2)
    const p = g.panda.root
    p.position.copy(root.position)
    p.position.y += 0.99
    p.position.z += 1.9 * dir
    p.rotation.y = root.rotation.y
    g.shadow.position.copy(p.position)
    g.shadow.position.y += 0.025
    this.gulls.forEach((bird, j) => {
      const radius = run.waved ? 1.95 : 3.65
      bird.position.set(
        (j % 2 ? 1 : -1) * (radius + 0.57 * (j % 3)) + 0.39 * Math.cos(t + j),
        3.36 + 0.62 * Math.sin(t * 2 + j) + j * 0.26,
        1 + 1.72 * Math.sin(t * 1.6 + j * 2),
      )
      bird.children[2].rotation.z = Math.sin(t * 8 + j) * 0.55
      bird.children[3].rotation.z = -Math.sin(t * 8 + j) * 0.55
    })
    const cam = g.camera
    cam.position.set(p.position.x + Math.cos(a * Math.PI) * 2.85, 3.28, p.position.z + 8.9 * dir)
    cam.lookAt(p.position.x, 3.64, p.position.z - 0.6 * dir)
  }
}
