import * as T from 'three'
import { ball, box, group, mesh, rod, sign, tube, type Parent } from './shapes'
import { lantern } from './temple'
import { shops, walls } from '../game/yuyuan'

const tile = '#354457',
  edge = '#657384',
  wood = '#732e26',
  red = '#aa3521',
  cream = '#fff1cf',
  brass = '#f5b249',
  white = '#fff8e4'

// Four swept faces. The long ridge narrows to a point on the teahouse turrets.
function roof(
  p: Parent,
  l: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  spire = false,
) {
  const verts: number[] = []
  const rx = spire ? 0 : Math.max(0.1, (w - d * 0.64) / 2),
    rz = spire ? 0 : Math.max(0.1, (d - w * 0.8) / 2)
  for (let i = 0; i < 4; i++) {
    const u = i % 2,
      k = i < 2 ? 1 : -1
    function at(a: number, t: number) {
      const dx = (w * 0.5 * (1 - t) + t * rx) * k * (u ? 1 : a),
        dz = (d * 0.5 * (1 - t) + t * rz) * k * (u ? -a : 1)
      return [
        x + dx,
        y +
          h * (0.34 * t + 0.66 * t * t) +
          Math.pow(a, 6) * Math.pow(1 - t, 3) * Math.min(1.06, w * 0.105) +
          0.16 * t * a * a,
        z + dz,
      ]
    }
    const n = Math.ceil((u ? d : w) / 0.57)
    for (let j = 0; j < n; j++) {
      const a = (j * 2) / n - 1,
        b = ((j + 1) * 2) / n - 1
      for (let s = 0; s < 4; s++) {
        const t = s / 4,
          A = at(a, t),
          B = at(b, t),
          C = at(a, t + 0.25),
          D = at(b, t + 0.25)
        verts.push(...A, ...B, ...C, ...B, ...D, ...C, ...C, ...B, ...A, ...C, ...D, ...B)
        if (j === 0 || (spire && j % 2 === 0))
          rod(p, j === 0 ? edge : '#4b5b6c', A, C, j === 0 ? 0.125 : 0.038, undefined, 5)
      }
      const A = at(a, 0),
        B = at(b, 0)
      rod(p, wood, A, B, 0.123, undefined, 5)
      rod(l, '#ffb736', A, B, 0.129, undefined, 5)
    }
    const corner = at(-1, 0)
    rod(
      p,
      edge,
      corner,
      [corner[0] + (u ? 1 : -1) * k * 0.27, corner[1] + 0.48, corner[2] + k * 0.27],
      0.16,
      0.025,
    )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.computeVertexNormals()
  mesh(p, g, tile, 0, 0, 0)
  if (spire) {
    tube(p, brass, x, y + h + 0.52, z, 0.045, 0.23, 1.18)
    for (let j = 0; j < 2; j++)
      ball(p, brass, x, y + h + 0.4 + j * 0.4, z, 0.29 - 0.09 * j, 0.26, 0.29 - 0.09 * j, 1)
  } else box(p, edge, x, y + h + 0.07, z, rx * 2 + 0.49, 0.32, rz * 2 + 0.46)
}

function facade(
  p: Parent,
  l: Parent,
  x: number,
  z: number,
  w: number,
  d: number,
  floor: number,
  h: number,
  tea = false,
  garden = false,
) {
  const body = garden ? white : tea ? '#823226' : '#a6442d'
  box(p, body, x, floor + h / 2, z, w, h, d)
  for (let i = 0; i < 4; i++) {
    const span = i % 2 ? d : w,
      depth = i % 2 ? w : d,
      n = Math.ceil(span / (tea ? 1.55 : 2.7)),
      step = span / n
    const side = group(p, x, floor, z),
      lights = group(l, x, floor, z)
    side.rotation.y = lights.rotation.y = (i * Math.PI) / 2
    const f = depth / 2
    for (let j = 0; j <= n; j++) {
      const dx = j * step - span / 2
      box(side, wood, dx, h / 2, f + 0.11, 0.16, h, 0.23)
      if (j === n) continue
      const cx = dx + step / 2
      box(
        side,
        tea ? '#77989b' : garden ? '#374c52' : '#593b32',
        cx,
        h * 0.54,
        f + 0.05,
        step - 0.24,
        h * 0.65,
        0.11,
      )
      box(lights, '#ffb254', cx, h * 0.54, f + 0.113, step - 0.26, h * 0.64, 0.015)
      for (let b = -1; b <= 1; b++)
        box(side, wood, cx + step * b * 0.23, h * 0.54, f + 0.14, 0.068, h * 0.67, 0.07)
      if (tea) {
        box(side, cream, cx, 0.65, f + 0.36, step * 0.39, 0.062, 0.086).rotation.z = 0.72
        box(side, cream, cx, 0.65, f + 0.36, step * 0.39, 0.062, 0.086).rotation.z = -0.72
        box(side, cream, dx, 0.65, f + 0.36, 0.062, 0.61, 0.084)
      }
    }
    for (const a of [0.19, 0.62, 0.78, 0.88]) box(side, wood, 0, a * h, f + 0.14, span, 0.096, 0.115)
    box(side, garden ? tile : red, 0, h - 0.2, f + 0.1, span + 0.44, 0.34, 0.57)
    box(side, cream, 0, h - 0.28, f + 0.41, span + 0.44, 0.065, 0.06)
    if (tea) for (const v of [0.37, 0.96]) box(side, cream, 0, v, f + 0.36, span, 0.079, 0.11)
  }
}
export function architecture(s: Parent, p: Parent, l: Parent) {
  for (const [name, x, z, w, d, h, turn] of shops) {
    const garden = (z < -38 && x > 0) || x === 52,
      temple = name === '城隍庙',
      floors = temple ? 1 : h > 10 ? 3 : 2
    const a = group(p, x, 0, z),
      b = group(l, x, 0, z),
      front = turn ? d : w,
      depth = turn ? w : d
    a.rotation.y = b.rotation.y = (turn * Math.PI) / 2
    const height = temple ? 6 : h - 1.1
    for (let j = 0; j < floors; j++) {
      const y = height / floors
      facade(a, b, 0, 0, front, depth, j * y, y, false, garden)
      roof(a, b, 0, (j + 1) * y - 0.18, 0, front + 2.35, depth + 2.35, j === floors - 1 ? 2.63 : 1.16)
    }
    if (temple) {
      roof(a, b, 0, 7, 0, 13, 14, 3.2)
      for (const k of [-1, 1])
        for (const j of [2, 4, 6]) tube(a, red, k * j, 2.72, depth * 0.5 + 0.59, 0.24, 0.27, 5.45)
    }
    const f = depth / 2
    const gate = group(s, x, 0, z)
    gate.rotation.y = a.rotation.y
    const y = temple ? 4.38 : Math.min(2.7, height / floors - 0.54)
    sign(
      gate,
      name,
      0,
      y,
      f + 0.85,
      Math.min(6, front * 0.57),
      1.03,
      '#ffe091',
      garden ? '#223f36' : wood,
    )
    for (const k of [-1, 1]) {
      lantern(a, b, k * front * 0.32, y - 0.55, f + 0.89, 1.1)
      box(a, wood, k * front * 0.43, 1.42, f + 0.5, 0.31, 2.84, 0.35)
      if (!garden && !temple) {
        box(a, '#632c21', k * front * 0.31, 0.5, f + 0.56, 3, 0.98, 1.02)
        box(a, brass, k * front * 0.31, 0.92, f + 0.56, 3.1, 0.094, 1.06)
        for (let j = -1; j <= 1; j++) {
          const cx = k * front * 0.31 + j * 0.92
          tube(a, '#d69446', cx, 1.14, f + 0.56, 0.43, 0.43, 0.32)
          for (let q = 0; q < 3; q++)
            ball(
              a,
              x === -31 ? '#fff1bc' : q === 0 ? '#e85127' : '#f7ac32',
              cx + (q - 1) * 0.21,
              1.32,
              f + 0.59,
              0.153,
              0.143,
              0.16,
              0,
            )
        }
      }
    }
  }
  // Teahouse rests on stone piles; stagger three roof peaks above the gallery.
  for (const x of [0, 2, 4, 6, 8, 10, 12])
    for (const z of [-1, 7]) {
      tube(p, '#b9b7aa', x, 0.63, z, 0.24, 0.29, 1.25)
      box(p, cream, x, 1.06, z, 0.82, 0.23, 0.82)
    }
  box(p, wood, 6, 1.32, 3, 13.7, 0.42, 9.36)
  facade(p, l, 6, 3, 13, 8.7, 1.52, 2.83, true)
  roof(p, l, 6, 4.29, 3, 15.7, 11.6, 1.48)
  facade(p, l, 6, 3, 12.5, 8, 4.41, 3.25, true)
  roof(p, l, 9.7, 7.55, 3, 8.36, 10.5, 2.74)
  roof(p, l, 3.94, 7.66, 2.23, 9.53, 9.78, 4.83, true)
  facade(p, l, 1.04, 5.84, 4.12, 3.71, 4.49, 2.82, true)
  roof(p, l, 1.04, 7.26, 5.84, 6, 5.63, 2.86, true)
  sign(s, '湖 心 亭', 5.89, 3.71, 7.94, 3.66, 0.94, '#ffda78', '#271d1d')
  for (const z of [0, 2.9, 6]) lantern(p, l, -1, 3.37, z, 0.9)
  for (const x of [0.26, 2.02, 9.84, 11.67]) lantern(p, l, x, 3.32, 7.97, 0.86)
  for (const [x, z, name] of [
    [14.5, -24, '豫 園'],
    [23, 42, '豫園商城'],
  ] as const) {
    const w = x === 23 ? 4 : 3
    for (const k of [-1, 1]) {
      tube(p, red, x + k * w, 2.4, z, 0.26, 0.31, 4.8)
      box(p, edge, x + k * w, 0.38, z, 0.88, 0.76, 0.89)
      lantern(p, l, x + k * (w - 0.72), 3.19, z, 0.32)
    }
    box(p, wood, x, 4.28, z, 2 * w + 0.96, 1.36, 1.16)
    roof(p, l, x, 4.92, z, 2 * w + 2.37, 3.61, 1.55)
    sign(s, name, x, 4.21, z + 0.605, 3.74, 1.06, cream, '#193936')
  }
  for (const v of walls) {
    const a = group(p, v.x, 0, v.z),
      len = Math.max(v.w, v.d)
    if (v.d > v.w) a.rotation.y = Math.PI / 2
    box(a, white, 0, 1.7, 0, len, 3.4, 0.58)
    for (let i = 0; i < len; i++) {
      const h = 3.59 + 0.44 * Math.cos(i * 0.56)
      box(a, white, i + 0.5 - len / 2, h / 2, 0, 1.01, h, 0.57)
      box(a, tile, i + 0.5 - len / 2, h, 0, 1.09, 0.31, 0.92).rotation.z = -0.25 * Math.sin(i * 0.56)
      if (i % 5 === 2 && i + 2 < len) {
        for (const k of [-1, 1]) {
          const dx = i + 0.5 - len / 2
          tube(a, edge, dx, 1.91, k * 0.31, 0.89, 0.89, 0.105, 8).rotation.x = Math.PI / 2
          for (const j of [-1, 0, 1]) {
            box(a, cream, dx + j * 0.34, 1.91, k * 0.38, 0.045, 1.42, 0.061)
            box(a, cream, dx, 1.91 + j * 0.34, k * 0.38, 1.42, 0.045, 0.061)
          }
        }
      }
    }
  }
  // Circular opening in a plastered cross wall, with dark stone reveals.
  for (const k of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const dx = ((i + 0.5) * 2.6) / 16
      const top = 1.84 + Math.sqrt(2.56 ** 2 - dx ** 2)
      box(p, white, 38.8 + k * dx, (top + 4.72) / 2, -17, 0.17, 4.72 - top, 0.55)
    }
    box(p, white, 38.8 + k * 2.75, 2.34, -17, 0.34, 4.68, 0.55)
  }
  box(p, tile, 38.8, 4.81, -17, 6.44, 0.27, 0.89)
  mesh(p, new T.TorusGeometry(2.55, 0.176, 8, 52), tile, 38.8, 1.84, -17)
  sign(s, '玉华境', 38.8, 4.58, -16.63, 1.75, 0.43, cream, wood)
  // Clay dragon riding the garden wall.
  const head = group(p, 9.6, 4.08, -24)
  ball(head, tile, 0, 0, 0, 0.99, 0.71, 0.67, 1)
  ball(head, edge, 0.7, -0.16, 0.28, 0.7, 0.29, 0.51, 1)
  for (const k of [-1, 1]) {
    rod(head, brass, [-0.42, 0.2, 0.35 * k], [-0.87, 1.39, 0.58 * k], 0.15, 0.033)
    ball(head, cream, 0.38, 0.19, 0.54 * k, 0.21)
    ball(head, '#141920', 0.46, 0.2, 0.67 * k, 0.115)
    tube(head, cream, 0.96, -0.49, 0.35 * k, 0.087, 0, 0.29)
  }
}
