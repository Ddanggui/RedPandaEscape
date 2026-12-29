import { yuWalls, yuFloor, rails } from './yuyuan'
import { bindProp } from './impacts'
import type { District } from './roam'
import { templeWalls, templeFloor } from './jingan'
import { fairWalls, fairFloor } from './fair'
import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { walls, garden } from './safari'
import { eastWalls } from './pudong'
import { cityWalls } from './city'
import { blocks } from './layout'
import { cfg, random } from './rules'
import { group, box, ball, bake, rod, tube, blob } from '../art/shapes'
type Kind = 'apple' | 'crate' | 'cone' | 'ball' | 'can'
export type Item = {
  body: R.RigidBody
  obj: T.Group
  shade: T.Mesh
  start: T.Vector3
  kind: Kind
  cool: number
  held: boolean
  eaten: boolean
}
const up = new T.Vector3(1, 0, 0)
export class Physics {
  world = new R.World({ x: 0, y: -cfg.gravity, z: 0 })
  gate: R.Collider
  player: R.RigidBody
  items: Item[] = []
  constructor(
    public scene: T.Scene,
    public outdoor = false,
    public city = false,
    public district: District = 'west',
  ) {
    const fair = district === 'fair',
      pudong = district === 'east'
    const w = this.world
    w.timestep = cfg.dt
    for (const { x, y, z, w: width, h, d, tilt } of district === 'yu'
      ? [yuFloor, ...yuWalls, ...rails]
      : district === 'jing'
        ? [templeFloor, ...templeWalls]
        : fair
          ? [fairFloor, ...fairWalls]
          : pudong
            ? eastWalls
            : city
              ? cityWalls
              : outdoor
                ? walls
                : blocks)
      bindProp(
        scene,
        x,
        z,
        w.createCollider(
          R.ColliderDesc.cuboid(width / 2, h / 2, d / 2)
            .setTranslation(x, y, z)
            .setRotation(new T.Quaternion().setFromAxisAngle(up, tilt || 0)),
        ),
      )
    this.gate = w.createCollider(
      outdoor
        ? R.ColliderDesc.cuboid(3.65, 3, 0.21).setTranslation(0, 3, garden.gate)
        : R.ColliderDesc.cuboid(2.52, 1.15, 0.14).setTranslation(0, 1.15, -12),
    )
    this.player = w.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(cfg.spawn[0], 0.45, cfg.spawn[1])
        .setCcdEnabled(true)
        .lockRotations(),
    )
    w.createCollider(
      R.ColliderDesc.ball(0.43).setMass(3.8).setFriction(0.18).setRestitution(0),
      this.player,
    )
    const add = (k: Kind, x: number, z: number, y = 0) => this.add(k, x, z, y)
    if (city) {
      this.gate.setEnabled(false)
      if (district === 'yu') {
        for (const x of [-19, 6, 19, 34]) {
          add('apple', x, 23 + (x === 34 ? 11 : 0))
          add('ball', x, 39)
        }
        return
      }
      if (district === 'jing') {
        for (const k of [-1, 1])
          for (const z of [28, 14, -9, -21]) {
            add('apple', k * 7, z)
            add('ball', k * 10, z)
            if (z > 0) add('cone', k * 11, z)
          }
        return
      }
      if (fair) {
        for (const k of [-1, 1])
          for (const z of [26, 15, 0, -11]) {
            add('ball', k * 7, z)
            add('apple', k * 5, z + 1)
            add('crate', k * 8, z)
            add('cone', k * 6, z - 1)
          }
        return
      }
      if (pudong) {
        for (const k of [-1, 1]) {
          for (const z of [28, 16, -4, -25]) {
            add('ball', 6 * k, z)
            add('apple', 4 * k, z)
            add('crate', 12 * k, z)
            add('crate', 12 * k, z, 0.8)
          }
          for (let j = -3; j <= 3; j++) add('cone', k * 6 + j * 0.84, 20)
        }
        return
      }
      for (const [x, z] of [
        [-43, 63],
        [-51, -20],
        [8, 71],
        [-75, 47],
        [29, 55],
      ]) {
        add('ball', x, z)
        add('apple', x - 1, z)
        add('crate', x + 1, z)
        add('cone', x + 1, z + 1)
      }
      for (const z of [37, 16, 1, -14, -37]) {
        add('apple', -4, z)
        add('ball', 4, z)
        add('can', 12, z)
        add('crate', -12, z)
      }
      for (const z of [5, -21]) for (let i = -3; i <= 3; i++) add('cone', i * 0.94, z)
      return
    }
    if (outdoor) {
      for (const [x, z] of [
        [-5, 24],
        [6, 18],
        [-19, 10],
        [18, 4],
        [-8, -16],
        [15, -20],
        [4, -35],
        [-25, -26],
        [26, 24],
      ]) {
        add('crate', x, z)
        add('crate', x + 0.82, z)
        add('crate', x + 0.4, z, 0.79)
        add('apple', x - 1.25, z + 1.6)
        add('ball', x + 0.45, z + 1.6)
      }
      for (const z of [24, 1, -25])
        for (let j = -3; j <= 3; j++) add('cone', j * 0.95, z + 0.45 * (j % 2))
      for (const z of [31, 9, -9, -32])
        for (const side of [-1, 1]) {
          add('can', side * 4.4, z)
          add('apple', side * 2.9, z - 0.7)
        }
      return
    }
    for (const [x, z] of [
      [-2, 5.6],
      [1.05, 4.68],
      [1.81, 4.34],
      [-6.8, -1.79],
      [-7.47, -1.95],
      [-10, 7.8],
      [3, -9.2],
      [9.1, 5.3],
    ]) {
      add('crate', x, z)
      if (x === 1.05 || x === -6.8 || x === -10) add('crate', x, z, 0.77)
    }
    for (let i = 0; i < 8; i++) add('cone', -2.82 + i * 0.81, -7.83 + (i % 2) * 0.58)
    for (const [x, z] of [
      [-0.55, 4.5],
      [3, 8],
      [-7, 2.7],
      [4.3, -5.5],
      [-3.2, -9],
    ])
      add('ball', x, z)
    for (const [x, z] of [
      [-5.6, -1.69],
      [-1.4, 2.9],
      [2.47, 5.32],
      [-4.67, 4.3],
      [4, -2.2],
      [8.14, 7.8],
      [-8.8, -0.6],
      [-5.3, -6.2],
    ])
      add('apple', x, z)
    for (const [x, z] of [
      [-3.4, -4],
      [3.3, -3],
      [10, 5],
      [-7.3, 6],
      [6.5, -2.7],
    ])
      add('can', x, z)
  }
  rand = random(72)
  add(kind: Kind, x: number, z: number, dy: number) {
    const obj = group(this.scene),
      r = { apple: 0.168, crate: 0.361, ball: 0.314, can: 0.425, cone: 0.344 }[kind]
    let shape = R.ColliderDesc.ball(r)
    if (kind === 'crate') {
      box(obj, '#b96330', 0, 0, 0, 0.69, 0.69, 0.69)
      for (const s of [-1, 1]) {
        for (const k of [-1, 1]) {
          box(obj, '#f5ae56', s * 0.317, k * 0.315, 0, 0.09, 0.09, 0.72)
          box(obj, '#e59243', s * 0.317, 0, k * 0.316, 0.09, 0.73, 0.09)
          box(obj, '#ffd379', 0, s * 0.315, k * 0.317, 0.72, 0.09, 0.09)
        }
        box(obj, '#ed9c4c', 0, 0, s * 0.347, 0.09, 0.84, 0.04).rotation.z = 0.78
      }
      shape = R.ColliderDesc.cuboid(r, r, r)
    } else if (kind === 'apple') {
      ball(obj, '#ff2c20', 0, 0, 0, 0.179, 0.168, 0.17)
      rod(obj, '#573421', [0, 0.12, 0], [0.02, 0.25, 0], 0.017)
      ball(obj, '#4da62e', 0.066, 0.218, 0.02, 0.093, 0.037, 0.04, 1).rotation.z = 0.38
    } else if (kind === 'cone') {
      box(obj, '#ef4116', 0, -0.292, 0, 0.48, 0.09, 0.48)
      tube(obj, '#f6480e', 0, 0, 0, 0.052, 0.21, 0.59)
      tube(obj, '#fff6dd', 0, 0.046, 0, 0.107, 0.147, 0.137)
      shape = R.ColliderDesc.cylinder(0.34, 0.192)
    } else if (kind === 'can') {
      tube(obj, '#117465', 0, 0, 0, 0.31, 0.261, 0.826)
      tube(obj, '#24ab92', 0, 0.356, 0, 0.334, 0.334, 0.12)
      tube(obj, '#0c4846', 0, 0.421, 0, 0.263, 0.263, 0.02)
      tube(obj, '#eae5b6', 0, 0.117, 0, 0.297, 0.294, 0.073)
      shape = R.ColliderDesc.cylinder(0.425, 0.306)
    } else {
      ball(obj, this.rand() > 0.5 ? '#f54434' : '#1eabcc', 0, 0, 0, r)
      tube(obj, '#fff5cf', 0, 0, 0, r + 0.004, r + 0.004, 0.134, 20)
      ball(obj, '#ffd854', 0, 0.29, 0, 0.113, 0.04, 0.113)
    }
    bake(obj)
    const start = new T.Vector3(x, r + dy + 0.06, z),
      body = this.world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(x, start.y, z)
          .setCcdEnabled(true)
          .setLinearDamping(0.34)
          .setAngularDamping(0.56),
      )
    this.world.createCollider(
      shape
        .setMass(kind === 'crate' ? 1.34 : kind === 'apple' ? 0.17 : 0.6)
        .setRestitution(kind === 'ball' ? 0.77 : 0.19)
        .setFriction(0.54),
      body,
    )
    this.items.push({
      body,
      obj,
      shade: blob(this.scene, x, z, r * 1.64),
      start,
      kind,
      cool: 0,
      held: false,
      eaten: false,
    })
  }
  reset(it: Item) {
    it.held = it.eaten = false
    it.body.setEnabled(true)
    it.body.setTranslation(it.start, true)
    it.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true)
    it.body.setLinvel({ x: 0, y: 0, z: 0 }, true)
    it.body.setAngvel({ x: 0, y: 0, z: 0 }, true)
    it.cool = 0
  }
  sync() {
    for (const it of this.items) {
      it.obj.visible = !it.eaten
      it.shade.visible = !it.held && !it.eaten
      if (it.held || it.eaten) continue
      const a = it.body.translation()
      if (
        a.y < -3 ||
        Math.abs(a.x) > (this.district === 'east' ? 37 : this.city ? 97 : this.outdoor ? 42 : 17.6) ||
        Math.abs(a.z) > (this.district === 'east' ? 47 : this.city ? 95 : this.outdoor ? 46 : 16.3)
      ) {
        this.reset(it)
        continue
      }
      it.obj.position.copy(a)
      it.obj.quaternion.copy(it.body.rotation())
      it.shade.position.set(a.x, 0.034, a.z)
    }
  }
  grounded() {
    const from = this.player.translation()
    return !!this.world.castRay(
      new R.Ray(from, { x: 0, y: -1, z: 0 }),
      0.51,
      true,
      undefined,
      undefined,
      undefined,
      this.player,
    )
  }
}
