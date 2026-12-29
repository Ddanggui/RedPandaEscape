import * as T from 'three'
import type { Game } from '../game/game'
import { fruits } from '../game/catalog'
import { ball, group, mesh, rod, texture } from './shapes'
import { Wardrobe } from './wardrobe'
const tau = Math.PI * 2
const shine = (color: string, opacity = 1) =>
  new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
export function jewel(index: number) {
  const fruit = fruits[index],
    colors = fruit.colors
  const root = new T.Group(),
    p = group(root),
    halo = group(root)
  // A five-lobed fruit with a dimple for the stalk and a gently tapered base.
  const gem = index === 1 || index === 14
  const sphere = new T.SphereGeometry(1, gem ? 12 : 40, gem ? 9 : 30)
  const attr = sphere.attributes.position,
    shades = []
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i),
      a = Math.atan2(x, z)
    const w = (1 + 0.163 * y) * (1 + 0.049 * Math.cos(5 * a))
    attr.setXYZ(i, x * w, y * (0.975 - 0.285 * y ** 10) + 0.059 * Math.cos(5 * a) * (1 - y * y), z * w)
    const f = (0.5 - y * 0.484 + 0.11 * Math.sin(x * 2 + z)) * (colors.length - 1)
    const n = Math.min(colors.length - 2, Math.max(0, Math.floor(f)))
    shades.push(
      ...new T.Color(colors[n])
        .lerp(new T.Color(colors[n + 1]), T.MathUtils.clamp(f - n, 0, 1))
        .toArray(),
    )
  }
  sphere.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
  sphere.computeVertexNormals()
  mesh(
    p,
    sphere,
    new T.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: gem ? 0.12 : 0.24,
      metalness: 0.12,
      clearcoat: 1,
      flatShading: gem,
      emissive: colors[0],
      emissiveIntensity: 0.11,
    }),
    0,
    0,
    0,
  )
  rod(p, '#733729', [0, 0.69, 0], [0.154, 1.29, 0.01], 0.086, 0.066)
  ball(p, index === 1 ? '#76fff9' : '#5ae36c', -0.224, 1.114, 0.036, 0.408, 0.136, 0.211, 1).rotation.z =
    -0.43
  ball(p, '#d4ff93', -0.241, 1.166, 0.149, 0.302, 0.033, 0.04, 1).rotation.z = -0.43
  for (const [x, y, z, r] of [
    [-0.486, 0.424, 0.836, 0.118],
    [-0.648, 0.245, 0.78, 0.047],
  ])
    ball(p, '#fffffc', x, y, z, r, r * 1.33, r * 0.45).rotation.z = -0.53
  // Cut-paper motifs follow the front of each fruit, just above the skin.
  const stamps = [
    'M9 48C9 10 55 10 55 48M17 48C17 21 47 21 47 48M25 48C25 33 39 33 39 48',
    'M6 24L20 9H44L58 24L32 56ZM6 24H58M21 24L32 56L43 24L32 9Z',
    'M18 49C3 48 4 29 16 28C17 7 45 8 45 26C61 26 62 49 47 49Z',
    'M12 53Q12 15 54 11Q54 51 12 53L44 22M29 37V24M23 43H38',
    'M37 6L10 37H28L24 58L54 25H36Z',
    'M7 27Q33 4 46 29Q30 23 27 39Q40 49 57 31M8 45Q19 37 30 46Q43 53 57 42',
    'M11 31A21 21 0 1 1 53 31A21 21 0 1 1 11 31ZM23 20L32 31L41 20M24 33H40M32 31V43',
    'M11 51V29A21 21 0 0 1 53 29V51L43 43L32 53L21 43ZM24 26V30M40 26V30',
    'M32 6L39 24L57 32L39 39L32 58L25 39L7 32L25 24Z',
    'M32 54V39Q15 40 5 27Q13 6 27 11L32 21L37 11Q51 6 59 27Q48 40 32 39L19 24M32 39L45 24',
    'M43 10A23 23 0 1 0 55 42Q24 45 43 10ZM49 20V30M44 25H54',
    'M7 37A15 15 0 1 0 37 37A15 15 0 1 0 7 37M35 16A9 9 0 1 0 53 16A9 9 0 1 0 35 16M48 46L53 41',
    'M32 5V19M32 45V59M5 32H19M45 32H59M13 13L23 23M41 41L51 51M13 51L23 41M41 23L51 13',
    'M6 32Q24 9 44 32Q24 55 6 32ZM44 32L56 20V44ZM19 30V32',
    'M31 30Q38 24 40 33Q41 46 27 45Q7 38 20 20Q39 1 52 25Q64 50 28 56',
  ]
  const map = texture(128, 128, (ctx) => {
    ctx.scale(2, 2)
    ctx.strokeStyle = '#fffdeb'
    ctx.lineWidth = 5
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.shadowColor = '#562550aa'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 2
    ctx.stroke(new Path2D(stamps[index]))
  })
  const stamp = mesh(
    p,
    new T.PlaneGeometry(0.61, 0.61),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    0.088,
    0.015,
    1.084,
  )
  stamp.rotation.y = 0.06
  stamp.castShadow = false
  if (index === 4 || index === 8 || index === 9 || index === 13) {
    for (const k of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const shard = mesh(
          p,
          new T.OctahedronGeometry(1),
          colors[j],
          k * (1.04 + 0.09 * Math.cos(j)),
          0.37 - 0.32 * j,
          0,
        )
        shard.scale.set(0.11, 0.29, 0.1)
        shard.rotation.z = -k * (0.57 + j * 0.66)
      }
  }
  if (index === 3 || index === 7 || index === 10 || index === 11) {
    for (const k of [-1, 1]) ball(p, colors[1], k * 0.694, 0.697, 0, 0.246, 0.25, 0.2, 1)
  }
  if (index === 2 || index === 12 || index === 14)
    for (const k of [-1, 1])
      for (let j = 0; j < 3; j++)
        ball(
          p,
          colors[j % colors.length],
          k * (1.11 - j * 0.078),
          0.22 - j * 0.19,
          0,
          0.437 - j * 0.055,
          0.132,
          0.1,
          1,
        ).rotation.z = k * (0.72 - 0.22 * j)
  if (gem)
    for (let i = 0; i < 6; i++)
      mesh(
        halo,
        new T.OctahedronGeometry(0.143),
        shine(colors[i % colors.length]),
        1.17 * Math.cos((i * tau) / 6),
        -0.51 + 0.24 * Math.sin(i * 2),
        1.17 * Math.sin((i * tau) / 6),
      ).scale.y = 1.83
  for (let i = 0; i < 2; i++) {
    const loop = mesh(
      halo,
      new T.TorusGeometry(1.27 + i * 0.136, 0.021, 6, 54),
      shine(colors[i], 0.83),
      0,
      0,
      0,
    )
    loop.rotation.x = 1.19 + i * 0.64
    loop.rotation.y = 0.36 + i * 0.22
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9
    const m = mesh(
      halo,
      index % 3 === 0 ? new T.IcosahedronGeometry(0.075, 0) : new T.OctahedronGeometry(0.094),
      shine(colors[i % colors.length]),
      1.39 * Math.cos(a),
      Math.sin(a * 3) * 0.68,
      1.39 * Math.sin(a),
    )
    m.scale.y = 1.64
  }
  return {
    root,
    update(t: number) {
      halo.rotation.y = t * 1.62
      halo.rotation.z = 0.21 * Math.sin(t * 1.9)
      p.rotation.y = 0.37 * Math.sin(t * 1.64)
      p.rotation.z = 0.103 * Math.sin(2.12 * t)
    },
  }
}

// One dynamic triangle strip per colour, following actual world positions.
class Ribbon {
  root = new T.Group()
  private strips = fruits[0].colors.map((color) => {
    const a = new T.BufferAttribute(new Float32Array(32 * 6), 3)
    const geo = new T.BufferGeometry().setAttribute('position', a)
    const indices = []
    for (let j = 0; j < 62; j += 2) indices.push(j, j + 1, j + 2, j + 1, j + 2, j + 3)
    geo.setIndex(indices)
    const m = mesh(this.root, geo, shine(color, 0.84), 0, 0, 0)
    m.frustumCulled = false
    m.castShadow = false
    return a
  })
  private path = Array.from({ length: 32 }, () => new T.Vector3())
  private last = -1
  update(g: Game, reset: boolean) {
    const pos = g.pos
    if (reset || this.path[0].distanceTo(pos) > 3) this.path.forEach((v) => v.copy(pos))
    if (g.time - this.last < 0.034) return
    this.last = g.time
    const point = this.path.pop()!
    point.copy(pos)
    this.path.unshift(point)
    this.strips.forEach((a, k) => {
      this.path.forEach((v, i) => {
        const f = 1 - i / 31,
          next = this.path[Math.min(i + 1, 31)],
          prev = this.path[Math.max(0, i - 1)]
        const dx = next.x - prev.x,
          dz = next.z - prev.z,
          d = Math.hypot(dx, dz)
        for (let j = 0; j < 2; j++) {
          const w = (3 - k - j) * 0.156 * Math.sqrt(f) * Math.min(1, d * 12) * Math.min(1, i * 0.24)
          a.setXYZ(
            i * 2 + j,
            v.x + (d ? dz / d : 0) * w,
            v.y + 0.042 + w * 0.79 + 0.133 * Math.sin(g.time * 6 - i * 0.32),
            v.z - (d ? dx / d : 0) * w,
          )
        }
      })
      a.needsUpdate = true
    })
  }
}
// Distinct orbiting silhouettes, batched into a single draw for the active fruit.
function charms(id: string) {
  const shape = new T.Shape()
  let geometry: T.BufferGeometry
  const polygon = (pts: number[][]) => {
    pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
    shape.closePath()
    return new T.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 1,
    })
  }
  switch (id) {
    case 'crystal':
      geometry = new T.OctahedronGeometry(1)
      geometry.scale(0.64, 1.46, 0.64)
      break
    case 'soda':
      geometry = new T.SphereGeometry(1, 12, 8)
      break
    case 'tide':
      geometry = new T.TorusGeometry(1, 0.154, 5, 24)
      break
    case 'gold':
      geometry = new T.CylinderGeometry(0.93, 0.93, 0.23, 16)
      geometry.rotateX(Math.PI / 2)
      break
    case 'neon':
      geometry = polygon([
        [0.58, 1.29],
        [-0.79, -0.11],
        [-0.1, -0.11],
        [-0.57, -1.22],
        [0.73, 0.24],
        [0.08, 0.24],
      ])
      break
    case 'bamboo':
      geometry = polygon([
        [-1, -0.75],
        [-0.39, 0.41],
        [1, 0.75],
        [0.46, -0.36],
      ])
      break
    case 'leaf':
      geometry = polygon([
        [0, -1],
        [-0.14, -0.44],
        [-1, 0.44],
        [-0.66, 0.96],
        [-0.21, 0.95],
        [0, 0.51],
        [0.27, 1],
        [0.73, 0.87],
        [1, 0.42],
        [0.12, -0.44],
      ])
      break
    case 'moon':
      shape.absarc(0, 0, 1, 0.91, 5.37, false)
      shape.absarc(0.51, 0, 0.8, -1.45, -4.84, true)
      geometry = new T.ShapeGeometry(shape)
      break
    case 'carp':
      geometry = polygon([
        [-1.36, 0.65],
        [-0.69, 0.19],
        [0.2, 0.61],
        [0.94, 0.28],
        [1.22, 0],
        [0.86, -0.36],
        [0.1, -0.58],
        [-0.66, -0.17],
        [-1.32, -0.72],
      ])
      break
    case 'ghost':
      geometry = polygon([
        [-0.7, -0.8],
        [-0.7, 0.43],
        [-0.48, 0.86],
        [0, 1],
        [0.56, 0.78],
        [0.75, 0.35],
        [0.75, -0.8],
        [0.31, -0.36],
        [0, -0.78],
        [-0.33, -0.38],
      ])
      break
    case 'cloud':
      geometry = new T.IcosahedronGeometry(1, 1)
      geometry.scale(1.39, 0.75, 1)
      break
    default:
      geometry = polygon(
        Array.from({ length: 10 }, (_, i) => {
          const r = i % 2 ? 0.49 : 1
          return [Math.sin(i * 0.62832) * r, Math.cos(i * 0.62832) * r]
        }),
      )
  }
  const m = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: true,
      opacity: id === 'soda' ? 0.39 : 0.91,
      depthWrite: false,
    }),
    12,
  )
  m.frustumCulled = false
  return m
}
export class Treasures {
  private wardrobe = new Wardrobe()
  private embers = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 24)
  private tracks = Array.from({ length: 24 }, () => new T.Vector3())
  private lastEmber = -1
  private jewels = new Map<number, ReturnType<typeof jewel>>()
  private root = new T.Group()
  private ribbon = new Ribbon()
  private aura = group(this.root)
  private burst = group(this.root)
  private sparks = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 148)
  private rings = [0, 1, 2].map(() =>
    mesh(this.aura, new T.TorusGeometry(1, 0.021, 5, 42), shine('#fff'), 0, 0, 0),
  )
  private waves = [0, 1].map(() =>
    mesh(this.burst, new T.RingGeometry(0.94, 1, 48), shine('#fff'), 0, 0, 0),
  )
  private modes = new Map<string, ReturnType<typeof charms>>()
  private trinkets?: ReturnType<typeof charms>
  private dummy = new T.Object3D()
  private serial = -1
  private at = new T.Vector3()
  private hue = new T.Color()
  private matrix = new T.Matrix4()
  constructor() {
    this.embers.frustumCulled = this.sparks.frustumCulled = false
    this.root.add(this.embers)
    this.root.add(this.sparks, this.ribbon.root)
    for (const w of this.waves) w.rotation.x = -Math.PI / 2
  }
  update(g: Game) {
    const c = g.collection,
      t = g.time,
      p = g.pos
    this.wardrobe.dress(g.panda, c.stash.wear, t, g.roam.hat)
    const moved = this.root.parent !== g.scene
    if (moved) g.scene.add(this.root)
    const plume = c.stash.wear[2] === 'phoenix' && !g.city?.ride
    if (plume) {
      if (moved || !this.embers.visible || this.tracks[0].distanceTo(p) > 4)
        this.tracks.forEach((v) => v.copy(p))
      if (t - this.lastEmber > 0.021) {
        this.lastEmber = t
        this.tracks.unshift(this.tracks.pop()!.copy(p))
      }
      this.tracks.forEach((v, i) => {
        const u = i / 24,
          r = 0.079 * (1 - u)
        this.matrix
          .makeScale(r, r * 1.72, r)
          .setPosition(
            v.x + 0.64 * Math.sin(i * 3.7 + t * 4),
            v.y + 0.31 + u * 0.51,
            v.z + 0.48 * Math.cos(3 * i + t),
          )
        this.embers.setMatrixAt(i, this.matrix)
        this.embers.setColorAt(i, this.hue.set(i % 2 ? '#ff7322' : '#ffdc36'))
      })
      this.embers.instanceMatrix.needsUpdate = this.embers.instanceColor!.needsUpdate = true
    }
    this.embers.visible = plume
    for (const [i, a] of fruits.entries()) {
      const visible = c.available(a) && !g.city?.ride && Math.hypot(p.x - a.x, p.z - a.z) < 28
      if (!visible) {
        const old = this.jewels.get(i)
        if (old) old.root.visible = false
        continue
      }
      if (!this.jewels.has(i)) {
        const item = jewel(i)
        this.root.add(item.root)
        item.root.scale.setScalar(0.55)
        this.jewels.set(i, item)
      }
      const item = this.jewels.get(i)!
      item.root.visible = true
      item.root.position.set(a.x, (a.y ?? 0.96) + 0.125 * Math.sin(t * 3.6), a.z)
      item.update(t)
    }
    const index = fruits.findIndex((a) => a.id === c.active)
    this.aura.visible = this.sparks.visible = index >= 0 && !g.city?.ride
    this.burst.visible = this.aura.visible && c.flash > 0
    this.ribbon.root.visible = this.aura.visible && c.has('rainbow')
    if (this.trinkets) this.trinkets.visible = false
    if (!this.aura.visible) return
    const fresh = this.serial !== c.serial || moved
    if (this.ribbon.root.visible) this.ribbon.update(g, fresh)
    if (fresh) {
      this.serial = c.serial
      this.at.copy(p)
    }
    const colors = fruits[index].colors
    const id = c.active
    if (!this.modes.has(id)) {
      const model = charms(id)
      this.root.add(model)
      this.modes.set(id, model)
    }
    const shapes = (this.trinkets = this.modes.get(id)!)
    shapes.visible = true
    shapes.count = id === 'carp' ? 4 : id === 'rainbow' ? 6 : 10
    for (let i = 0; i < shapes.count; i++) {
      const a = t * 1.92 + (tau * i) / shapes.count,
        v = (t * 0.73 + i * 0.37) % 1
      const d = this.dummy
      let r = 1.08 + 0.23 * Math.sin(2 * a),
        y = 0.36 + 0.51 * Math.sin(a * 2 + t),
        size = 0.12
      d.quaternion.copy(g.camera.quaternion)
      d.rotateZ(0.36 * Math.sin(t * 5 + i))
      if (id === 'gold' || id === 'leaf' || id === 'bamboo') {
        y = 2.13 - v * 2.55
        r = 1.47
        d.rotateY(i + t * 4)
      }
      if (id === 'crystal') {
        r = 1.15
        y = 0.08 + 0.23 * Math.cos(a * 3)
        size = 0.176
        d.rotateY(t + i)
      }
      if (id === 'carp') {
        r = 1.47
        size = 0.212
        d.rotation.set(0, -a - Math.PI / 2, 0.32 * Math.sin(3 * a))
      }
      if (id === 'cloud' || id === 'tide') {
        y = -0.3
        r = 0.79 + v * 0.83
        d.rotation.set(Math.PI / 2, 0, 0)
        size = 0.21 * (1 - v)
      }
      if (id === 'soda' || id === 'ghost') {
        size = 0.24 * (1 - v)
        y = v * 2.2 - 0.23
      }
      if (id === 'comet' || id === 'neon') {
        r = 1.23
        y = 0.03 + 0.32 * Math.sin(3 * a)
        size = g.roll ? 0.24 : 0.096
      }
      if (id === 'eclipse' || id === 'orbit') {
        y = 0.25 + 0.62 * Math.sin(a)
        r = 1.45
        d.rotateZ(t * 2)
      }
      d.position.set(p.x + r * Math.cos(a), p.y + y, p.z + r * Math.sin(a))
      d.scale.setScalar(size * (0.85 + 0.21 * Math.sin(t * 4 + i)))
      d.updateMatrix()
      shapes.setMatrixAt(i, d.matrix)
      shapes.setColorAt(i, this.hue.set(colors[i % colors.length]))
    }
    shapes.instanceMatrix.needsUpdate = shapes.instanceColor!.needsUpdate = true
    this.aura.position.copy(p)
    this.aura.position.y += 0.2
    this.rings.forEach((m, i) => {
      ;(m.material as T.MeshBasicMaterial).color.set(colors[i % colors.length])
      m.material.opacity = i === 0 ? 0.74 : 0.25
      m.rotation.set(1.51 + 0.34 * Math.cos(t * 2 + i), 0.22 * Math.sin(t + i), i + t)
      m.position.y = -0.55 + 0.17 * i
      m.scale.setScalar(0.74 + i * 0.19 + 0.07 * Math.sin(t * 4 + i))
      if (c.has('crystal') || c.has('orbit')) {
        m.rotation.x = i + t
        m.position.y = 0.16
      }
    })
    const elapsed = (c.reward ? 3.2 : 1.6) - c.flash
    this.burst.position.copy(this.at)
    this.burst.position.y -= 0.36
    this.waves.forEach((m, i) => {
      const u = Math.min(1, Math.max(0, elapsed - i * 0.26))
      m.scale.setScalar(5 * Math.sqrt(u))
      ;(m.material as T.MeshBasicMaterial).color.set(colors[i])
      m.material.opacity = 1 - u
    })
    this.sparks.count = c.flash ? 148 : 32
    for (let i = 0; i < this.sparks.count; i++) {
      const a = t * (1.43 + index * 0.053) + i * 2.4,
        phase = (t * 0.76 + i * 0.137) % 1
      let r = 0.77 + 0.38 * phase,
        dx = p.x + Math.cos(a) * r,
        dy = p.y - 0.27 + phase * 1.52,
        dz = p.z + Math.sin(a) * r,
        size = 0.07 * Math.sin(Math.PI * phase)
      if (i >= 32) {
        const u = T.MathUtils.clamp((elapsed - (i % 7) * 0.041) / 1.42, 0, 1)
        r = (1.7 + 3.33 * Math.abs(Math.sin(i * 133))) * u
        dx = this.at.x + r * Math.cos(i * 2.4)
        dz = this.at.z + r * Math.sin(i * 2.4)
        dy = this.at.y + (6 + (i % 11)) * u - 12 * u * u
        size = 0.135 * Math.sin(Math.PI * u)
      } else if (c.has('gold') || c.has('leaf')) {
        dy = p.y + 2.11 - 2.39 * phase
        r = 1.53
        dx = p.x + r * Math.cos(a)
      } else if (c.has('tide')) dy = p.y - 0.28 + 0.23 * Math.sin(4 * a)
      else if (c.has('cloud') || c.has('soda')) size *= 1.52
      if (i < 32) size *= 0.61
      this.matrix.makeScale(size, size * ((index % 3) + 1), size).setPosition(dx, dy, dz)
      this.sparks.setMatrixAt(i, this.matrix)
      this.sparks.setColorAt(i, this.hue.set(colors[i % colors.length]))
    }
    this.sparks.instanceMatrix.needsUpdate = true
    this.sparks.instanceColor!.needsUpdate = true
  }
}
