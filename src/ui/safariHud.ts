import { t } from './locale'
import { stations } from '../game/metro'
import type { Game } from '../game/game'
import { landmarks, dist, pads, region } from '../game/safari'
import { tower, pier, dock, peak } from '../game/pudong'
import { nextCity } from '../game/city'
import './safari.css'
export const pressUI = `<button id="press" title="园区快报 (N)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="19"><path d="M4 3h16v18H4zM7 8h10M7 12h5v5H7zM14 12h3m-3 4h3"/></svg>快报 <kbd>N</kbd><i></i></button>
<button id="dispatch" hidden><b></b><span></span></button><div id="pointer" hidden><b>➤</b><span></span></div>`
const $ = (s: string) => document.getElementById(s)!
export function paper(g: Game) {
  const stories = g.menu === 'special' && g.news.special ? [g.news.special] : g.news.stories
  return `<div class="imprint">${g.city ? '上海同城　/　♥ ' + g.news.likes + ' 赞' : '上海野生动物园　/　园内特刊'}　/　第 ${String(g.news.stories.length).padStart(2, '0')} 期</div>
 ${stories.length ? stories.map((a, i) => `<article class="${i === 0 ? 'lead' : ''}"><div><em>${a.tag}</em> <time>${a.time}</time></div><h2>${a.title}</h2>${a.photo ? '<img alt="现场抓拍" src="' + a.photo + '">' : ''}<p>${a.copy}</p>${a.likes ? '<div class="social"><b>♥ ' + a.likes + '</b>热评　' + a.reply + '</div>' : ''}</article>`).join('') : '<p>园内一切正常，记者正在等待第一条线索。</p><p>试试对游客举手，或者滚向一排路锥。</p>'}`
}
export function directory(g: Game) {
  return (
    '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes">' +
    landmarks
      .map(
        (l, i) =>
          '<div><b>' +
          (g.news.featured.has(i) ? '✓ ' : i + 1 + ' ') +
          l.name +
          '</b>　' +
          l.button +
          ' · ' +
          l.action +
          '</div>',
      )
      .join('') +
    '</div><p>地图上方为北。红点是园方人员，青色圆点是弹跳垫。完成两条头条后到北门互动。</p>'
  )
}
export function drawGardenMap(c: CanvasRenderingContext2D, g: Game, large = false) {
  const size = c.canvas.width,
    u = size / (large ? 108 : 124)
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#75b869'
  c.fillRect(0, 0, size, size)
  c.translate(size / 2, size / 2)
  if (!large) c.rotate(g.input.yaw)
  c.scale(u, u)
  c.fillStyle = '#bada69'
  c.fillRect(-42, -43, 84, 88)
  c.fillStyle = '#fff0bf'
  for (const [x, z, w, h] of [
    [-4, -49, 8, 94],
    [-27, 0, 52, 4],
    [-27, -29, 4, 32],
    [23, -29, 4, 55],
    [-27, -29, 52, 4],
    [-24, 25, 49, 4],
    [-24, 1, 4, 27],
    [-15, -18, 38, 4],
  ])
    c.fillRect(x, z, w, h)
  c.strokeStyle = '#825136'
  c.lineWidth = 1.3
  c.strokeRect(-42, -43, 84, 88)
  const dot = (x: number, z: number, r: number, col: string) => {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, z, r, 0, Math.PI * 2)
    c.fill()
  }
  dot(15, 15, 8.5, '#4ac5d2')
  dot(-15, -16, 8.2, '#398459')
  dot(-14, 18, 8.2, '#ebbc51')
  for (const [x, z] of pads) dot(x, z, 1.55, '#139b95')
  for (const n of g.npcs) if (n.keeper) dot(n.pos.x, n.pos.z, large ? 1.4 : 2.45, '#e53d26')
  const caption = (x: number, z: number, txt: string, color: string) => {
    c.save()
    c.translate(x, z)
    if (!large) c.rotate(-g.input.yaw)
    c.scale(1 / u, 1 / u)
    c.font = '900 ' + (large ? 20 : 22) + 'px Microsoft YaHei,sans-serif'
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(t(txt), 0, 0, 130)
    c.restore()
  }
  for (const [i, l] of landmarks.entries()) {
    dot(l.x, l.z, large ? 3.3 : 5.9, g.news.featured.has(i) ? '#126552' : '#9c3d1d')
    caption(l.x, l.z, g.news.featured.has(i) ? '✓' : String(i + 1), '#fff')
    if (large) caption(l.x, l.z - 6.5, l.name, '#243f2b')
  }
  c.fillStyle = g.news.ready ? '#1b8b59' : '#bd3521'
  c.fillRect(-8, -45, 16, 5)
  caption(0, -49, large ? '北 · 上海野生动物园正门' : '门', '#19392d')
  dot(17, 31, large ? 3 : 5.4, '#ad452c')
  caption(17, 31, '礼', '#fff')
  if (large) caption(22, 25, '纪念品店', '#253f2a')
  if (large) {
    caption(21, -18, '摩天轮', '#243f2b')
    caption(0, 41, '迎宾大道', '#253f2a')
  }
  c.translate(g.pos.x, g.pos.z)
  c.rotate(-g.facing)
  const r = large ? 3 : 6
  c.beginPath()
  c.moveTo(0, r)
  c.lineTo(-r * 0.79, -r * 0.74)
  c.lineTo(r * 0.79, -r * 0.74)
  c.closePath()
  c.strokeStyle = '#fff'
  c.lineWidth = large ? 1.2 : 2.3
  c.stroke()
  c.fillStyle = '#ff6200'
  c.fill()
}
export function bulletin(g: Game) {
  const news = g.news,
    latest = news.latest,
    show = news.live > 0 && !!latest
  const push = (el: Element, str: string) => {
    if (el.textContent !== t(str)) el.textContent = str
  }
  $('dispatch').hidden = !show
  if (show) {
    push($('dispatch').children[0], latest.tag)
    push($('dispatch').children[1], latest.title)
  }
  push($('press').lastElementChild!, news.stories.length ? String(news.stories.length) : '')
  $('pointer').hidden = g.indoor || !!g.city?.busy || !!g.city?.pearl.flying
  document.body.classList.toggle('underground', !!g.city?.ride && !g.city.ferry)
  document.body.classList.toggle('sailing', !!g.city?.ferry)
  const pressTitle = g.city ? '上海快报 (N)' : '园区快报 (N)'
  if ($('press').title !== t(pressTitle)) $('press').title = pressTitle
  document.body.classList.toggle('outdoor', !g.indoor)
  document.body.classList.toggle('onair', show)
  push(
    $('mapbox').lastElementChild!,
    g.city || g.roam.active ? g.roam.location : g.outside ? region(g.pos.x, g.pos.z) : '小熊猫馆',
  )
  if (g.indoor) return
  const target = g.city
    ? g.city.east
      ? g.city.pearl.finished
        ? dock
        : tower
      : g.city.won
        ? pier
        : nextCity(g.pos, news.trends)
    : news.ready
      ? { x: 0, z: -44, short: '正门' }
      : news.next(g.pos)
  const dx = target.x - g.pos.x,
    dz = target.z - g.pos.z
  const d = Math.round(dist(target, g.pos))
  const a = Math.atan2(dz, dx) + g.input.yaw
  ;($('pointer').firstElementChild as HTMLElement).style.transform = 'rotate(' + a + 'rad)'
  push($('pointer').lastElementChild!, target.short + ' ' + d + ' m')
  if (g.city) {
    const { pearl, ride, ferry, returning, east } = g.city
    if (ride) {
      push($('goal'), ferry ? '东金线 · 黄浦江' : '上海地铁')
      push(
        $('task'),
        ferry
          ? returning
            ? '东昌路 → 金陵东路'
            : '金陵东路 → 东昌路'
          : stations[g.city.origin].name + ' → ' + stations[g.city.destination].name,
      )
      return
    }
    if (east) {
      push(
        $('goal'),
        pearl.flying
          ? '滑翔穿环 ' + pearl.hits + ' / 3'
          : pearl.height === peak
            ? '跳下观景台'
            : pearl.height
              ? '正在攀登 ' + Math.round((100 * pearl.height) / peak) + '%'
              : pearl.finished
                ? '陆家嘴 · 自由探索'
                : '攀登东方明珠',
      )
      push(
        $('task'),
        pearl.flying
          ? '左右调整方向'
          : pearl.height === peak
            ? '跳跃 · 滑翔回滨江'
            : pearl.height
              ? '跳跃 · 蹬塔加速'
              : pearl.finished
                ? '再爬一次或乘船返程'
                : '到塔前金圈互动',
      )
      return
    }
    const done = news.trends.size
    push(
      $('goal'),
      g.city.won ? '自由探索 · 去坐轮渡' : done >= 2 ? '去外滩拍头版照' : '上海热搜  ' + done + ' / 2',
    )
    push(
      $('task'),
      (done >= 2 ? (g.city.won ? '金陵东路渡口上船' : '到江边举手') : '任选两项 · 点此看地图') +
        '  ♥ ' +
        news.likes,
    )
    return
  }
  push(
    $('goal'),
    g.open
      ? '穿过上海野生动物园大门'
      : news.ready
        ? '逃出上海野生动物园'
        : '制造动物头条  ' + news.featured.size + ' / 2',
  )
  push(
    $('task'),
    g.open ? '向北冲出闸门' : news.ready ? '门卫已离开 · 到正门开闸' : '任选两区 · 点这里看地图',
  )
}
