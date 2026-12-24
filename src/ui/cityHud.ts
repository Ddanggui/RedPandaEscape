import type { Game } from '../game/game'
import { spots, bund, east, streets, buildings, traffic, carX, walkSignal } from '../game/city'
import './city.css'

export function cityGuide(g: Game) {
  return (
    '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes">' +
    spots
      .map(
        (s, i) =>
          '<div><b>' +
          (g.news.trends.has(i) ? '✓' : i + 1) +
          ' ' +
          s.name +
          '</b>　' +
          s.button +
          ' · ' +
          s.action +
          '</div>',
      )
      .join('') +
    '</div><p>任选两项登上热搜，再到北边外滩按 Q 举手。蓝色 M 是返程站，地铁可以往返。红绿灯指示过街时机。</p>'
  )
}
export function cityMap(c: CanvasRenderingContext2D, g: Game, large = false) {
  const size = c.canvas.width,
    u = size / (large ? 114 : 125),
    time = g.city!.time
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#b3d4ab'
  c.fillRect(0, 0, size, size)
  c.translate(size / 2, size / 2)
  if (!large) c.rotate(g.input.yaw)
  c.scale(u, u)
  const rect = (x: number, z: number, w: number, h: number, k: string) => {
    c.fillStyle = k
    c.fillRect(x - w / 2, z - h / 2, w, h)
  }
  rect(0, 0, 74, 94, '#ffe3ac')
  rect(0, -60, 170, 26, '#53c1dc')
  for (const b of buildings) rect(b.x, b.z, b.w, b.d, '#bf7152')
  streets.forEach((z, i) => {
    rect(0, z, 76, 8.6, '#747f94')
    for (let j = -3; j <= 3; j++) rect(0, z + j, 6, 0.53, '#fffbdd')
    rect(-6, z, 2.5, 5, walkSignal(time, i) ? '#0acd75' : '#ff382d')
  })
  for (const car of traffic) {
    const x = carX(time, car)
    if (Math.abs(x) < 37) rect(x, car.z, car.bus ? 6 : 3, 1.8, car.bus ? '#09ced9' : '#ffc22e')
  }
  const label = (x: number, z: number, txt: string, bg = '') => {
    c.save()
    c.translate(x, z)
    if (!large) c.rotate(-g.input.yaw)
    c.scale(1 / u, 1 / u)
    if (bg) {
      c.fillStyle = bg
      c.beginPath()
      c.arc(0, 0, large ? 16 : 12, 0, Math.PI * 2)
      c.fill()
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 ' + (large ? 19 : 17) + 'px Microsoft YaHei,sans-serif'
    c.fillStyle = bg ? 'white' : '#1a3836'
    c.fillText(txt, 0, 0)
    c.restore()
  }
  spots.forEach((s, i) => {
    label(
      s.x,
      s.z,
      g.news.trends.has(i) ? '✓' : String(i + 1),
      g.news.trends.has(i) ? '#0c7654' : '#b23329',
    )
    if (large) label(s.x + (i === 0 ? 0 : i === 1 ? -9 : 10), s.z + 5.8, s.name)
  })
  label(east.x, east.z, 'M', '#1564a8')
  label(bund.x, bund.z, '★', '#af381f')
  if (large) label(0, -52, '北 · 外滩观景台')
  c.translate(g.pos.x, g.pos.z)
  c.rotate(-g.facing)
  const r = large ? 3.3 : 6
  c.beginPath()
  c.moveTo(0, r)
  c.lineTo(-r * 0.78, -r * 0.78)
  c.lineTo(r * 0.78, -r * 0.78)
  c.closePath()
  c.strokeStyle = 'white'
  c.lineWidth = large ? 1.2 : 2.2
  c.stroke()
  c.fillStyle = '#ff6819'
  c.fill()
}
export function celebrate(g: Game, icon: string) {
  const host = document.getElementById('prize')!
  if (host.firstChild && (g.menu || !g.started)) host.replaceChildren()
  if (g.menu || g.city?.ride || !g.celebrations.length) return
  if (host.firstChild && !g.end) return
  const entry = g.celebrations.shift()!
  host.innerHTML =
    '<div class="medal"><i>' +
    icon +
    '</i><div><small>✦ ' +
    entry.type +
    ' ✦</small><strong>' +
    entry.label +
    '</strong></div></div>'
  const medal = host.firstElementChild!
  for (let i = 0; i < 54; i++) {
    const b = document.createElement('b')
    b.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;background:' +
      ['#ffe252', '#f85055', '#4ef5c1', '#53bfff', '#ff8b38', '#ff91d7'][i % 6] +
      ';animation-delay:' +
      Math.random() * 0.48 +
      's;--dx:' +
      (Math.random() - 0.5) * 34 +
      'vw;--turn:' +
      (Math.random() * 940 - 470) +
      'deg'
    host.appendChild(b)
  }
  medal.addEventListener('animationend', (e) => {
    if (e.target === medal && (e as AnimationEvent).animationName === 'prizePop') host.replaceChildren()
  })
}
