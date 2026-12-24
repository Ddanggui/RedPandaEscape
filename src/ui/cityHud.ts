import type { Game } from '../game/game'
import { spots, bund, streets, buildings, traffic, carX, walkSignal } from '../game/city'
import { pier, dock, tower, metro, skyline } from '../game/pudong'
import { activities, bridges } from '../game/roam'
import './city.css'

export function cityGuide(g: Game) {
  if (g.city?.east)
    return '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes"><b>★ 东方明珠</b>　塔脚按 E 攀爬，空格加速。到上球体再跳，左右移动穿过金环。<br><b>M 陆家嘴站</b>　2号线到南京东路。<br><b>船 东昌路渡口</b>　乘东金线返回外滩。</div>'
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
    '</div><p>任选两项后在外滩按 Q 拍头版。金陵东路渡口可乘船到东昌路，2号线也可往返两岸。</p>'
  )
}
export function cityMap(c: CanvasRenderingContext2D, g: Game, large = false) {
  const size = c.canvas.width,
    u = size / (large ? (g.city?.east ? 114 : 171) : 102),
    time = g.city!.time
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#b3d4ab'
  c.fillRect(0, 0, size, size)
  c.translate(size / 2, size / 2)
  c.rotate(large ? Math.PI / 2 : g.input.yaw)
  c.scale(u, u)
  if (!large) c.translate(-g.pos.x, -g.pos.z)
  else if (!g.city?.east) c.translate(29, -23)
  const rect = (x: number, z: number, w: number, h: number, k: string) => {
    c.fillStyle = k
    c.fillRect(x - w / 2, z - h / 2, w, h)
  }
  rect(0, 0, 74, 94, '#ffe3ac')
  if (g.city?.east) {
    rect(0, 56, 166, 26, '#53c1dc')
    rect(0, 12, 9, 60, '#fff6db')
    for (const b of skyline) rect(b.x, b.z, b.w, b.d, '#6196ad')
  } else {
    rect(-30, 23.5, 133, 141, '#ffe3ac')
    rect(-9, 70, 92, 47, '#a2cb70')
    rect(16, 70, 19, 14, '#53c1dc')
    rect(-64, 23.5, 16, 141, '#53c1dc')
    for (const z of bridges) rect(-64, z, 17, 7.6, '#858582')
    rect(-30, -60, 170, 26, '#53c1dc')
    for (const b of buildings) rect(b.x, b.z, b.w, b.d, '#bf7152')
    streets.forEach((z, i) => {
      rect(-9, z, 93, 8.6, '#747f94')
      for (let j = -3; j <= 3; j++) rect(0, z + j, 6, 0.53, '#fffbdd')
      rect(-6, z, 2.5, 5, walkSignal(time, i) ? '#0acd75' : '#ff382d')
    })
    for (const car of traffic) {
      const x = carX(time, car)
      if (x > -54 && x < 37) rect(x, car.z, car.bus ? 6 : 3, 1.8, car.bus ? '#09ced9' : '#ffc22e')
    }
  }
  const label = (x: number, z: number, txt: string, bg = '') => {
    c.save()
    c.translate(x, z)
    c.rotate(large ? -Math.PI / 2 : -g.input.yaw)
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
    if (large && !bg) {
      c.strokeStyle = '#fff3d9'
      c.lineWidth = 4
      c.lineJoin = 'round'
      c.strokeText(txt, 0, 0)
    }
    c.fillText(txt, 0, 0)
    c.restore()
  }
  if (g.city?.east) {
    for (const [s, k] of [
      [tower, '★'],
      [dock, '船'],
      [metro, 'M'],
    ] as const) {
      label(s.x, s.z, k, k === '★' ? '#cf2455' : '#1564a8')
      if (large) label(s.x + 6.6, s.z, s.short)
    }
    if (large) label(-23, 48, '黄浦江')
  } else {
    spots.forEach((s, i) => {
      label(
        s.x,
        s.z,
        g.news.trends.has(i) ? '✓' : String(i + 1),
        g.news.trends.has(i) ? '#0c7654' : '#b23329',
      )
      if (large) label(s.x + (i === 1 ? -24 : i === 2 ? 17 : 9), s.z, s.name)
    })
    label(pier.x, pier.z, '船', '#1564a8')
    label(bund.x, bund.z, '★', '#af381f')
    if (large) label(26, -32, '外滩 · 金陵东路渡口')
  }
  for (const [id, x, z] of activities) {
    if (id === 'gift' || (id === 'green' || id === 'aquarium') !== g.city?.east) continue
    const text = (
      {
        green: '泉',
        aquarium: '鱼',
        mart: '饮',
        bakery: '酥',
        flowers: '花',
        park: '舞',
        creek: '桥',
        post: '邮',
      } as Record<string, string>
    )[id]
    label(x, z, text, g.news.seen.has('visit-' + id) ? '#1a815e' : '#ae502e')
  }
  if (large && !g.city?.east) {
    label(-23, 79, '人民公园')
    label(-67, 5, '苏州河')
    label(-75, -32, '外白渡桥')
    label(-92, 23, '邮政博物馆')
  }
  if (large) label(g.city?.east ? -49 : -104, g.city?.east ? 47 : 96, '↑北')
  const ring = g.roam.stories.nextRing
  if (ring && !g.city?.east) label(ring[0], ring[1], '跑', '#bd5542')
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
