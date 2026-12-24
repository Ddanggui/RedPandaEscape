import * as T from 'three'
import { ball, rod, tube, group, bake, blob, type Parent } from './shapes'

const ink = '#302331',
  cream = '#fff0be',
  honey = '#ffb333',
  russet = '#9b4626'
function eye(p: Parent, x: number, y: number, z: number, r: number) {
  ball(p, ink, x, y, z, r, r * 1.19, r)
  ball(p, '#fffceb', x - 0.21 * r, y + 0.46 * r, z + 0.79 * r, r * 0.32)
}
function giraffe(s: Parent, x: number, z: number, size: number, yaw: number) {
  const root = group(s, x, 0, z),
    b = group(root),
    neck = group(root, 0, 2.76, 0.9)
  root.scale.setScalar(size)
  root.rotation.y = yaw
  blob(root, 0, 0, 1.55, 2.3)
  ball(b, honey, 0, 2.48, 0, 0.87, 0.91, 1.61, 1)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = side * 0.51,
        z = end * 0.96
      rod(b, honey, [x * 0.86, 2.4, z * 0.84], [x, 0.83, z], 0.258, 0.13)
      rod(b, cream, [x, 0.86, z], [x, 0.08, z], 0.13, 0.103)
      tube(b, ink, x, 0.12, z + 0.025, 0.128, 0.18, 0.24)
    }
    for (let i = 0; i < 8; i++) {
      const z = (i % 4) * 0.62 - 1,
        y = i < 4 ? 2.79 : 2.19
      ball(b, russet, side * (0.79 - z * z * 0.18), y, z, 0.095, 0.22, 0.28, 0)
    }
  }
  rod(b, honey, [0, 2.69, -1.29], [0, 1.66, -1.84], 0.096, 0.05)
  ball(b, russet, 0, 1.58, -1.85, 0.105, 0.225, 0.125, 1)
  rod(neck, honey, [0, -0.23, -0.12], [0, 2.68, 0.66], 0.53, 0.291, 12)
  for (let i = 0; i < 8; i++) {
    const y = i * 0.321
    ball(neck, russet, 0, y, y * 0.31 - 0.52, 0.157, 0.222, 0.161, 0)
    for (const f of [-1, 1])
      ball(
        neck,
        russet,
        f * (0.414 - y * 0.052),
        y,
        y * 0.29 + (i % 2 ? 0.04 : -0.12),
        0.098,
        0.13,
        0.163,
        0,
      )
  }
  const head = group(neck, 0, 2.76, 0.84)
  ball(head, honey, 0, 0, 0, 0.6, 0.57, 0.74)
  ball(head, cream, 0, -0.186, 0.5, 0.513, 0.364, 0.55)
  for (const f of [-1, 1]) {
    ball(head, honey, f * 0.64, 0.181, -0.174, 0.337, 0.159, 0.17).rotation.z = f * 0.46
    ball(head, '#f08152', f * 0.677, 0.183, -0.081, 0.224, 0.093, 0.095).rotation.z = f * 0.46
    rod(head, honey, [f * 0.215, 0.31, -0.13], [f * 0.263, 0.773, -0.196], 0.098, 0.076)
    ball(head, russet, f * 0.263, 0.787, -0.196, 0.129)
    eye(head, f * 0.389, 0.092, 0.467, 0.097)
    ball(head, russet, f * 0.188, -0.094, 0.993, 0.056, 0.039, 0.043)
  }
  bake(b)
  bake(neck)
  return neck
}
function flamingo(s: Parent, x: number, z: number, scale: number, a: number) {
  const p = group(s, x, 0, z),
    b = group(p)
  p.rotation.y = a
  p.scale.setScalar(scale)
  for (const side of [-1, 1])
    rod(b, '#c34942', [side * 0.109, 0.06, 0], [side * 0.109, 0.89, 0.05], 0.027)
  ball(b, '#ff7088', 0, 0.936, 0, 0.322, 0.31, 0.521, 1)
  const pts = [
    [0, 0.91, 0.32],
    [0, 1.19, 0.46],
    [0, 1.44, 0.24],
    [0, 1.7, 0.25],
    [0, 1.84, 0.42],
  ]
  for (let j = 1; j < pts.length; j++) rod(b, '#ff7186', pts[j - 1], pts[j], 0.069, 0.075)
  ball(b, '#ff8d9b', 0, 1.822, 0.465, 0.16, 0.17, 0.18)
  rod(b, '#ffecca', [0, 1.81, 0.529], [0, 1.756, 0.729], 0.112, 0.09)
  rod(b, ink, [0, 1.756, 0.729], [0, 1.64, 0.812], 0.093, 0.019)
  for (const f of [-1, 1]) eye(b, 0.128 * f, 1.857, 0.546, 0.036)
  const wings = [-1, 1].map((f) => {
    const w = group(p, f * 0.193, 1.023, 0)
    for (let k = 0; k < 4; k++)
      ball(
        w,
        k === 3 ? '#633345' : '#ff4e77',
        f * (0.077 + k * 0.159),
        0,
        -k * 0.077,
        0.188,
        0.102,
        0.411 - k * 0.026,
        1,
      )
    return bake(w)
  })
  bake(b)
  return { p, wings, x, z }
}
function panda(s: Parent, x: number, z: number, yaw: number) {
  const p = group(s, x, 0, z),
    body = group(p),
    head = group(p, 0, 1.48, 0.14)
  p.rotation.y = yaw
  blob(p, 0, 0, 1.4)
  ball(body, '#fff5dc', 0, 0.833, 0, 0.77, 0.833, 0.674)
  ball(body, ink, 0, 1.04, 0, 0.784, 0.37, 0.678)
  ball(head, '#fff9e6', 0, 0, 0, 0.79, 0.681, 0.686)
  for (const f of [-1, 1]) {
    ball(head, ink, f * 0.52, 0.47, -0.02, 0.251)
    ball(head, ink, f * 0.317, 0.044, 0.596, 0.179, 0.24, 0.105).rotation.z = f * 0.45
    eye(head, f * 0.28, 0.076, 0.689, 0.072)
    ball(body, ink, f * 0.456, 0.31, 0.515, 0.332, 0.338, 0.436)
    ball(body, ink, f * 0.711, 0.99, 0.222, 0.231, 0.463, 0.259).rotation.x = -0.51
  }
  ball(head, '#fff6d2', 0, -0.17, 0.64, 0.248, 0.165, 0.122)
  ball(head, ink, 0, -0.093, 0.763, 0.113, 0.072, 0.069)
  rod(body, '#80af20', [-0.6, 0.77, 0.69], [0.8, 1.104, 0.74], 0.062)
  ball(body, '#79bf3d', 0.793, 1.185, 0.726, 0.237, 0.074, 0.088, 1).rotation.z = 0.86
  bake(body)
  bake(head)
  return head
}
export class Residents {
  tall: T.Group[]
  birds: ReturnType<typeof flamingo>[] = []
  bears: T.Group[]
  constructor(s: T.Scene) {
    this.tall = [giraffe(s, -15.8, 16.6, 1.14, 0.91), giraffe(s, -19, 18.8, 0.75, 1.25)]
    this.bears = [panda(s, -16, -17.6, 0.65), panda(s, -18, -16, 1.18)]
    for (let i = 0; i < 12; i++)
      this.birds.push(
        flamingo(
          s,
          15 + Math.cos(i * 2.41) * (3 + i * 0.32),
          15 + Math.sin(i * 2.41) * (2 + i * 0.22),
          0.94 + (i % 4) * 0.083,
          -1.2 + Math.sin(i * 11),
        ),
      )
  }
  update(t: number, reaction: number[]) {
    const wave = (n: number) => Math.sin((Math.PI * reaction[n]) / 4)
    this.tall.forEach((r, j) => {
      r.rotation.x = 0.058 * Math.sin(t + j) + wave(0) * 0.86
      r.rotation.y = Math.sin(t * 0.78 + j) * 0.22
    })
    this.bears.forEach((r, j) => {
      r.rotation.x = 0.095 * Math.sin(t * 2 + j) + wave(2) * (0.22 + 0.39 * Math.sin(t * 10))
      r.rotation.z = 0.15 * Math.cos(t + j)
    })
    this.birds.forEach(({ p, wings, x, z }, i) => {
      const u = wave(1)
      p.position.set(
        x + Math.sin(i) * u * 2,
        u * (1.8 + i * 0.19) + 0.034 * Math.sin(t + i),
        z + Math.cos(i) * u * 1.9,
      )
      wings.forEach(
        (w, j) => (w.rotation.z = (j ? 1 : -1) * (-1.22 + u * (1.62 + 0.72 * Math.sin(12 * t + i)))),
      )
    })
  }
}
