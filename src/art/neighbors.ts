import * as T from 'three'
import type { Game } from '../game/game'
import { jobs } from '../game/stories'
import { Person } from './person'
import { group, box, bake, sign, mesh, tube } from './shapes'

export class Neighbors {
  private contacts = jobs.map((j, i) => {
    const npc = new Person(false, j.color, [5, 8, 1, 2][i])
    const body = group(npc.root)
    if (i === 1) {
      tube(body, '#fff8dc', 0, 1.93, 0, 0.42, 0.33, 0.25, 16)
      tube(body, '#fff8dc', 0, 2.08, 0, 0.37, 0.42, 0.1, 16)
    }
    if (i === 2) box(body, '#fff4cd', 0, 1.12, 0.25, 0.32, 0.22, 0.065)
    bake(body)
    npc.root.position.set(j.x, 0, j.z)
    const label = sign(npc.root, '!  ' + j.person, 0, 2.63, 0, 2.35, 0.59, '#572916', '#ffda64')
    return { npc, label }
  })
  private ring = new T.Group()
  private parcel = new T.Group()
  constructor() {
    const m = mesh(
      this.ring,
      new T.TorusGeometry(1.77, 0.123, 8, 42),
      new T.MeshBasicMaterial({ color: '#ffd31e' }),
      0,
      1.35,
      0,
    )
    m.castShadow = false
    const disc = mesh(
      this.ring,
      new T.RingGeometry(1.75, 2.05, 42),
      new T.MeshBasicMaterial({ color: '#fff197', side: T.DoubleSide }),
      0,
      0.06,
      0,
    )
    disc.rotation.x = -Math.PI / 2
    sign(this.ring, '跑步打卡', 0, 3.5, 0, 2.28, 0.5)
    box(this.parcel, '#e79140', 0, 0, 0, 0.65, 0.31, 0.52)
    box(this.parcel, '#fff1cf', 0, 0.13, 0, 0.69, 0.09, 0.56)
    box(this.parcel, '#da3a35', 0, 0, 0, 0.08, 0.37, 0.57)
    box(this.parcel, '#da3a35', 0, 0, 0, 0.7, 0.37, 0.085)
    bake(this.parcel)
  }
  update(g: Game) {
    const story = g.roam.stories
    this.contacts.forEach(({ npc, label }, i) => {
      const root = npc.root
      root.visible = !!g.city && !g.city.ride && g.city.district === (i === 3 ? 'east' : 'west')
      if (!root.visible) return
      if (root.parent !== g.scene) g.scene.add(root)
      const a = story.toss[i],
        u = 1 - a.t / 1.25
      const offset = a.t ? Math.sin(Math.PI * u) : 0
      root.position.set(jobs[i].x + 4 * offset * a.dx, 16 * u * (1 - u), jobs[i].z + 4 * offset * a.dz)
      root.rotation.z = a.t ? u * 2 * Math.PI : 0
      const x = g.pos.x - root.position.x,
        z = g.pos.z - root.position.z,
        d = Math.hypot(x, z)
      root.rotation.y = Math.atan2(x, z)
      const t = g.time
      label.visible = !a.t && !story.progress[i] && d < 15
      label.position.y = 2.63 + 0.08 * Math.sin(t * 3)
      label.rotation.y = g.input.yaw - root.rotation.y
      npc.pose(
        t,
        false,
        a.t
          ? 'run'
          : d < 7
            ? i === 0 && g.show
              ? 'photo'
              : story.progress[i] < 0
                ? 'cheer'
                : 'wave'
            : 'look',
      )
    })
    const ring = story.nextRing
    this.ring.visible = !!ring && g.roam.area === 'west' && !g.city?.ride
    if (this.ring.visible && ring) {
      if (this.ring.parent !== g.scene) g.scene.add(this.ring)
      this.ring.position.set(ring[0], 0, ring[1])
      this.ring.rotation.y = g.input.yaw
    }
    this.parcel.visible = story.progress[1] === 1
    if (this.parcel.visible) {
      if (this.parcel.parent !== g.panda.root) g.panda.root.add(this.parcel)
      this.parcel.position.set(0, 0.99, -0.24)
    }
  }
}
