import * as T from 'three'
import { random } from '../game/rules'
import { ball, tube, box, group, mesh, bake, texture, type Parent } from './shapes'
import { loose } from '../game/impacts'
const petals = ['#ff625b', '#ffcd38', '#fff6cf', '#f280a3', '#c9a4f4']
const leaves = ['#448849', '#66aa42', '#8bc944', '#277853']
// Low-poly flower clusters use one instanced draw per scene.
export class Beds {
  private foliage: {
    x: number
    y: number
    z: number
    r: number
    h: number
    d: number
    color: string
  }[] = []
  private rand = random(538)
  bud(x: number, y: number, z: number, r: number, h: number, d: number, color: string) {
    this.foliage.push({ x, y, z, r, h, d, color })
  }
  flowers(x: number, z: number, w: number, d: number, seed: number, n = 24, height = 0.18) {
    for (let j = 0; j < n; j++) {
      const a = this.rand() * Math.PI * 2,
        l = Math.sqrt(this.rand()),
        px = x + w * l * Math.sin(a),
        pz = z + d * l * Math.cos(a)
      const h = height + this.rand() * 0.13
      this.bud(px, h * 0.52, pz, 0.22, h * 0.68, 0.22, leaves[j % 4])
      const c = petals[(seed + Number(j % 4 === 0)) % petals.length]
      this.bud(px, h + 0.065, pz, 0.117, 0.081, 0.119, c)
      if (j % 2 === 0) this.bud(px, h + 0.126, pz, 0.048, 0.04, 0.048, '#ffda56')
    }
  }
  hedge(x: number, z: number, w: number, d: number, height = 0.8) {
    const n = Math.ceil(Math.max(w, d) * 1.8)
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n - 0.5,
        xx = x + (w > d ? w * a : 0),
        zz = z + (w > d ? 0 : d * a)
      const r = 0.26 + Math.min(w, d) * 0.49
      this.bud(
        xx,
        height * 0.42,
        zz,
        r,
        height * (0.54 + 0.22 * this.rand()),
        r,
        leaves[i % 3 === 0 ? 0 : 3],
      )
      this.bud(xx + 0.15, height * 0.75, zz + 0.08, r * 0.8, height * 0.34, r * 0.78, leaves[i % 3])
    }
  }
  canopy(x: number, z: number, h: number) {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4,
        r = (0.19 + this.rand() * 0.13) * h
      this.bud(
        x + Math.cos(a) * h * 0.18,
        h * (0.64 + this.rand() * 0.23),
        z + Math.sin(a) * h * 0.18,
        r,
        r * 0.97,
        r,
        leaves[(j + Math.floor(this.rand() * 4)) % 4],
      )
    }
  }
  finish(s: Parent) {
    const geo = new T.IcosahedronGeometry(1, 0)
    const bed = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), this.foliage.length)
    const mat = new T.Matrix4(),
      tint = new T.Color()
    this.foliage.forEach(({ x, y, z, r, h, d, color }, i) => {
      bed.setMatrixAt(i, mat.makeScale(r, h, d).setPosition(x, y, z))
      bed.setColorAt(i, tint.set(color))
    })
    bed.receiveShadow = true
    s.add(bed)
  }
}
export function paving(
  s: Parent,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  style: 'clay' | 'stone' | 'sand',
) {
  const rng = random(932)
  const palette =
    style === 'clay'
      ? ['#e9b17f', '#f4be8c', '#f5cd9e', '#f9d5a9']
      : style === 'stone'
        ? ['#c1b6ab', '#e9d5bb', '#e7d8bf', '#f3dec5']
        : ['#e5ac7c', '#f9ce91', '#ffda9f', '#ffe3ad']
  const map = texture(512, 512, (c) => {
    c.fillStyle = palette[0]
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 12; j++)
      for (let i = -1; i < 6; i++) {
        const x = ((i + (j % 2) * 0.5) * 512) / 6,
          y = (j * 512) / 12
        c.fillStyle = palette[1 + Math.floor(rng() * 3)]
        c.fillRect(x + 1, y + 1, 84, 41)
        c.fillStyle = '#fff6d53d'
        c.fillRect(x + 1, y + 1, 83, 2)
      }
    for (let i = 0; i < 780; i++) {
      c.fillStyle = i % 2 ? '#99532b12' : '#fffded37'
      c.beginPath()
      c.ellipse(rng() * 512, rng() * 512, 1 + rng() * 4, 1 + rng() * 2, 0, 0, 7)
      c.fill()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / 7, d / 7)
  const floor = mesh(s, new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map }), x, y, z)
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
}
export function cityGarden(s: Parent, east: boolean) {
  const b = new Beds(),
    p = group(s),
    rng = random(381)
  if (!east) {
    for (let j = 0; j <= 40; j++) {
      const x = j * 3.5 - 98
      if (Math.abs(x + 64) < 8) continue
      if (Math.abs(x) < 6) {
        b.flowers(x, 93.6, 2.4, 0.7, 1, 34)
        continue
      }
      const h = 3.4 + rng() * 4.3
      b.canopy(x, 95 + rng() * 2, h)
      tube(p, '#855038', x, h * 0.31, 96, 0.19, 0.34, h * 0.62)
      b.hedge(x, 93.7, 4.1, 1.5, 1.35)
    }
    for (let k = 0; k < 38; k++) {
      const z = -43 + k * 3.65
      for (const x of [39, -98]) {
        b.hedge(x, z, 2.7, 4, 1.4)
        if (k % 2 === 0) {
          b.canopy(x, z, 6 + rng() * 4)
          tube(p, '#825235', x, 2.25, z, 0.17, 0.38, 4.5)
        }
      }
    }
    for (const k of [-1, 1]) {
      for (const z of [50.8, 56.2, 62, 73.5, 85])
        b.flowers(k * (z > 60 ? 10 : 5.4), z, 2.6, 1, Math.floor(z) % 4, 48)
      for (const z of [55.8, 82.9]) {
        b.hedge(k * 7.7, z, 8, 0.86, 0.61)
        b.flowers(k * 7.7, z - 0.4, 4, 0.54, 3, 51, 0.51)
      }
      for (const z of [-40, -20, -8, 5, 15, 32, 52, 76]) {
        b.flowers(-64 + k * 9.3, z, 0.8, 2.1, 1, 28)
      }
    }
    for (let i = 0; i < 47; i++) {
      const a = i * 2.4
      ball(
        p,
        i % 3 ? '#8f9a87' : '#bac2a8',
        16 + Math.sin(a) * 10.6,
        0.08,
        70 + Math.cos(a) * 8.07,
        0.49,
        0.13 + rng() * 0.23,
        0.51,
        0,
      )
    }
    for (let i = 0; i < 21; i++) b.flowers(-39 + rng() * 27, 49 + rng() * 40, 1.7, 0.8, i % 5, 19)
    paving(s, 0, 63, 5, 31, 0.008, 'sand')
    for (let j = -4; j <= 4; j++) {
      const x = j * 4.5
      if (!j) continue
      b.flowers(x, -45.7, 1.77, 0.5, 3, 32)
      if (j % 2 === 0) {
        const scope = group(s, x, 0, -44.7)
        tube(scope, '#244656', 0, 0.67, 0, 0.09, 0.18, 1.36)
        tube(scope, '#f7ba43', 0, 1.47, 0, 0.23, 0.18, 0.66, 14).rotation.x = 1.28
        for (const k of [-1, 1]) ball(scope, '#28425a', k * 0.11, 1.54, 0.31, 0.09, 0.09, 0.088, 1)
        loose(bake(scope))
      }
    }
    for (const [z, d] of [
      [37.7, 18],
      [9, 20],
      [-18, 14],
      [-40.7, 12],
    ])
      paving(s, 0, z, 8.56, d, 0.008, 'stone')
  } else {
    paving(s, 0, 16, 7.8, 53, 0.008, 'stone')
    for (const k of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const z = 23 + 1.45 * i
        b.flowers(k * 8.08, z, 1.2, 0.93, i % 4, 18)
      }
      b.hedge(k * 10.5, 29, 1, 16, 1.1)
      for (const z of [-40, -31, -21, -11, 0, 10, 20, 30, 40]) {
        const h = 7 + rng() * 4
        b.canopy(39 * k, z, h)
        tube(p, '#76462e', 39 * k, h * 0.33, z, 0.21, 0.4, h * 0.66)
        b.hedge(36 * k, z, 2, 10.5, 1.7)
      }
      for (const z of [10, 16, 23, 32, 38]) b.flowers(k * 4.96, z, 0.65, 1.74, 2, 28)
      for (let j = 0; j < 5; j++) b.flowers(k * 15, -5 - j * 4, 1.24, 1.94, j % 4, 27)
      for (let j = 0; j < 10; j++) b.flowers(k * (4 + 3.25 * j), 42, 1.63, 0.62, 3, 26)
    }
  }
  // A fine brass inlay with small diamonds marks the walking axis.
  for (const k of [-1, 1])
    for (let j = 0; j < 42; j++) {
      const z = 42 - j * 2
      if (east ? z < -9 : [24, -6, -30].some((a) => Math.abs(z - a) < 5)) continue
      const x = k * (east ? 3.77 : 4.13)
      box(p, '#b77b47', x, 0.016, z, 0.066, 0.008, 2)
      box(p, '#c18642', x, 0.022, z, 0.26, 0.009, 0.26).rotation.y = Math.PI / 4
      box(p, '#fff3bc', x, 0.03, z, 0.14, 0.005, 0.14).rotation.y = Math.PI / 4
    }
  b.finish(s)
  bake(p, false)
}
