import { flying, loose } from '../game/impacts'
import * as T from 'three'
import { districtLights } from './architecture'
import { Crossing, wharf, bundFront } from './river'
import { District } from './neighborhood'
import { streetScene } from './shanghai'
import { car, Subway } from './transit'
import { group, put, sign, mesh, tube } from './shapes'
import { bund, spots, traffic, carX, walkSignal } from '../game/city'
import type { CityRun } from '../game/cityRun'
import type { Game } from '../game/game'
export class CityView {
  crossing: Crossing
  sun: T.DirectionalLight
  subway: Subway
  city: ReturnType<typeof streetScene>
  vehicles: T.Group[]
  markers: T.Group[]
  district: District
  street: T.Group
  constructor(s: T.Scene) {
    s.background = new T.Color('#7ed5ff')
    s.fog = new T.Fog('#bde8fc', 62, 207)
    s.add(new T.HemisphereLight('#fffaff', '#ffd6b1', 1.83))
    const sun = (this.sun = put(s, new T.DirectionalLight('#fff0d0', 2.16), 13, 24, 9))
    s.add(sun.target)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 0.1, far: 85 })
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.normalBias = 0.03
    sun.shadow.bias = -0.00019
    const street = (this.street = group(s))
    this.city = streetScene(street)
    this.district = new District(street)
    this.vehicles = traffic.map((v, i) => {
      const a = car(street, v.bus, i)
      a.rotation.y = v.dir > 0 ? 0 : Math.PI
      a.position.z = v.z
      return loose(a, i)
    })
    this.markers = [...spots, bund].map((l, i) => {
      const m = group(street, l.x, 0, l.z)
      const color = ['#cd3562', '#b33822', '#1761aa', '#0c715b'][i]
      const pin = group(m)
      const ring = mesh(
        m,
        new T.RingGeometry(l.r * 0.72, l.r * 0.77, 56),
        new T.MeshBasicMaterial({ color: '#ffbd28', side: T.DoubleSide }),
        0,
        0.029,
        0,
      )
      ring.rotation.x = -Math.PI / 2
      sign(
        pin,
        ['1  街头合影', '2  飞天小笼', '3  搭地铁', '★ 外滩头版'][i],
        0,
        0,
        0,
        3.18,
        0.8,
        '#fff9df',
        color,
      )
      tube(pin, '#ffbf22', 0, -0.65, 0, 0.24, 0, 0.42, 4)
      return m
    })
    districtLights(s, false)
    this.subway = new Subway(s)
    this.crossing = new Crossing(s)
    wharf(street, 10, -45.6, '金陵东路渡口')
    for (const k of [-1, 1]) {
      bundFront(street, k * 22, -19.1, k === 1 ? 1 : 2, Math.PI)
      bundFront(street, k * 38, -19.1, 0, Math.PI)
    }
  }
  update(g: Game, run: CityRun) {
    const t = run.time,
      cam = g.camera,
      p = g.pos
    this.street.visible = !run.ride || run.ferry
    this.crossing.root.visible = run.ferry
    this.city.ferry.visible = !run.ferry
    this.subway.root.visible = !!run.ride && !run.ferry
    if (run.ride) {
      if (run.ferry) this.crossing.update(g, run)
      else this.subway.ride(g, run.ride, run.returning)
      for (const n of g.npcs) n.model.root.visible = false
    }
    const { x, z } = g.panda.root.position
    this.sun.position.set(x + 13, 28, z + 11)
    this.sun.target.position.set(x, 0, z)
    if (run.ride) return
    this.district.update(g)
    if (p.z < -34 && Math.cos(g.input.yaw) > 0.8 && g.input.pitch < 0.19) {
      const lift =
        T.MathUtils.smoothstep(-p.z, 34, 37) * T.MathUtils.smoothstep(0.19 - g.input.pitch, 0, 0.15)
      cam.lookAt(g.aim.x, g.aim.y + 0.53 + lift * 0.87, g.aim.z)
    }
    this.markers.forEach((m, i) => {
      m.visible = i === 3 ? g.news.trends.size >= 2 && !run.won : !g.news.trends.has(i)
      const pin = m.children[0]
      pin.position.y = (i === 0 ? 2.76 : i === 3 ? 2.5 : 4.4) + Math.sin(t * 2.7 + i) * 0.16
      pin.rotation.y = g.input.yaw
      pin.visible = p.distanceTo(m.position) > 3.8
    })
    this.city.ferry.position.set(34 * Math.sin(t * 0.099 - 0.95), 0.03 * Math.cos(t * 2), -61)
    this.city.buns.forEach((b, i) => {
      b.visible = i !== 4 || !run.caughtBun
      const phase = Math.min(1, (2 - run.steam) * (0.61 + 0.03 * i)),
        h = 4 * phase * (1 - phase)
      b.position.set(
        -9 + ((i % 3) - 1) * (0.27 + h * 1.83),
        1.56 + (i % 2) * 0.1 + h * (2 + 0.27 * i),
        8.7 + (Math.floor(i / 3) - 1) * 0.26 + h * 2.17,
      )
      b.rotation.x = phase * Math.PI * 4
    })
    this.city.signals.forEach((lights, i) => {
      const walk = walkSignal(t, i)
      for (const l of lights) {
        l.children[0].visible = !walk
        l.children[1].visible = walk
      }
    })
    this.vehicles.forEach((v, i) => {
      if (flying(g.scene, i)) {
        v.visible = true
        return
      }
      const entry = traffic[i]
      v.position.z = entry.z
      v.position.x = carX(t, entry)
      const dx = cam.position.x - p.x,
        dz = cam.position.z - p.z
      const u = T.MathUtils.clamp(
        ((v.position.x - p.x) * dx + (v.position.z - p.z) * dz) / (dx * dx + dz * dz || 1),
        0,
        1,
      )
      v.visible =
        v.position.x > -54 &&
        !(
          p.y < 1.8 &&
          Math.abs(p.x + dx * u - v.position.x) < (entry.bus ? 3.6 : 2.1) &&
          Math.abs(p.z + dz * u - v.position.z) < 1.14 &&
          u > 0.05
        )
    })
  }
}
