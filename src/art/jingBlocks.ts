import { crossStreets, overpass, ponds, shops, stalls, jingBounds } from '../game/jingan'
import { loose } from '../game/impacts'
import { random } from '../game/rules'
import { bake, ball, box, group, rod, sign, tube, type Parent } from './shapes'
import { Beds, paving } from './gardens'
import { CurtainWalls } from './skyline'
const cream = '#ffedcc',
  stone = '#c4af93',
  teal = '#166966',
  red = '#b94232',
  coal = '#304052',
  glass = '#55869b',
  amber = '#ffc65a'
function roads(s: Parent, p: Parent, l: Parent) {
  // Nanjing West Road occupies z=10. The two cross streets lead north to Yuyuan.
  paving(s, 0, -23, 184, 62, 0.002, 'stone')
  for (const k of [-1, 1]) paving(s, k * 61, 32, 66, 75, 0.001, 'stone')
  paving(s, 0, -58, 184, 26, 0.003, 'clay')
  box(p, '#6e7681', 0, 0.005, -43, 196, 0.052, 6.6)
  box(p, '#66717c', 0, 0.004, 62, 196, 0.05, 10)
  for (const z of [-43, 62]) {
    for (let j = -25; j <= 25; j++) box(p, cream, j * 3.7, 0.04, z, 2, 0.015, 0.096)
    for (const dir of [-1, 1]) box(p, cream, 0, 0.043, z + dir * (z < 0 ? 3 : 4.8), 196, 0.012, 0.1)
  }
  for (const x of crossStreets) {
    box(p, '#606a79', x, 0.023, 0, 7.3, 0.077, 157)
    for (let j = -18; j < 19; j++) {
      const z = j * 4
      if (Math.min(...[-43, 10, 62].map((c) => Math.abs(c - z))) < 6) continue
      box(p, amber, x, 0.071, z, 0.12, 0.01, 2.65)
      for (const k of [-1, 1]) box(p, cream, x + k * 3.41, 0.07, z, 0.096, 0.01, 4)
    }
    for (const z of [-43, 10]) {
      box(p, '#606a79', x, 0.056, z, 8.56, 0.034, 8.47)
      for (const k of [-1, 1])
        for (let j = -4; j <= 4; j++) {
          box(p, cream, x + j * 0.79, 0.084, z + k * 5.7, 0.42, 0.014, 2.41)
          box(p, cream, x + k * 5.85, 0.082, z + j * 0.76, 2.6, 0.012, 0.42)
        }
      const post = group(s, x - 4.66, 0, z - 4.92)
      tube(post, coal, 0, 1.95, 0, 0.077, 0.125, 3.9, 8)
      const label = z < 0 ? '愚园路' : x < 0 ? '华山路' : '常德路'
      sign(post, label, 0, 3.95, 0.14, 3.72, 0.95, cream, '#226994')
      sign(
        post,
        z < 0 ? (x < 0 ? '万航渡路' : '常德路') : '南京西路',
        0.14,
        3,
        0,
        3.7,
        0.91,
        cream,
        '#23705d',
      ).rotation.y = Math.PI / 2
      loose(post)
    }
  }
  for (const k of [-1, 1]) {
    for (const x of [-80, -57, -30, 30, 56, 80]) {
      const z = 10 + 4.81 * k
      tube(p, coal, x, 4.32, z, 0.084, 0.138, 8.64, 8)
      rod(p, coal, [x, 7.5, z], [x, 8.26, z - 2.4 * k], 0.094)
      box(p, coal, x, 8.28, z - 2.42 * k, 0.51, 0.17, 1.16)
      box(l, '#fff9a5', x, 8.17, z - 2.42 * k, 0.46, 0.08, 1.15)
      if (k === 1) rod(p, coal, [x, 7.02, 5.19], [x, 7.02, 14.81], 0.019)
    }
    for (const z of [10 + 1.1 * k, 10 + 2 * k])
      rod(p, coal, [-95, 7, z], [95, 7, z], 0.018, undefined, 4)
  }
  // Elevated deck over Yan'an Middle Road. The pedestrian route stays at grade.
  for (const v of overpass) {
    box(p, '#999897', v.x, 3, 62, 1.6, 6, 2)
    box(p, '#a6a9ac', v.x, 5.87, 62, 2.2, 1.3, 7.43)
    for (const k of [-1, 1]) rod(p, '#a1a2a1', [v.x, 3.65, 62], [v.x, 5.9, 62 + k * 3.4], 0.56, 0.73, 6)
  }
  box(p, '#737984', 0, 6.61, 62, 218, 1.26, 8.5)
  for (const k of [-1, 1]) {
    box(p, '#ccc6b7', 0, 7.41, 62 + k * 4.26, 218, 1.42, 0.35)
    box(l, '#67bafa', 0, 6.87, 62 + k * 4.46, 218, 0.14, 0.09)
  }
  sign(s, '延安高架路', 2, 7.62, 57.44, 7.57, 1.89, cream, teal).rotation.y = Math.PI
}

function tower(
  p: Parent,
  walls: CurtainWalls,
  x: number,
  z: number,
  y: number,
  w: number,
  d: number,
  h: number,
  metal: string,
) {
  walls.wrap(x, z, y, w, d, h, '#83ccdc')
  for (const dir of [-1, 1]) {
    for (const i of [-1, 0, 1])
      box(p, metal, x + w * 0.48 * i, y + h / 2, z + dir * d * 0.5, i ? 0.48 : 1.14, h, 0.58)
    box(p, metal, x + dir * w * 0.5, y + h / 2, z, 0.45, h, d * 0.17)
  }
  for (let i = 0; i <= 5; i++) box(p, metal, x, y + (h * i) / 5, z, w + 0.25, 0.31, d + 0.24)
  box(p, metal, x, y + h + 0.66, z, w * 0.78, 1.22, d * 0.81)
}
function frontage(s: Parent, p: Parent, l: Parent) {
  const walls = new CurtainWalls()
  for (const [i, v] of shops.entries()) {
    const { x, z, w, d, h, name } = v,
      north = z > 10
    const a = group(p, x, 0, z),
      lights = group(l, x, 0, z),
      text = group(s, x, 0, z)
    a.rotation.y = lights.rotation.y = text.rotation.y = north ? Math.PI : 0
    const old = z < -48,
      trim = [red, teal, '#854550', '#173e54'][i % 4]
    const wall = old
      ? ['#b0654a', '#d38b60', '#914f3c'][i % 3]
      : ['#f4ce9c', '#dfb27a', '#d8c9b3', '#99c6cd'][i % 4]
    box(a, wall, 0, h / 2, 0, w - 0.09, h, d - 0.09)
    walls.wrap(x, z, 4, w, d, h - 4, wall, old ? 2 : i % 3)
    for (const y of [3.83, h]) box(a, old ? '#554544' : cream, 0, y, 0, w + 0.36, 0.34, d + 0.38)
    for (const k of [-1, 1]) {
      for (let j = 0; j < Math.floor(w / 2); j++) {
        const dx = (j - (Math.floor(w / 2) - 1) / 2) * 2
        box(a, coal, dx, 1.82, (k * d) / 2, 1.93, 3.57, 0.13)
        box(a, glass, dx, 1.92, k * (d / 2 + 0.09), 1.73, 2.93, 0.12)
        if ((j + i) % 3 !== 1) box(lights, '#ffbe64', dx, 1.92, k * (d / 2 + 0.17), 1.63, 2.78, 0.031)
      }
      for (let j = 0; j < Math.floor(d / 2); j++) {
        const dz = (j - (Math.floor(d / 2) - 1) / 2) * 2
        box(a, glass, (k * w) / 2, 1.76, dz, 0.11, 3.4, 1.86)
        if (j % 3 === 1) box(lights, '#ffcb6d', k * (w / 2 + 0.07), 1.76, dz, 0.03, 3.32, 1.8)
      }
      box(a, cream, k * (w / 2 - 0.37), h / 2, 0, 0.66, h, d + 0.32)
    }
    if (old) {
      for (const dir of [-1, 1]) {
        const roof = box(a, '#614545', 0, h + 1, (dir * d) / 4, w + 0.6, 0.31, d * 0.54)
        roof.rotation.x = dir * 0.29
        box(a, stone, dir * w * 0.47, h + 0.69, 0, 0.49, 1.6, d + 0.35)
      }
      box(a, '#843e2c', -5, h + 1.4, 0, 0.99, 3, 1.1)
      for (let j = -4; j <= 4; j++) {
        box(a, cream, j * 2, h - 1.62, d / 2 + 0.11, 1.48, 0.14, 0.31)
        box(a, trim, j * 2, h - 0.65, d / 2 + 0.11, 1.02, 1.77, 0.1)
        box(a, '#486070', j * 2, h - 0.74, d / 2 + 0.18, 0.78, 1.47, 0.08)
      }
    }
    if (i === 0) {
      // Stepped crown and a vertical neon sign over the Paramount marquee.
      for (let j = 0; j < 3; j++) box(a, '#d99265', 0, h + 1.3 * j, 0, 12 - 3 * j, 1.5, 12 - 3 * j)
      for (const k of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const ht = 15 - j * 1.51
          box(a, '#ebbe86', k * (1.75 + j * 1.41), ht / 2 + 1, d / 2 + 0.36, 0.78, ht, 0.88)
          box(lights, '#ffc86c', k * (1.75 + j * 1.41), ht / 2 + 1, d / 2 + 0.84, 0.1, ht, 0.12)
        }
      box(a, '#8a2931', 0, 11.73, d / 2 + 0.9, 2.96, 12.67, 1.19)
      for (let j = 0; j < 3; j++)
        sign(text, '百乐门'[j], 0, 15.05 - 3.44 * j, d / 2 + 1.51, 2.66, 3.29, '#ffe48f', '#a52d2c')
      for (const y of [3.6, 4, 4.4]) {
        box(a, red, 0, y, d / 2 + 0.59, 15, 0.32, 2.84)
        for (let j = -16; j <= 16; j++)
          ball(lights, amber, j * 0.44, y, d / 2 + 2.03, 0.087, 0.087, 0.087, 0)
      }
      sign(text, 'P A R A M O U N T', 0, 5.17, d / 2 + 2.05, 10.2, 1.45, cream, '#7e2834')
      continue
    }
    if (i === 1 || i === 2) {
      const color = i === 1 ? '#eaca92' : '#b6d7da'
      // Convex glazing with brass ribbon courses.
      for (let j = -7; j <= 7; j++) {
        const t = j * 0.106
        const f = group(a, 9.38 * Math.sin(t), 0, d / 2 - 6.67 + 9.38 * Math.cos(t))
        f.rotation.y = t
        box(f, glass, 0, h / 2, 0, 0.996, h, 0.22)
        box(f, stone, -0.47, h / 2, 0.135, 0.067, h, 0.086)
        for (const y of [3.9, 7.4, 11, h - 0.57]) box(f, color, 0, y, 0.08, 1.08, 1, 0.42)
      }
      sign(text, name, 0, 7.45, d / 2 + 3.12, 7.76, 1.8, cream, '#855533')
      box(a, cream, 0, 3.61, d / 2 + 1.65, w + 0.26, 0.35, 4.25)
      if (i === 1) box(a, '#ab4b3a', 0, h + 2.29, -6, w - 0.94, 4.67, 18)
      continue
    }
    for (let j = 0; j < w; j++)
      box(a, j % 3 ? trim : cream, j - w / 2 + 0.5, 3.36, d / 2 + 0.73, 1, 0.18, 1.6).rotation.x = 0.31
    sign(text, name, 0, 4.65, d / 2 + 0.44, 6.83, 1.48, cream, trim)
  }
  tower(p, walls, -19, -58, 9, 15, 12, 33, '#c29563')
  tower(p, walls, 37, 29, 14, 12.38, 14, 40, '#a4c6cb')
  tower(p, walls, 67, 20, 13, 15, 8, 34, '#b4dae1')
  tower(p, walls, 73, 45, 10, 14, 13, 39, '#bbc9c7')
  tower(p, walls, -71, 29, 13, 15, 15, 32, '#c3b199')
  tower(p, walls, -74, -17, 17, 13, 19, 19, '#9cb6b4')
  walls.finish(s)
}

function market(s: Parent, p: Parent, l: Parent) {
  paving(s, 69, 30.5, 31, 11, 0.018, 'clay')
  const titles = ['鲜花', '桂花糕', '风车', '热栗子', '糖画', '花茶', '橘子', '生煎']
  for (const [i, { x, z }] of stalls.entries()) {
    const a = group(p, x, 0, z),
      k = z > 30 ? -1 : 1
    const col = [red, teal, '#b56836', '#b85974'][i % 4]
    box(a, '#a36434', 0, 0.55, 0, 3.95, 1.1, 1.74)
    box(a, '#f7cc8a', 0, 1.12, 0, 4.11, 0.17, 1.9)
    for (const dir of [-1, 1]) box(a, coal, dir * 1.82, 1.55, 0, 0.12, 3, 0.12)
    for (let j = -4; j <= 4; j++) {
      const c = j % 2 ? cream : col
      for (const dir of [-1, 1])
        box(a, c, j * 0.48, 2.96, dir * 0.57, 0.48, 0.11, 1.32).rotation.x = dir * 0.39
      box(a, c, j * 0.48, 2.59, k * 1.17, 0.48, 0.32, 0.12)
      for (let u = -1; u <= 1; u++)
        ball(
          a,
          [amber, '#91bd56', '#f46a39', '#ffded1'][(i + (j > 0 ? 1 : 0)) % 4],
          j * 0.36,
          1.4 + 0.1 * (u === 0 ? 1 : 0),
          u * 0.34,
          0.177,
          0.189,
          0.178,
          0,
        )
    }
    sign(s, titles[i], x, 2.64, z + k * 1.29, 1.98, 0.68, cream, col).rotation.y = k === 1 ? 0 : Math.PI
  }
  for (const x of [56, 63, 70, 77, 84]) {
    for (const k of [-1, 1]) tube(p, coal, x, 2.38, 30.5 + k * 4.3, 0.051, 0.093, 4.76)
    const point = (i: number) => [x, 3.72 + ((i - 6) / 6) ** 2, 26.2 + (8.6 * i) / 12]
    for (let j = 0; j < 12; j++) {
      const [u, y, z] = point(j)
      rod(p, coal, [u, y, z], point(j + 1), 0.027, undefined, 4)
      ball(p, cream, u, y - 0.13, z, 0.12, 0.155, 0.12, 0)
      ball(l, j % 2 ? amber : cream, u, y - 0.13, z, 0.144, 0.184, 0.144, 0)
    }
  }
  sign(s, '安 义 夜 巷', 56, 4.67, 30.5, 5.2, 1.23, cream, red).rotation.y = -Math.PI / 2
}
function park(s: Parent, p: Parent, b: Beds) {
  const rand = random(363)
  paving(s, 0, 54, 57, 4, 0.007, 'sand')
  paving(s, 11, 44, 29, 4, 0.008, 'sand')
  for (const v of ponds) {
    box(p, '#5eb8b3', v.x, 0.028, v.z, v.w, 0.055, v.d)
    for (let i = 0; i < 48; i++) {
      const x = v.x + (rand() - 0.5) * (v.w - 1),
        z = v.z + (rand() - 0.5) * 9
      if (i % 4) box(p, '#bcf6de', x, 0.069, z, 0.2 + rand(), 0.02, 0.044)
      else {
        tube(p, '#529446', x, 0.088, z, 0.4, 0.38, 0.06, 9)
        ball(p, '#ff9da4', x, 0.17, z, 0.13, 0.109, 0.13, 0)
      }
    }
    for (const k of [-1, 1]) {
      for (let i = 0; i < v.w; i++)
        ball(
          p,
          '#a19a82',
          v.x - v.w / 2 + i + 0.5,
          0.27,
          45 + k * 5,
          0.76,
          0.39 + rand() * 0.27,
          0.49,
          0,
        )
      box(p, stone, v.x + (k * v.w) / 2, 0.22, 45, 0.29, 0.43, 10.35)
    }
  }
  // The walking surface stays flush with the two banks.
  for (let i = -9; i <= 9; i++) box(p, '#bb7743', -11.5, 0.055, 45 + i * 0.58, 4, 0.098, 0.553)
  for (const dir of [-1, 1]) {
    for (const y of [0.45, 1]) box(p, red, -11.5 + dir * 1.91, y, 45, 0.16, 0.14, 11.3)
    for (let j = -3; j <= 3; j++) {
      box(p, red, -11.5 + dir * 1.91, 0.59, 45 + j * 1.8, 0.23, 1.17, 0.23)
      ball(p, amber, -11.5 + dir * 1.91, 1.25, 45 + j * 1.8, 0.154, 0.183, 0.154, 1)
    }
  }
  for (const x of [10, 16])
    for (const z of [41, 47]) tube(p, '#783c26', x, 1.91, z, 0.19, 0.24, 3.82, 10)
  for (const y of [3.68, 4.23]) {
    tube(p, '#344b51', 13, y, 44, 3.7, 6.82, 0.92, 4).rotation.y = Math.PI / 4
  }
  tube(p, '#42595b', 13, 5.21, 44, 0.29, 4.32, 1.91, 4).rotation.y = Math.PI / 4
  ball(p, amber, 13, 6.25, 44, 0.23, 0.39, 0.23, 1)
  for (const z of [38, 50, 56.1])
    for (const x of [-26, -21, -16, -6, 4, 10, 15, 21, 26]) {
      if (z === 38 && x < 0 && x > -24) continue
      b.hedge(x, z, 4, 0.92, 0.68)
      b.flowers(x, z, 2, 0.62, 2, 36, 0.57)
    }
}
export function neighborhood(s: Parent, p: Parent, l: Parent) {
  roads(s, p, l)
  frontage(s, p, l)
  market(s, p, l)
  const beds = new Beds(),
    rng = random(417)
  park(s, p, beds)
  const tree = (x: number, z: number) => {
    const h = 5.5 + rng() * 3
    tube(p, '#785948', x, h * 0.32, z, 0.105, 0.25, h * 0.64, 7)
    for (const k of [-1, 1])
      rod(p, '#785948', [x, h * 0.41, z], [x + k * 1.12, h * 0.69, z + 0.51], 0.135, 0.061, 6)
    beds.canopy(x, z, h)
    box(p, stone, x, 0.14, z, 1.51, 0.28, 1.5)
    beds.flowers(x, z, 0.84, 0.82, 1, 26, 0.21)
  }
  for (const x of [-40, -29, 46, 56])
    for (const z of [-60, -53, -37, -28, -18, -9, 2, 17, 24, 38, 47, 54]) tree(x, z)
  for (const x of [-79, -69, -60, -49, -21, -14, 16, 24, 33, 42, 62, 71, 80]) {
    tree(x, -48)
    tree(x, 4.65)
    if (Math.abs(x) > 32) tree(x, 15.83)
  }
  for (const x of [-26, -18, 6, 17, 23]) for (const z of [38, 51, 55.7]) tree(x, z)
  for (const k of [-1, 1]) {
    beds.hedge(0, k * jingBounds.z, 172, 1.5, 1.64)
    for (const z of [-53, -16, 36]) beds.hedge(k * jingBounds.x, z, 1.55, z < 0 ? 33 : 43, 1.54)
    for (let j = -8; j <= 8; j++) tree(j * 10, k * jingBounds.z)
  }
  for (const [x, z] of [
    [-50, 4],
    [-42, -18],
    [35, 4],
    [62, 32],
    [79, 29],
    [24, 52],
    [-24, 52],
    [46, -48],
  ]) {
    const pot = group(s, x, 0, z)
    tube(pot, '#c4653d', 0, 0.44, 0, 0.56, 0.37, 0.87, 10)
    tube(pot, cream, 0, 0.83, 0, 0.59, 0.6, 0.15, 10)
    ball(pot, teal, 0, 1.34, 0, 0.66, 0.76, 0.65, 1)
    loose(bake(pot))
  }
  beds.finish(s)
}
