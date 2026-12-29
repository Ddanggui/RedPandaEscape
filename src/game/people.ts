import { yuLocals, yuWalkable } from './yuyuan'
import { launchVelocity } from './impacts'
import type { Game } from './game'
import type { District } from './roam'
import { locals, templeWalls, jingBounds, crossStreets } from './jingan'
import { visitors, fairWalls, fairBounds } from './fair'
import { commuters, eastBlocked } from './pudong'
import { pedestrians, pedestrianBlocked, streets, crossings, walkSignal } from './city'
import { Person } from '../art/person'
import { angle, clamp, wet } from './rules'
import { zooHomes, parkPond, zooScenery } from './safari'
import { blocks } from './layout'
import * as T from 'three'
export type State = 'stroll' | 'photo' | 'run' | 'chase' | 'stun' | 'look' | 'cheer' | 'inspect' | 'wave'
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
  line = ''
  crossing = false
  side = 1
  chasing = false
  constructor(
    scene: T.Scene,
    public i: number,
    public outdoor = false,
    public city = false,
    public district: District = 'west',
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
    const h =
      district === 'yu'
        ? yuLocals[i]
        : district === 'jing'
          ? locals[i]
          : district === 'fair'
            ? visitors[i]
            : district === 'east'
              ? commuters[i]
              : city
                ? pedestrians[i]
                : outdoor
                  ? zooHomes[i]
                  : homes[i]
    this.side = -Math.sign(h[0])
    this.home = new T.Vector3(h[0], 0, h[1])
    this.pos = this.model.root.position
    this.pos.copy(this.home)
    scene.add(this.model.root)
    this.model.root.rotation.y = i % 2 ? -0.85 : 0.8
  }
  flight?: T.Vector3
  launch(g: Game) {
    if (this.flight) return
    this.flight = launchVelocity(g, this.pos.x, this.pos.z)
    this.chasing = false
    this.set(this.keeper ? 'stun' : 'run', 1.6)
    g.add(g.roll ? 15 : 20, 5)
    g.burst(this.pos)
    g.ding('bonk')
  }
  private clear(x: number, z: number) {
    if (this.district === 'yu') return yuWalkable(x, z)
    if (this.district === 'jing')
      return (
        Math.abs(x) < jingBounds.x - 1 &&
        Math.abs(z) < jingBounds.z - 1 &&
        crossStreets.every((cx) => Math.abs(x - cx) > 3.6) &&
        Math.abs(z + 43) > 3.4 &&
        Math.abs(z - 10) > 4 &&
        !templeWalls.some(
          (b) => Math.abs(x - b.x) < b.w / 2 + 0.42 && Math.abs(z - b.z) < b.d / 2 + 0.42,
        )
      )
    if (this.district === 'fair')
      return (
        Math.abs(x) < fairBounds.x - 1 &&
        Math.abs(z) < fairBounds.z - 1 &&
        !fairWalls.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.4 && Math.abs(z - b.z) < b.d / 2 + 0.4)
      )
    if (this.district === 'east') return !eastBlocked(x, z)
    return this.city ? this.crossing || !pedestrianBlocked(x, z) : !blocked(x, z, this.outdoor)
  }
  reset() {
    this.flight = undefined
    this.model.root.rotation.z = 0
    this.model.root.visible = true
    this.pos.copy(this.home)
    this.crossing = false
    this.side = -Math.sign(this.home.x)
    this.line = ''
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
    night = false,
    dancing = false,
    cityTime = 0,
  ) {
    const r = this.pos,
      d = Math.hypot(r.x - p.x, r.z - p.z)
    this.wait = Math.max(0, this.wait - dt)
    if (this.flight) {
      const v = this.flight
      const x = r.x + v.x * dt,
        z = r.z + v.z * dt
      if (this.clear(x, z)) {
        r.x = x
        r.z = z
      } else {
        v.x *= -0.35
        v.z *= -0.35
      }
      v.y -= 22 * dt
      r.y += v.y * dt
      this.model.pose(t, true, 'run')
      this.model.root.rotation.z += dt * 7
      this.line = '起飞啦！'
      if (r.y <= 0) {
        r.y = 0
        this.model.root.rotation.z = 0
        this.flight = undefined
        this.set('stun', 0.65)
        if (this.crossing) {
          this.crossing = false
          this.pos.copy(this.home)
          this.side = -Math.sign(this.home.x)
        }
      }
      return false
    }
    const follow =
      active &&
      this.keeper &&
      !dead &&
      !(this.outdoor && this.i === 0) &&
      heat > 0 &&
      (d < (this.outdoor ? 10 : 6.7) + heat * 0.07 || heat >= 38 || this.chasing)
    if (!this.wait) this.state = follow ? 'chase' : !this.keeper && d < 3.4 ? 'look' : 'stroll'
    this.line = ''
    const crossing =
      this.city && this.district === 'west'
        ? crossings.findIndex((v) => v[0] === this.home.x && v[1] === this.home.z)
        : -1
    if (this.city && !this.wait && crossing < 0) {
      if (dancing && this.district === 'west' && r.z > 55 && d < 13) this.state = 'cheer'
      else if (dead && d < 5) this.state = 'inspect'
      else if (d < 4.4 && this.i % 3 === 1) this.state = 'wave'
      else if (night && d < 8 && this.i % 4 === 0 && Math.sin(t * 0.9 + this.i) > 0.44)
        this.state = 'photo'
      if (d < 5 && this.i % 2 === 0 && this.state === 'inspect') this.line = '小家伙，醒醒！'
      if (d < 5 && this.state === 'wave' && Math.sin(t * 1.9 + this.i) > 0.12)
        this.line = night ? '夜景真嗲！' : '侬好呀！'
      if (this.state === 'cheer' && this.i % 2 === 0) this.line = '再来一段！'
    }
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
    if (this.city && this.state === 'inspect') speed = d > 1.65 ? 1.4 : 0
    if (
      this.city &&
      this.district === 'west' &&
      this.state === 'stroll' &&
      this.i >= 24 &&
      this.i <= 28
    ) {
      const a = t * (night ? 0.22 : 0.38) + this.i * 1.25
      dx = this.home.x + Math.sin(a) * 6 - r.x
      dz = this.home.z + Math.cos(a) * 4 - r.z
      speed = Math.min(night ? 1.2 : 2.6, Math.hypot(dx, dz) * 3)
      if (!night) this.phase += dt * 0.48
    }
    // Enter on a fresh green and finish crossing after a scare.
    if (crossing >= 0 && active) {
      const road = Math.floor(crossing / 2),
        center = streets[road]
      if (
        !this.crossing &&
        !this.wait &&
        walkSignal(cityTime, road) &&
        !walkSignal(cityTime - 0.12, road)
      )
        this.crossing = true
      if (this.crossing) {
        dx = this.home.x - r.x
        dz = center - this.side * 5.3 - r.z
        speed = 3.2
        if (Math.hypot(dx, dz) < 0.08) {
          this.side *= -1
          this.crossing = false
          speed = 0
        }
      } else {
        speed = 0
        if (!this.wait) {
          dx = 0
          dz = -this.side
        }
      }
    }
    const yaw = Math.atan2(dx, dz)
    let moved = false
    if (crossing < 0 && active && d < 0.87 && d > 0.001 && p.y < 1.55) {
      const x = p.x + ((r.x - p.x) * 0.875) / d,
        z = p.z + ((r.z - p.z) * 0.875) / d
      if (this.clear(x, z)) r.set(x, 0, z)
    }
    if (this.state === 'chase' && d <= 0.91) speed = 0
    if (speed > 0) {
      for (const offset of [0, 0.52, -0.52, 1, -1, 1.58, -1.58, 2.2, -2.2]) {
        const x = r.x + Math.sin(yaw + offset) * dt * speed,
          z = r.z + Math.cos(yaw + offset) * dt * speed
        if (this.clear(x, z)) {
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
export const crowd = (s: T.Scene, outdoor = false, city = false, district: District = 'west') =>
  (district === 'yu'
    ? yuLocals
    : district === 'jing'
      ? locals
      : district === 'fair'
        ? visitors
        : district === 'east'
          ? commuters
          : city
            ? pedestrians
            : outdoor
              ? zooHomes
              : homes
  ).map((_, i) => new Citizen(s, i, outdoor, city, district))
