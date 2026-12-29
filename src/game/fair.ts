import * as T from 'three'
import type { Game } from './game'
import { solid } from './roam'
import type { Solid } from './layout'

export const fairBounds = { x: 64, z: 54 }
export const pond = { x: 43, z: -18, r: 14 }
export const paths = [
  [0, 12, 16, 64],
  [0, 5, 124, 9],
  [0, -12, 34, 11],
  [0, 43, 124, 6],
  [0, -42, 124, 6],
  ...[-1, 1].flatMap((k) => [
    [k * 59, 0.5, 5, 85],
    [k * 43, 24, 6, 38],
    [k * 13, -29, 5, 26],
  ]),
]
export const fairStops = [
  { x: -16, z: 5, name: '云梢飞车', action: '乘飞车 · 金环中举爪' },
  { x: 16, z: 5, name: '旋风茶会', action: '坐茶杯 · 连按跳跃加速' },
  { x: 0, z: -12, name: '星愿钟楼', action: '点亮爪印烟花' },
  { x: 0, z: 35, name: '迪滋尼站', action: '地铁选站' },
  { x: -48, z: 5, name: '云朵摩天轮', action: '和摩天轮合影' },
  { x: 43, z: 5, name: '风帆湾', action: '和帆船合影' },
]
export const lanterns = [
  [-6, 20],
  [6, 12],
  [0, -4],
]
export const fairWalls: Solid[] = [
  solid(0, -26, 20, 15, 16),
  solid(0, 37.35, 5, 2.8, 4),
  solid(18, -1, 11, 9, 1.3),
  ...[-1, 1].flatMap((k) => [solid(k * 12, 19, 7, 7, 5), solid(k * 12, 29, 7, 7, 5)]),
  solid(-48, -19, 15, 6, 4),
  // Match the curved shoreline with narrow horizontal collision strips.
  ...Array.from({ length: 28 }, (_, i) => {
    const dz = i + 0.5 - pond.r
    return solid(pond.x, pond.z + dz, 2 * Math.sqrt(pond.r ** 2 - dz ** 2), 1, 6)
  }),
  ...[-1, 1].flatMap((k) => [
    solid(0, k * fairBounds.z, fairBounds.x * 2, 1, 12),
    solid(k * fairBounds.x, 0, 1, fairBounds.z * 2, 12),
  ]),
]
export const fairFloor: Solid = {
  x: 0,
  y: -0.25,
  z: 0,
  w: fairBounds.x * 2 + 2,
  h: 0.5,
  d: fairBounds.z * 2 + 2,
}
export const visitors = [
  [-3, 24],
  [3, 23],
  [-5, 30],
  [5, 28],
  [1, 16],
  [-4, 11],
  [4, 6],
  [-12, 6],
  [12, 8],
  [-20, 10],
  [23, 11],
  [-4, -9],
  [6, -13],
  [13, -11],
  [-9, -12],
  [28, 0],
  [-26, -8],
  [-41, 7],
  [-52, 2],
  [38, 4],
  [51, 6],
  [42, 32],
  [-41, 29],
  [15, -40],
  [-44, -36],
]
// A closed, arc-length parameterized path shared by riders, train, hoops and rails.
export const rail = new T.CatmullRomCurve3(
  [
    [-16, 1.2, 2],
    [-23, 2, 4],
    [-32, 9, -2],
    [-29, 13, -12],
    [-20, 6, -17],
    [-16, 3, -26],
    [-25, 10, -32],
    [-34, 7, -26],
    [-32, 3, -13],
    [-22, 5, -6],
  ].map((p) => new T.Vector3(...p)),
  true,
)
export const arches = [0.18, 0.48, 0.76]
export class Festival {
  ride: 'coaster' | 'cups' | '' = ''
  elapsed = 0
  spin = 0
  turns = 0
  hits = 0
  stars = new Set<number>()
  lit = new Set<number>()
  portrait = 0
  fireworks = 0
  lap = 0
  angle = 0
  constructor(private g: Game) {}
  get takingPhoto() {
    const { x, z } = this.g.pos
    return this.portrait > 0 && fairStops.some((s, i) => i >= 4 && Math.hypot(x - s.x, z - s.z) < 4.3)
  }
  get instruction() {
    if (this.ride === 'cups') return '连按跳跃 · ' + Math.min(6, Math.floor(this.turns)) + ' / 6 圈'
    if (this.ride) return '金环举爪 · ' + this.hits + ' / 3'
    return '星章 ' + this.stars.size + ' / 3 · 星灯 ' + this.lit.size + ' / 3'
  }
  private stamp(i: number, title: string) {
    if (this.stars.has(i)) return
    const g = this.g
    this.stars.add(i)
    g.add(360, 0)
    g.news.social(
      'dizney' + i,
      '乐园手记',
      title,
      '星愿钟楼收到了第 ' + this.stars.size + ' 枚星章。每一枚都能为夜空添一种颜色。',
      610,
      '这只小熊猫比我还会玩！',
      0,
    )
    g.notify('获得星章 · ' + this.stars.size + ' / 3')
    if (this.stars.size === 3) g.award('constellation')
    g.ding('chirp')
  }
  interact() {
    const g = this.g
    if (g.dead || g.pos.y > 2) return
    const near = (x: number, z: number) => Math.hypot(g.pos.x - x, g.pos.z - z)
    const j = lanterns.findIndex(([x, z], i) => !this.lit.has(i) && near(x, z) < 3.6)
    if (j >= 0) g.context = 'X 扫尾或翻滚 · 点亮星灯'
    const i = fairStops.findIndex((s) => near(s.x, s.z) < 4.2)
    if (i < 0 || i === 3) return
    if (this.takingPhoto || (i === 2 && this.fireworks)) {
      g.context = ''
      return
    }
    g.context = 'E · ' + fairStops[i].action
    if (!g.input.press('KeyE')) return
    if (i >= 4) {
      const wheel = i === 4
      g.context = ''
      this.portrait = 3
      g.ding('shutter')
      g.show = 2.5
      g.facing = g.input.yaw = 0
      const key = wheel ? 'postcard-wheel' : 'postcard-sail'
      if (!g.news.seen.has(key)) {
        g.news.social(
          key,
          fairStops[i].name,
          wheel ? '下一圈，能不能摸到云朵？' : '今天的船长有条环纹尾巴',
          wheel
            ? '等到橘色的吊舱转到最高处，小熊猫也举起了双爪。'
            : '风把帆吹得鼓鼓的，栈桥上有只小熊猫也挺起了肚子。',
          380,
          '这张明信片可以寄给我吗？',
          0.26,
        )
        g.notify('合影已收进快报 · N 查看')
      }
      return
    }
    if (i === 2) {
      if (this.fireworks > 0) return
      this.fireworks = 10
      g.roam.stories.hour = 20
      g.input.pitch = 0.04
      g.input.yaw = 0
      g.award('spark')
      g.news.social(
        'sky' + this.stars.size,
        '星愿之夜',
        '小熊猫把爪印盖上了天空',
        '钟楼收到 ' + this.stars.size + ' 枚星章，今晚的烟花由小熊猫点亮。',
        1200,
        '饲养员在江对岸也看见了！',
        1.5,
      )
      g.ding('pop')
      return
    }
    this.ride = i === 0 ? 'coaster' : 'cups'
    this.elapsed = this.hits = this.turns = this.scored = 0
    this.spin = 1.4
    g.drop(false)
    g.input.reset()
    g.roll = g.charge = g.show = g.spin = g.jumpBuffer = g.coyote = 0
    g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
  }
  strike() {
    const g = this.g
    if (!(g.roll || g.spin) || g.pos.y > 2) return
    lanterns.forEach(([x, z], i) => {
      if (this.lit.has(i) || Math.hypot(g.pos.x - x, g.pos.z - z) > (g.spin ? 2.7 : 1.55)) return
      this.lit.add(i)
      g.burst(g.pos, 20)
      g.ding('bonk')
      g.notify('星灯亮了 · ' + this.lit.size + ' / 3')
      if (this.lit.size === 3) this.stamp(2, '三盏星灯，被一条尾巴叫醒')
    })
  }
  tick(dt: number) {
    const g = this.g
    this.portrait = Math.max(0, this.portrait - dt)
    const phase = Math.floor((10 - this.fireworks) / 2.7)
    this.fireworks = Math.max(0, this.fireworks - dt)
    if (this.fireworks && Math.floor((10 - this.fireworks) / 2.7) > phase) g.ding('pop')
    if (!this.ride) {
      this.angle += dt * 0.42
      this.lap = (this.lap + dt / 22) % 1
      return false
    }
    this.elapsed += dt
    const coaster = this.ride === 'coaster'
    const duration = coaster ? 14 : 10
    if (coaster) {
      this.lap = this.elapsed / duration
      const i = arches.findIndex((a) => Math.abs(a - this.lap) < 0.047)
      g.context = i < 0 ? '靠近金环时按 Q 举爪' : 'Q · 现在举爪！'
      if (g.input.press('KeyQ')) {
        g.show = 0.65
        if (i >= 0 && !(this.scored & (1 << i))) {
          this.scored |= 1 << i
          this.hits++
          g.ding('chirp')
          g.burst(g.pos)
          g.notify('抓住星光 · ' + this.hits + ' / 3', 1)
        }
      }
      g.pos.copy(rail.getPointAt(this.lap % 1))
      g.pos.y += 0.92
      const v = rail.getTangentAt(this.lap % 1)
      g.facing = Math.atan2(v.x, v.z)
    } else {
      if (g.input.press('Space')) {
        this.spin = Math.min(6.4, this.spin + 1.4)
        g.ding('jump')
      }
      this.spin = Math.max(1.4, this.spin - dt * 1.7)
      this.angle += dt * this.spin * 0.45
      this.turns += (dt * this.spin) / (2 * Math.PI)
      g.context = '空格 · 给茶杯加速！剩 ' + Math.ceil(duration - this.elapsed) + ' 秒'
      g.pos.set(18 + 3.7 * Math.sin(this.angle), 1.45, -1 + 3.7 * Math.cos(this.angle))
      g.facing = this.turns * Math.PI * 2
    }
    g.input.taps.clear()
    if (this.elapsed >= duration) {
      const s = fairStops[coaster ? 0 : 1]
      this.ride = ''
      this.scored = 0
      g.energy = 100
      g.pos.set(s.x, 0.44, s.z)
      g.sim.player.setTranslation(g.pos, true)
      g.aim.copy(g.pos)
      g.input.pitch = 0.21
      g.input.yaw = 0
      g.facing = Math.PI
      g.show = 0
      g.context = ''
      if (coaster ? this.hits === 3 : this.turns >= 6)
        this.stamp(
          coaster ? 0 : 1,
          coaster ? '三次穿过星门，每张照片都举着爪' : '茶杯转满六圈，尾巴打成蝴蝶结',
        )
      else
        g.notify(
          (coaster
            ? '抓住 ' + this.hits + ' / 3 道星光'
            : '转了 ' + Math.floor(this.turns) + ' / 6 圈') + ' · E 再来一次',
        )
    }
    return true
  }
  private scored = 0
}
