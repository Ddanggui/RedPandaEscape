import { commuters, eastBlocked } from './pudong'
import { pedestrians, pedestrianBlocked } from './city'
import { Person } from '../art/person'
import { angle, clamp, wet } from './rules'
import { zooHomes, parkPond, zooScenery } from './safari'
import { blocks } from './layout'
import * as T from 'three'
export type State = 'stroll' | 'photo' | 'run' | 'chase' | 'stun' | 'look'
const homes = [
  [-7, -6],
  [2.47, 2.2],
  [-2.76, 1.19],
  [-3.55, 5.91],
  [3.73, 6.4],
  [-1.7, -6],
  [3.15, -5],
  [6.9, 9.4],
  [-8, 6],
]
const scenery = zooScenery
const blocked = (x: number, z: number, outdoor: boolean) =>
  outdoor
    ? Math.abs(x) > 41.3 ||
      z > 44.3 ||
      z < -42.1 ||
      parkPond(x, z) ||
      scenery.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.3 && Math.abs(z - b.z) < b.d / 2 + 0.3)
    : Math.abs(x) > 12.36 ||
      Math.abs(z) > 11.35 ||
      wet(x, z) ||
      blocks
        .slice(16)
        .some((b) => Math.abs(x - b.x) < b.w / 2 + 0.34 && Math.abs(z - b.z) < b.d / 2 + 0.34)
export class Citizen {
  model: Person
  keeper: boolean
  home: T.Vector3
  pos: T.Vector3
  state: State = 'stroll'
  wait = 0
  phase = 0
  chasing = false
  constructor(
    scene: T.Scene,
    public i: number,
    public outdoor = false,
    public city = false,
    public pudong = false,
  ) {
    this.keeper = city ? false : outdoor ? i < 3 : i === 0
    this.model = new Person(
      this.keeper,
      [
        '#739542',
        '#ff8b27',
        '#37b2b8',
        '#f45964',
        '#367ae0',
        '#a870db',
        '#fd932b',
        '#f35a3b',
        '#41c2b1',
      ][i % 9],
      i,
    )
    const h = pudong ? commuters[i] : city ? pedestrians[i] : outdoor ? zooHomes[i] : homes[i]
    this.home = new T.Vector3(h[0], 0, h[1])
    this.pos = this.model.root.position
    this.pos.copy(this.home)
    scene.add(this.model.root)
    this.model.root.rotation.y = i % 2 ? -0.85 : 0.8
  }
  reset() {
    this.pos.copy(this.home)
    this.state = 'stroll'
    this.wait = 0
    this.chasing = false
  }
  set(s: State, time: number) {
    this.state = s
    this.wait = time
  }
  tick(
    p: T.Vector3,
    t: number,
    dt: number,
    heat: number,
    dead: boolean,
    active: boolean,
    diverted = false,
  ) {
    const r = this.pos,
      d = Math.hypot(r.x - p.x, r.z - p.z)
    this.wait = Math.max(0, this.wait - dt)
    const follow =
      active &&
      this.keeper &&
      !dead &&
      !(this.outdoor && this.i === 0) &&
      heat > 0 &&
      (d < (this.outdoor ? 10 : 6.7) + heat * 0.07 || heat >= 38 || this.chasing)
    if (!this.wait) this.state = follow ? 'chase' : !this.keeper && d < 3.4 ? 'look' : 'stroll'
    this.chasing = follow
    let dx = p.x - r.x,
      dz = p.z - r.z,
      speed = 0
    if (this.state === 'stroll') {
      const a = t * 0.46 + this.i * 2.41
      dx = this.home.x + Math.sin(a) * (this.city ? 3.5 : 1.1) - r.x
      dz = this.home.z + Math.cos(a) * (this.city ? 1.8 : 0.86) - r.z
      speed = active ? Math.min(0.92, Math.hypot(dx, dz) * 2) : 0
      if (this.outdoor && this.i === 0 && diverted) {
        dx = -13 - r.x
        dz = -18 - r.z
        speed = Math.min(5, Math.hypot(dx, dz) * 2)
      }
    } else if (this.state === 'chase') {
      speed = 2.45 + heat * 0.019
    } else if (this.state === 'run') {
      speed = 3
      dx *= -1
      dz *= -1
    }
    const yaw = Math.atan2(dx, dz)
    let moved = false
    if (active && d < 0.87 && d > 0.001 && p.y < 1.55) {
      const x = p.x + ((r.x - p.x) * 0.875) / d,
        z = p.z + ((r.z - p.z) * 0.875) / d
      if (
        this.pudong
          ? !eastBlocked(x, z)
          : this.city
            ? !pedestrianBlocked(x, z)
            : !blocked(x, z, this.outdoor)
      )
        r.set(x, 0, z)
    }
    if (this.state === 'chase' && d <= 0.91) speed = 0
    if (speed > 0) {
      for (const offset of [0, 0.52, -0.52, 1, -1, 1.58, -1.58, 2.2, -2.2]) {
        const x = r.x + Math.sin(yaw + offset) * dt * speed,
          z = r.z + Math.cos(yaw + offset) * dt * speed
        if (
          this.pudong
            ? !eastBlocked(x, z)
            : this.city
              ? !pedestrianBlocked(x, z)
              : !blocked(x, z, this.outdoor)
        ) {
          r.set(x, 0, z)
          moved = true
          break
        }
      }
    }
    if (active) this.model.root.rotation.y = angle(this.model.root.rotation.y, yaw, clamp(dt * 8))
    this.model.root.visible = true
    this.phase += dt * (speed > 1 ? 1.42 : 0.76)
    this.model.pose(this.phase, moved, this.state)
    return this.state === 'chase' && d < 0.96 && p.y < 1.24
  }
}
export const crowd = (s: T.Scene, outdoor = false, city = false, pudong = false) =>
  (pudong ? commuters : city ? pedestrians : outdoor ? zooHomes : homes).map(
    (_, i) => new Citizen(s, i, outdoor, city, pudong),
  )
