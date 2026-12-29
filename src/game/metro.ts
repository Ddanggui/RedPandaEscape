import { spots } from './city'
import { metro } from './pudong'
export const stations = [
  { name: '人民广场', lines: '2', area: 'west', x: 13, z: 52, r: 3.6, detail: '人民公园 · 广场舞' },
  {
    name: '南京东路',
    lines: '2 / 10',
    area: 'west',
    x: spots[2].x,
    z: spots[2].z,
    r: spots[2].r,
    detail: '步行街 · 外滩',
  },
  {
    name: '陆家嘴',
    lines: '2 / 14',
    area: 'east',
    x: metro.x,
    z: metro.z,
    r: metro.r,
    detail: '东方明珠 · 水族馆',
  },
  { name: '迪滋尼', lines: '11', area: 'fair', x: 0, z: 35, r: 4.2, detail: '星愿钟楼 · 云梢飞车' },
  { name: '静安寺', lines: '2 / 14', area: 'jing', x: 0, z: 35.3, r: 5, detail: '金顶 · 银杏 · 茶铺猫' },
  { name: '豫园', lines: '10 / 14', area: 'yu', x: -49, z: -30, r: 4, detail: '九曲桥 · 城隍庙 · 鱼灯' },
] as const
export function arrivalLine(from: number, to: number) {
  if (to === 3) return 11
  if (to === 5 || from === 5) {
    const other = to === 5 ? from : to
    if (other === 2 || other === 4) return 14
    if (to === 5 || other === 1) return 10
  }
  return 2
}
export function route(from: number, to: number) {
  if (from === 5 || to === 5) {
    const other = from === 5 ? to : from
    if (other === 1) return '10 号线直达'
    if (other === 2 || other === 4) return '14 号线直达'
    if (other === 3) return from === 5 ? '10 → 交通大学换 11' : '11 → 交通大学换 10'
    return from === 5 ? '10 → 南京东路换 2' : '2 → 南京东路换 10'
  }
  return from === 3
    ? '11 → 罗山路换 16 → 龙阳路换 2'
    : to === 3
      ? '2 → 龙阳路换 16 → 罗山路换 11'
      : '2 号线直达'
}
