import { drawOutfit, duration, fruits, outfits } from './catalog'
import { save } from './rules'
import type { Game } from './game'

export class Collection {
  active = ''
  left = 0
  flash = 0
  reward = 0
  extraJump = false
  serial = 0
  constructor(private g: Game) {}
  get stash() {
    return this.g.data.stash
  }
  has(id: string) {
    return (
      this.active === id ||
      (this.active === 'eclipse' && ['rainbow', 'gold', 'cloud', 'bamboo'].includes(id))
    )
  }
  available(a: (typeof fruits)[number]) {
    return (
      a.area === this.g.roam.area && !this.stash.found.includes(a.id) && (!a.ready || a.ready(this.g))
    )
  }
  reset() {
    this.active = ''
    this.left = this.flash = this.reward = 0
    this.extraJump = false
  }
  private start(id: string, points = 0) {
    this.active = id
    this.left = duration
    this.flash = points ? 3.2 : 1.6
    this.reward = points
    this.serial++
    const g = this.g
    g.started = true
    g.energy = 100
    g.showCd = 0
    if (id === 'crystal') g.capture = 0
    if (id === 'ghost') g.heat = 0
    g.burst(g.pos, 32)
    g.ding('reward')
  }
  release(id: string) {
    if (this.left > 0 || !this.stash.found.includes(id) || this.g.city?.busy) return false
    this.start(id)
    this.g.panel('')
    return true
  }
  tick(dt: number) {
    const g = this.g
    if (g.city?.busy) return
    this.flash = Math.max(0, this.flash - dt)
    if (this.left > 0) {
      this.left = Math.max(0, this.left - dt)
      if (this.has('bamboo')) g.energy = 100
      if (this.has('ghost')) g.heat = 0
      if (!this.left) this.reset()
    }
    if (g.dead) return
    for (const a of fruits) {
      if (!this.available(a)) continue
      if (Math.hypot(g.pos.x - a.x, g.pos.z - a.z, g.pos.y - (a.y ?? 0.96)) > 1.19) continue
      this.stash.found.push(a.id)
      const points = a.id === 'eclipse' ? 18000 : a.condition ? 10000 : 6000
      this.start(a.id, points)
      g.credit(points)
      break
    }
  }
  draw() {
    const item = drawOutfit(this.stash)
    if (item) {
      save(this.g.data)
      this.g.ding('reward')
    }
    return item
  }
  equip(id: string) {
    const item = outfits.find((o) => o[0] === id)
    if (!item || !this.stash.owned.includes(id)) return
    const slot = item[2]
    if (slot === 0) this.g.roam.hat = ''
    this.stash.wear[slot] = this.stash.wear[slot] === id ? '' : id
    save(this.g.data)
  }
}
