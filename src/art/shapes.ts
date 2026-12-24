import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export type Parent = T.Object3D
const palettes = new Map<string, T.MeshStandardMaterial>()
export function mat(c: string) {
  if (!palettes.has(c)) palettes.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.96 }))
  return palettes.get(c)!
}
export function put<P extends Parent>(p: Parent, m: P, x = 0, y = 0, z = 0) {
  p.add(m)
  m.position.set(x, y, z)
  return m
}
export const group = (p: Parent, x = 0, y = 0, z = 0) => put(p, new T.Group(), x, y, z)
export function mesh(
  p: Parent,
  g: T.BufferGeometry,
  c: string | T.Material,
  x: number,
  y: number,
  z: number,
) {
  const a = put(p, new T.Mesh(g, typeof c === 'string' ? mat(c) : c), x, y, z)
  a.castShadow = true
  a.receiveShadow = true
  return a
}
const cube = new T.BoxGeometry(),
  orb = new T.SphereGeometry(1, 18, 12),
  poly = new T.DodecahedronGeometry(1, 0),
  ico = new T.IcosahedronGeometry(1, 1)
export function box(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  const m = mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : cube, c, x, y, z)
  if (!r) m.scale.set(w, h, d)
  return m
}
export function ball(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
  detail = 2,
) {
  const m = mesh(p, detail === 2 ? orb : detail === 1 ? ico : poly, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function tube(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  rt: number,
  rb: number,
  h: number,
  n = 10,
) {
  return mesh(p, new T.CylinderGeometry(rt, rb, h, n), c, x, y, z)
}
export function rod(p: Parent, c: string, a: number[], b: number[], r: number, r2 = r, n = 8) {
  const v = new T.Vector3(...a),
    u = new T.Vector3(...b),
    o = v.clone().lerp(u, 0.5)
  const m = tube(p, c, o.x, o.y, o.z, r2, r, v.distanceTo(u), n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u.sub(v).normalize())
  return m
}
const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })
// Only opaque, rigid parts share a batch. Animated limbs stay independent.
export function bake(p: T.Group, shadow = true) {
  if (!p.children.length) return p
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert(),
    geos: T.BufferGeometry[] = []
  p.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const g: T.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    g.deleteAttribute('uv')
    const c = o.material.color,
      count = g.attributes.position.count,
      arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) c.toArray(arr, i * 3)
    g.setAttribute('color', new T.BufferAttribute(arr, 3))
    geos.push(g)
  })
  if (geos.length) {
    p.clear()
    const m = mesh(p, mergeGeometries(geos), solid, 0, 0, 0)
    m.castShadow = shadow
    geos.forEach((g) => g.dispose())
  }
  return p
}
export function texture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function sign(
  p: Parent,
  title: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  col = '#fff3c9',
  bg = '#195543',
) {
  const map = texture(768, 192, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, 768, 192)
    c.strokeStyle = col
    c.lineWidth = 5
    c.strokeRect(11, 11, 746, 170)
    c.fillStyle = col
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 ' + Math.min(125, 660 / title.length) + 'px Microsoft YaHei, sans-serif'
    c.fillText(title, 384, 99)
  })
  return put(
    p,
    new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, side: T.DoubleSide })),
    x,
    y,
    z,
  )
}
const shade = new T.MeshBasicMaterial({
  map: texture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 4, 32, 32, 32)
    g.addColorStop(0, '#37203c70')
    g.addColorStop(1, '#251a2900')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
})
const flat = new T.PlaneGeometry()
export function blob(p: Parent, x: number, z: number, r: number, d = r) {
  const m = put(p, new T.Mesh(flat, shade), x, 0.033, z)
  m.scale.set(2 * r, 2 * d, 1)
  m.rotation.x = -Math.PI / 2
  return m
}
