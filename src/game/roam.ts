import { Stories } from './stories'
import type { Game } from './game'
import type { CityRun } from './cityRun'
import type { Solid } from './layout'
export type District = 'west' | 'east' | 'fair' | 'jing' | 'yu'
export type Area = 'den' | 'zoo' | District
export const areas = {
  yu: '豫园',
  jing: '静安寺',
  fair: '迪滋尼乐园',
  den: '小熊猫馆',
  zoo: '野生动物园',
  west: '浦西',
  east: '陆家嘴',
}
type Destination = { area: Area; name: string; detail: string; x: number; z: number; yaw: number }
export const destinations: Record<string, Destination> = {
  yuyuan: { area: 'yu', name: '豫园', detail: '九曲桥 · 湖心亭 · 鱼灯', x: -3, z: 28, yaw: 0 },
  jingan: { area: 'jing', name: '静安寺', detail: '银杏 · 风铃 · 橘猫', x: 0, z: 30.7, yaw: 0 },
  dizney: { area: 'fair', name: '迪滋尼乐园', detail: '云梢飞车 · 星愿烟花', x: 0, z: 31, yaw: 0 },
  wheel: { area: 'fair', name: '云朵摩天轮', detail: '花园合影', x: -48, z: 5, yaw: 0 },
  sail: { area: 'fair', name: '风帆湾', detail: '栈桥合影', x: 43, z: 5, yaw: 0 },
  subway: { area: 'west', name: '南京东路站', detail: '地铁选站 · 去乐园', x: 9, z: 14, yaw: 0 },
  road: { area: 'west', name: '南京东路', detail: '商店街 · 街拍', x: 0, z: 40, yaw: 0 },
  mart: { area: 'west', name: '橙子便利店', detail: '冰汽水加速', x: 9, z: 37, yaw: -Math.PI / 2 },
  bakery: { area: 'west', name: '海派面包房', detail: '弹力蝴蝶酥', x: -9, z: 37, yaw: Math.PI / 2 },
  flowers: { area: 'west', name: '弄堂花铺', detail: '戴上花冠', x: -10, z: 12, yaw: Math.PI / 2 },
  park: { area: 'west', name: '人民公园', detail: '荷塘 · 广场舞', x: 0, z: 48.6, yaw: Math.PI },
  creek: { area: 'west', name: '苏州河', detail: '外白渡桥 · 游船', x: -47, z: -30, yaw: Math.PI / 2 },
  post: { area: 'west', name: '邮政博物馆', detail: '寄一张明信片', x: -80, z: 17, yaw: Math.PI / 2 },
  bund: { area: 'west', name: '外滩', detail: '江景 · 东金线', x: 0, z: -37, yaw: 0 },
  gift: { area: 'zoo', name: '动物园纪念品店', detail: '领取熊猫帽', x: 17, z: 37.4, yaw: 0 },
  zoo: { area: 'zoo', name: '野生动物园', detail: '动物头条 · 摩天轮', x: 0, z: 35, yaw: 0 },
  den: { area: 'den', name: '小熊猫馆', detail: '爬树 · 翻墙', x: 0, z: 7, yaw: 0 },
  pearl: { area: 'east', name: '东方明珠', detail: '攀登 · 滑翔', x: 0, z: 31, yaw: 0 },
  green: { area: 'east', name: '陆家嘴中心绿地', detail: '锦鲤 · 喷泉弹射', x: 14, z: -21, yaw: -0.53 },
  aquarium: { area: 'east', name: '海洋水族馆', detail: '投喂鱼群', x: -20, z: -26.45, yaw: 0 },
}
export const shops = [
  { id: 'mart', side: 1, z: 37, width: 12, title: '橙子便利店', color: '#08755f' },
  { id: 'bakery', side: -1, z: 37, width: 12, title: '海派面包房', color: '#b74729' },
  { id: 'flowers', side: -1, z: 9, width: 16, title: '弄堂花铺', color: '#b93665' },
]
export const bridges = [-30, 24, 67]
export const riverX = -64
export const creekWater = (x: number, z: number) =>
  Math.abs(x - riverX) < 8.3 && !bridges.some((k) => Math.abs(k - z) < 3.8)
export const solid = (x: number, z: number, w: number, d: number, h = 3.4): Solid => ({
  x,
  z,
  w,
  d,
  h,
  y: h / 2,
})
export const giftWalls = [
  solid(17, 27.4, 9, 0.4),
  solid(17, 29, 5, 1.25, 1.1),
  ...[-1, 1].map((k) => solid(17 + k * 4.1, 30.2, 0.8, 6)),
]
export const extraWest: Solid[] = [
  solid(-90, 17, 10, 28, 20),
  solid(-89, -22, 12, 29, 17),
  solid(-89, 53, 12, 28, 19),
  solid(-64, -40.4, 16, 13.2, 4),
  solid(-64, -3, 16, 46.4, 4),
  solid(-64, 45.5, 16, 35.4, 4),
  solid(-64, 82.5, 16, 23.4, 4),
  solid(-13, 73, 5, 5, 2),
  solid(22, 72, 3, 3, 1.3),
  ...shops.flatMap(({ side: k, z, width }) => [
    solid(k * 24.5, z, 6, width, 17),
    solid(k * 20, z, 1.6, width - 2, 1.45),
    ...[-1, 1].map((a) => solid(k * 18, z + a * (width / 2 - 0.66), 7, 1.32, 5)),
  ]),
]
export const parkTrees: number[][] = []
for (let j = -5; j <= 3; j++)
  for (const z of [54, 88]) {
    if (j === 0 || j === -1) continue
    parkTrees.push([j * 9, z + Math.sin(j) * 1.4])
  }
for (const x of [-49, -78])
  for (const z of [-40, -19, -10, 3, 13, 34, 46, 55, 80]) parkTrees.push([x, z])
for (const [x, z] of parkTrees) extraWest.push(solid(x, z, 0.82, 0.82, 5))
export const activities = [
  ['gift', 17, 31, 3.45, '领一顶熊猫帽', '小熊猫戴上熊猫帽，纪念品店出现“双倍熊猫”'],
  ['mart', 17.4, 37, 3.35, '喝冰汽水 · 加速', '一瓶冰汽水下肚，步行街跑出橘色闪电'],
  ['bakery', -17.4, 37, 3.35, '吃蝴蝶酥 · 高跳', '蝴蝶酥太酥，小熊猫一蹦三尺高'],
  ['flowers', -17.4, 9, 4, '试戴花冠', '弄堂花店迎来一位毛茸茸的模特'],
  ['park', 0, 68, 5.3, '加入广场舞', '人民公园来了位新领舞，尾巴比节拍快半拍'],
  ['creek', -64, -30, 6.5, '向游船挥爪', '外白渡桥上举爪，苏州河游船全员回应'],
  ['post', -82, 17, 3.5, '寄出爪印明信片', '一封寄回动物园的信，落款只有一枚爪印'],
  ['green', 20, -31, 6, '启动喷泉弹射', '中心绿地喷泉突然多了一朵橘色水花'],
  ['aquarium', -20, -32, 5, '投喂鱼群', '水族馆的鱼排起了队，等小熊猫开饭'],
] as const
export class Roam {
  city?: CityRun
  visited = new Set<Area>(['den'])
  gardenOpen = false
  denOpen = false
  key = false
  active = false
  hat = ''
  speed = 0
  spring = 0
  dance = 0
  feed = 0
  spray = 0
  wave = 0
  stories: Stories
  constructor(private g: Game) {
    this.stories = new Stories(g)
  }
  get area(): Area {
    return this.g.city?.district ?? (this.g.outside ? 'zoo' : 'den')
  }
  get count() {
    return activities.filter(([id]) => this.g.news.seen.has('visit-' + id)).length
  }
  get location() {
    const { x, z } = this.g.pos
    for (const [id, a, b, r] of activities)
      if (destinations[id].area === this.area && Math.hypot(x - a, z - b) < r + 2)
        return destinations[id].name
    if (this.area === 'east' && x > 9 && z < -21) return '中心绿地'
    if (this.area === 'west')
      return x < -46 ? '苏州河沿岸' : z > 47 ? '人民公园' : z < -34 ? '外滩' : '南京东路'
    return areas[this.area]
  }
  tick(dt: number) {
    this.stories.tick(dt)
    for (const k of ['speed', 'spring', 'dance', 'feed', 'spray', 'wave'] as const)
      this[k] = Math.max(0, this[k] - dt)
  }
  interact() {
    const g = this.g
    if (g.pos.y > 2 || g.dead || g.roll) return
    const fromZoo = this.area === 'zoo' && Math.hypot(g.pos.x + 6, g.pos.z - 36) < 2.67
    const fromRoad = this.area === 'west' && Math.hypot(g.pos.x - 6, g.pos.z - 47) < 2.67
    if (fromZoo || fromRoad) {
      g.context = fromZoo ? 'E · 乘巴士去南京东路' : 'E · 乘巴士回动物园'
      if (g.input.press('KeyE')) g.travel(fromZoo ? 'road' : 'zoo')
      return
    }
    for (const [id, x, z, r, prompt, title] of activities) {
      const dest = destinations[id]
      if (dest.area !== this.area || Math.hypot(x - g.pos.x, z - g.pos.z) > r) continue
      const wear = id === 'gift' || id === 'flowers'
      g.context =
        id === 'gift' && this.stories.progress[1] === 1
          ? 'E · 交付蝴蝶酥'
          : 'E · ' + (wear && this.hat === id ? '摘下头饰' : prompt)
      if (!g.input.press('KeyE')) return
      if (wear && !(id === 'gift' && this.stories.progress[1] === 1))
        this.hat = this.hat === id ? '' : id
      if (id === 'mart') {
        this.speed = 24
        g.energy = 100
      }
      if (id === 'bakery') {
        this.spring = 24
        g.energy = 100
      }
      if (id === 'aquarium') this.feed = 7
      if (id === 'green') this.spray = 4
      if (id === 'creek') this.wave = 5
      if (id === 'park') this.dance = 7
      g.facing = g.input.yaw
      g.show = 1
      const key = 'visit-' + id
      if (!g.news.seen.has(key)) {
        g.news.social(
          key,
          dest.name,
          title,
          id === 'post'
            ? '收件人是饲养员，明信片上还画着一路经过的 ' + this.count + ' 个打卡点。'
            : '上海漫游手册 · 第 ' + (this.count + 1) + ' 枚爪印。在全城地图中可查看已收集的印章。',
          180 + this.count * 55,
          '这条路线我也要走一遍！',
          id === 'green' ? 0.42 : 0.32,
        )
        g.add(180, 0)
        if (this.count === activities.length) g.award('collector')
        if (this.count === 3) g.award('walker')
        if (id === 'gift') g.award('gift')
      }
      this.stories.action(id)
      g.ding('chirp')
      g.burst(g.pos, 15)
      return
    }
  }
}
