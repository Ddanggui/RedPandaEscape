import type { Solid } from './layout'
import type { Game } from './game'
import { clamp } from './rules'

export const pier = { x: 10, z: -42, r: 4, short: '金陵东路渡口' }
export const dock = { x: 0, z: 39, r: 4, short: '东昌路渡口' }
export const metro = { x: 13, z: 6, r: 4, short: '陆家嘴站' }
export const tower = { x: 0, z: -10, r: 4, short: '东方明珠' }
export const baseZ = -19,
  peak = 36,
  voyage = 8
export const rings = [-3, 8, 19].map((z, i) => {
  const t = (z + 13) / 11
  return { x: [0, -1.2, 3.8][i], z, y: peak + 0.43 + t - 2.75 * t * t }
})
export const skyline: Solid[] = []
function block(x: number, z: number, w: number, d: number, h: number) {
  skyline.push({ x, z, w, d, h, y: h / 2 })
}
block(-20, -38, 15, 4.3, 5)
block(0, baseZ, 6, 6, 48)
block(metro.x, metro.z - 2.35, 4.65, 2.7, 3.8)
block(-22, 5, 14, 14, 12)
for (let n = 0; n < 8; n++)
  block(-22 + Math.sin((n * Math.PI) / 4) * 10, -13 + Math.cos((n * Math.PI) / 4) * 10, 1.25, 1.25, 4.15)
block(0, -11, 1.9, 1.9, 5)
block(26, -15, 14, 13, 26)
block(26, 15, 12, 10, 18)
for (const k of [-1, 1]) {
  block(6.93 * k, -23, 2, 2, 8)
  for (const z of [31, 23, -5, -29]) block(k * 9, z, 1.15, 1.15, 4)
}
export const eastWalls: Solid[] = [
  ...skyline,
  { x: 0, y: -0.25, z: 0, w: 82, h: 0.5, d: 96 },
  ...[-1, 1].flatMap((s) => [
    { x: 0, y: 4, z: 43 * s, w: 78, h: 8, d: 0.44 },
    { x: 35 * s, y: 4, z: 0, w: 0.5, h: 8, d: 88 },
  ]),
]
export function cabAt(t: number, i: number) {
  const angle = t * 0.52 + (i * 2 * Math.PI) / 3
  return { x: -22 + 10 * Math.sin(angle), z: -13 + 10 * Math.cos(angle), angle }
}
export const commuters = [
  [-4, 32],
  [5, 34],
  [-5, 25],
  [3, 24],
  [7, 12],
  [-4, 13],
  [5, 5],
  [-8, 4],
  [11, 8],
  [15, 10],
  [-5, -5],
  [4, -8],
  [-13, -17],
  [11, -19],
  [4, -30],
  [-6, -32],
  [-16, -29],
  [15, -29],
  [24, -26],
  [-24, -30],
  [19, 32],
]
export const eastBlocked = (x: number, z: number) =>
  Math.abs(x) > 34 ||
  Math.abs(z) > 42 ||
  Math.abs(Math.hypot(x + 22, z + 13) - 10) < 2.4 ||
  skyline.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.35 && Math.abs(z - b.z) < b.d / 2 + 0.35)

// Centre of the animated panda on the inclined leg, lower sphere and vertical shafts.
export function climbZ(y: number) {
  const lower = Math.sqrt(Math.max(0, 6.45 ** 2 - (y - 13) ** 2))
  const upper = Math.sqrt(Math.max(0, 5.1 ** 2 - (y - 34) ** 2))
  return baseZ + Math.max(2.65, 8.75 - y * 0.52, lower, upper, clamp((y - 29) / 6) * 5.5)
}
export class PearlRun {
  height = 0
  flying = false
  hits = 0
  passed = 0
  finished = false
  flightPhoto?: string
  boost = 0
  constructor(private g: Game) {}
  start() {
    const g = this.g
    g.drop(false)
    g.input.reset()
    g.dead = false
    g.charge = g.roll = g.spin = g.show = g.showCd = g.jumpBuffer = g.coyote = 0
    g.facing = Math.PI
    g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
    this.flightPhoto = undefined
    this.height = 0.05
    g.ding('jump')
  }
  tick(dt: number) {
    const g = this.g,
      i = g.input,
      b = g.sim.player
    if (this.flying) {
      i.yaw = Math.PI
      const steer = i.axes().x
      const v = b.linvel()
      b.setLinvel({ x: v.x + (steer * 7 - v.x) * 0.11, y: v.y + 16.5 * dt, z: 11 }, true)
      g.facing = Math.atan2(steer * 7, 11)
      g.context = '左右移动穿金环 · ' + this.hits + ' / 3'
      i.taps.clear()
      return false
    }
    if (!this.height) return false
    if (this.height < peak) {
      if (i.press('Space') && !this.boost) {
        this.boost = 0.7
        g.ding('jump')
      }
      this.boost = Math.max(0, this.boost - dt)
      this.height = Math.min(peak, this.height + dt * (this.boost > 0 ? 9 : 4.1))
      g.context = '空格 · 蹬塔加速　' + Math.round((100 * this.height) / peak) + '%'
      if (this.height === peak) {
        g.facing = 0
        g.award('pearl')
        if (!g.news.seen.has('pearl')) {
          g.add(800, 15)
          g.news.social(
            'pearl',
            '登高',
            '东方明珠多了一颗会动的小红球',
            '从斜撑一路爬到上球体，尾巴先到，爪子随后。',
            1314,
            '望远镜里怎么有一张毛脸？',
            0,
          )
        }
      }
    } else {
      g.context = this.finished ? '空格 · 再滑翔一次' : '空格 · 展开尾巴滑翔'
      if (i.press('Space')) {
        this.height = 0
        this.flying = true
        this.passed = this.hits = 0
        g.input.reset()
        g.input.yaw = Math.PI
        g.input.pitch = 0.42
        b.setTranslation({ x: 0, y: peak + 0.43, z: -13 }, true)
        b.setLinvel({ x: 0, y: 1, z: 11 }, true)
        g.ding('jump')
        return true
      }
    }
    g.pos.set(0, this.height + 0.43, climbZ(this.height))
    b.setTranslation(g.pos, true)
    i.taps.clear()
    return true
  }
  afterStep() {
    if (!this.flying) return
    const g = this.g,
      p = g.pos,
      r = rings[this.passed]
    if (r && p.z >= r.z) {
      this.passed++
      if (Math.hypot(p.x - r.x, p.y - r.y) < 2.55) {
        this.hits++
        g.burst(p, 12)
        g.add(150, 4)
        g.ding('chirp')
      }
    }
    if (p.y > 0.54) return
    this.flying = false
    g.input.reset()
    g.input.yaw = 0
    g.input.pitch = 0.16
    g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
    g.aim.set(p.x, 0.83, p.z)
    g.facing = 0
    g.show = 1.6
    if (this.hits === 3) {
      g.award('hoops')
      g.news.social(
        'hoops',
        '特技',
        '三环全中！尾巴是方向舵',
        '目击者称，最后一个金环只差一根尾巴毛。',
        888,
        '这就是金融圈说的软着陆吗？',
        0,
      )
    }
    if (this.finished) {
      g.notify('滑翔完成 · ' + this.hits + ' / 3 环')
      return
    }
    this.finished = true
    g.add(1800, 12)
    g.award('pilot')
    g.ding('chirp')
    g.news.post(
      'pilot',
      '浦东特刊',
      '小熊猫从东方明珠滑翔，稳稳落在滨江',
      '本次穿过 ' +
        this.hits +
        ' 个金环，收获 ' +
        g.news.likes +
        ' 个赞，共得 ' +
        g.score +
        ' 分。' +
        (this.hits === 3 ? '三环全中，今日特技王！' : '继续探索可再登塔挑战三环全中。'),
      0,
    )
    if (this.flightPhoto) g.news.latest.photo = this.flightPhoto
    g.celebrations = [{ label: '飞越陆家嘴 · ' + g.score + ' 分', type: '浦东特刊' }]
  }
}
