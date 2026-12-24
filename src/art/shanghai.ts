import type * as T from 'three'
import { box, ball, tube, rod, group, bake, sign, type Parent } from './shapes'
import { shops } from '../game/roam'
import { storefront, details } from './shops'
import { tree } from './park'
import { random } from '../game/rules'
import { buildings, trees, streets, spots } from '../game/city'
const cream = '#fff0c7',
  ink = '#23435c',
  red = '#dc3438',
  glass = '#417a9d'
function waterfront(s: Parent) {
  const p = group(s)
  const rand = random(245)
  box(p, '#35b9d9', 0, -0.46, -69, 238, 0.5, 46)
  for (let i = 0; i < 330; i++)
    box(
      p,
      i % 2 ? '#a0eef2' : '#7adbe7',
      rand() * 150 - 75,
      -0.2,
      -47 - 40 * rand(),
      0.4 + 3 * rand(),
      0.02,
      0.16,
    )
  box(p, '#e5b895', 0, 0, -91, 200, 2, 12)
  for (let x = -92; x <= 92; x += 6) {
    const h = 5 + rand() * 16,
      z = -103 - rand() * 10
    box(p, ['#578fc3', '#6bb7d1', '#658ab7'][Math.floor(rand() * 3)], x, h / 2, z, 5.85, h, 8)
    for (let y = 2; y < h; y += 1.7) box(p, '#addcea', x, y, z + 4, 5.6, 0.46, 0.12)
    ball(p, '#4c9d68', x, 1.8, -86, 4, 2.1, 2.6, 1)
  }
  // Tripod, twin observation spheres, central shafts and needle.
  const pearl = group(p, -6, 0, -89)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + 0.5,
      x = Math.cos(a),
      z = Math.sin(a)
    rod(pearl, cream, [x * 6, 0, z * 6], [x * 0.95, 10, z * 0.95], 0.8, 0.52)
    rod(pearl, '#deeaf0', [x, 3, z], [x, 26, z], 0.5)
  }
  for (const [y, r] of [
    [9, 3.9],
    [24.5, 2.85],
    [30, 1.12],
  ]) {
    ball(pearl, '#e23968', 0, y, 0, r, r * 0.91, r)
    tube(pearl, '#982850', 0, y, 0, r * 1.01, r * 1.01, r * 0.38, 24)
    for (const k of [-1, 1])
      tube(pearl, '#ffdfa6', 0, y + k * r * 0.18, 0, r * 1.02, r * 1.02, r * 0.06, 24)
  }
  for (let j = 14; j <= 21; j += 1.7) tube(pearl, '#ca728c', 0, j, 0, 1.23, 1.23, 0.7, 14)
  tube(pearl, '#eed4d5', 0, 30, 0, 0.13, 0.8, 15, 12)
  for (let k = 0; k < 5; k++)
    tube(pearl, '#d7324d', 0, 32 + k * 1.24, 0, 0.52 - k * 0.08, 0.55 - k * 0.08, 0.56)
  const twist = group(p, 14, 0, -95)
  for (let j = 0; j < 21; j++) {
    const floor = group(twist, 0, 1 + j * 1.99, 0)
    floor.rotation.y = j * 0.065
    const w = 8.4 - j * 0.15
    box(floor, '#409cca', 0, 0, 0, w, 2, w * 0.82)
    box(floor, '#91def1', 0, 0.9, 0, w + 0.05, 0.18, w * 0.82 + 0.05)
  }
  box(p, glass, 25, 14, -92, 6.5, 28, 5)
  box(p, glass, 25, 33, -92, 6.5, 1, 5)
  for (const k of [-1, 1]) {
    box(p, '#82bbe5', 25 + k * 2.7, 16.4, -89.48, 1.05, 33, 0.38)
    box(p, glass, 25 + k * 2.7, 30, -92, 1.05, 5, 5)
  }
  for (let j = 0; j < 10; j++) box(p, '#809ab0', 5, j * 3, -90, 6 - j * 0.5, 3, 6 - j * 0.5)
  for (let j = 0; j < 22; j++) {
    const x = rand() * 190 - 95,
      z = -129 + rand() * 44,
      y = 22 + rand() * 28
    for (let n = -1; n <= 1; n++) ball(p, '#fff7e5', x + 4 * n, y, z, 5, 2.6 - Math.abs(n), 4, 1)
  }
  for (let x = -40; x <= 40; x += 2.5) box(p, ink, x, 0.45, -46.8, 0.11, 0.94, 0.11)
  for (const y of [0.23, 0.55, 0.92]) box(p, ink, 0, y, -46.8, 82, 0.07, 0.09)
  bake(p, false)
  const ferry = group(s, 0, 0, -58)
  box(ferry, ink, 0, 0, -0.1, 9, 0.9, 2.6)
  box(ferry, cream, 0, 0.78, 0, 7.6, 0.86, 2.4)
  box(ferry, red, 0, 1.24, 0, 8, 0.14, 2.6)
  box(ferry, cream, 2, 1.68, 0, 2, 0.85, 1.6)
  for (let j = -4; j <= 4; j++) box(ferry, glass, j * 0.79, 0.85, 1.21, 0.62, 0.5, 0.04)
  for (const x of [-2.3, -1.5]) tube(ferry, red, x, 1.95, 0, 0.28, 0.42, 1.4)
  return bake(ferry)
}
function facades(s: Parent) {
  const titles = [
    '沪上照相馆',
    '海棠百货',
    '弄堂小吃',
    '花  店',
    '梧桐书局',
    '咖啡',
    '时光商店',
    '大光明',
    '鲜果行',
    '百乐门',
    '老上海',
    '邮局',
  ]
  buildings.forEach((b, i) => {
    const home = group(s, b.x, b.y, b.z),
      p = group(home)
    home.rotation.y = b.x < 0 ? Math.PI / 2 : -Math.PI / 2
    const w = b.d,
      h = b.h,
      d = b.w
    const color = ['#dd8257', '#c66043', '#f2bb75', '#42a797', '#e3795a', '#e7b76b'][i % 6]
    const trim = [red, '#18666f', '#bc3229', '#3b86aa'][i % 4]
    const shop = shops.find((v) => v.side * 21 === b.x && v.z === b.z)
    if (shop) {
      box(p, color, 0, (h + 4) / 2, 0, w, h - 4, d)
      box(p, color, 0, 2, -3.5, w, 4, 6)
      storefront(s, shop.id, shop.side * 14.5, shop.z)
    } else box(p, color, 0, h / 2, 0, w, h, d)
    for (let j = 0; j < 3; j++)
      box(p, j === 1 ? color : cream, 0, h + j * 0.23, 0, w + 0.72 - j * 0.2, 0.24, d + 0.7 - j * 0.2)
    box(p, color, 1, h + 1.1, 0, 5, 2, 3)
    for (let y = 5.8; y < h - 1; y += 2.9) {
      for (const [dir, len, depth] of [
        [0, w, d],
        [1, d, w],
        [-1, d, w],
      ]) {
        const face = group(p, 0, y, 0)
        face.rotation.y = (dir * Math.PI) / 2
        for (let x = -len / 2 + 1.46; x < len / 2 - 0.99; x += 2.45) {
          box(face, cream, x, 0, depth / 2, 1.56, 2, 0.14)
          box(face, ink, x, 0, depth / 2 + 0.09, 1.27, 1.73, 0.06)
          box(face, glass, x, 0.29, depth / 2 + 0.13, 1.16, 1, 0.04)
          box(face, cream, x, -0.88, depth / 2 + 0.18, 1.72, 0.14, 0.37)
        }
      }
    }
    box(p, cream, 0, 4.25, 0, w + 0.34, 0.31, d + 0.32)
    if (shop) {
      bake(p)
      return
    }
    box(p, ink, 0, 1.56, d / 2, w - 0.7, 3.12, 0.21)
    for (let j = 0; j < 6; j++) {
      const x = ((j - 2.5) * (w - 1)) / 6
      box(p, '#6cabb5', x, 1.5, d / 2 + 0.13, (w - 1) / 6 - 0.12, 2.3, 0.045)
      box(p, cream, x, 0.49, d / 2 + 0.14, (w - 1) / 6 - 0.12, 0.23, 0.085)
    }
    for (let j = 0; j < 20; j++) {
      const x = ((j - 9.5) * w) / 20,
        c = j % 2 ? cream : trim
      box(p, c, x, 2.92, d / 2 + 0.56, w / 20, 0.13, 1.43).rotation.x = 0.31
      box(p, c, x, 2.58, d / 2 + 1.2, w / 20, 0.34, 0.12)
    }
    sign(home, titles[i], 0, 3.74, d / 2 + 0.11, 5.7, 1.13, cream, trim)
    for (const dir of [-1, 1]) {
      box(p, cream, dir * (w / 2 - 0.32), 2, 0, 0.58, 4, d + 0.4)
      ball(p, red, dir * (w / 2 - 1), 2.21, d / 2 + 1, 0.34, 0.45, 0.34)
      tube(p, '#fea732', dir * (w / 2 - 1), 1.74, d / 2 + 1, 0.11, 0.12, 0.32)
    }
    bake(p)
  })
}
function kiosk(s: Parent) {
  const p = group(s, -9, 0, 8.65)
  box(p, red, 0, 0.52, 0, 3.5, 1.04, 1.45)
  for (const j of [-1, 1]) {
    box(p, ink, j * 1.62, 1.64, 0, 0.14, 2.84, 0.14)
    tube(p, ink, j * 1.3, 0.29, 0.73, 0.28, 0.28, 0.14).rotation.x = Math.PI / 2
    ball(p, red, j * 1.5, 2.12, 0.51, 0.28, 0.44, 0.28)
  }
  for (let j = 0; j < 11; j++)
    box(p, j % 2 ? red : cream, (j - 5) * 0.36, 2.83, 0, 0.36, 0.22, 2.17).rotation.x = 0.1
  box(p, '#f9b95b', 0, 1.09, 0, 3.76, 0.15, 1.65)
  for (let j = -1; j <= 1; j++)
    for (let k = 0; k <= Math.abs(j) * 2; k++) {
      tube(p, '#ed9b3e', j, 1.27 + k * 0.21, 0, 0.51, 0.49, 0.23, 16)
      tube(p, '#ffdb89', j, 1.38 + k * 0.21, 0, 0.53, 0.51, 0.055, 16)
    }
  bake(p)
  sign(s, '弄堂小笼', -9, 3.24, 9.3, 3.2, 0.85, cream, '#9c2520')
  const buns = Array.from({ length: 9 }, () => {
    const b = group(s)
    ball(b, '#fff2c8', 0, 0, 0, 0.24, 0.2, 0.24)
    for (let j = 0; j < 6; j++)
      ball(
        b,
        '#ffedbf',
        Math.sin(j * 1.047) * 0.08,
        0.14,
        Math.cos(j * 1.047) * 0.08,
        0.067,
        0.12,
        0.067,
        1,
      )
    return bake(b)
  })
  return buns
}
export function station(s: Parent, x: number, z: number, name: string) {
  const p = group(s, x, 0, z - 2.35)
  box(p, ink, 0, 1.56, -1, 4.52, 3.12, 0.47)
  for (const a of [-1, 1]) {
    box(p, '#78c0d1', a * 2.13, 1.56, 0, 0.22, 3.13, 2.61)
    box(p, cream, a * 2.12, 1.56, 1.3, 0.26, 3.13, 0.2)
    rod(p, cream, [a * 1.77, 0.5, -0.91], [a * 1.77, 1.2, 1.3], 0.06)
  }
  for (let i = 0; i < 7; i++) box(p, '#a4c5ca', 0, 0.1 * i, -0.88 + i * 0.29, 3.9, 0.1, 0.21)
  box(p, red, 0, 3.17, 0, 4.84, 0.77, 3.15)
  box(p, cream, 0, 3.61, 0, 5, 0.13, 3.28)
  box(p, ink, -2.16, 3.96, 1.24, 0.14, 1.36, 0.14)
  tube(p, red, -2.16, 4.54, 1.24, 0.69, 0.69, 0.16, 24).rotation.x = Math.PI / 2
  for (const a of [-1, 1]) {
    box(p, '#fff', -2.16 + a * 0.36, 4.54, 1.34, 0.14, 0.69, 0.05)
    box(p, '#fff', -2.16 + a * 0.18, 4.64, 1.34, 0.14, 0.51, 0.05).rotation.z = a * 0.73
  }
  bake(p)
  sign(s, '地铁 · ' + name, x, 3.16, z - 0.76, 4.65, 0.75, '#fff', '#c51c30')
  sign(s, '↓  2号线', x, 1.94, z - 3.08, 2.2, 0.52, cream, '#13845f')
}
export function streetScene(s: Parent) {
  const ground = group(s)
  box(ground, '#ebd7b6', 0, -0.11, 0, 130, 0.21, 94)
  for (let i = -46; i <= 46; i += 2) {
    box(ground, '#d9bfa0', i, 0, 0, 0.023, 0.008, 94)
    box(ground, '#d9bfa0', 0, 0, i, 94, 0.008, 0.023)
  }
  for (const k of [-1, 1]) {
    box(ground, '#d69873', k * 5, 0.004, 0, 1.2, 0.01, 94)
    box(ground, '#bd755d', k * 5, 0.01, 0, 0.23, 0.006, 94)
    if (k === 1) for (const z of [-18, 9, 38]) box(ground, '#427d69', k * 36.6, 0.47, z, 0.4, 0.94, 18)
  }
  const signals: T.Group[][] = []
  streets.forEach((z) => {
    box(ground, '#526078', 0, 0.008, z, 135, 0.015, 8.7)
    const lights: T.Group[] = []
    for (const a of [-1, 1]) {
      for (const x of [-34, 34]) box(ground, '#ffbc41', x, 0.019, z + a * 0.1, 60, 0.006, 0.085)
      box(ground, cream, 0, 0.019, z + a * 4.09, 130, 0.01, 0.13)
      box(ground, cream, a * 4.1, 0.019, z + a * 2.05, 0.18, 0.01, 3.82)
      for (const k of [-1, 1]) {
        const x = k * 4.21
        tube(ground, ink, x, 1.44, z + a * 4.71, 0.075, 0.119, 2.88)
        box(ground, ink, x, 2.83, z + a * 4.71, 0.62, 1.29, 0.46)
        const l = group(s, x, 2.83, z + a * 4.71)
        ball(l, '#ff292d', 0, 0.27, 0, 0.215, 0.215, 0.3)
        ball(l, '#35ff82', 0, -0.27, 0, 0.215, 0.215, 0.3)
        lights.push(l)
      }
    }
    signals.push(lights)
    for (let i = -5; i <= 5; i++) box(ground, '#fff3cf', 0, 0.02, z + i * 0.7, 6.45, 0.009, 0.38)
  })
  for (const [x, z] of trees) {
    tree(ground, x, z, 5.3)
    box(ground, '#e18b5a', x, 0.2, z, 1.32, 0.43, 1.32)
    box(ground, '#7fac42', x, 0.47, z, 1.24, 0.17, 1.24)
  }
  for (const x of [-5.8, 5.8, -21, 21]) {
    for (const z of [36, 6, -19, -45]) {
      if (Math.abs(x) === 21 && (z === 36 || z === 6)) continue
      tube(ground, ink, x, 1.86, z, 0.053, 0.105, 3.72)
      tube(ground, ink, x, 0.35, z, 0.15, 0.26, 0.7)
      for (const a of [-1, 1]) {
        rod(ground, ink, [x, 3.1, z], [x + a * 0.47, 3.65, z], 0.055)
        ball(ground, cream, x + 0.47 * a, 3.89, z, 0.24, 0.29, 0.24)
      }
    }
  }
  for (const [x, z, title] of [
    [-5.8, 36, '南京东路'],
    [5.8, 36, '外 滩 ↑'],
    [-5.8, 6, '小 笼 ←'],
    [5.8, 6, '地 铁 →'],
    [-5.8, -19, '外 滩 ↑'],
  ] as const) {
    sign(s, title, x, 2.91, z + 0.16, 2.42, 0.63, '#ffffff', '#1665aa')
  }
  bake(ground)
  const far = group(s)
  const rand = random(512)
  box(far, '#e3c199', 0, -0.4, 56, 136, 0.5, 20)
  for (let j = -6; j <= 6; j++) {
    for (const side of [-1, 0, 1]) {
      const x = side ? (side === 1 ? 60 : -107) : j * 13,
        z = side ? j * 9 : 104
      const h = 8 + rand() * 22
      const building = group(far, x, 0, z)
      building.rotation.y = side ? (-side * Math.PI) / 2 : Math.PI
      box(building, ['#deb27c', '#89adc4', '#ab7d6a'][Math.floor(rand() * 3)], 0, h / 2, 0, 8.44, h, 8)
      for (let y = 1; y < h; y += 2) box(building, glass, 0, y, 4, 7.34, 0.87, 0.13)
    }
  }
  bake(far, false)
  facades(s)
  details(s)
  station(s, spots[2].x, spots[2].z, '南京东路站')
  return { signals, buns: kiosk(s), ferry: waterfront(s) }
}
