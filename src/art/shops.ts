import { loose } from '../game/impacts'
import { group, box, sign, ball, tube, bake, rod, type Parent } from './shapes'
import { shops } from '../game/roam'
const ivory = '#fff1cd',
  wood = '#aa5834',
  ink = '#253e46'
function goods(p: Parent, id: string, x: number, y: number, z: number, i: number) {
  const c = ['#f34c35', '#fabc32', '#20a580', '#409bc6', '#f6749b'][i % 5]
  if (id === 'gift') {
    ball(p, ivory, x, y + 0.21, z, 0.27, 0.24, 0.23, 1)
    for (const k of [-1, 1]) {
      ball(p, ink, x + k * 0.19, y + 0.39, z, 0.09, 0.1, 0.09, 1)
      ball(p, ink, x + k * 0.11, y + 0.24, z + 0.192, 0.065, 0.081, 0.052, 1)
    }
    ball(p, ink, x, y + 0.135, z + 0.21, 0.042, 0.031, 0.029, 1)
  } else if (id === 'mart') {
    tube(p, c, x, y + 0.2, z, 0.12, 0.12, 0.39)
    tube(p, ivory, x, y + 0.23, z, 0.122, 0.122, 0.12)
    tube(p, ink, x, y + 0.42, z, 0.07, 0.08, 0.07)
  } else if (id === 'bakery') {
    ball(p, '#e89832', x, y + 0.14, z, 0.32, 0.16, 0.21, 1)
    for (let j = -1; j <= 1; j++)
      box(p, '#ffe3a1', x + j * 0.13, y + 0.276, z, 0.045, 0.023, 0.17).rotation.y = 0.43
  } else {
    tube(p, '#b45535', x, y + 0.14, z, 0.19, 0.14, 0.29)
    for (let j = -1; j <= 1; j++) {
      rod(p, '#348550', [x, y + 0.2, z], [x + j * 0.13, y + 0.44, z], 0.022)
      ball(p, c, x + j * 0.135, y + 0.49 - 0.06 * Math.abs(j), z, 0.105, 0.12, 0.11, 1)
    }
  }
}
export function storefront(s: Parent, id: string, x: number, z: number) {
  const item = shops.find((v) => v.id === id)
  const shop = group(s, x, 0, z),
    p = group(shop)
  shop.rotation.y = item ? (-item.side * Math.PI) / 2 : 0
  const w = item?.width || 9,
    trim = item?.color || '#116658',
    title = item?.title || '动物园纪念品店',
    d = item ? 7 : 5.6
  box(p, trim, 0, 1.9, -d, w, 3.8, 0.24)
  box(p, ivory, 0, 0.009, -d / 2, w, 0.019, d)
  for (let k = 0; k < w; k++) box(p, '#deb478', k - w / 2, 0.019, -d / 2, 0.029, 0.013, d)
  for (const a of [-1, 1]) {
    box(p, '#e6bf8e', a * (w / 2 - 0.19), 1.92, -d / 2, 0.38, 3.84, d)
    box(p, trim, a * (w / 2 - 0.3), 1.91, 0, 0.52, 3.82, 0.53)
    box(p, wood, a * (w / 2 - 0.69), 0.86, -d / 2, 0.75, 1.74, d - 1)
    for (let j = 0; j < 6; j++) goods(p, id, a * (w / 2 - 0.69), 1.73, -1 - j * 0.68, j)
  }
  box(p, ivory, 0, 3.91, -d / 2, w + 0.22, 0.23, d + 0.9)
  for (let j = 0; j < 20; j++) {
    const c = j % 2 ? ivory : trim,
      xx = ((j - 9.5) * w) / 20
    box(p, c, xx, 3.06, 0.32, w / 20, 0.12, 1.37).rotation.x = 0.22
    box(p, c, xx, 2.86, 0.92, w / 20, 0.27, 0.1)
  }
  const counter = id === 'gift' ? 4 : 5.3
  box(p, wood, 0, 0.49, -counter, w - 2.2, 0.98, 1.09)
  box(p, ivory, 0, 1, -counter, w - 2, 0.12, 1.22)
  box(p, trim, 0, 0.5, -counter + 0.56, w - 2.7, 0.57, 0.056)
  for (let row = 0; row < 3; row++) {
    const h = 1.18 + row * 0.71
    box(p, wood, 0, h, -d + 0.44, w - 1, 0.09, 0.72)
    for (let j = -4; j <= 4; j++) goods(p, id, j * 0.75, h + 0.05, -d + 0.55, j + row + 7)
  }
  for (const a of [-1, 1]) {
    for (let j = 0; j < 3; j++) goods(p, id, a * (1.45 + j * 0.81), 1.07, -counter, j + 1)
    tube(p, ink, a * 2, 3.42, -2, 0.02, 0.02, 0.98)
    tube(p, '#ffab25', a * 2, 2.98, -2, 0.1, 0.39, 0.32)
    ball(p, '#fff4ae', a * 2, 2.84, -2, 0.17)
  }
  box(p, ink, 0, 1.25, -counter, 0.85, 0.41, 0.38)
  box(p, '#75e4bc', 0, 1.28, -counter + 0.2, 0.63, 0.22, 0.02)
  box(p, trim, 0, 3.79, 0.3, w + 0.28, 1.07, 0.5)
  bake(p)
  sign(shop, title, 0, 3.81, 0.57, 5.96, 1.02, ivory, trim)
  sign(
    shop,
    (
      { gift: '熊猫帽', mart: '冰汽水', bakery: '蝴蝶酥', flowers: '鲜花花冠' } as Record<string, string>
    )[id],
    0,
    0.53,
    -counter + 0.61,
    2.36,
    0.49,
    ivory,
    trim,
  )
  if (item) {
    const banner = group(shop, -w / 2 + 0.3, 5.68, 1.08)
    banner.rotation.y = -shop.rotation.y
    const b = group(banner)
    box(b, trim, 0, 0, 0, 1.04, 4.37, 0.19)
    rod(b, ink, [0, 1.9, 0], [item.side * 1.3, 1.9, 0], 0.059)
    bake(b)
    for (const [j, char] of [...title.slice(-3)].entries())
      sign(banner, char, 0, 1.24 - j * 1.24, 0.11, 0.98, 1.2, ivory, trim)
  }
}
export function busStop(s: Parent, x: number, z: number, label: string) {
  const p = group(s, x, 0, z)
  tube(p, ink, 0, 1.56, 0, 0.079, 0.16, 3.12)
  tube(p, '#156b92', 0, 3.19, 0, 0.54, 0.54, 0.16, 24).rotation.x = Math.PI / 2
  box(p, ivory, 0, 3.19, 0, 0.72, 0.42, 0.2)
  box(p, '#236a82', 0, 3.24, 0, 0.56, 0.19, 0.26)
  for (const k of [-1, 1]) ball(p, ink, k * 0.22, 2.97, 0, 0.093)
  loose(bake(p))
  for (const k of [-1, 1])
    sign(p, label, 0, 2.24, k * 0.12, 3.04, 0.68, ivory, '#12639a').rotation.y = k === 1 ? 0 : Math.PI
}
export function details(s: Parent) {
  busStop(s, 6, 47, '巴士 · 动物园')
  const p = group(s)
  for (const k of [-1, 1]) {
    for (const z of [-23, 3, 29, 46]) {
      const p = group(s, k * 10.4, 0, z),
        x = 0
      for (let j = 0; j < 5; j++) box(p, '#c0783e', x, 0.54, j * 0.15, 2.22, 0.085, 0.11)
      for (const a of [-1, 1]) box(p, ink, x + a * 0.83, 0.23, 0.3, 0.12, 0.51, 0.65)
      for (let j = 0; j < 3; j++) box(p, wood, x, 0.78 + j * 0.16, 0, 2.2, 0.117, 0.106)
      loose(bake(p))
    }
    for (const z of [20, 35, -10]) {
      const p = group(s, k * 7.7, 0, z),
        x = 0
      box(p, ivory, x, 0.24, 0, 1.22, 0.46, 1.23)
      ball(p, '#438443', x, 0.54, 0, 0.83, 0.42, 0.8, 1)
      for (let j = 0; j < 9; j++)
        ball(
          p,
          j % 2 ? '#ff5599' : '#fff0a2',
          x + Math.cos(j * 2.4) * 0.46,
          0.81,
          Math.sin(j * 2.4) * 0.46,
          0.146,
          0.13,
          0.146,
          1,
        )
      loose(bake(p))
    }
    for (let j = 0; j < 4; j++) {
      const x = k * (6.87 + j * 1.21)
      box(p, '#baa381', x, 0.015, 32, 0.49, 0.018, 0.48)
      for (let n = 0; n < 4; n++) box(p, ink, x, 0.026, 31.85 + n * 0.099, 0.39, 0.014, 0.048)
    }
  }
  bake(p)
}
