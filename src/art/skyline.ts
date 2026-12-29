import * as T from 'three'
import { bake, box, group, ball, rod, tube, texture, type Parent } from './shapes'
import { random } from '../game/rules'

const cream = '#f0dfbd',
  slate = '#35495c',
  metal = '#afcbd1',
  brass = '#c49051'
const glass = ['#a6e2ed', '#87b5cf', '#99cbcf', '#7fa1c2', '#e7ccae', '#cdafaa']
const facades = new Map<number, T.MeshStandardMaterial>()
// Draw a bank of windows just once. The illumination mask follows the very
// same mullions, so distant windows need no individual geometry or lights.
function glazing(style: number) {
  const cached = facades.get(style)
  if (cached) return cached
  function paint(light: boolean) {
    return texture(512, 512, (c) => {
      const rng = random(337 + style)
      c.fillStyle = light ? 'black' : style === 2 ? '#e9d9be' : '#536679'
      c.fillRect(0, 0, 512, 512)
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const v = rng(),
            shade = rng(),
            lit = rng(),
            blind = rng()
          const l = x * 32 + (style === 2 ? 6 : 1),
            t = y * 32 + (style === 1 ? 6 : 2)
          const w = style === 2 ? 20 : 30,
            h = style === 2 ? 23 : style === 1 ? 19 : 27
          if (light) {
            if (lit > 0.63) {
              c.fillStyle = shade > 0.34 ? '#ffd377' : '#b5e6ff'
              c.globalAlpha = 0.36 + v * 0.61
              c.fillRect(l, t, w, h)
              c.fillStyle = '#fff6dc'
              c.fillRect(l, t, w, 3)
            }
            continue
          }
          c.fillStyle = style === 2 ? '#665044' : '#315269'
          c.fillRect(l - 1, t - 1, w + 2, h + 2)
          const band = 0.5 + 0.5 * Math.sin((x - y * 0.32) * 0.65)
          const brightness = Math.floor(100 + band * 43 + shade * 26 + (style === 2 ? -50 : 0))
          c.fillStyle = 'rgb(' + brightness + ',' + (brightness + 28) + ',' + (brightness + 40) + ')'
          c.fillRect(l, t, w, h)
          c.fillStyle = '#f7ffff4a'
          c.fillRect(l, t, w, 2)
          c.fillRect(l, t, 2, h)
          if (blind > 0.68) {
            c.fillStyle = '#ddf3f94a'
            c.fillRect(l, t, w, 3 + v * 9)
          }
          if (style === 2) {
            c.fillStyle = '#dbc5ab'
            c.fillRect(l + 9, t, 2, h)
            c.fillRect(l, t + 8, w, 1)
          }
          if (style === 1) {
            c.fillStyle = '#b2c6cc'
            c.fillRect(x * 32, y * 32, 32, 4)
          }
        }
    })
  }
  const map = paint(false),
    emissiveMap = paint(true)
  for (const m of [map, emissiveMap]) {
    m.wrapS = m.wrapT = T.RepeatWrapping
    m.anisotropy = 2
  }
  const material = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    emissive: '#fff6dc',
    emissiveMap,
    emissiveIntensity: 0,
    roughness: 0.42,
  })
  facades.set(style, material)
  return material
}
export function lightWindows(night: number) {
  for (const m of facades.values()) m.emissiveIntensity = night * 1.16
}

// Each facade is a single quad, including the non-axis-aligned floors of the tower.
export class CurtainWalls {
  layers = Array.from({ length: 3 }, () => ({
    p: [] as number[],
    uv: [] as number[],
    rgb: [] as number[],
  }))
  wrap(
    x: number,
    z: number,
    y: number,
    w: number,
    d: number,
    h: number,
    color: string,
    style = 0,
    angle = 0,
    offset = 0,
  ) {
    const { p, uv, rgb } = this.layers[style]
    for (let i = 0; i < 4; i++) {
      const a = angle + (i * Math.PI) / 2,
        dx = Math.cos(a),
        dz = -Math.sin(a)
      const width = i % 2 ? d : w,
        r = (i % 2 ? w : d) * 0.5
      const c = new T.Color(color).multiplyScalar(i % 2 ? 0.87 : 1)
      const u = Math.max(2, Math.round(width / (style === 2 ? 1.8 : 1.16))) / 16
      const v = Math.max(1, Math.round(h / (style === 2 ? 2 : 1.34))) / 16
      for (const j of [0, 1, 2, 0, 2, 3]) {
        const right = j === 1 || j === 2 ? 1 : 0,
          top = j > 1 ? 1 : 0
        const side = (right - 0.5) * width
        p.push(x + side * dx - r * dz, y + top * h, z + side * dz + r * dx)
        uv.push(right * u, offset / 16 + top * v)
        const f = top ? 1.24 : 0.84
        rgb.push(c.r * f, c.g * f, c.b * f)
      }
    }
  }
  finish(s: Parent) {
    this.layers.forEach(({ p, uv, rgb }, i) => {
      if (!p.length) return
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      geo.computeVertexNormals()
      s.add(new T.Mesh(geo, glazing(i)))
    })
  }
}

function crown(p: Parent, x: number, z: number, w: number, d: number, h: number, kind: number) {
  const a = group(p, x, h, z)
  box(a, slate, 0, 0, 0, w + 0.12, 0.36, d + 0.12)
  box(a, metal, 0, 0.24, 0, w + 0.24, 0.19, d + 0.24)
  if (kind === 0) {
    for (let i = 0; i < 3; i++)
      box(
        a,
        i % 2 ? metal : slate,
        0,
        0.74 + i * 0.75,
        0,
        w * (0.82 - i * 0.17),
        0.78,
        d * (0.82 - i * 0.17),
      )
    tube(a, slate, 0, 4.22, 0, 0.06, 0.16, 4)
  } else if (kind === 1) {
    for (const k of [-1, 1]) box(a, metal, k * w * 0.39, 1.58, 0, 0.37, 3.36, d * 0.95)
    box(a, slate, 0, 1, 0, w * 0.77, 1.52, d * 0.79)
    for (const k of [-1, 1]) box(a, metal, 0, 2.72, k * d * 0.42, w * 0.85, 0.18, 0.25)
  } else {
    box(a, metal, 0, 0.96, 0, w * 0.56, 1.55, d * 0.57)
    for (let n = -1; n <= 1; n++) tube(a, slate, n * w * 0.17, 1.82, 0, 0.65, 0.69, 0.25, 8)
  }
}
function block(
  p: Parent,
  walls: CurtainWalls,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  seed: number,
  style = seed % 3,
) {
  const tint =
    style === 2
      ? ['#fee5cb', '#e5c8a4', '#c59377'][Math.floor(seed / 3) % 3]
      : glass[seed % glass.length]
  walls.wrap(x, z, 0, w, d, h, tint, style, 0, seed % 12)
  crown(p, x, z, w, d, h, seed % 3)
  const edge = style === 2 ? cream : seed % 2 ? metal : '#648ca2'
  for (const k of [-1, 1])
    for (const j of [-1, 1]) box(p, edge, x + k * w * 0.5, h / 2, z + j * d * 0.5, 0.32, h, 0.32)
  const step = style === 2 ? 8 : seed % 2 ? 9 : 6.6
  for (let y = 3.8; y < h - 0.25; y += step) box(p, edge, x, y, z, w + 0.31, 0.27, d + 0.31)
  if (seed % 4 === 0)
    for (const k of [-1, 1]) box(p, metal, x + w * k * 0.27, h / 2, z, 0.25, h, d + 0.34)
}
function square(p: Parent, w: CurtainWalls) {
  // Art Deco masonry, a silver saucer and a four-pronged pinnacle above the park canopy.
  for (let j = 0; j < 5; j++) {
    const width = 17 - j * 2.48,
      y = j === 0 ? 0 : 10 + j * 2.8,
      h = j === 0 ? 12.8 : 2.8
    w.wrap(-16, 112, y, width, 12 - j, h, '#b77f65', 2)
    box(p, '#784335', -16, y + h, 112, width + 0.36, 0.36, 12.36 - j)
    for (const k of [-1, 1]) box(p, '#ae694d', -16 + width * 0.46 * k, y + h / 2, 112, 0.62, h, 12.7 - j)
  }
  for (let j = -3; j <= 3; j++) box(p, '#b27654', -16 + j * 1.66, 8, 105.91, 0.34, 16, 0.54)
  const deck = group(p, 13, 0, 130)
  w.wrap(13, 130, 0, 9.5, 9.5, 31, '#9ccae0', 0, Math.PI / 4)
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    box(deck, metal, Math.sin(a) * 6.65, 15.5, Math.cos(a) * 6.65, 0.62, 31, 0.62)
  }
  for (let j = 0; j < 4; j++)
    tube(
      deck,
      [metal, slate, cream, '#61a4b9'][j],
      0,
      31 + j * 0.86,
      0,
      [8, 8, 7, 0.22][j],
      [5, 8, 8, 7][j],
      0.92,
      32,
    )
  tube(deck, slate, 0, 36, 0, 0.06, 0.18, 4.1)
  w.wrap(-37, 134, 0, 13, 13, 39, '#d0d1c6', 1)
  for (const k of [-1, 1])
    for (const a of [-1, 1]) {
      box(p, cream, -37 + 6 * k, 19.5, 134 + 6 * a, 0.97, 39, 0.97)
      rod(p, cream, [-37 + 6 * k, 39, 134 + 6 * a], [-37 + 2.4 * k, 51, 134 + 2.4 * a], 1.12, 0.14, 4)
    }
  tube(p, slate, -37, 40, 134, 3, 6.4, 5, 8)
  // A low museum pavilion closes the gap between the road and skyline.
  const m = group(p, 0, 0, 103)
  box(m, '#ceaa84', 0, 3.2, 0, 19, 6.4, 12)
  for (const y of [1, 5.8, 6.5]) box(m, cream, 0, y, 0, 20, 0.45, 12.8)
  for (let j = -5; j <= 5; j++) {
    box(m, slate, j * 1.52, 3.43, -6.03, 1.21, 3.9, 0.15)
    box(m, cream, j * 1.52 + 0.72, 3.52, -6.3, 0.3, 4.5, 0.56)
  }
  tube(m, '#b17851', 0, 7, 0, 7.5, 8, 1.47, 40)
  tube(m, '#5b9b97', 0, 8.12, 0, 4.7, 7.3, 1.27, 40)
  for (const k of [-1, 1]) {
    for (const x of [4.3, 6.1]) box(m, brass, k * x, 8.52, 0, 0.42, 3.5, 1.3)
    box(m, brass, 5.2 * k, 10.21, 0, 2.2, 0.41, 1.3)
  }
}
function landmarks(w: CurtainWalls, p: Parent, east: boolean) {
  const tx = east ? 22 : 14,
    tz = east ? -47 : -95
  const rise = east ? 2.4 : 1.99
  for (let j = 0; j < (east ? 30 : 21); j++) {
    const size = (east ? 13 - j * 0.198 : 8.4 - j * 0.15) + 0.025,
      a = j * (east ? 0.057 : 0.065),
      y = j * rise
    w.wrap(tx, tz, y, size, size * 0.82, rise, '#66bfe5', 0, a, j * 2)
    const deck = group(p, tx, y + rise * 0.5, tz)
    deck.rotation.y = a
    for (let i = -2; i <= 2; i++)
      box(deck, '#91c7d6', size * i * 0.19, 0, 0, 0.056, rise, size * 0.82 + 0.064)
  }
  const x = east ? -20 : 25,
    z = east ? -53 : -92,
    h = east ? 48 : 28,
    b = east ? 10 : 6.5,
    d = east ? 7 : 5
  w.wrap(x, z, 0, b + 0.03, d + 0.03, h, '#699fc9')
  for (const k of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const y = (h * j) / 4,
        y2 = y + h / 4
      rod(
        p,
        metal,
        [x + k * b * (0.47 - 0.1 * j), y, z + d * 0.51],
        [x + k * b * (0.37 - 0.1 * j), y2, z + d * 0.51],
        0.116,
      )
    }
    box(p, metal, x + k * b * 0.48, h / 2, z, 0.15, h, d + 0.18)
  }
  for (let j = 0; j < (east ? 14 : 10); j++) {
    const b = east ? 11 - j * 0.63 : 6 - j * 0.5
    const x = east ? 10 : 5,
      z = east ? -58 : -90,
      h = east ? 3.4 : 3
    w.wrap(x, z, (j - 0.5) * h, b + 0.06, b + 0.06, h, '#babec7', 1, 0, j)
    for (const k of [-1, 1])
      for (const a of [-1, 1]) box(p, '#e7c899', x + k * b * 0.5, j * h, z + a * b * 0.5, 0.18, h, 0.18)
  }
}
export function jingHorizon(s: Parent) {
  const p = group(s),
    w = new CurtainWalls(),
    rand = random(519)
  for (let i = -6; i <= 6; i++) {
    for (const k of [-1, 1]) {
      const j = (i + 6) * 2 + (k + 1) / 2
      const x = i * 14 + rand() * 3
      block(
        p,
        w,
        x,
        k * (80 + rand() * 5),
        10 + rand() * 3,
        11,
        13 + rand() * 17 + (Math.abs(i) === 2 ? 18 : 0),
        j,
      )
      block(p, w, x * 1.22 + 4, k * (105 + rand() * 8), 11 + rand() * 5, 14, 22 + rand() * 37, j + 4)
      if (Math.abs(i) <= 5) {
        block(p, w, k * (97 + rand() * 6), i * 14, 11, 12, 12 + rand() * 27, j + 7)
        block(p, w, k * (117 + rand() * 6), i * 16, 13, 13, 20 + rand() * 34, j + 9)
      }
    }
    for (const k of [-1, 1]) ball(p, '#568457', i * 13, 2.9, k * 72, 5, 4 + rand() * 3, 4, 1)
  }
  w.finish(s)
  bake(p, false)
}
export function cityHorizon(s: Parent, east: boolean) {
  const p = group(s),
    w = new CurtainWalls(),
    rand = random(east ? 431 : 206)
  const row = (x: number, z: number, h: number, i: number) =>
    block(p, w, x, z, 8 + rand() * 4, 8 + rand() * 3, h, i)
  if (east) {
    // These streets are visible from the Pearl Tower observation deck.
    for (const k of [-1, 1]) {
      for (const x of [46, 70, 82]) {
        box(p, '#60707a', k * x, 0.013, -45, 4.7, 0.02, 171)
        for (let j = -21; j <= 6; j++) box(p, cream, k * x, 0.034, j * 6, 0.085, 0.012, 2.3)
      }
      for (let j = -5; j <= 1; j++) {
        const z = j * 26 - 9
        box(p, '#718087', k * 78, 0.044, z, 78, 0.03, 4)
        for (let i = 0; i < 12; i++) {
          const x = 42 + 6 * i
          box(p, cream, k * x, 0.066, z, 2.1, 0.01, 0.08)
          ball(p, i % 2 ? '#558d5e' : '#77a45e', k * x, 0.91, z + 3.7, 1.86, 1.71, 1.74, 0)
        }
      }
    }
    for (const z of [-71, -103]) {
      box(p, '#718087', 0, 0.022, z, 87, 0.028, 5)
      for (let j = -7; j <= 7; j++) box(p, cream, j * 6, 0.052, z, 2.4, 0.015, 0.1)
    }
    for (let j = -7; j <= 7; j++) {
      for (const k of [-1, 1]) {
        row(k * (53 + rand() * 8), j * 13 - 42, 10 + rand() * 24, j + 9 + (k + 1) * 5)
        row(k * (88 + rand() * 15), j * 17 - 46, 16 + rand() * 39, j + 10 + (k + 1) * 4)
      }
      row(j * 13, -82 - rand() * 12, 11 + rand() * 19, 10 + j)
      row(j * 16, -118 - rand() * 16, 15 + rand() * 27, 22 + j)
      row(j * 16, 135 + rand() * 14, 14 + rand() * 23, 34 + j)
    }
    for (const [x, z, h, width] of [
      [-22, 5, 12, 14],
      [26, -15, 26, 14],
      [26, 15, 18, 12],
    ]) {
      w.wrap(x, z, 0, width + 0.08, width + 0.08, h, '#94cddd')
      for (const k of [-1, 1]) {
        box(p, metal, x + k * width * 0.5, h * 0.5, z + k * width * 0.5, 0.32, h, 0.32)
        for (let i = -4; i <= 4; i++)
          box(p, metal, x + i * 1.42, h * 0.5, z + k * (width * 0.5 + 0.08), 0.105, h, 0.16)
        for (let i = -4; i <= 4; i++)
          box(p, metal, x + k * (width * 0.5 + 0.08), h * 0.5, z + i * 1.35, 0.16, h, 0.105)
      }
      for (let j = 0; j < 3; j++)
        box(
          p,
          metal,
          x,
          h + 0.3 + j * 0.65,
          z,
          width * (0.81 - 0.12 * j),
          0.67,
          width * (0.81 - 0.12 * j),
        )
      for (let i = -3; i <= 3; i++)
        for (const k of [-1, 1]) {
          box(p, slate, x + i * 1.49, 1.44, z + k * (width * 0.5 + 0.16), 1.36, 2.82, 0.14)
          box(p, slate, x + k * (width * 0.5 + 0.16), 1.44, z + i * 1.49, 0.14, 2.82, 1.36)
        }
      box(p, '#539998', x, 3.15, z, width + 1.35, 0.17, width + 1.35)
      box(p, cream, x, 3.37, z, width + 1.43, 0.2, width + 1.43)
    }
  } else {
    box(p, '#98bd82', -30, -0.4, 84, 226, 0.6, 134)
    box(p, '#a0bcb8', -26, -0.51, -8, 232, 0.48, 82)
    for (let j = -8; j <= 8; j++) {
      const z = j * 13 + 41
      if (z >= -45 && z <= 112) {
        row(57 + rand() * 6, z, 8 + rand() * 15, j + 10)
        row(-112 - rand() * 3, z, 7 + rand() * 14, j + 12)
      }
      row(90 + rand() * 16, z, 13 + rand() * 28, j + 14)
      row(-142 - rand() * 18, z, 12 + rand() * 25, j + 16)
      if (j !== 0 && j !== 1 && j !== -1 && j !== -2)
        row(j * 13 - 8, 109 + rand() * 6, 9 + rand() * 13, j + 13)
      row(j * 14 - 4, 150 + rand() * 8, 12 + rand() * 26, j + 18)
      if (j !== -3 && j !== 1) row(j * 15, 130 + rand() * 5, 9 + rand() * 18, j + 11)
      row(j * 13, -117 - rand() * 14, 9 + rand() * 20, j + 11)
    }
    square(p, w)
    for (let i = 0; i < 31; i++) {
      const x = -92 + i * 6
      w.wrap(x, -111, 0, 5.86, 7, 7 + rand() * 11, glass[i % 4], i % 2)
      box(p, slate, x, 1.37, -86, 6, 2.75, 0.33)
      box(p, cream, x, 2.86, -86, 6, 0.24, 0.57)
      for (const a of [-1, 1])
        ball(
          p,
          i % 2 ? '#458a64' : '#529957',
          x + a * 1.52,
          3.9 + rand(),
          -87,
          2.6,
          1.5 + rand(),
          2.34,
          1,
        )
    }
  }
  landmarks(w, p, east)
  w.finish(s)
  bake(p, false)
}
