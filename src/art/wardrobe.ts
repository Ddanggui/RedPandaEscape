import * as T from 'three'
import { ball, box, group, rod, tube, mesh, bake, type Parent } from './shapes'
import { outfits, type Outfit } from '../game/catalog'
import type { Panda } from './panda'

const yellow = '#ffc627',
  orange = '#ff7421',
  red = '#ff2e43',
  ink = '#312337',
  milk = '#fff4c9',
  mint = '#30e3ce'
function hoop(p: Parent, x: number, y: number, z: number, r: number, w: number, c: string) {
  return mesh(p, new T.TorusGeometry(r, w, 6, 26), c, x, y, z)
}
export function star(p: Parent, x: number, y: number, z: number, r: number, c: string) {
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      t = i % 2 ? r * 0.51 : r
    if (!i) shape.moveTo(0, r)
    else shape.lineTo(t * Math.sin(a), t * Math.cos(a))
  }
  shape.closePath()
  // Keep one bevel segment so the installed Three.js build generates both end caps.
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, {
      depth: 0.035,
      bevelSize: 0.002,
      bevelThickness: 0.002,
      bevelSegments: 1,
    }),
    c,
    x,
    y,
    z,
  )
}
function build(item: Outfit) {
  const [id, , slot, tier] = item
  const root = new T.Group(),
    p = group(root),
    fx = group(root)
  const sides = [-1, 1]
  if (id === 'bud') {
    rod(p, '#187e59', [0, 0.45, 0], [0, 0.88, 0], 0.038)
    for (const k of sides)
      ball(p, k === 1 ? '#8bda32' : '#49bc66', k * 0.16, 0.85, 0, 0.235, 0.095, 0.1, 1).rotation.z =
        k * 0.48
  } else if (id === 'egg') {
    ball(p, milk, 0, 0.49, 0, 0.52, 0.081, 0.43, 1)
    ball(p, yellow, 0.014, 0.58, 0.04, 0.23, 0.15, 0.22)
  } else if (id === 'round' || id === 'star') {
    box(p, ink, 0, 0.012, 0.54, 0.18, 0.046, 0.042)
    for (const k of sides) {
      if (id === 'round') hoop(p, k * 0.227, 0.015, 0.54, 0.181, 0.024, ink)
      else {
        star(p, k * 0.238, 0.012, 0.53, 0.279, orange)
        star(p, k * 0.238, 0.012, 0.57, 0.232, '#b12487')
        ball(p, milk, k * 0.238 - 0.044, 0.065, 0.618, 0.042, 0.042, 0.016)
      }
      rod(p, ink, [k * 0.4, 0, 0.54], [k * 0.5, 0.056, 0.1], 0.025)
    }
  } else if (id === 'nose') {
    ball(p, red, 0, -0.084, 0.591, 0.154)
    ball(p, '#fff', -0.056, -0.014, 0.704, 0.033)
  } else if (id === 'moustache') {
    for (const k of sides) {
      ball(p, ink, k * 0.176, -0.165, 0.57, 0.21, 0.085, 0.08).rotation.z = -k * 0.28
      rod(p, ink, [k * 0.307, -0.205, 0.57], [k * 0.475, -0.04, 0.536], 0.069, 0.005)
    }
  } else if (id === 'pack') {
    box(p, '#009190', 0, 0.37, -0.27, 0.6, 0.31, 0.55, 0.08)
    box(p, orange, 0, 0.39, -0.55, 0.47, 0.17, 0.062, 0.03)
    box(p, yellow, 0, 0.45, -0.589, 0.103, 0.1, 0.02)
    for (const k of sides)
      hoop(p, k * 0.258, 0.17, -0.137, 0.215, 0.039, orange).rotation.y = Math.PI / 2
  } else if (id === 'bow') {
    for (const k of sides) {
      ball(p, '#ff3b76', 0.32 * k, 0.52, -0.36, 0.37, 0.25, 0.126, 1).rotation.z = k * 0.36
      box(p, '#c81644', 0.185 * k, 0.246, -0.4, 0.16, 0.38, 0.085).rotation.z = k * 0.37
    }
    ball(p, yellow, 0, 0.483, -0.4, 0.16)
  } else if (id === 'duck') {
    ball(p, yellow, 0, 0.613, -0.033, 0.341, 0.196, 0.328)
    ball(p, yellow, 0, 0.854, 0.153, 0.218)
    ball(p, orange, 0, 0.807, 0.365, 0.134, 0.05, 0.113)
    for (const k of sides) {
      ball(p, ink, k * 0.098, 0.887, 0.35, 0.028)
      ball(p, '#ffe25c', k * 0.27, 0.647, -0.028, 0.101, 0.12, 0.212)
    }
  } else if (id === 'chef') {
    tube(p, '#df8635', 0, 0.563, 0.02, 0.48, 0.46, 0.261)
    for (const y of [0.45, 0.663]) tube(p, '#ffd586', 0, y, 0.02, 0.495, 0.495, 0.051)
    for (let i = 0; i < 5; i++) {
      const x = 0.265 * Math.sin(1.256 * i),
        z = 0.26 * Math.cos(1.256 * i)
      ball(p, milk, x, 0.747, z, 0.17, 0.16, 0.17, 1)
      tube(p, milk, x, 0.88, z, 0.045, 0.094, 0.09, 7)
    }
  } else if (id === 'rocket') {
    for (const k of sides) {
      const x = k * 0.34
      tube(p, milk, x, 0.382, -0.25, 0.153, 0.152, 0.54).rotation.x = Math.PI / 2
      tube(p, red, x, 0.382, 0.123, 0.015, 0.155, 0.22).rotation.x = Math.PI / 2
      tube(p, ink, x, 0.382, -0.533, 0.124, 0.166, 0.15).rotation.x = Math.PI / 2
      ball(fx, orange, x, 0.382, -0.73, 0.1, 0.1, 0.3, 1)
    }
  } else if (id === 'ufo') {
    ball(p, '#795bd4', 0, 0.91, 0, 0.569, 0.103, 0.569)
    ball(p, mint, 0, 0.999, 0, 0.31, 0.24, 0.31)
    for (let i = 0; i < 10; i++)
      ball(
        fx,
        i % 2 ? yellow : '#fe3988',
        Math.cos(i * 0.628) * 0.485,
        0.958,
        Math.sin(i * 0.628) * 0.485,
        0.062,
      )
  } else if (id === 'visor') {
    box(p, ink, 0, 0.03, 0.509, 0.912, 0.259, 0.133, 0.055)
    box(p, '#3442be', 0, 0.032, 0.573, 0.86, 0.19, 0.037)
    for (let i = -3; i <= 3; i++)
      box(fx, i % 2 ? '#ec5cff' : mint, i * 0.103, 0.032, 0.605, 0.062, 0.145, 0.023).rotation.z = -0.36
  } else if (id === 'wings' || id === 'phoenix') {
    const royal = id === 'phoenix'
    for (const k of sides)
      for (let i = 0; i < (royal ? 6 : 2); i++) {
        const a = royal ? 1.22 - i * 0.268 : 0.87 - i * 0.923
        const h = royal ? 0.882 - i * 0.05 : 0.661 - i * 0.16
        const x = k * (0.237 + Math.cos(a) * h),
          y = 0.32 + Math.sin(a) * h,
          z = -0.34 - i * 0.061
        const c = royal
          ? [yellow, '#ff9224', '#ff4724', '#ff2851', '#e92f77', '#ffaf36'][i]
          : i
            ? mint
            : '#84fff1'
        ball(p, c, x, y, z, h + 0.072, royal ? 0.145 : 0.249, 0.089, 1).rotation.z = k * a
        ball(p, royal ? yellow : '#eafffa', x, y, z - 0.068, h * 0.7, 0.036, 0.042, 1).rotation.z = k * a
      }
  } else if (id === 'tank') {
    ball(p, '#282036', 0, 0.397, -0.322, 0.511, 0.311, 0.47)
    tube(p, '#f65e24', 0, 0.575, -0.322, 0.428, 0.43, 0.047)
    hoop(p, 0, 0.588, -0.322, 0.438, 0.038, ink).rotation.x = Math.PI / 2
    for (const k of sides) hoop(p, k * 0.485, 0.482, -0.322, 0.124, 0.043, ink)
    for (let i = 0; i < 6; i++)
      ball(
        fx,
        i % 2 ? yellow : '#94e03c',
        0.27 * Math.cos(i * 2.3),
        0.618 + i * 0.036,
        -0.32 + 0.242 * Math.sin(i * 2.3),
        0.082,
        0.09,
        0.083,
        1,
      )
  } else if (id === 'crown') {
    tube(p, yellow, 0, 0.661, 0, 0.355, 0.296, 0.25, 12)
    hoop(p, 0, 0.579, 0, 0.307, 0.036, '#ff8217').rotation.x = Math.PI / 2
    for (let i = 0; i < 8; i++) {
      const a = i * 0.7854
      tube(p, yellow, 0.32 * Math.sin(a), 0.872, 0.32 * Math.cos(a), 0, 0.152, 0.366, 5)
      ball(p, i % 2 ? red : mint, 0.35 * Math.sin(a), 0.693, 0.35 * Math.cos(a), 0.069, 0.094, 0.068, 1)
      ball(
        fx,
        i % 2 ? yellow : mint,
        0.663 * Math.sin(a),
        0.854 + 0.12 * Math.sin(a),
        0.663 * Math.cos(a),
        0.055,
        0.092,
        0.055,
        1,
      )
    }
    hoop(fx, 0, 0.854, 0, 0.664, 0.014, yellow).rotation.x = 1.39
  } else if (id === 'dragon') {
    for (const k of sides) {
      rod(p, red, [k * 0.071, 0.128, 0.512], [k * 0.538, 0.269, 0.264], 0.054, 0.112)
      rod(p, yellow, [k * 0.481, 0.263, 0.256], [k * 0.73, 0.638, 0.14], 0.11, 0.012)
      const path = new T.CatmullRomCurve3([
        new T.Vector3(k * 0.113, -0.144, 0.59),
        new T.Vector3(k * 0.53, -0.245, 0.64),
        new T.Vector3(k * 0.85, 0.115, 0.41),
        new T.Vector3(k * 1.015, 0.054, 0.13),
      ])
      mesh(p, new T.TubeGeometry(path, 17, 0.029, 6, false), yellow, 0, 0, 0)
      ball(fx, orange, k * 1.022, 0.09, 0.133, 0.095, 0.16, 0.092, 1)
    }
  }
  bake(p)
  if (id === 'wings') {
    ;(p.children[0] as T.Mesh).material = new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    })
  }
  bake(fx, false)
  if (fx.children.length)
    (fx.children[0] as T.Mesh).material = new T.MeshBasicMaterial({ vertexColors: true })
  if (tier === 3) {
    const sparks = group(root)
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4
      star(
        sparks,
        Math.cos(a) * 0.89,
        0.44 + j * 0.073,
        Math.sin(a) * 0.83,
        0.041 + (j % 3) * 0.017,
        j % 2 ? yellow : '#fffacc',
      )
    }
    bake(sparks, false)
    ;(sparks.children[0] as T.Mesh).material = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    })
  }
  return {
    root,
    update(t: number) {
      if (id === 'rocket') fx.scale.z = 1 + 0.21 * Math.sin(21 * t)
      if (id === 'visor') fx.position.x = 0.065 * Math.sin(5 * t)
      if (id === 'wings' || id === 'phoenix') p.scale.x = 0.88 + 0.14 * Math.sin(6 * t)
      if (id === 'tank') fx.position.y = 0.17 + 0.17 * Math.sin(6 * t)
      if (id === 'ufo' || id === 'crown') {
        root.position.y = 0.065 * Math.sin(3 * t)
        fx.rotation.y = 2 * t
      }
      if (id === 'dragon') fx.position.y = 0.048 * Math.cos(11 * t)
      if (tier === 3) {
        const q = root.children[2]
        q.rotation.y = -t * 1.62
        q.position.y = (slot === 2 ? -0.093 : 0) + 0.095 * Math.sin(2 * t)
      }
    },
  }
}
export class Wardrobe {
  private pieces = new Map<string, ReturnType<typeof build>>()
  piece(item: Outfit) {
    if (!this.pieces.has(item[0])) this.pieces.set(item[0], build(item))
    return this.pieces.get(item[0])!
  }
  dress(panda: Panda, wear: string[], t: number, hat = '') {
    for (const [key, piece] of this.pieces)
      if (piece.root.parent && (!wear.includes(key) || (hat && wear[0] === key)))
        piece.root.removeFromParent()
    for (const id of wear) {
      if (!id || (hat && wear[0] === id)) continue
      const item = outfits.find((x) => x[0] === id)!
      const { root, update } = this.piece(item)
      const dest = item[2] === 2 ? panda.body : panda.head
      if (root.parent !== dest) dest.add(root)
      update(t)
    }
  }
}
