import { giftWalls } from './roam'
import type { Solid } from './layout'
export const garden = { halfWidth: 42, back: 45, gate: -43, spawn: 35 }
export const landmarks = [
  {
    x: -14,
    z: 18,
    name: '长颈鹿草原',
    short: '草原',
    button: 'Q',
    action: '举手合影',
    radius: 6.6,
    tint: '#ffbd34',
    headline: '小熊猫举起双手，长颈鹿弯腰入镜',
    copy: '游客本来只想拍张长颈鹿的照片。快门响时，画面下方多了一对高举的小爪子。',
  },
  {
    x: 15,
    z: 15,
    name: '火烈鸟湖',
    short: '湖畔',
    button: 'R',
    action: '翻滚入水',
    radius: 6.7,
    tint: '#ff7293',
    headline: '橘色毛球闯入浅滩，火烈鸟集体起飞',
    copy: '湖边游客听到扑通一声，接着一整片粉红色从水面升起。始作俑者正在甩干尾巴。',
  },
  {
    x: -15,
    z: -16,
    name: '熊猫竹林',
    short: '竹林',
    button: 'E',
    action: '敲响饭铃',
    radius: 5.4,
    tint: '#83dd56',
    headline: '谁敲了饭铃？大小熊猫提前开席',
    copy: '还没到饭点，竹林里已经排起了队。饲养员赶到时，敲铃的小家伙只留下了一串脚印。',
  },
] as const
export const pads = [
  [7, 26],
  [7, 3],
  [7, -20],
  [-27, 2],
] as const
export const groves = [
  [-9, 32],
  [10, 32],
  [-25, 32],
  [27, 29],
  [-32, 21],
  [-23, 11],
  [-12, 8],
  [28, 19],
  [31, 5],
  [-33, -6],
  [-24, -9],
  [-9, -8],
  [12, -8],
  [23, -7],
  [33, -16],
  [-26, -27],
  [-7, -28],
  [10, -30],
  [30, -32],
  [-32, -36],
  [35, 34],
] as const
export const stands = [
  [-24, 26],
  [26, 3],
  [14, -26],
  [-29, -19],
] as const
export const zooHomes = [
  [1, -39],
  [-25, 8],
  [26, -5],
  [-4, 29],
  [4, 30],
  [-10, 21],
  [-11, 15],
  [10, 18],
  [17, 23],
  [-3, 4],
  [4, -4],
  [8, -14],
  [-8, -15],
  [-15, -10],
  [-6, -29],
  [6, -32],
  [16, -23],
  [20, -9],
  [-26, 22],
  [23, 10],
]
export const walls: Solid[] = []
function add(x: number, y: number, z: number, w: number, h: number, d: number) {
  walls.push({ x, y, z, w, h, d })
}
add(0, -0.25, 0, 105, 0.5, 113)
for (const s of [-1, 1]) {
  add(s * 42, 3, 1, 0.65, 6, 89)
  add(s * 22.8, 3, -43, 38.4, 6, 0.65)
}
add(0, 3, 45, 85, 6, 0.65)
add(0, 2, -52, 86, 5, 0.64)
export const obstacles = walls.length
for (const [x, z] of groves) add(x, 2, z, 0.78, 4, 0.78)
for (const [x, z] of stands) add(x, 1.45, z, 4, 2.9, 2.5)
add(-15.8, 1, 16.6, 1.4, 2, 2)
add(-19, 1, 18.8, 1.2, 2, 1.5)
add(-16, 0.68, -17.6, 1.6, 1.36, 1.4)
add(-18, 0.66, -16, 1.4, 1.32, 1.5)
add(-14, 1.18, -16, 0.56, 2.36, 0.56)
add(20, 1.1, -18, 2.4, 2.2, 2.4)
for (const s of [-1, 1]) add(s * 7.45, 1.7, -41.8, 4.7, 3.4, 2.6)
walls.push(...giftWalls)
export const zooScenery = walls.slice(obstacles)
export const parkPond = (x: number, z: number) => ((x - 15) / 8.6) ** 2 + ((z - 15) / 6.7) ** 2 < 1
export const dist = (p: { x: number; z: number }, q: { x: number; z: number }) =>
  Math.hypot(p.x - q.x, p.z - q.z)
export const nearReport = (x: number, z: number) =>
  landmarks.findIndex((l) => dist({ x, z }, l) < l.radius)
export const atMainGate = (x: number, z: number) => Math.abs(x) < 3.6 && z <= -39.6
export const free = (x: number, z: number, open: boolean) =>
  open && Math.abs(x) < 3.63 && z < garden.gate - 1
export const region = (x: number, z: number) =>
  z < -34
    ? '正门广场'
    : z > 28
      ? '迎宾大道'
      : z > 6
        ? x < -6
          ? '长颈鹿草原'
          : x > 6
            ? '火烈鸟湖'
            : '花车大道'
        : z < -6
          ? x < -6
            ? '熊猫竹林'
            : x > 6
              ? '摩天轮乐园'
              : '棕榈大道'
          : '中央步道'
