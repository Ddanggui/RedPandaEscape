import type { Area } from './roam'
import type { Game } from './game'

type Fruit = {
  id: string
  name: string
  area: Area
  x: number
  z: number
  y?: number
  colors: string[]
  hint: string
  power: string
  condition?: string
  ready?: (g: Game) => boolean
}
// IDs are stable save keys. Coordinates are in each area's local physics world.
export const fruits: Fruit[] = [
  {
    id: 'rainbow',
    name: '炫彩彩虹苹果',
    area: 'den',
    x: -10.6,
    z: 9.7,
    colors: ['#ff4d92', '#ffb835', '#ffef68', '#48edaa', '#35caff', '#9363ff'],
    hint: '第一步若走反，树影就会把七种颜色分给栅栏。',
    power: '身后铺开彩虹，移动速度提高 25%。',
  },
  {
    id: 'crystal',
    name: '晶莹水晶苹果',
    area: 'den',
    x: 11.5,
    z: -10.5,
    colors: ['#57faff', '#a4bcff', '#eafaff'],
    hint: '大家都借它飞出去，只有我躲进它和木栏夹出的书页。',
    power: '水晶护盾围绕全身，饲养员无法抓住你。',
  },
  {
    id: 'cloud',
    name: '棉花云朵苹果',
    area: 'zoo',
    x: -27,
    z: 2,
    y: 3.05,
    colors: ['#ffacdb', '#cdfaff', '#949dff'],
    hint: '一头够得着树梢，一头只爱吃竹。谁能让你比它们都高？',
    power: '按跳跃起飞，空中还能再跳一次。',
  },
  {
    id: 'bamboo',
    name: '竹林抹茶苹果',
    area: 'zoo',
    x: -28,
    z: -29,
    colors: ['#9df855', '#31dd9c', '#f9ff84'],
    hint: '竹子们挤着看大门，只有一棵树背过身去。',
    condition: '本局集齐三条动物头条',
    ready: (g) => g.news.featured.size === 3,
    power: '翠竹叶不停冒出，冲刺和翻滚不再消耗体力。',
  },
  {
    id: 'neon',
    name: '霓虹闪电苹果',
    area: 'west',
    x: -78,
    z: 34,
    colors: ['#fff32f', '#ff753b', '#fc62fe'],
    hint: '有封信没贴邮票，卡在河腰的那枚桥扣上，等一道闪电。',
    power: '闪电伴身，步行和冲刺速度提高 65%。',
  },
  {
    id: 'tide',
    name: '月光潮汐苹果',
    area: 'west',
    x: 27,
    z: -41,
    colors: ['#38bfff', '#2cf7ed', '#d6eaff'],
    hint: '船有下一站，石岸却有最后一步。月亮在那里等末班船。',
    condition: '夜间出现 · 按 T 切换时段',
    ready: (g) => g.roam.stories.night,
    power: '脚下涌起浪花，跳得更高，涉水不减速。',
  },
  {
    id: 'gold',
    name: '暴富金箔苹果',
    area: 'west',
    x: -27,
    z: 85,
    colors: ['#ffac12', '#fff695', '#ff7f28'],
    hint: '舞步渐轻，叫卖声也远了。水边还有谁在撒金子？',
    condition: '获得「全城爪印」成就',
    ready: (g) => g.data.awards.includes('collector'),
    power: '金币雨落下，普通捣蛋行动获得双倍分数。',
  },
  {
    id: 'ghost',
    name: '深海幽灵苹果',
    area: 'east',
    x: -30,
    z: -40,
    colors: ['#6fffd5', '#5475ff', '#b08aff'],
    hint: '鱼群隔着墙游过，最瘦的那条水巷却没有水。',
    power: '幽蓝鬼火抹去踪迹，关注度始终为零。',
  },
  {
    id: 'orbit',
    name: '超新星苹果',
    area: 'east',
    x: 26,
    z: 35,
    colors: ['#ffc753', '#fd4e94', '#9677ff'],
    hint: '船靠岸时，摩天楼在江上写下一串省略号。',
    condition: '从东方明珠滑翔，单次穿过全部三环',
    ready: (g) => g.data.awards.includes('hoops'),
    power: '环绕星轨放大冲击，扫尾范围扩至两倍。',
  },
  {
    id: 'leaf',
    name: '鎏金银杏苹果',
    area: 'jing',
    x: -28,
    z: 52,
    colors: ['#ffd02a', '#ff8128', '#fffa91'],
    hint: '公园有两面镜子。夕阳落下时，谁替它们描了金边？',
    power: '金叶随风旋转，连击可在 8 秒内续上。',
  },
  {
    id: 'moon',
    name: '猫爪月食苹果',
    area: 'jing',
    x: 18,
    z: -26,
    colors: ['#b599ff', '#fff5a9', '#ff83d7'],
    hint: '偏殿和围墙合起一本经书，猫把月牙夹在末页。',
    condition: '完成静安寺「双尾灯会」',
    ready: (g) => g.data.awards.includes('twinTails'),
    power: '月牙星屑跟着你，举爪没有冷却，拍照范围扩大。',
  },
  {
    id: 'soda',
    name: '泡泡汽水苹果',
    area: 'fair',
    x: -58,
    z: -31,
    colors: ['#32e5ff', '#ff98d8', '#c0ff84'],
    hint: '云朵转了一圈又一圈，看不见自己背后的汽水泡。',
    power: '踩着气泡漂浮，下降时自动减速。',
  },
  {
    id: 'comet',
    name: '烟火彗星苹果',
    area: 'fair',
    x: 46,
    z: -39,
    colors: ['#ff5943', '#ffe747', '#ff68be'],
    hint: '帆影缩成一粒米，湖岸画完大半圈，还有一颗烟花不肯熄。',
    condition: '本局集齐三枚星章后放一次烟花',
    ready: (g) => g.news.seen.has('sky3'),
    power: '翻滚自带烟火推进，速度和撞击范围大幅提升。',
  },
  {
    id: 'carp',
    name: '游龙锦鲤苹果',
    area: 'yu',
    x: 52,
    z: 8,
    colors: ['#ff633a', '#ffcc72', '#fff7d6'],
    hint: '穿过一轮圆月，听多孔的石头向白墙吐泡泡。',
    condition: '完成豫园「一夜鱼龙舞」',
    ready: (g) => g.data.awards.includes('carpNight'),
    power: '锦鲤绕身，每次举爪都会爆发一圈扫尾冲击。',
  },
  {
    id: 'eclipse',
    name: '万象星河苹果',
    area: 'yu',
    x: 48,
    z: 40,
    colors: ['#8267ff', '#58e5ff', '#ff62dc', '#ffdd62'],
    hint: '庙前的灯一盏接一盏，最后一盏把整条街点成了银河。',
    condition: '先收藏其余 14 枚超奇苹果',
    ready: (g) => g.data.stash.found.length >= 14,
    power: '星河降临，同时拥有彩虹加速、无限体力、二段跳和双倍得分。',
  },
]
export const slots = ['头饰', '面饰', '背饰'] as const
export const grades = ['日常', '稀有', '史诗', '传说'] as const
export const inks = ['#22836b', '#2570d3', '#8a49dc', '#c45313']
export const outfits = [
  ['bud', '发芽了', 0, 0, '头顶长出第一片新叶'],
  ['egg', '早餐煎蛋', 0, 0, '一颗不会掉的溏心蛋'],
  ['round', '圆圆眼镜', 1, 0, '认真观察人类'],
  ['nose', '红鼻子', 1, 0, '喜剧演员的职业素养'],
  ['pack', '春游书包', 2, 0, '里面装着半袋苹果'],
  ['bow', '巨大蝴蝶结', 2, 0, '今天的礼物是我'],
  ['duck', '鸭鸭骑手', 0, 1, '一只搭便车的小黄鸭'],
  ['chef', '小笼蒸霸', 0, 1, '戴着整笼包子出门'],
  ['star', '追星墨镜', 1, 1, '两颗星星遮住眼睛'],
  ['moustache', '退休探长', 1, 1, '两撇翘起的小胡子'],
  ['rocket', '双筒火箭', 2, 1, '尾焰忽长忽短'],
  ['ufo', '外星来客', 0, 2, '飞碟在耳朵上空盘旋'],
  ['visor', '赛博光镜', 1, 2, '霓虹镜片和流动的扫描线'],
  ['wings', '薄荷妖精', 2, 2, '发光的半透明双翼'],
  ['tank', '背锅大侠', 2, 2, '背着一口会冒泡的锅'],
  ['crown', '小熊猫万岁', 0, 3, '悬浮王冠与旋转宝石星环'],
  ['dragon', '赤金龙须', 1, 3, '会燃烧的龙眉与流金长须'],
  ['phoenix', '焰羽不死鸟', 2, 3, '六对火羽和一路飞散的星火'],
] as const
export type Outfit = (typeof outfits)[number]
export const price = 10000
export const duration = 35
export type Stash = {
  found: string[]
  owned: string[]
  wear: string[]
  tickets: number
  progress: number
}
export function restoreStash(source?: Partial<Stash>, best = 0): Stash {
  const count = (v: unknown) => (typeof v === 'number' && Number.isSafeInteger(v) && v > 0 ? v : 0)
  const owned = outfits
    .filter(([id]) => Array.isArray(source?.owned) && source.owned.includes(id))
    .map((o) => o[0])
  return {
    found: fruits
      .filter((a) => Array.isArray(source?.found) && source.found.includes(a.id))
      .map((a) => a.id),
    owned,
    wear: slots.map(
      (_, i) =>
        outfits.find(
          ([id, , slot]) => slot === i && source?.wear?.[i] === id && owned.includes(id),
        )?.[0] ?? '',
    ),
    tickets: source ? count(source.tickets) : Math.floor(count(best) / price),
    progress: count(source ? source.progress : best) % price,
  }
}
export function accrue(s: Stash, points: number) {
  const total = s.progress + points
  s.tickets += Math.floor(total / price)
  s.progress = total % price
}
// Weight each tier first, then choose uniformly among its remaining designs.
export function drawPool(s: Stash) {
  const bins = grades.map((_, i) =>
    outfits.filter(([id, , , tier]) => !s.owned.includes(id) && i === tier),
  )
  const weights = [60, 27, 10, 3].map((w, i) => (bins[i].length ? w : 0))
  const total = weights.reduce((a, b) => a + b, 0)
  return { bins, weights, total }
}
export function drawOutfit(s: Stash, random = Math.random) {
  if (!s.tickets) return
  const { bins, weights, total } = drawPool(s)
  if (!total) return
  let pick = random() * total
  const tier = weights.findIndex((w) => (pick -= w) < 0)
  const pool = bins[tier],
    result = pool[Math.floor(random() * pool.length)]
  s.owned.push(result[0])
  s.tickets--
  return result
}
