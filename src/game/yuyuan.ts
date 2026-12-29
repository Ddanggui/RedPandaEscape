import type { Game } from './game'
import { solid } from './roam'
import type { Award } from './rules'

// North is -Z. Keep the turn centres shared by the courier, paving and maps.
export const lake = solid(-2, -1, 36, 32)
export const bends = [
  [-16, 17],
  [-16, 10],
  [-10, 10],
  [-10, 4],
  [-4, 4],
  [-4, -4],
  [5, -4],
  [5, -10],
  [12, -10],
  [12, -19],
  [16, -19],
]
export const spans = bends.slice(1).map(([x, z], i) => {
  const [a, b] = bends[i]
  return solid((x + a) / 2, (z + b) / 2, Math.abs(a - x) + 4, Math.abs(b - z) + 4)
})
// Use the same exposed tile edges for the mesh and the physics rails.
export const onBridge = (x: number, z: number) =>
  spans.some((v) => Math.abs(x - v.x) < v.w / 2 && Math.abs(z - v.z) < v.d / 2)
export const rails: ReturnType<typeof solid>[] = []
for (let x = -19.5; x < 16; x++)
  for (let z = -16.5; z < 15; z++) {
    if (!onBridge(x, z)) continue
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      if (!onBridge(x + dx, z + dz))
        rails.push(solid(x + dx * 0.5, z + dz * 0.5, dz ? 1 : 0.14, dx ? 1 : 0.14, 0.86))
    }
  }
export const basket = [-22, 18],
  court = [-13, 38],
  shore = [1, 18],
  fish = [
    [10, -31],
    [35, -28],
    [37, -4],
  ]
export const shops = [
  ['南翔馒头店', -31, 13, 10, 16, 10, 1],
  ['湖滨美食楼', -31, -6, 10, 17, 13, 1],
  ['童涵春堂', -31, -25, 10, 14, 9, 1],
  ['豫园老街', -22, -44, 28, 9, 10, 0],
  ['华宝楼', -32, 34, 14, 16, 13, 1],
  ['老庙黄金', -51, 34, 11, 16, 12, 1],
  ['上海梨膏糖', -51, 14, 11, 16, 10, 1],
  ['松鹤楼', -51, -7, 11, 16, 13, 1],
  ['绿波廊', 23, 6, 9, 16, 10, -1],
  ['和丰楼', 11, 35, 14, 12, 11, -1],
  ['城隍庙', 40, 26, 23, 12, 10, 0],
  ['三穗堂', 9, -44, 19, 9, 7, 0],
  ['万花楼', 42, -44, 17, 9, 9, 0],
  ['玉华堂', 52, -11, 9, 15, 7, -1],
] as const
export const walls = [
  solid(2, -24, 19, 0.6),
  solid(26, -24, 17, 0.6),
  solid(29, -9, 0.6, 30),
  solid(42, 15, 28, 0.6),
  solid(32.6, -17, 7.2, 0.6),
  solid(49.7, -17, 16.6, 0.6),
]
export const yuWalls = [
  ...shops.map(([, x, z, w, d, h]) => solid(x, z, w, d, h)),
  ...walls,
  solid(6, 3, 13, 9, 10),
  solid(-49, -32.35, 5, 3),
  solid(23, -34, 10, 6, 5),
  solid(47, 5, 5, 4, 5),
  ...[-1, 1].flatMap((k) => [
    solid(0, k * 52, 121, 1, 12),
    solid(k * 60, 0, 1, 104, 12),
    solid(14.5 + 3 * k, -24, 0.45, 0.6, 5),
    solid(23 + 4 * k, 42, 0.6, 0.6, 5),
  ]),
]
export const yuFloor = { ...solid(0, 0, 122, 106, 0.5), y: -0.25 }
export const yuLocals = [
  [-26, 22],
  [-20, 27],
  [-15, 22],
  [-10, 19],
  [-7, 23],
  [5, 27],
  [10, 21],
  [17, 18],
  [22, 28],
  [24, 37],
  [32, 39],
  [45, 37],
  [-23, 2],
  [-23, -11],
  [-41, 4],
  [-41, -18],
  [-42, 34],
  [-13, -23],
  [4, -20],
  [18, -17],
  [19, -29],
  [4, -34],
  [35, -14],
  [41, 9],
  [-7, 37],
  [-17, 33],
  [-49, -23],
]
export function inWater(x: number, z: number) {
  return (
    Math.abs(x - lake.x) < lake.w / 2 &&
    Math.abs(z - lake.z) < lake.d / 2 &&
    !spans.some((b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2)
  )
}
export const yuWalkable = (x: number, z: number) =>
  Math.abs(x) < 59 &&
  Math.abs(z) < 51 &&
  !inWater(x, z) &&
  !yuWalls.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.48 && Math.abs(z - b.z) < b.d / 2 + 0.48)

export class Yuyuan {
  delivery = 0
  step = 0
  lit = new Set<number>()
  parade = 0
  playing = false
  hits = 0
  throws = 0
  flight = 0
  aim = 0
  phase = 0
  safe = [-3, 28]
  private pitch = 0
  private splashDelay = 0
  constructor(private g: Game) {}
  get count() {
    return ['tea', 'toss', 'fish'].filter((id) => this.g.news.seen.has('yu-' + id)).length
  }
  get offset() {
    return 1.95 * Math.sin(this.phase * 2.7)
  }
  get instruction() {
    if (this.delivery) return '送小笼 · ' + this.step + '/6　剩 ' + Math.ceil(this.delivery) + ' 秒'
    if (this.playing) return '投壶 · 中 ' + this.hits + '/3　余箭 ' + (5 - this.throws)
    if (this.parade) return '一夜鱼龙舞'
    if (this.count === 3) return '回湖边金圈按 Q · 鱼灯巡游'
    return '豫园趣事 ' + this.count + '/3 · 点此看导览'
  }
  private near([x, z]: number[], r = 3) {
    return Math.hypot(this.g.pos.x - x, this.g.pos.z - z) < r
  }
  private endRun() {
    if (this.delivery || this.playing) this.g.input.pitch = this.pitch
    this.delivery = this.flight = 0
    this.playing = false
  }
  leave() {
    this.endRun()
    this.parade = 0
    this.safe = [-3, 28]
  }
  private report(id: string, award: Award, title: string, copy: string, comment: string) {
    const g = this.g
    g.burst(g.pos, 26)
    g.ding('chirp')
    if (g.news.seen.has('yu-' + id)) {
      g.notify('好身手！照片已收在快报里')
      return
    }
    g.news.social('yu-' + id, '城厢小报', title, copy, 668, comment, id === 'dance' ? 2.3 : 0.18)
    g.add(id === 'dance' ? 800 : 400, 0)
    g.award(award)
    if (this.count === 3 && id !== 'dance') g.notify('三件趣事集齐！回九曲桥广场按 Q 看鱼灯', 4)
  }
  pose() {
    if (this.parade || this.count !== 3 || !this.near(shore, 3.5)) return
    const g = this.g
    this.parade = 10
    g.roam.stories.hour = 19.5
    g.input.yaw = g.facing = 0
    g.input.pitch = 0.07
    g.show = 3
    this.report(
      'dance',
      'carpNight',
      '九曲桥上，三尾小鱼游进夜空',
      '小熊猫一举爪，园里点亮的鱼灯就从粉墙后跃了出来。今夜的湖心亭，天上和水里各有一座。',
      '那条胖乎乎的红尾巴也想上天。',
    )
  }
  whisk() {
    fish.forEach((pt, i) => {
      if (!this.near(pt, 3.6) || this.lit.has(i)) return
      this.lit.add(i)
      this.g.ding('star')
      this.g.burst(this.g.pos, 14)
      if (this.lit.size === 3)
        this.report(
          'fish',
          'fishLight',
          '穿过龙墙，三盏鱼灯醒了',
          '从三穗堂到玉玲珑，三尾纸扎的锦鲤等来一阵尾巴风，肚皮一盏接一盏亮了起来。',
          '扎灯师傅问这把扇子哪里买。',
        )
      else this.g.notify('点亮鱼灯 ' + this.lit.size + '/3 · 看导览找另外几盏')
    })
  }
  interact() {
    const g = this.g
    if (this.parade || g.dead) return
    if (this.delivery) {
      g.context = '跟金圈走 · 别翻滚，别落水'
      return
    }
    if (this.near(basket)) {
      g.context = 'E · 端一笼小笼送往湖心亭'
      if (g.input.press('KeyE')) {
        this.pitch = g.input.pitch
        g.input.pitch = 0.81
        g.input.yaw = 0
        g.energy = 100
        this.delivery = 22
        this.step = 0
        g.ding('bite')
      }
    } else if (this.near(court)) {
      g.context = this.playing ? '光标进金框时按 E 投箭' : 'E · 投壶，五箭中三箭'
      if (!this.flight && g.input.press('KeyE')) {
        if (!this.playing) {
          this.pitch = g.input.pitch
          g.input.pitch = 0.28
          g.facing = Math.PI
          g.input.yaw = 0
          this.playing = true
          this.hits = this.throws = this.phase = 0
        } else {
          g.facing = Math.atan2(court[0] - g.pos.x, court[1] - 6 - g.pos.z)
          this.flight = 0.52
          this.aim = this.offset
          this.throws++
          g.ding('jump')
        }
      }
    } else if (fish.some((pt, i) => this.near(pt, 3.6) && !this.lit.has(i)))
      g.context = 'X · 扫尾点亮鱼灯 ' + this.lit.size + '/3'
    else if (this.near(shore, 3.5))
      g.context = this.count === 3 ? 'Q · 鱼灯巡游' : '左边送小笼 · 身后投壶 · 园内找鱼灯'
  }
  tick(dt: number) {
    const g = this.g,
      p = g.pos
    this.parade = this.near(shore, 6) ? Math.max(0, this.parade - dt) : 0
    this.splashDelay = Math.max(0, this.splashDelay - dt)
    if (p.y < 0.64) {
      if (inWater(p.x, p.z)) {
        if (!this.splashDelay) {
          g.burst(p, 12)
          g.ding('splash')
          this.splashDelay = 1.2
        }
        p.set(this.safe[0], 0.48, this.safe[1])
        g.sim.player.setTranslation(p, true)
        g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
        g.roll = 0
        if (this.delivery) {
          this.endRun()
          g.notify('汤洒了，回南翔再领一笼吧')
        }
      } else if (yuWalkable(p.x, p.z)) this.safe = [p.x, p.z]
    }
    if (this.delivery) {
      if (g.roll || this.delivery <= dt) {
        this.endRun()
        g.notify(g.roll ? '蒸笼翻啦！回南翔再领一笼' : '小笼凉了，回店再来一次')
        return
      }
      this.delivery -= dt
      if (this.near(bends[this.step], 2)) {
        this.step++
        g.ding('sun')
        if (this.step === 6) {
          this.endRun()
          this.report(
            'tea',
            'teaRunner',
            '小笼过九曲，汤一滴没洒',
            '从前，南翔的伙计把小笼送到对面，让茶客趁热吃。今天来送餐的伙计，头顶蒸笼，身后还拖着一条大尾巴。',
            '给它留一只，记我账上。',
          )
        }
      }
    }
    if (this.playing) {
      if (!this.near(court)) {
        this.endRun()
        return
      }
      this.phase += dt
      if (this.flight) {
        this.flight = Math.max(0, this.flight - dt)
        if (!this.flight) {
          if (Math.abs(this.aim) <= 0.56) {
            this.hits++
            g.ding('star')
          } else g.ding('bonk')
          if (this.hits === 3) {
            this.endRun()
            this.report(
              'toss',
              'pitchPot',
              '中心广场投壶，尾巴也算一只手吗',
              '三箭落壶，围观的茶客一致要求回放。慢镜头里，大尾巴一直在帮忙保持平衡。',
              '壶口这么小，它是怎么瞄准的？',
            )
          } else if (this.throws === 5) {
            this.endRun()
            g.notify('还差 ' + (3 - this.hits) + ' 箭！按 E 再来')
          }
        }
      }
    }
  }
}
