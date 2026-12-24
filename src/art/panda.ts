import * as T from 'three'
import { ball, group, tube, bake, rod } from './shapes'
const fur = '#eb5620',
  light = '#ff822f',
  brown = '#42232a',
  black = '#241623',
  cream = '#fff3d5'
export class Panda {
  root = new T.Group()
  body = group(this.root, 0, 0.51)
  head = group(this.body, 0, 0.26, 0.43)
  cap = group(this.head)
  blooms = group(this.head)
  eyes: T.Group[] = []
  legs: T.Group[] = []
  tail: T.Group[] = []
  gait = 0
  constructor() {
    this.cap.visible = this.blooms.visible = false
    ball(this.cap, cream, 0, 0.49, 0, 0.4, 0.24, 0.36)
    ball(this.cap, brown, 0, 0.51, 0.34, 0.05, 0.04, 0.04)
    for (const k of [-1, 1]) {
      ball(this.cap, brown, k * 0.26, 0.69, 0, 0.108)
      ball(this.cap, brown, k * 0.15, 0.56, 0.3, 0.082, 0.09, 0.047)
    }
    for (let j = 0; j < 11; j++) {
      const a = (j * 2 * Math.PI) / 11,
        x = Math.cos(a) * 0.39,
        z = Math.sin(a) * 0.38
      ball(this.blooms, j % 2 ? '#f83d76' : '#fff4ce', x, 0.43, z, 0.11, 0.12, 0.11, 1)
      ball(this.blooms, '#ffc13b', x, 0.54, z, 0.062, 0.034, 0.062, 1)
    }
    bake(this.cap)
    bake(this.blooms)
    const p = this.body,
      h = this.head,
      f = group(h)
    ball(p, brown, 0, -0.065, -0.1, 0.43, 0.345, 0.61)
    ball(p, fur, 0, 0.085, -0.16, 0.45, 0.357, 0.6)
    ball(p, '#a33521', 0, 0.025, 0.235, 0.416, 0.34, 0.2)
    ball(f, fur, 0, 0.04, 0.03, 0.54, 0.449, 0.448)
    ball(f, light, 0, 0.09, 0.09, 0.506, 0.41, 0.422)
    for (const s of [-1, 1]) {
      const ear = group(f, s * 0.374, 0.35, 0.002)
      ear.rotation.z = -s * 0.49
      // Cream rims, dark inner ears and a tuft
      ball(ear, cream, 0, 0.05, 0, 0.203, 0.238, 0.107)
      ball(ear, '#71352e', 0, 0.06, 0.046, 0.155, 0.177, 0.082)
      ball(ear, '#f19171', 0, 0.03, 0.09, 0.095, 0.085, 0.05)
      ball(f, cream, s * 0.336, -0.074, 0.237, 0.216, 0.18, 0.157).rotation.z = s * 0.23
      ball(f, cream, s * 0.471, -0.126, 0.234, 0.114, 0.086, 0.106, 1).rotation.z = -s * 0.44
      ball(f, '#a8341d', s * 0.244, -0.039, 0.373, 0.136, 0.182, 0.093).rotation.z = s * 0.48
      ball(f, cream, s * 0.228, 0.16, 0.402, 0.115, 0.061, 0.058).rotation.z = s * 0.22
      const eye = group(h, s * 0.214, -0.002, 0.459)
      this.eyes.push(eye)
      ball(eye, black, 0, 0, 0, 0.056, 0.072, 0.039)
      ball(eye, '#ffffff', -0.014, 0.029, 0.034, 0.016)
      ball(f, '#ff9577', s * 0.344, -0.081, 0.402, 0.065, 0.035, 0.02)
      ball(f, cream, s * 0.09, -0.132, 0.435, 0.133, 0.107, 0.086)
      for (const j of [-1, 1]) {
        const l = group(p, s * 0.242, -0.095, j * 0.315 - 0.04)
        this.legs.push(l)
        ball(l, brown, 0, -0.108, 0, 0.143, 0.215, 0.16)
        ball(l, black, 0, -0.293, 0.037, 0.134, 0.118, 0.18)
        bake(l)
      }
    }
    ball(f, cream, 0, -0.088, 0.446, 0.153, 0.13, 0.1)
    ball(f, black, 0, -0.07, 0.532, 0.074, 0.047, 0.039)
    ball(f, '#f3b097', -0.017, -0.05, 0.565, 0.019, 0.008, 0.007)
    for (const s of [-1, 1]) rod(f, brown, [0, -0.16, 0.533], [s * 0.058, -0.14, 0.528], 0.009)
    bake(f)
    let prev = group(p, 0, 0.078, -0.55)
    for (let i = 0; i < 10; i++) {
      const t = group(prev, 0, 0, i ? -0.152 : 0)
      this.tail.push(t)
      prev = t
      const r = 0.154 + Math.sin(i * 0.31) * 0.055
      tube(
        t,
        i % 2 ? '#ffad4f' : '#b2391c',
        0,
        0,
        -0.076,
        r,
        i === 0 ? 0.133 : r,
        0.165,
        16,
      ).rotation.x = -Math.PI / 2
      if (i === 9) ball(t, '#ffad4f', 0, 0, -0.15, r, r, 0.125)
    }
  }
  animate(t: number, dt: number, speed: number, mode: string, phase: number, swing: number) {
    const roll = mode === 'roll',
      stand = mode === 'show' || mode === 'climb',
      dead = mode === 'dead',
      m = Math.min(1, speed / 3)
    this.gait += dt * (4 + speed * 2.55)
    const g = this.gait
    this.body.position.y =
      (dead ? 0.425 : stand ? 0.742 : 0.518) +
      Math.sin(t * 3) * 0.017 +
      Math.abs(Math.sin(g)) * m * 0.081
    this.body.rotation.set(
      roll ? phase : stand ? -1.07 : Math.sin(g * 2) * 0.048 * m,
      swing,
      dead ? 1.55 : 0,
    )
    this.head.rotation.set(
      stand ? 0.91 : roll ? 0.44 : Math.sin(t * 2.7) * 0.065 - 0.16,
      Math.sin(t * 1.96) * 0.12,
      Math.sin(t * 2) * 0.055,
    )
    this.head.position.set(0, roll ? 0.114 : 0.26, roll ? 0.29 : 0.43)
    this.eyes.forEach((e) => (e.scale.y = dead || (t + 1.25) % 4.2 < 0.115 ? 0.09 : 1))
    this.legs.forEach((l, i) => {
      const front = i % 2 !== 0
      l.rotation.x = stand
        ? front
          ? -1.97
          : 1
        : roll
          ? 0.4
          : Math.sin(g + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.7 * m
      l.rotation.z = stand && front ? (i < 2 ? -1 : 1) * (0.72 + 0.21 * Math.sin(t * 17)) : 0
    })
    if (mode === 'glide' || mode === 'climb') {
      this.legs.forEach((leg, i) => {
        const side = i < 2 ? -1 : 1
        if (mode === 'glide') {
          leg.rotation.x = i % 2 ? -0.35 : 0.65
          leg.rotation.z = side * (1.32 + 0.09 * Math.sin(t * 7))
        } else {
          const reach = Math.sin(t * 11 + (i === 0 || i === 3 ? 0 : Math.PI))
          leg.rotation.x += reach * 0.45
          leg.rotation.z = side * (0.42 + reach * 0.16)
        }
      })
    }
    this.tail.forEach((r, i) => {
      r.rotation.y = roll ? 0.5 : (i === 0 ? 0.46 : 0.107) * Math.cos(t * 2.8 - i * 0.35) + 0.094
      r.rotation.x =
        i === 0 ? (stand ? 0.69 : 0.26) : roll ? 0.39 : 0.064 * Math.sin(t * 4 - i * 0.4) + 0.019
    })
  }
}
