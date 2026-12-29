import { stations } from '../game/metro'
import { Person } from './person'
import * as T from 'three'
import { group, box, tube, bake, sign, blob, type Parent } from './shapes'
import { clamp } from '../game/rules'
import { rideDuration } from '../game/city'
import type { Game } from '../game/game'
const goldStripe = '#feb835'
const dark = '#183449',
  windowBlue = '#28516b',
  white = '#f7f7ec'
export function car(s: Parent, bus: boolean, i: number) {
  const base = group(s),
    body = group(base),
    w = bus ? 6.3 : 3.56
  const c = bus ? '#159684' : ['#ffb026', '#f54735', '#00a7af', '#ffae1d', '#5090ff'][i % 5]
  const taxi = !bus && [0, 3].includes(i % 5)
  box(body, c, 0, bus ? 1.33 : 0.67, 0, w, bus ? 2.19 : 0.76, 1.78, 0.18)
  box(body, white, 0, 0.68, 0, w + 0.01, 0.19, 1.8)
  if (!bus) {
    box(body, windowBlue, -0.16, 1.21, 0, 2.32, 0.8, 1.62, 0.31)
    box(body, c, -0.16, 1.57, 0, 1.88, 0.15, 1.5, 0.065)
    box(body, c, -0.2, 1.27, 0, 0.13, 0.65, 1.65)
    if (taxi) box(body, '#faffce', 0, 1.75, 0, 0.53, 0.22, 0.57)
  } else {
    for (let j = 0; j < 6; j++) box(body, windowBlue, j * 0.97 - 2.42, 1.75, 0, 0.88, 0.96, 1.82)
    box(body, windowBlue, 3.15, 1.77, 0, 0.04, 1.13, 1.52)
    box(body, white, 0, 2.44, 0, 6.11, 0.12, 1.72)
  }
  for (const a of [-1, 1]) {
    box(body, white, w / 2, 0.73, a * 0.52, 0.05, 0.21, 0.42)
    box(body, '#f53321', -w / 2, 0.71, a * 0.58, 0.05, 0.21, 0.36)
    for (const k of [-1, 1]) {
      tube(body, dark, (w / 2 - 0.72) * a, 0.35, k * 0.83, 0.35, 0.35, 0.26, 14).rotation.x = Math.PI / 2
      tube(body, '#ced7d6', (w / 2 - 0.72) * a, 0.35, k * 0.98, 0.18, 0.18, 0.07, 12).rotation.x =
        Math.PI / 2
    }
  }
  box(body, dark, w / 2, 0.49, 0, 0.07, 0.18, 0.6)
  bake(body)
  blob(base, 0, 0, w * 0.75, 1.36)
  return base
}
export class Subway {
  root: T.Group
  train: T.Group
  doors: T.Group[] = []
  labels: T.Group[] = []
  preview = new T.Scene()
  platformDoors: T.Group[] = []
  people: Person[] = []
  constructor(s: Parent) {
    this.root = group(s, 0, 0, 112)
    const p = group(this.root)
    box(p, '#96afb3', 0, -0.19, 3, 46, 0.36, 8)
    box(p, '#204458', 0, 2, -5, 48, 6, 0.18)
    box(p, '#e4edeb', 0, 4.8, 0, 46, 0.2, 12)
    for (let x = -20; x < 21; x++) {
      box(p, '#708e9d', x, -0.004, 3, 0.015, 0.01, 8)
      box(p, '#ffe561', x, 0.016, -0.18, 0.88, 0.018, 0.29)
    }
    for (let z = 0; z <= 6; z++) box(p, '#738b94', 0, -0.002, z, 44, 0.008, 0.018)
    for (const a of [-1, 1]) {
      box(p, '#fff9d8', 0, 4.62, a * 1.82, 40, 0.2, 0.32)
      box(p, white, a * 4, 2.33, 0.88, 0.61, 4.66, 0.61)
      box(p, '#1db485', a * 4, 1.54, 0.88, 0.64, 0.42, 0.64)
    }
    box(p, dark, 0, 3.76, 0.35, 6.21, 0.93, 0.14)
    bake(p)
    this.preview.add(new T.HemisphereLight('#fffeff', '#dfeaff', 2.35))
    const lamp = new T.DirectionalLight('#fffaed', 1.9)
    lamp.position.set(2, 8, 5)
    this.preview.add(lamp)
    const hall = group(this.root)
    for (let x = -18; x <= 18; x += 3) {
      box(hall, '#34516a', x, 4.61, 0, 0.13, 0.26, 11)
      for (const z of [-2, 2, 4]) box(hall, '#fffbe9', x, 4.41, z, 2.79, 0.09, 0.38)
      box(hall, dark, x + 1.5, 1.46, -0.63, 0.094, 2.95, 0.12)
      box(hall, '#cee1e2', x + 1.5, 1.38, -0.56, 0.055, 2.7, 0.04)
      if (x !== 0) {
        box(hall, dark, x, 0.32, -0.62, 3, 0.64, 0.11)
        box(hall, '#acbfc8', x, 0.68, -0.61, 3, 0.08, 0.13)
        box(hall, goldStripe, x, 1.34, -0.61, 3, 0.055, 0.08)
      }
    }
    box(hall, dark, 0, 3.12, -0.61, 42, 0.37, 0.26)
    box(hall, '#c4e0eb', 0, 4.66, 1.08, 24, 0.04, 1.36)
    for (const k of [-1, 1]) {
      const leaf = group(this.root)
      for (const xx of [-0.48, 0.48]) box(leaf, '#8294a4', xx, 1.46, 0, 0.053, 2.94, 0.095)
      box(leaf, '#364f62', 0, 0.3, 0, 1, 0.6, 0.07)
      box(leaf, goldStripe, 0, 1.35, 0, 1, 0.056, 0.08)
      this.platformDoors.push(bake(leaf))
      box(hall, white, k * 8, 2.27, 3, 0.92, 4.6, 0.92)
      for (let j = 0; j < 3; j++)
        box(hall, '#ffd025', k * (1.3 + j * 0.18), 0.025, 0.51, 0.08, 0.01, 1.06)
      for (let j = 0; j < 4; j++) {
        const person = new Person(false, ['#387dc9', '#e86850', '#059683', '#dbaa5a'][j], j + 1)
        this.root.add(person.root)
        person.root.position.set(k * (2.3 + j * 1.63), 0, j % 2 ? 2.88 : 0.46)
        person.root.rotation.y = k * 3.47
        this.people.push(person)
      }
      sign(
        this.root,
        k < 0 ? '← 出口  1–4' : '换乘  ·  出口 →',
        k * 6.2,
        3.77,
        0.51,
        3.58,
        0.74,
        '#ffdf49',
        dark,
      )
    }
    bake(hall)
    const glass = new T.MeshStandardMaterial({
      color: '#a2e0ec',
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
    })
    for (const k of [-1, 1]) {
      const panel = new T.Mesh(new T.BoxGeometry(17, 2.3, 0.04), glass)
      panel.position.set(k * 9.51, 1.78, -0.6)
      this.root.add(panel)
    }
    stations.forEach(({ name, lines }, i) => {
      const l = group(this.root)
      const color = i === 5 ? '#8870aa' : i === 3 ? '#842d45' : '#127a50'
      sign(l, lines + ' 号线   ' + name + '站', 0, 3.75, 0.46, 6, 0.87, '#fff', color)
      for (const k of [-1, 1]) {
        sign(l, name, k * 4, 2.46, 1.211, 0.89, 0.47, '#fff', color)
        sign(l, '站台  01   |   候车线外等候', k * 3.9, 3.11, -0.44, 4.48, 0.32, white, dark)
      }
      this.labels.push(l)
    })
    this.train = group(this.root, 0, 0, -1)
    const car = group(this.train)
    box(car, windowBlue, 0, 1.48, -2.41, 28, 3.23, 0.26)
    box(car, '#e9e2ce', 0, -0.12, -1.2, 28, 0.21, 2.4)
    box(car, '#c1dfdd', 0, 2.96, -1.2, 28, 0.34, 2.5)
    box(car, '#39a7ac', 0, 0.42, -1.89, 3.4, 0.5, 0.71)
    for (const a of [-1, 1]) {
      box(car, white, a * 7.45, 1.33, 0, 13.12, 3.26, 0.18)
      box(car, '#08a263', a * 7.45, 0.51, 0.095, 13.12, 0.33, 0.03)
      box(car, '#ebb938', a * 0.82, 1.39, -1.58, 0.067, 2.78, 0.067)
      for (let i = 0; i < 6; i++) {
        box(car, dark, a * (2.13 + 2.1 * i), 1.79, 0.12, 1.8, 1.36, 0.09, 0.04)
        box(car, windowBlue, a * (2.13 + 2.1 * i), 1.79, 0.17, 1.66, 1.23, 0.04)
      }
      const door = group(this.train)
      box(door, '#a7c1c8', 0, 1.35, 0.12, 0.9, 2.78, 0.09)
      box(door, dark, 0, 1.81, 0.18, 0.69, 1.22, 0.06, 0.026)
      box(door, '#179866', 0, 0.51, 0.17, 0.9, 0.33, 0.04)
      this.doors.push(bake(door))
    }
    bake(car)
    this.root.visible = false
  }
  showPlatform(g: Game, renderer: T.WebGLRenderer) {
    const home = this.root.parent!
    const panda = g.panda.root
    this.preview.add(this.root, panda, g.shadow)
    this.root.visible = true
    this.ride(g, rideDuration, false)
    const cam = g.camera
    const narrow = cam.aspect < 1
    cam.position.set(narrow ? 1.2 : 5.25, 2.06, narrow ? 121 : 119)
    cam.lookAt(narrow ? 0 : 2.4, narrow ? -0.67 : 1.88, 111.5)
    renderer.render(this.preview, cam)
    g.scene.add(panda, g.shadow)
    home.add(this.root)
    this.root.visible = false
  }
  ride(g: Game, remaining: number, reverse: boolean) {
    const t = rideDuration - remaining
    this.labels.forEach((l, i) => (l.visible = i === g.city!.origin))
    this.train.position.x =
      (reverse ? -1 : 1) * (-15 * Math.max(0, 1.35 - t) ** 2 + 14 * Math.max(0, t - 3.64) ** 2)
    const open = clamp((t - 1.4) * 3) * clamp((3.58 - t) * 3)
    this.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.46 + 0.92 * open)))
    this.platformDoors.forEach((d, i) => d.position.set((i ? 1 : -1) * (0.5 + open), 0, -0.58))
    this.people.forEach((n, i) => n.pose(t + i, false, i === 0 ? 'photo' : 'look'))
    const step = clamp((t - 1.98) * 0.91)
    const p = g.panda.root
    p.position.set(
      this.train.position.x * (step === 1 ? 1 : 0),
      Math.abs(Math.sin(step * 10)) * 0.09,
      113.33 - step * 3.46,
    )
    p.rotation.y = Math.PI * clamp((t - 1.45) * 2.4) * clamp((3.24 - t) * 3.4)
    g.shadow.position.set(p.position.x, 0.07, p.position.z)
    const cam = g.camera
    cam.position.set(1.25 - t * 0.44, 2.08, 112 + (cam.aspect < 1 ? 8.85 : 7.26))
    cam.lookAt(0, 1.73, 111)
  }
}
