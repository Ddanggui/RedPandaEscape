import * as T from 'three'
import { texture, group, box, ball, tube, bake, rod, sign, mesh, type Parent } from './shapes'
import { buildings } from '../game/city'
import { random } from '../game/rules'
import { baseZ } from '../game/pudong'
const ivory = '#f6dfb9',
  brass = '#b78340',
  slate = '#374f5d',
  gold = '#ffd080',
  neon = '#fa4788',
  ice = '#70ebff'

function arcades(s: Parent, lit: Parent) {
  const masonry = group(s),
    rand = random(421)
  buildings.forEach((b) => {
    const block = group(masonry, b.x, 0, b.z),
      l = group(lit, b.x, 0, b.z)
    l.rotation.y = block.rotation.y = b.x < 0 ? Math.PI / 2 : -Math.PI / 2
    const w = b.d,
      h = b.h,
      d = b.w
    for (const dir of [0, 1, -1]) {
      const face = group(block),
        lights = group(l)
      face.rotation.y = lights.rotation.y = (dir * Math.PI) / 2
      const span = dir ? d : w,
        f = (dir ? w : d) * 0.5
      for (let y = 5.8; y < h - 1; y += 2.9) {
        for (let x = -span / 2 + 1.46; x < span / 2 - 0.99; x += 2.45) {
          if (rand() > 0.32)
            box(lights, rand() > 0.2 ? '#ffce7c' : '#a4e4ff', x, y + 0.1, f + 0.17, 1.15, 1.31, 0.025)
          box(face, slate, x, y + 0.07, f + 0.21, 0.056, 1.52, 0.08)
          box(face, ivory, x, y + 0.41, f + 0.21, 1.26, 0.064, 0.076)
          box(face, ivory, x, y + 1.01, f + 0.13, 1.84, 0.17, 0.42)
        }
        box(lights, gold, 0, y - 1.23, f + 0.15, span, 0.052, 0.09)
      }
      if (dir === 0) {
        for (const k of [-1, 1]) {
          box(face, ivory, k * (span / 2 - 0.26), h / 2 + 2, f, 0.47, h - 4, 0.55)
          box(face, brass, k * (span / 2 - 0.26), h / 2 + 2, f + 0.29, 0.16, h - 4, 0.07)
        }
        for (let y = 4.9; y < h - 2; y += 5.8) {
          box(face, ivory, 0, y, f + 0.52, span - 0.61, 0.19, 1.22)
          for (let k = 0; k < 25; k++)
            box(face, slate, ((k - 12) * (span - 0.65)) / 24, y + 0.43, f + 1.02, 0.06, 0.84, 0.07)
          box(face, slate, 0, y + 0.83, f + 1.02, span - 0.54, 0.091, 0.11)
          box(lights, gold, 0, y - 0.06, f + 1.14, span - 0.63, 0.078, 0.05)
        }
      }
    }
    // Corner lantern and a colonnaded octagonal belvedere above the western shops.
    if (Math.abs(b.x) === 21 && b.z === 37) {
      const k = b.x > 0 ? 1 : -1
      const pavilion = group(block, k * 3, h + 0.5, 3.5)
      tube(pavilion, ivory, 0, 0.34, 0, 2.62, 2.88, 0.68, 8)
      tube(pavilion, slate, 0, 1.61, 0, 1.65, 1.72, 2.49, 8)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          x = Math.sin(a) * 2.15,
          z = Math.cos(a) * 2.15
        tube(pavilion, ivory, x, 1.78, z, 0.18, 0.24, 2.61)
        tube(l, gold, k * 3 + x, h + 2.3, 3.5 + z, 0.13, 0.16, 2.49)
      }
      tube(pavilion, ivory, 0, 3.13, 0, 2.79, 2.48, 0.55, 8)
      tube(pavilion, '#377779', 0, 4.49, 0, 0.43, 2.78, 2.27, 8)
      tube(pavilion, brass, 0, 6.1, 0, 0.05, 0.15, 1.75)
      ball(l, gold, k * 3, h + 7.36, 3.5, 0.23)
      const banner = group(s, b.x, 0, b.z)
      banner.rotation.y = block.rotation.y
      sign(
        banner,
        k === 1 ? '沪上商厦' : '永安百货',
        0,
        h + 0.77,
        d / 2 + 0.5,
        7.26,
        1.6,
        '#ffeac0',
        '#ac1e26',
      )
    }
    if (Math.abs(b.x) === 21 && b.z === 9) {
      const banner = group(s, b.x, 0, b.z)
      banner.rotation.y = block.rotation.y
      const x = (b.x < 0 ? -1 : 1) * (w / 2 - 1)
      const letters = b.x < 0 ? '南京东路' : '上海时光'
      box(block, '#7e262b', x, 8.5, d / 2 + 1.55, 1.45, 6.24, 0.54)
      for (let n = 0; n < 4; n++)
        sign(banner, letters[n], x, 10.68 - 1.46 * n, d / 2 + 1.84, 1.34, 1.45, '#ffedbb', '#c42838')
      for (const side of [-1, 1]) box(l, gold, x + 0.69 * side, 8.5, d / 2 + 1.87, 0.056, 6.19, 0.07)
    }
  })
  // Brass inlays and rosettes embedded in the pedestrian strip.
  for (let z = -23; z < 46; z += 2) {
    if ([-6, 24].some((a) => Math.abs(z - a) < 5)) continue
    for (const x of [4.45, 5.55]) box(masonry, brass, x, 0.023, z, 0.071, 0.012, 2)
    tube(masonry, '#f7c05b', 5, 0.026, z, 0.35, 0.35, 0.016, 8)
    box(masonry, '#9b552b', 5, 0.038, z, 0.31, 0.009, 0.31).rotation.y = Math.PI / 4
  }
  bake(masonry, false)
}
function skyline(s: Parent, lit: Parent, east: boolean) {
  const rand = random(997)
  const pearl = group(lit, east ? 0 : -6, 0, east ? baseZ : -89)
  for (const [y, r] of east
    ? [
        [13, 6],
        [34, 4.6],
        [43, 1.85],
      ]
    : [
        [9, 3.9],
        [24.5, 2.85],
        [30, 1.12],
      ]) {
    for (const k of [-1, 1]) {
      tube(pearl, '#ffb1dc', 0, y + k * r * 0.187, 0, r * 1.03, r * 1.03, 0.105, 40)
      tube(pearl, neon, 0, y + k * r * 0.38, 0, r * 0.946, r * 0.946, r * 0.28, 40)
    }
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16
      box(
        pearl,
        j % 3 ? neon : '#ffefab',
        r * 1.04 * Math.sin(a),
        y,
        r * 1.04 * Math.cos(a),
        0.12,
        r * 0.28,
        0.12,
      )
    }
  }
  for (const k of [-1, 1])
    rod(pearl, ice, [k * (east ? 7 : 4), 0, east ? -3 : 2], [k * 1.21, east ? 14 : 10, 1], 0.076)
  for (const k of [-1, 1])
    rod(pearl, '#ffb3dd', [k * 1.65, east ? 13 : 9, 1.15], [k * 1.65, east ? 34 : 24, 1.15], 0.081)
  const twist = group(lit, east ? 22 : 14, 0, east ? -47 : -95)
  for (let j = 0; j < (east ? 30 : 21); j++) {
    const a = group(twist, 0, east ? 2.27 + 2.4 * j : 1.9 + j * 1.99, 0)
    a.rotation.y = j * (east ? 0.057 : 0.065)
    const w = east ? 13 - 0.198 * j : 8.4 - 0.15 * j
    box(a, j % 6 === 0 ? '#d2faff' : '#39c0fc', 0, 0, 0, w + 0.16, 0.14, w * 0.82 + 0.17)
    for (const k of [-1, 1]) box(a, ice, k * w * 0.5, -1, w * 0.41, 0.12, 2.17, 0.15)
  }
  const gate = group(lit, east ? -20 : 25, 0, east ? -53 : -92)
  const h = east ? 56 : 33,
    half = east ? 4.65 : 2.78,
    z = east ? 3.77 : 2.81
  for (const k of [-1, 1]) box(gate, ice, k * half, h / 2, z, 0.24, h, 0.16)
  for (const y of [h, h * 0.848]) box(gate, ice, 0, y, z, half * 2, 0.22, 0.16)
  for (let y = 1; y < h * 0.84; y += 1.2)
    for (let j = -3; j <= 3; j++)
      if (rand() > 0.56) box(gate, rand() > 0.45 ? ice : gold, (j * half) / 4, y, z, 0.62, 0.36, 0.05)
  for (let j = 0; j < (east ? 14 : 10); j++) {
    const w = east ? 11 - j * 0.63 : 6 - j * 0.5
    box(lit, gold, east ? 10 : 5, j * (east ? 3.4 : 3) + 1, east ? -58 : -90, w + 0.38, 0.16, w + 0.38)
  }
  // Broken vertical ribbons follow the ripples rather than duplicating the towers.
  const water = group(s)
  water.name = 'reflection'
  for (let j = -12; j <= 12; j++) {
    const x = j * 4.5
    for (let k = 0; k < 22; k++) {
      const c = east ? gold : Math.abs(x + 6) < 4 ? neon : x > 8 && x < 26 ? ice : gold
      box(
        water,
        c,
        x + (rand() - 0.5) * 2.2,
        east ? -0.24 : -0.18,
        (east ? 92 : -84) + (east ? -1 : 1) * (1 + k * 1.49 + rand()),
        0.23 + 2.9 * rand(),
        0.012,
        0.05 + 0.25 * rand(),
      )
    }
  }
  bake(water, false)
}
export function districtLights(s: T.Scene, east: boolean) {
  const glow = new T.MeshBasicMaterial({
    map: texture(96, 96, (c) => {
      const gradient = c.createRadialGradient(48, 48, 0, 48, 48, 48)
      gradient.addColorStop(0, '#ffcc65bb')
      gradient.addColorStop(0.53, '#ffac4355')
      gradient.addColorStop(1, '#ffab4900')
      c.fillStyle = gradient
      c.fillRect(0, 0, 96, 96)
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const pools = new T.InstancedMesh(new T.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), glow, east ? 10 : 8)
  pools.name = 'lamplight'
  let idx = 0
  s.add(pools)
  const lit = group(s)
  lit.name = 'illumination'
  if (!east) arcades(s, lit)
  skyline(s, lit, east)
  for (const k of [-1, 1]) {
    const x = k * (east ? 5.6 : 5.8)
    for (const z of east ? [35, 20, 1, -10, -27] : [36, 6, -19, -45]) {
      pools.setMatrixAt(idx++, new T.Matrix4().makeTranslation(x, 0.054, z))
      if (east) box(lit, '#fff4be', x, 3.85, z, 0.34, 0.17, 1.17)
      else for (const a of [-1, 1]) ball(lit, '#fff4be', x + 0.47 * a, 3.89, z, 0.255, 0.3, 0.255)
    }
  }
  if (east) {
    for (const k of [-1, 1])
      for (const z of [-15, 15]) {
        const w = z < 0 ? 14 : 12,
          h = z < 0 ? 26 : 18
        for (let j = 1; j < h; j += 2.32)
          for (let x = -4; x <= 4; x += 1.4) {
            box(lit, j % 3 < 1 ? gold : ice, 26 + x, j, z + k * (w / 2 + 0.1), 0.84, 0.48, 0.04)
            box(lit, j % 3 < 1 ? ice : gold, 26 + k * (w / 2 + 0.1), j, z + x, 0.04, 0.48, 0.84)
          }
      }
    for (const k of [-1, 1]) box(lit, ice, -20 + 7.35 * k, 2.5, -35.8, 0.13, 4.9, 0.13)
  } else {
    for (const k of [-1, 1]) {
      box(lit, gold, -64, 4.91, -30 + k * 3.84, 16, 0.08, 0.09)
      for (const x of [22, 38]) {
        for (const y of [3.4, 8.9, 11]) box(lit, gold, k * x, y, -24.03, 14.1, 0.13, 0.09)
        for (let j = -3; j <= 3; j++)
          for (const y of [2, 5.6, 8, 10.1])
            box(lit, gold, k * x + j * 1.95, y, -23.75, 0.83, 1.23, 0.06)
      }
    }
    for (let x = -94; x <= 94; x += 6)
      for (let y = 1; y < 9; y += 1.8) box(lit, x % 4 ? ice : gold, x, y, -98, 4.4, 0.22, 0.11)
  }
  bake(lit, false)
}
export function bundDetails(f: Parent, type: number, h: number) {
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.95
    const arch = mesh(f, new T.TorusGeometry(0.61, 0.105, 6, 14, Math.PI), ivory, x, 2.35, 4.69)
    arch.castShadow = false
    for (const k of [-1, 1]) box(f, ivory, x + k * 0.61, 1.45, 4.69, 0.18, 1.83, 0.29)
    box(f, brass, x, 1.83, 4.69, 1.17, 0.061, 0.08)
  }
  for (let j = -12; j <= 12; j++) box(f, ivory, j * 0.55, h + 0.99, 4.46, 0.17, 0.77, 0.29)
  box(f, ivory, 0, h + 1.43, 4.46, 14.2, 0.2, 0.45)
  if (type === 0) {
    for (let j = 0; j < 12; j++) {
      const x = Math.sin((j * Math.PI) / 6),
        z = Math.cos((j * Math.PI) / 6)
      tube(f, ivory, x * 3.05, h + 1.23, z * 3.05, 0.19, 0.22, 2.4)
      rod(f, brass, [3.36 * x, h + 2.3, 3.36 * z], [2.47 * x, h + 3.53, 2.47 * z], 0.078)
      rod(f, brass, [2.47 * x, h + 3.53, 2.47 * z], [0.4 * x, h + 4.45, 0.4 * z], 0.078)
    }
    tube(f, ivory, 0, h + 2.15, 0, 3.6, 3.72, 0.32, 24)
  }
  if (type === 1) {
    for (const k of [-1, 1]) box(f, ivory, k * 2.39, h + 4, 2.45, 0.34, 8, 0.5)
    for (let j = -2; j <= 2; j++) box(f, slate, j * 0.72, h + 2, 2.53, 0.35, 2.89, 0.11)
  }
}
