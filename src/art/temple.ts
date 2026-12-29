import * as T from 'three'
import { box, ball, tube, rod, mesh, group, sign, put, texture, type Parent } from './shapes'
const timber = '#804524',
  claret = '#49281e',
  vermilion = '#834324',
  brass = '#f6b847',
  rim = '#ffde70',
  tile = '#cf8724',
  cream = '#ffe3b4',
  ink = '#283541',
  jade = '#b77b3f'
const tau = Math.PI * 2

// Four sloping faces meet along a short ridge. Each rafter curves towards
// the corners and curls upwards again at the very edge of the eaves.
function roof(
  p: Parent,
  l: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  ribs = 20,
) {
  const ridge = (w - d) * 0.5
  const verts: number[] = []
  for (let j = 0; j < 4; j++) {
    const point = (u: number, t: number) => {
      const a = (j % 2 ? d * t : w * t + (1 - t) * ridge * 2) * u * 0.5
      const b = d * 0.5 * t
      const lift = h * ((1 - t) ** 1.6 + 0.33 * Math.pow(Math.abs(u), 3) * t ** 2 + 0.077 * t ** 9)
      return [x + [a, ridge + b, -a, -ridge - b][j], y + lift, z + [b, -a, -b, a][j]]
    }
    const fine = ribs >= 40 && j === 0
    const n = j % 2 ? Math.max(6, Math.round((ribs * d) / w)) : ribs
    for (let i = 0; i < n; i++) {
      const u = (i / n) * 2 - 1,
        v = ((i + 1) / n) * 2 - 1
      for (let k = 0; k < 6; k++) {
        const a = point(u, k / 6),
          b = point(v, k / 6),
          c = point(u, (k + 1) / 6),
          e = point(v, (k + 1) / 6)
        verts.push(...a, ...c, ...e, ...a, ...e, ...b)
        if (i === 0 || fine || (i % 2 === 0 && k >= 3))
          rod(p, i ? brass : rim, a, c, i ? (fine ? 0.066 : 0.046) : 0.118, undefined, 5)
      }
      const a = point(u, 1),
        b = point(v, 1)
      rod(p, claret, [a[0], a[1] - 0.19, a[2]], [b[0], b[1] - 0.19, b[2]], 0.176, 0.176, 6)
      rod(p, rim, a, b, 0.124, 0.124, 6)
      if (fine || i % 2 === 0) ball(p, brass, a[0], a[1], a[2], 0.152, 0.152, 0.152, 0)
      rod(l, '#ffd35c', a, b, 0.135, 0.135, 6)
    }
    const tip = point(1, 1)
    const hook = [
      tip[0] + Math.sign(tip[0] - x) * 0.34,
      tip[1] + 0.56,
      tip[2] + Math.sign(tip[2] - z) * 0.34,
    ]
    rod(p, brass, tip, hook, 0.196, 0.041)
    ball(p, rim, hook[0], hook[1], hook[2], 0.093, 0.103, 0.093, 1)
    tube(p, brass, tip[0], tip[1] - 0.57, tip[2], 0.081, 0.21, 0.38, 8)
    ball(p, vermilion, tip[0], tip[1] - 0.87, tip[2], 0.087, 0.2, 0.087, 0)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.computeVertexNormals()
  mesh(p, geo, tile, 0, 0, 0)
  {
    const underside = geo.clone()
    const indices = []
    for (let i = 0; i < verts.length / 3; i += 3) indices.push(i, i + 2, i + 1)
    underside.setIndex(indices)
    underside.computeVertexNormals()
    mesh(p, underside, claret, 0, -0.08, 0)
  }
  if (ridge > 0.12) {
    box(p, brass, x, y + h + 0.11, z, ridge * 2 + 0.56, 0.35, 0.39)
    for (const k of [-1, 1]) {
      ball(p, rim, x + k * ridge, y + h + 0.35, z, 0.24, 0.42, 0.24, 1)
      rod(
        p,
        brass,
        [x + k * ridge, y + h + 0.2, z],
        [x + k * (ridge + 0.46), y + h + 0.77, z],
        0.22,
        0.04,
      )
    }
  }
}
export function lantern(p: Parent, l: Parent, x: number, y: number, z: number, size = 1) {
  ball(p, '#ed3921', x, y, z, 0.38 * size, 0.48 * size, 0.38 * size, 1)
  ball(l, '#ff5b24', x, y, z, 0.39 * size, 0.49 * size, 0.39 * size, 1)
  for (const k of [-1, 1])
    tube(p, brass, x, y + k * 0.42 * size, z, 0.24 * size, 0.24 * size, 0.105 * size, 10)
  tube(p, brass, x, y - 0.72 * size, z, 0.037 * size, 0.083 * size, 0.51 * size)
}
function pillar(p: Parent, x: number, y: number, z: number, h: number, r = 0.24) {
  tube(p, vermilion, x, y + h * 0.5, z, r * 0.91, r, h, 12)
  tube(p, '#d4c4ab', x, y + 0.3, z, r * 1.4, r * 1.7, 0.6, 8)
  for (const v of [0.66, h - 0.88, h - 0.38]) tube(p, brass, x, y + v, z, r * 1.15, r * 1.19, 0.135, 12)
  for (let j = 0; j < 3; j++)
    box(
      p,
      [timber, jade, claret][j],
      x,
      y + h - 0.69 + j * 0.25,
      z,
      0.84 + j * 0.41,
      0.24,
      0.85 + j * 0.39,
    )
}
function lattice(p: Parent, l: Parent, x: number, y: number, z: number, w: number, h: number) {
  box(p, claret, x, y, z, w + 0.16, h + 0.21, 0.23)
  box(p, '#473434', x, y, z + 0.14, w, h, 0.09)
  box(l, '#ffae42', x, y, z + 0.197, w - 0.03, h - 0.03, 0.02)
  for (let j = -3; j <= 3; j++) box(p, timber, x + (j * w) / 7, y, z + 0.23, 0.067, h, 0.07)
  for (const k of [-1, 1])
    for (const t of [0.24, 0.36, 0.43]) box(p, timber, x, y + k * h * t, z + 0.23, w, 0.075, 0.08)
}
function plaque(s: Parent, p: Parent, title: string, x: number, y: number, z: number, w: number) {
  box(p, claret, x, y, z, w + 0.47, w * 0.4 + 0.32, 0.24)
  box(p, brass, x, y, z + 0.145, w + 0.19, w * 0.4 + 0.12, 0.12)
  box(p, ink, x, y, z + 0.229, w, w * 0.4, 0.08)
  sign(s, title, x, y, z + 0.279, w - 0.1, w * 0.39, rim, '#242c38')
}
function hall(
  s: Parent,
  p: Parent,
  l: Parent,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  title: string,
) {
  box(p, timber, x, h * 0.5, z, w, h, d)
  for (const y of [0.46, h - 1.01, h - 0.31])
    box(p, y < 1 ? '#e3cfaa' : claret, x, y, z, w + 0.74, 0.46, d + 0.74)
  const n = w > 10 ? 8 : 4
  for (let i = 0; i <= n; i++) {
    const px = x + w * (i / n - 0.5)
    pillar(p, px, 0, z + d * 0.5 + 0.44, h)
    if (i < n) lattice(p, l, px + (w / n) * 0.5, h * 0.46, z + d * 0.5, w / n - 0.39, h * 0.55)
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) pillar(p, x + k * (w / 2 + 0.17), 0, z - d / 2 + (d * i) / 4, h, 0.2)
    lantern(p, l, x + k * w * 0.34, h - 1.7, z + d * 0.5 + 1.16, 1.35)
  }
  box(p, jade, x, h - 0.65, z + d * 0.5 + 0.16, w, 0.28, 0.51)
  roof(p, l, x, h, z, w + 3.7, d + 3.54, h * 0.42, n * 4)
  plaque(s, p, title, x, h - 1.26, z + d * 0.5 + 1.42, w > 10 ? 4.49 : 3.24)
}
function lions(p: Parent, x: number, z: number) {
  const a = group(p, x, 0, z)
  const stone = '#283332',
    light = '#53605a'
  a.rotation.y = -Math.sign(x) * 0.23
  box(a, stone, 0, 0.36, 0, 1.55, 0.72, 1.54)
  box(a, light, 0, 0.78, 0, 1.74, 0.17, 1.74)
  ball(a, stone, 0, 1.43, 0, 0.61, 0.77, 0.54, 1)
  for (const k of [-1, 1]) {
    ball(a, light, k * 0.35, 1.27, 0.35, 0.23, 0.54, 0.22, 1)
    ball(a, light, k * 0.35, 0.97, 0.51, 0.24, 0.16, 0.33, 1)
  }
  ball(a, light, 0, 2.08, 0.16, 0.71, 0.67, 0.61, 1)
  for (let i = 0; i < 11; i++) {
    const v = (tau * i) / 11
    ball(a, stone, 0.62 * Math.sin(v), 2.14 + 0.59 * Math.cos(v), 0.25, 0.235, 0.24, 0.22, 1)
  }
  for (const k of [-1, 1]) {
    ball(a, claret, k * 0.24, 2.19, 0.73, 0.089, 0.114, 0.074, 1)
    ball(a, light, k * 0.17, 1.93, 0.72, 0.22, 0.17, 0.16, 1)
  }
  ball(a, stone, 0, 2.06, 0.86, 0.14, 0.095, 0.095, 1)
}
const granite = '#d1bca3',
  ivory = '#f8eed9',
  bronze = '#38423b'

// The arch is cut out of the full depth of the wall, so both faces and
// the underside remain visible to the follow camera as it passes through.
function stoneGate(p: Parent, x: number, front: number, w: number, doors: number[]) {
  const a = group(p, x, 0, front),
    shape = new T.Shape()
  shape.moveTo(-w / 2, 0)
  const radius = (cx: number) => (!x && !cx ? 2.2 : 1.55)
  for (const cx of doors) {
    const r = radius(cx),
      open = !x && !cx
    shape.lineTo(cx - r, 0)
    shape.lineTo(cx - r, 2)
    shape.absarc(cx, 2, r, Math.PI, 0, true)
    shape.lineTo(cx + r, 0)
    for (const k of [-1, 1]) {
      box(a, '#af947c', cx + k * (r + 0.19), 1, 0.03, 0.38, 2, 0.19)
      box(a, '#e3d2ba', cx + k * (r + 0.16), 1, 0.14, 0.22, 2, 0.13)
      box(a, ivory, cx + k * (r + 0.19), 2, 0.15, 0.48, 0.14, 0.21)
    }
    for (let i = 0; i < 21; i++) {
      const t = Math.PI * ((i + 0.5) / 21)
      for (const [offset, h, depth, color] of [
        [0.22, 0.36, 0.11, '#ae947a'],
        [0.18, 0.24, 0.2, i % 2 ? '#e2ceb2' : '#efddc3'],
        [0.035, 0.055, 0.23, '#aa8d70'],
      ] as const)
        box(
          a,
          color,
          cx + (r + offset) * Math.cos(t),
          2 + (r + offset) * Math.sin(t),
          depth,
          h,
          (r + offset) * 0.15,
          0.16,
        ).rotation.z = t
    }
    if (open) continue
    for (let j = -6; j <= 6; j++) {
      const dx = (j * r) / 6.5,
        h = 2 + Math.sqrt(r * r - dx * dx)
      box(a, j % 2 ? '#6b341e' : '#7a3e21', cx + dx, h / 2, -0.21, r / 6.5 - 0.012, h, 0.2)
      if (j % 2)
        for (let row = 0; row < 6; row++) {
          if (0.38 + row * 0.51 < h - 0.1)
            ball(a, '#d39746', cx + dx, 0.38 + row * 0.51, -0.09, 0.049, 0.049, 0.047, 0)
        }
    }
    box(a, claret, cx, 1.76, -0.08, 0.056, 3.5, 0.05)
    for (const k of [-1, 1]) {
      const dx = cx + k * 0.31
      ball(a, bronze, dx, 1.67, -0.06, 0.145, 0.145, 0.085, 1)
      mesh(a, new T.TorusGeometry(0.128, 0.029, 5, 14), bronze, dx, 1.54, 0.017)
    }
  }
  shape.lineTo(w / 2, 0)
  shape.lineTo(w / 2, 4.79)
  shape.lineTo(-w / 2, 4.79)
  shape.closePath()
  mesh(
    a,
    new T.ExtrudeGeometry(shape, {
      depth: 5,
      bevelSegments: 1,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      curveSegments: 16,
    }),
    granite,
    0,
    0,
    -5,
  )
  // Broken horizontal mortar joints stop at each arch moulding.
  for (let j = 0; j < 8; j++) {
    const y = 0.54 + j * 0.58
    let left = -w / 2
    for (const cx of [...doors, w / 2]) {
      const r =
        cx === w / 2 ? 0 : Math.sqrt(Math.max(0, (radius(cx) + 0.34) ** 2 - Math.max(0, y - 2) ** 2))
      const span = cx - r - left
      if (span > 0.03) box(a, '#b49e88', left + span / 2, y, 0.006, span, 0.024, 0.015)
      for (let u = left + 1 + (j % 2) * 0.88; u < cx - r - 0.5; u += 2.1)
        box(a, '#bba792', u, y - 0.28, 0.007, 0.018, 0.55, 0.015)
      left = cx + r
    }
  }
  for (const [y, h, ext, col] of [
    [4.5, 0.14, 0.22, '#ac927d'],
    [4.68, 0.22, 0.37, '#e5d2b9'],
    [4.88, 0.22, 0.54, ivory],
  ] as const)
    box(a, col, 0, y, -2.5, w + ext, h, 5 + ext * 2)
  for (const k of [-1, 1]) {
    const b = group(a, 0, 4.98, k === 1 ? 0.37 : -5.37)
    box(b, '#e8dfcc', 0, 0.22, 0, w, 0.44, 0.19)
    for (const y of [0.5, 0.92]) box(b, ivory, 0, y, 0, w, 0.098, 0.16)
    const n = Math.round(w / 1.46)
    for (let i = 0; i <= n; i++) {
      const xx = w * (i / n - 0.5)
      box(b, ivory, xx, 0.57, 0, 0.145, 1.14, 0.18)
      ball(b, ivory, xx, 1.15, 0, 0.127, 0.17, 0.127, 1)
      if (i < n) box(b, ivory, xx + w / (2 * n), 0.69, 0, 0.085, 0.42, 0.12)
    }
  }
}

function medallion(p: Parent, x: number, y: number, z: number, r: number) {
  tube(p, bronze, x, y, z, r, r, 0.13, 24).rotation.x = Math.PI / 2
  mesh(p, new T.TorusGeometry(0.88 * r, 0.045, 5, 24), '#796337', x, y, z + 0.061)
  for (let i = 0; i < 8; i++)
    box(p, '#8c774a', x, y, z + 0.084, 0.057, 1.6 * r, 0.03).rotation.z = (i * Math.PI) / 8
  ball(p, brass, x, y, z + 0.09, r * 0.21, r * 0.21, 0.08, 1)
}

function gallery(
  p: Parent,
  l: Parent,
  x: number,
  z: number,
  y: number,
  width: number,
  h: number,
  n: number,
) {
  box(p, '#57301f', x, y + h / 2, z, width, h, 4.52)
  for (const k of [-1, 1]) {
    for (let j = 0; j <= n; j++) {
      const dx = x + width * (j / n - 0.5)
      pillar(p, dx, y, z + k * 2.61, h, 0.19)
      for (const dir of [-1, 1]) {
        box(p, '#a26435', dx + dir * 0.31, y + h - 0.51, z + k * 3.11, 0.68, 0.13, 0.25).rotation.z =
          dir * 0.64
        box(p, timber, dx + dir * 0.55, y + h - 0.26, z + k * 3.16, 0.19, 0.35, 0.49)
      }
      if (j < n)
        lattice(
          p,
          l,
          dx + width / (2 * n),
          y + h * 0.48,
          z + (k === 1 ? 2.27 : -2.59),
          width / n - 0.31,
          h * 0.68,
        )
    }
    box(p, claret, x, y + h - 0.12, z + k * 3.28, width + 0.78, 0.32, 0.41)
  }
}

function frontElevation(s: Parent, p: Parent, l: Parent) {
  stoneGate(p, 0, -0.12, 20, [-5.45, 0, 5.45])
  gallery(p, l, 0, -2.62, 4.92, 18.8, 4.12, 8)
  roof(p, l, 0, 9, -2.62, 22.6, 9.5, 2.94, 82)
  // The street-facing tablet is read right to left.
  box(p, '#573322', 0, 5.78, 0.52, 4.87, 2.06, 0.26)
  const tablet = texture(768, 312, (c) => {
    c.fillStyle = '#402218'
    c.fillRect(0, 0, 768, 312)
    c.strokeStyle = '#dfae5c'
    c.lineWidth = 7
    c.strokeRect(9, 9, 750, 294)
    c.lineWidth = 2
    c.strokeRect(19, 19, 730, 274)
    c.fillStyle = '#ffda78'
    c.font = 'bold 201px KaiTi, STKaiti, "Microsoft YaHei", serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const [i, v] of [...'寺安靜'].entries()) c.fillText(v, 161 + i * 223, 164)
  })
  put(
    s,
    new T.Mesh(new T.PlaneGeometry(4.71, 1.91), new T.MeshBasicMaterial({ map: tablet })),
    0,
    5.78,
    0.664,
  )
  box(p, '#6a4221', 0, 12.22, -2.62, 12.82, 0.52, 0.49)
  box(p, rim, 0, 12.52, -2.62, 13.08, 0.104, 0.58)
  for (let j = -4; j <= 4; j++) ball(p, brass, j * 1.31, 12.24, -2.34, 0.119, 0.129, 0.051, 0)
  for (const k of [-1, 1]) {
    medallion(p, k * 8.35, 3.15, 0.008, 0.93)
    lions(p, k * 8.47, 1.14)
    const lamp = group(p, k * 3.42, 0, 1.46)
    for (const [y, r, t, h] of [
      [0.21, 0.44, 0.64, 0.42],
      [1.16, 0.149, 0.25, 1.56],
      [2, 0.51, 0.28, 0.23],
      [2.52, 0.4, 0.42, 0.88],
      [3.18, 0.18, 0.79, 0.48],
    ])
      tube(lamp, bronze, 0, y, 0, r, t, h, 8)
    for (let i = 0; i < 4; i++) {
      const d = group(lamp)
      d.rotation.y = (i * Math.PI) / 2
      box(d, '#c5ac76', 0, 2.51, 0.39, 0.34, 0.57, 0.05)
      box(d, bronze, 0, 2.51, 0.43, 0.046, 0.59, 0.05)
      rod(d, bronze, [0, 2.98, 0.6], [0, 3.18, 0.87], 0.09, 0.02)
    }
    ball(lamp, brass, 0, 3.55, 0, 0.19, 0.22, 0.19, 1)
    ball(l, '#ffb62c', 3.42 * k, 2.54, 1.46, 0.46, 0.46, 0.46, 1)
    // Set-back belfries with a gilded gable above the lower skirt roof.
    const x = k * 18,
      z = -4.62
    stoneGate(p, x, z + 2.5, 16, k === 1 ? [-4.4, 1.7] : [-1.7, 4.4])
    for (let j = 0; j < 2; j++) {
      const px = x + k * (j ? 5.42 : -1.37)
      box(p, '#977443', px, 2.54, z + 2.57, 1.54, 1.54, 0.16)
      medallion(p, px, 2.54, z + 2.7, 0.62)
    }
    gallery(p, l, x, z, 4.96, 15.4, 3.56, 7)
    roof(p, l, x, 8.48, z, 17.7, 9.16, 2.23, 54)
    gallery(p, l, x, z, 9.31, 10.64, 2.81, 5)
    roof(p, l, x, 12.09, z, 14, 9.21, 2.69, 48)
    const gz = z + 2.98
    for (let j = 0; j < 18; j++) box(p, claret, x, 12.81 + j * 0.111, gz, 7 * (1 - j / 18), 0.13, 0.38)
    for (const dir of [-1, 1]) {
      rod(p, brass, [x, 14.86, gz + 0.22], [x + dir * 3.63, 12.8, gz + 0.22], 0.15)
      rod(p, rim, [x, 14.64, gz + 0.23], [x + dir * 3.24, 12.79, gz + 0.23], 0.052)
    }
    medallion(p, x, 13.37, gz + 0.28, 0.48)
    tube(p, brass, x, 15.51, z, 0.06, 0.44, 1.4, 12)
    ball(p, rim, x, 16.28, z, 0.23, 0.34, 0.23, 1)
    for (let j = 0; j < 4; j++) {
      const t = 0.22 + j * 0.18,
        u = k * (6.55 + 4.75 * t),
        v = 9 + 2.94 * ((1 - t) ** 1.6 + 0.33 * t * t + 0.077 * t ** 9),
        pz = -2.62 + 4.75 * t
      ball(p, brass, u, v + 0.14, pz, 0.26, 0.26, 0.22, 1)
      ball(p, rim, u + k * 0.14, v + 0.38, pz + 0.09, 0.16, 0.18, 0.16, 1)
      rod(p, brass, [u - k * 0.15, v + 0.17, pz], [u - k * 0.3, v + 0.44, pz - 0.12], 0.085, 0.019)
    }
  }
}
function lionPillar(p: Parent) {
  const a = group(p, -26, 0, 3)
  for (const [y, r, b, h] of [
    [0.21, 1.33, 1.54, 0.42],
    [0.78, 1.06, 1.08, 0.76],
    [1.32, 1.21, 1.18, 0.32],
    [7.05, 0.52, 0.63, 11.3],
    [13, 1.22, 0.61, 0.72],
    [13.53, 1.26, 1.32, 0.34],
  ])
    tube(a, granite, 0, y, 0, r, b, h, 16)
  for (const y of [1.66, 2.21, 11.9, 12.56, 13.31, 13.73])
    tube(a, brass, 0, y, 0, y > 13 ? 1.31 : 0.7, y > 13 ? 1.28 : 0.7, 0.12, 16)
  for (let i = 0; i < 4; i++) {
    const d = group(a)
    d.rotation.y = (i * Math.PI) / 2
    ball(d, brass, 0, 14.37, 0.59, 0.5, 0.79, 0.48, 1)
    ball(d, brass, 0, 15.06, 0.72, 0.57, 0.52, 0.54, 1)
    ball(d, rim, 0, 14.96, 1.14, 0.33, 0.25, 0.21, 1)
    for (const k of [-1, 1]) {
      ball(d, brass, k * 0.31, 14.19, 0.96, 0.136, 0.47, 0.17, 1)
      ball(d, claret, k * 0.2, 15.19, 1.15, 0.06, 0.069, 0.06, 0)
    }
  }
}
export function temple(s: Parent, p: Parent, l: Parent) {
  frontElevation(s, p, l)
  lionPillar(p)
  for (const k of [-1, 1]) {
    box(p, cream, k * 23.5, 1.81, -18, 0.96, 3.62, 31)
    box(p, timber, k * 23.5, 3.82, -18, 1.44, 0.28, 31.6)
    for (let j = 0; j < 9; j++) {
      const z = -6 - j * 3.24
      pillar(p, k * 22.44, 0, z, 4, 0.17)
      if (j % 2 === 0) lantern(p, l, k * 22.16, 2.83, z)
    }
    box(p, brass, k * 22.93, 4.1, -18, 3.1, 0.3, 30)
    hall(s, p, l, k * 18, -32, 11, 3, 5, k < 0 ? '松风' : '竹影')
  }
  hall(s, p, l, 0, -28, 21, 11, 8.3, '大 雄 宝 殿')
  box(p, timber, 0, 10.7, -28, 15.1, 4.38, 7.94)
  for (let i = -4; i <= 4; i++) lattice(p, l, i * 1.64, 11.68, -23.93, 1.31, 1.85)
  roof(p, l, 0, 12.81, -28, 19.6, 12.3, 5.39, 32)
  hall(s, p, l, 17, -17, 8, 8, 5.2, '钟 楼')
  box(p, timber, 17, 7.13, -17, 6.3, 3.33, 6.3)
  roof(p, l, 17, 8.8, -17, 9, 9, 3.24, 16)
  // Seven successively narrower eaves, octagonal galleries and a ringed spire.
  const tx = -17,
    tz = -25
  for (let i = 0; i < 7; i++) {
    const r = 4.73 - i * 0.35,
      y = i * 3.15
    tube(p, i ? timber : claret, tx, y + 1.58, tz, r * 0.69, r * 0.71, 3.2, 8)
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * tau) / 8
      const px = tx + Math.sin(a) * r * 0.646,
        pz = tz + Math.cos(a) * r * 0.646
      box(p, '#332838', px, y + 1.5, pz, r * 0.24, 1.47, 0.14).rotation.y = a
      box(l, '#ffd956', px, y + 1.5, pz, r * 0.22, 1.42, 0.17).rotation.y = a
      tube(
        p,
        vermilion,
        tx + Math.sin(a + tau / 16) * r * 0.72,
        y + 1.5,
        tz + Math.cos(a + tau / 16) * r * 0.72,
        0.12,
        0.16,
        3,
        8,
      )
      const b = a + tau / 16
      rod(
        p,
        brass,
        [tx + Math.sin(b) * r * 0.51, y + 3.9, tz + Math.cos(b) * r * 0.51],
        [tx + Math.sin(b) * r, y + 3, tz + Math.cos(b) * r],
        0.12,
      )
      ball(l, '#ffe497', tx + Math.sin(b) * r, y + 3, tz + Math.cos(b) * r, 0.145, 0.145, 0.145, 0)
    }
    tube(p, brass, tx, y + 2.5, tz, r * 0.86, r * 0.86, 0.18, 8)
    tube(p, tile, tx, y + 3.22, tz, i === 6 ? 0.12 : r * 0.49, r, 1.11, 8)
    tube(p, rim, tx, y + 2.73, tz, r, r, 0.13, 8)
    tube(l, '#ffc44e', tx, y + 2.76, tz, r + 0.03, r + 0.03, 0.082, 8)
  }
  tube(p, brass, tx, 25, tz, 0.06, 0.53, 5.6)
  for (let i = 0; i < 8; i++)
    tube(p, rim, tx, 23.1 + i * 0.43, tz, 0.93 - i * 0.083, 1 - i * 0.083, 0.21, 12)
  for (const dx of [-1.26, 1.26])
    for (const dz of [-1.26, 1.26]) {
      tube(p, brass, tx + dx, 23.46, tz + dz, 0.06, 0.47, 3.36, 8)
      for (let i = 0; i < 5; i++)
        tube(p, rim, tx + dx, 22.5 + i * 0.38, tz + dz, 0.54 - i * 0.071, 0.59 - i * 0.071, 0.12, 8)
    }
  ball(p, rim, tx, 27.8, tz, 0.28, 0.47, 0.28, 1)
}
