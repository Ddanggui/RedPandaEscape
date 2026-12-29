import { restoreStash, type Stash } from './catalog'
export const cfg = {
  dt: 1 / 60,
  walk: 4.3,
  sprint: 7.5,
  jump: 8.1,
  gravity: 22,
  spawn: [0, 7.07] as const,
  gateZ: -12,
  keeper: [-7, -6] as const,
  tree: [-10, 2] as const,
  pond: [7.3, 1.4] as const,
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const angle = (a: number, b: number, s: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * s
export function random(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const wet = (x: number, z: number) =>
  ((x - cfg.pond[0]) / 3.6) ** 2 + ((z - cfg.pond[1]) / 2.55) ** 2 < 1
export const stars = (n: number) => Math.min(5, Math.ceil(n / 20))
export function exitAt(x: number, z: number, open: boolean) {
  if (z < -12.9 && Math.abs(x) < 2.35 && open) return '钥匙开门'
  if (x < -13.9 && Math.abs(z - 2) < 2.6) return '树顶飞跃'
  if (z < -13 && x > 6 && x < 10) return '翻越围栏'
  if (Math.abs(x) > 13.9 || Math.abs(z) > 13.25) return x < -13.9 ? '树顶飞跃' : '翻越围栏'
  return ''
}
export const awards = {
  goldenPaws: '接住秋天',
  windReader: '风铃小耳朵',
  catnap: '午睡搭子',
  teaRunner: '趁热吃',
  pitchPot: '百步穿壶',
  fishLight: '借尾生风',
  carpNight: '一夜鱼龙舞',
  twinTails: '双尾灯会',
  constellation: '集星旅行家',
  spark: '把爪印留给夜空',
  neighbor: '上海好邻居',
  gift: '双倍熊猫',
  walker: '上海街溜子',
  collector: '全城爪印',
  first: '初次捣蛋',
  photo: '上海顶流',
  food: '苹果自由',
  roll: '毛球保龄球',
  tree: '树上邻居',
  water: '落汤熊猫',
  key: '钥匙到手',
  escape: '越狱高手',
  fake: '演技派',
  combo: '连环事故',
  reporter: '头条常客',
  all: '全园特派员',
  free: '冲出上海野生动物园',
  metro: '地铁小乘客',
  dumpling: '小笼包起飞',
  cityStar: '魔都红熊',
  cover: '外滩封面王',
  bounce: '弹力车顶',
  snack: '空中开饭',
  boat: '浦江小船长',
  gull: '海鸥合影',
  pearl: '明珠攀登者',
  hoops: '三环全中',
  pilot: '飞越陆家嘴',
}
export type Award = keyof typeof awards
export const hints: Record<Award, string> = {
  goldenPaws: '静安公园接住四片银杏叶',
  windReader: '在内院按亮灯顺序扫过三盏风铃',
  catnap: '在静安茶铺橘猫旁按 F 装睡两秒',
  teaRunner: '把南翔小笼送过九曲桥',
  pitchPot: '在豫园投壶五箭中三箭',
  fishLight: '用尾巴点亮园中三盏鱼灯',
  carpNight: '完成三项趣事后在九曲桥广场按 Q',
  twinTails: '集齐三件静安趣事后，在山门前按 Q 举爪',
  constellation: '飞车三环举爪、茶杯六圈、点亮三盏星灯',
  spark: '在迪滋尼星愿钟楼放烟花',
  neighbor: '同一局完成四件街坊委托',
  gift: '在纪念品店戴上熊猫帽',
  walker: '在三个漫游点互动',
  collector: '同一轮收集九枚漫游印章',
  first: '撞动一件道具',
  photo: '让三人同时拍照',
  food: '吃掉三个苹果',
  roll: '一次翻滚撞动三件物品',
  tree: '爬上大树',
  water: '跳进浅水池',
  key: '拿到金钥匙',
  escape: '溜出小熊猫馆',
  reporter: '制造两条动物头条',
  all: '在同一轮集齐三条动物头条',
  free: '穿过野生动物园正门',
  metro: '乘坐一次地铁',
  dumpling: '扫尾掀飞一笼小笼包',
  cityStar: '集齐三条上海热搜',
  cover: '拍下外滩头版照',
  bounce: '在车顶弹起一次',
  snack: '掀飞小笼包后立刻在摊位前跳起',
  boat: '乘东金线到东昌路渡口',
  gull: '在轮渡甲板上举手',
  pearl: '爬上东方明珠上球体',
  hoops: '一次滑翔穿过三个金环',
  pilot: '从东方明珠滑翔至滨江',
  fake: '装死骗过饲养员',
  combo: '连续捣蛋五次',
}
export type Save = {
  stash: Stash
  best: number
  awards: Award[]
  routes: string[]
  sound: boolean
  musicVolume: number
  effectVolume: number
}
const defaults = { musicVolume: 32, effectVolume: 72 }
const slot = 'panda.park.v1'
export function read(): Save {
  try {
    const s = JSON.parse(localStorage.getItem(slot) || 'null')
    if (s && Array.isArray(s.routes) && Array.isArray(s.awards)) {
      for (const key of ['musicVolume', 'effectVolume'] as const)
        s[key] = Number.isFinite(s[key]) ? clamp(s[key], 0, 100) : defaults[key]
      s.sound = s.sound !== false
      s.stash = restoreStash(s.stash, s.best)
      return s
    }
  } catch {
    /* private mode */
  }
  return { stash: restoreStash(), best: 0, awards: [], routes: [], sound: true, ...defaults }
}
export function save(s: Save) {
  try {
    localStorage.setItem(slot, JSON.stringify(s))
  } catch {
    /* session only */
  }
}
