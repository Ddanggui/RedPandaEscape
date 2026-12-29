import { solid, shops, extraWest, creekWater } from './roam'
import type { Solid } from './layout'
import { clamp } from './rules'
export const streets = [24, -6, -30]
export const cityStart = 40
export const rideDuration = 5.2
export const spots = [
  {
    x: 0,
    z: 32,
    r: 4,
    short: '街拍',
    name: '步行街',
    button: 'Q',
    action: '举手抢镜',
    title: '行人集体举起手机，小熊猫举起了爪',
    copy: '本来在拍街景的游客纷纷掉转镜头。唯一没带手机的那位，成了今天的主角。',
    reply: '左边那只爪子，是在跟我打招呼吧？',
    likes: 680,
  },
  {
    x: -9,
    z: 11,
    r: 4,
    short: '小笼',
    name: '弄堂点心铺',
    button: 'X',
    action: '扫尾掀小笼',
    title: '一尾巴扫出限定款“飞天小笼”',
    copy: '店主数了三遍，笼屉里的包子少了一圈。抬头一看，都在天上。',
    reply: '师傅，我那一笼麻烦打包降落。',
    likes: 880,
  },
  {
    x: 9,
    z: 13,
    r: 3.8,
    short: '地铁',
    name: '南京东路站',
    button: 'E',
    action: '进站选目的地',
    title: '地铁来了位毛茸茸的乘客',
    copy: '站务员一路护送。车门关闭时，最后进车厢的是一条蓬松的条纹尾巴。',
    reply: '它坐了爱心专座，我觉得很合适。',
    likes: 1080,
  },
] as const
export const bund = { x: 0, z: -43, r: 4.1, short: '外滩' }
export const near = (p: { x: number; z: number }, s: { x: number; z: number; r: number }) =>
  Math.hypot(p.x - s.x, p.z - s.z) < s.r
export const buildings: Solid[] = []
export const trees: number[][] = []
export const obstacles: Solid[] = []
function obstacle(x: number, z: number, w: number, h: number, d: number) {
  obstacles.push({ x, y: h / 2, z, w, h, d })
}
for (const side of [-1, 1]) {
  for (const [z, d] of [
    [37, 12],
    [9, 16],
    [-18, 11],
  ]) {
    for (const x of [21, 39])
      buildings.push({ x: side * x, z, y: 0, w: 13, h: (x === 21 ? 12 : 20) + (z === 9 ? 5 : 0), d })
  }
  for (const z of [42, 31, 17, 2, -13, -23, -37, -44]) {
    const x = side * (z <= -37 ? 17 : 6.7)
    trees.push([x, z])
    obstacle(x, z, 0.85, 4, 0.85)
  }
}
for (const s of [spots[2]]) obstacle(s.x, s.z - 2.35, 4.65, 3.75, 2.7)
obstacle(13, 49.65, 4.65, 3.75, 2.7)
obstacle(-9, 8.65, 3.6, 2.65, 1.5)
export const cityScenery = [
  ...extraWest,
  ...buildings
    .filter((b) => !shops.some((s) => b.x === s.side * 21 && b.z === s.z))
    .map((b) => ({ ...b, y: b.h / 2 })),
  ...obstacles,
]
export const cityWalls: Solid[] = [
  ...cityScenery,
  { x: -30, y: -0.25, z: 24, w: 147, h: 0.5, d: 150 },
  solid(-30, -47, 140, 0.45, 11),
  solid(-30, 94, 140, 0.45, 11),
  solid(-96, 24, 0.45, 143, 11),
  solid(37, 24, 0.45, 143, 11),
]
export const crossings = streets.flatMap((z) => [
  [-2.5, z + 5.3],
  [2.5, z - 5.3],
])
export const pedestrians = [
  [-3, 31],
  [3, 33],
  [-2, 34],
  [4, 30],
  [-9, 35],
  [10, 37],
  [4, 15],
  [-4, 12],
  [11, 5],
  [-10, 3],
  [2, 1],
  [-6, -11],
  [5, -15],
  [10, -20],
  [-9, -22],
  [3, -24],
  [-5, -38],
  [5, -41],
  [-11, -43],
  [13, -37],
  [-52, 3],
  [-52, 54],
  [-74, -22],
  [-81, 32],
  [6, 62],
  [-5, 60],
  [13, 78],
  [-23, 67],
  [-33, 80],
  [28.8, 5],
  [-28.8, -16],
  ...crossings,
]
export const pedestrianBlocked = (x: number, z: number) =>
  x < -95 ||
  x > 36 ||
  z < -46 ||
  z > 93 ||
  creekWater(x, z) ||
  streets.some((r) => Math.abs(z - r) < 4.6) ||
  cityScenery.some((b) => Math.abs(x - b.x) < b.w / 2 + 0.35 && Math.abs(z - b.z) < b.d / 2 + 0.35)
export const traffic = streets.flatMap((road, i) =>
  [-1, 1].flatMap((dir) =>
    Array.from({ length: 5 }, (_, j) => ({
      road: i,
      dir,
      z: road + dir * 1.95,
      slot: j,
      bus: j === i + 1 && dir === 1,
    })),
  ),
)
// In one cycle every driver advances exactly one car spacing. Both stop lines stay clear.
const phase = (time: number, road: number) => time + road * 2.4 + 1.2
export const walkSignal = (time: number, road: number) => phase(time, road) % 7 >= 3
export function carX(time: number, car: (typeof traffic)[number] & { slots?: number }) {
  const t = phase(time, car.road)
  const progress = 24 * (Math.floor(t / 7) + clamp((t % 7) / 3))
  const length = 24 * (car.slots ?? 5)
  return (((car.slot * 24 + progress + length / 2 - 8) % length) - length / 2) * car.dir
}
export function nextCity(p: { x: number; z: number }, done: Set<number>) {
  if (done.size >= 2) return bund
  const todo = spots.filter((_, i) => !done.has(i))
  const d = (s: (typeof spots)[number]) => Math.hypot(s.x - p.x, s.z - p.z)
  return todo.sort((a, b) => d(a) - d(b))[0]
}
