import { solid } from './roam'
import type { Game } from './game'
import type { Solid } from './layout'
import type { Award } from './rules'

export const boulevard = [-1, 1].flatMap((dir) =>
  Array.from({ length: 9 }, (_, slot) => ({
    road: 0,
    dir,
    slot,
    slots: 9,
    bus: dir === 1 && slot === 1,
    z: 10 + dir * 1.8,
  })),
)
export const autumn = { x: -16, z: 21 }
export const tea = { x: 17, z: 21 }
export const threshold = { x: 0, z: 3 }
export const chimes = [-5, 0, 5]
export const bellZ = -15
const tones = ['sun', 'moon', 'star'] as const
export const names = ['日', '月', '星']
export const jingBounds = { x: 86, z: 68 }
export const crossStreets = [-35, 51]
// Ground footprints shared by the street model, collisions and the guide.
export const shops = [
  { name: '百乐门', ...solid(-52, -29, 17, 15, 14) },
  { name: '久光百货', ...solid(37, -17, 15, 34, 17) },
  { name: '芮欧百货', ...solid(37, 28, 15, 19, 14) },
  { name: '静安嘉里中心', ...solid(70, 20, 24, 9, 13) },
  { name: '安义里', ...solid(70, 45, 24, 16, 10) },
  { name: '华山书局', ...solid(-52, -3, 17, 10, 10) },
  { name: '铜仁咖啡', ...solid(-74, -18, 16, 37, 17) },
  { name: '西路影城', ...solid(-71, 29, 19, 21, 13) },
  { name: '花 市', ...solid(-50, 35, 14, 32, 9) },
  { name: '老式照相馆', ...solid(70, -28, 23, 16, 10) },
  { name: '南 京 西 路', ...solid(70, -6, 23, 14, 15) },
  ...[-72, -49, -18, 6, 30, 68].map((x, i) => ({
    name: ['愚园里', '春和坊', '海上裁缝', '杏花弄', '里弄面馆', '常德公寓'][i],
    ...solid(x, -58, i === 1 ? 16 : 20, 13, 8 + (i % 3)),
  })),
]
export const stalls = [59, 66, 73, 80].flatMap((x) => [27, 34].map((z) => solid(x, z, 4, 1.82, 2.95)))
export const ponds = [solid(-19, 45, 11, 10, 0.78), solid(-7, 45, 7, 10, 0.78)]
export const overpass = [-79, -59, -38, -18, 2, 22, 42, 62, 82].map((x) => solid(x, 62, 1.6, 2, 6))
export const templeFloor: Solid = {
  x: 0,
  y: -0.25,
  z: 0,
  w: jingBounds.x * 2 + 4,
  d: jingBounds.z * 2 + 4,
  h: 0.5,
}
export const buildings = [
  ...shops,
  solid(37, 1.24, 11, 2.5, 17),
  solid(37, 17.25, 11, 2.5, 14),
  ...stalls,
  ...overpass,
  solid(-26, 3, 1.94, 1.94, 15),
  solid(0, -28, 21, 11, 15),
  solid(0, 37.65, 5, 3, 4),
  solid(17, 16.4, 11, 4, 5),
  solid(-17, -25, 7, 7, 27),
  solid(17, -17, 8, 8, 10),
  ...[-1, 1].flatMap((k) => [
    solid(6.1 * k, -2.62, 7.8, 5, 10),
    solid(18 * k, -4.62, 16, 5, 13),
    solid(8.47 * k, 1.14, 1.65, 1.58, 2.73),
    solid(3.42 * k, 1.46, 0.66, 0.66, 3.6),
    solid(23.5 * k, -18, 1, 31, 4),
    solid(18 * k, -32, 11, 3, 5),
  ]),
]
export const templeWalls = [
  ...buildings,
  ...ponds,
  ...[-1, 1].flatMap((k) => [
    solid(0, k * jingBounds.z, jingBounds.x * 2, 1, 14),
    solid(k * jingBounds.x, 0, 1, jingBounds.z * 2, 14),
  ]),
]
export const locals = [
  [-4, 26],
  [6, 29],
  [9, 21],
  [-9, 27],
  [-22, 28],
  [20, 26],
  [25, 21],
  [4, 16],
  [-10, 15],
  [-8, 4],
  [10, 5],
  [15, 2],
  [-19, 1],
  [4, -8],
  [-9, -11],
  [9, -17],
  [-8, -20],
  [13, -25],
  [-25, 22],
  [27, -6],
  [-49, 4],
  [-48, -16],
  [-54, 16],
  [-69, 47],
  [35, 3],
  [40, 44],
  [55, 26],
  [63, 30],
  [76, 31],
  [59, 4],
  [75, -17],
  [27, -48],
  [-14, -48],
  [-64, -48],
  [-11, 51],
  [18, 47],
  [-41, -27],
  [-27, -21],
]
const leaves = [0, -3, 3, 0, 3, -3, 0]
const span = 1.95
export class Jingan {
  constructor(private g: Game) {}
  nap = 0
  leafTime = 0
  caught = 0
  flash = 0
  order: number[] = []
  strikes = 0
  parade = 0
  private round = 0
  private got = false
  get friend() {
    return this.g.news.seen.has('jing-nap')
  }
  get count() {
    return ['nap', 'leaf', 'bell'].filter((k) => this.g.news.seen.has('jing-' + k)).length
  }
  get leafX() {
    return autumn.x + leaves[Math.floor(this.leafTime / span)]
  }
  get leafY() {
    return 5.3 - (5 * (this.leafTime % span)) / span
  }
  get falling() {
    return !!this.leafTime && !this.got
  }
  get current() {
    return this.flash > 0 ? this.order[Math.max(0, 3 - Math.ceil(this.flash / 0.95))] : -1
  }
  get posing() {
    return this.parade > 0 && this.dist(threshold) < 4
  }
  get instruction() {
    if (this.nap > 0 && !this.friend)
      return '陪猫午睡 · ' + Math.min(100, Math.floor((this.nap / 1.6) * 100)) + '%'
    if (this.posing) return '双尾灯会 · N 看合影'
    if (this.leafTime)
      return '接叶 ' + this.caught + '/4 · 还剩 ' + (7 - Math.floor(this.leafTime / span)) + ' 片'
    if (this.flash) return '记住顺序 · ' + names[this.current]
    if (this.order.length) return '扫尾碰铃 ' + this.strikes + '/3 · E 重看'
    if (this.count === 3) return '山门前 Q · 双尾灯会'
    return '静安趣事 ' + this.count + '/3 · 点此导览'
  }
  private dist(a: { x: number; z: number }) {
    return Math.hypot(this.g.pos.x - a.x, this.g.pos.z - a.z)
  }
  leave() {
    this.order = []
    this.leafTime = this.flash = this.nap = this.parade = this.strikes = 0
  }
  private record(id: string, award: Award, title: string, copy: string, reply: string) {
    const g = this.g,
      key = 'jing-' + id
    if (g.news.seen.has(key)) {
      g.notify('再来一次也很精彩！')
      return
    }
    const points = id === 'light' ? 800 : 360
    g.news.social(key, '静安手记', title, copy, points + 128, reply, id === 'light' ? 2.1 : 0.16)
    g.award(award)
    g.add(points, 0)
    g.burst(g.pos, 18)
    if (id === 'nap') g.ding('meow')
    if (id === 'light') g.ding('shutter')
    if (this.count === 3 && id !== 'light') g.notify('带上橘猫，到山门前按 Q 举爪！', 4)
  }
  pose() {
    const g = this.g
    if (this.dist(threshold) > 3.6 || g.pos.y > 2 || this.count < 3 || this.parade) return
    this.parade = 7
    g.toastTime = 0
    g.facing = g.input.yaw = 0
    g.roam.stories.hour = 19.3
    g.show = 3.55
    this.record(
      'light',
      'twinTails',
      '静安寺亮灯了，主角有两条尾巴',
      '银杏、风铃和一场午睡，换来一位愿意陪它看灯的朋友。金檐下，两个小家伙同时举起了爪。',
      '这张合照，请给茶铺也留一张！',
    )
  }
  interact() {
    const g = this.g,
      p = g.pos
    if (this.posing) {
      g.context = ''
      return
    }
    if (this.dist(tea) < 3.4 && !this.friend) {
      g.context = g.dead ? '嘘… 陪橘猫睡一会儿' : 'F · 在橘猫身边装睡'
      return
    }
    if (g.dead || p.y > 2.5) return
    if (this.dist(threshold) < 3.6) {
      g.context = this.count === 3 ? 'Q · 与橘猫点亮夜空' : '左边接叶 · 右边找猫 · 进门玩风铃'
    }
    if (this.leafTime) {
      g.context = '移动到金圈 · 接住落叶'
    } else if (this.dist(autumn) < 4.5) {
      g.context = 'E · 银杏接叶，七片接四片'
      if (g.input.press('KeyE')) {
        this.leafTime = 0.001
        this.caught = 0
        this.got = false
        g.input.yaw = 0
        g.input.pitch = 0.24
      }
    }
    if (Math.abs(p.x) < 10 && Math.abs(p.z - bellZ) < 6.6) {
      if (g.input.press('KeyE')) {
        if (!this.order.length)
          this.order = [
            [1, 0, 2],
            [2, 1, 0],
            [0, 2, 1],
          ][this.round++ % 3]
        this.replay()
        g.input.yaw = 0
      }
      g.context = this.flash
        ? '记下三盏亮起的灯'
        : this.order.length
          ? '靠近后 X 扫尾 · E 重看'
          : 'E · 记住风铃亮起的顺序'
    }
  }
  private replay() {
    this.strikes = 0
    this.flash = 2.85
    this.g.ding(tones[this.current])
  }
  whisk() {
    const g = this.g
    if (this.flash || !this.order.length || g.pos.y > 2.6) return
    const i = chimes.findIndex((x) => Math.hypot(x - g.pos.x, bellZ - g.pos.z) < 2.5)
    if (i < 0) return
    if (i !== this.order[this.strikes]) {
      this.replay()
      g.notify('顺序不对，再看一遍', 1)
      return
    }
    g.ding(tones[i])
    this.strikes++
    g.burst(g.pos, 9)
    if (this.strikes === 3) {
      this.order = []
      this.record(
        'bell',
        'windReader',
        '风铃亮了三次，尾巴一次没记错',
        '日、月、星三盏风铃依次闪亮。小熊猫用尾巴把刚才的顺序一丝不差地重演了一遍。',
        '记住了，尾巴也算一只手。',
      )
    }
  }
  tick(dt: number) {
    const g = this.g
    this.parade = Math.max(0, this.parade - dt)
    if (!this.friend) {
      this.nap = g.dead && g.pos.y < 1 && this.dist(tea) < 3.4 ? this.nap + dt : 0
      if (this.nap >= 1.6)
        this.record(
          'nap',
          'catnap',
          '茶铺招了个新伙计，第一天就睡着了',
          '檐下的橘猫腾出半张凉席。等小熊猫醒来，身后多了一条小尾巴。',
          '原来它挑朋友只看睡相。',
        )
    }
    if (this.leafTime || this.order.length) g.input.yaw = 0
    if (this.order.length) {
      const prevTone = this.current
      this.flash = Math.max(0, this.flash - dt)
      if (this.current >= 0 && this.current !== prevTone) g.ding(tones[this.current])
      if (Math.hypot(g.pos.x, g.pos.z - bellZ) > 13) {
        this.order = []
        this.flash = 0
      }
    }
    if (!this.leafTime) return
    if (this.dist(autumn) > 10) {
      this.leafTime = 0
      return
    }
    const prev = Math.floor(this.leafTime / span)
    this.leafTime += dt
    if (this.leafTime >= leaves.length * span) {
      this.leafTime = 0
      g.notify('接到 ' + this.caught + ' 片 · E 再试一次')
      return
    }
    if (prev !== Math.floor(this.leafTime / span)) this.got = false
    if (
      this.falling &&
      !g.dead &&
      Math.abs(g.pos.y + 0.74 - this.leafY) < 0.73 &&
      Math.hypot(g.pos.x - this.leafX, g.pos.z - autumn.z) < 1.52
    ) {
      this.got = true
      this.caught++
      g.burst(g.pos, 9)
      g.ding('leaf')
      if (this.caught === 4) {
        this.leafTime = 0
        this.record(
          'leaf',
          'goldenPaws',
          '静安公园的秋天，接住了！',
          '一阵风吹来，四片银杏叶还没落地，就被一双毛爪截住。',
          '我拍了十张，每张都有一条尾巴。',
        )
      }
    }
  }
}
