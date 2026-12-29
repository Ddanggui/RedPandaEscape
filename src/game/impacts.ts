import type { Collider } from '@dimforge/rapier3d-compat'
import * as T from 'three'
import type { Game } from './game'
import { carX } from './city'
import { cabAt } from './pudong'
import { cfg } from './rules'

// Movable scenery is kept outside static mesh batches. Both the traffic
// collision test and the renderer consult the same fixed-step flight state.
type Prop = {
  solid: boolean
  collider?: Collider
  node: T.Group
  home: T.Vector3
  rotation: T.Euler
  vehicle: number
  age: number
  origin: T.Vector3
  velocity: T.Vector3
}
const sets = new WeakMap<T.Object3D, Prop[]>()
export function loose(node: T.Group, vehicle = -1, solid = false) {
  let s: T.Object3D = node
  while (s.parent) s = s.parent
  const list = sets.get(s) ?? []
  list.push({
    node,
    solid,
    home: node.position.clone(),
    rotation: node.rotation.clone(),
    vehicle,
    age: 0,
    origin: new T.Vector3(),
    velocity: new T.Vector3(),
  })
  sets.set(s, list)
  return node
}
// Only opt-in props with an exact matching fixed body can release a collider.
export function bindProp(s: T.Scene, x: number, z: number, c: Collider) {
  const prop = sets.get(s)?.find((a) => a.solid && a.home.x === x && a.home.z === z)
  if (prop) prop.collider = c
}
export const flying = (s: T.Scene, i: number) => sets.get(s)?.some((a) => a.vehicle === i && a.age > 0)
export function restore(s: T.Scene) {
  for (const a of sets.get(s) ?? []) {
    a.collider?.setEnabled(true)
    a.node.position.copy(a.home)
    a.node.rotation.copy(a.rotation)
    a.age = 0
    a.node.visible = true
    a.node.scale.setScalar(1)
  }
}
export function launchVelocity(g: Game, x: number, z: number, scale = 1) {
  const v = new T.Vector3(x - g.pos.x, 0, z - g.pos.z)
  if (v.length() < 0.05) v.set(Math.sin(g.facing), 0, Math.cos(g.facing))
  v.normalize()
  if (g.roll) v.lerp(new T.Vector3(Math.sin(g.rollDir), 0, Math.cos(g.rollDir)), 0.66).normalize()
  v.multiplyScalar((g.roll ? g.rollSpeed * 0.86 : 8) * scale)
  v.y = (g.roll ? 10.5 : 9.2) * scale
  return v
}
export function impacts(g: Game) {
  const p = g.pos
  for (const a of sets.get(g.scene) ?? []) {
    const { node, vehicle: i } = a
    const bus = i >= 0 && !g.city?.east && g.city!.cars[i].bus
    if (a.age) {
      a.age += cfg.dt
      const t = a.age
      const end = (2 * a.velocity.y) / cfg.gravity
      const u = Math.min(t, end)
      node.position.copy(a.origin).addScaledVector(a.velocity, u)
      node.position.y -= 0.5 * cfg.gravity * u * u
      const tilt = (u / end) * Math.PI * 2
      node.rotation.set(tilt, a.rotation.y + tilt, Math.sin(tilt) * 0.6)
      if (t >= end) {
        node.rotation.copy(a.rotation)
        node.position.y = 0
        node.scale.setScalar(Math.min(1, Math.max(0, 1 - (t - end - 0.5) * 4)))
        if (t > end + 0.75 && (!a.collider || Math.hypot(p.x - a.home.x, p.z - a.home.z) > 2)) {
          a.collider?.setEnabled(true)
          node.position.copy(a.home)
          node.scale.setScalar(1)
          a.age = 0
        }
      }
      continue
    }
    if (!(g.spin || g.roll) || p.y > 2.25) continue
    const xy =
      i < 0
        ? a.home
        : g.city!.east
          ? cabAt(g.city!.time, i)
          : { x: carX(g.city!.time, g.city!.cars[i]), z: g.city!.cars[i].z }
    const { x, z } = xy
    if (i >= 0 && !g.city?.jing && x < -54) continue
    const dx = Math.max(0, Math.abs(x - p.x) - (i < 0 ? 0 : bus ? 3.15 : 1.78))
    const dz = Math.max(0, Math.abs(z - p.z) - (i < 0 ? 0 : 0.9))
    if (Math.hypot(dx, dz) > g.reach) continue
    a.collider?.setEnabled(false)
    a.origin.set(x, 0, z)
    a.velocity.copy(launchVelocity(g, x, z, bus ? 0.86 : 1.15))
    a.rotation.copy(node.rotation)
    a.age = cfg.dt
    g.add(i < 0 ? 30 : 100, 6)
    g.burst(a.origin, 12)
    g.ding('bonk')
    g.shake = 0.11
    if (i >= 0)
      g.news.social(
        'takeoff',
        '路况',
        '路面畅通，车辆改走空中',
        '小熊猫一出手，车轮暂时离开了地面。',
        520,
        '这才是高架。',
        0.28,
      )
  }
}
