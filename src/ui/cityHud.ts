import { t } from './locale'
import {
  shops as yuShops,
  walls as yuWalls,
  lake,
  spans,
  basket,
  fish,
  court,
  shore,
} from '../game/yuyuan'
import {
  buildings as jingBlocks,
  autumn,
  tea,
  threshold,
  bellZ,
  boulevard,
  jingBounds,
  crossStreets,
  ponds,
} from '../game/jingan'
import { fairStops, paths, pond, fairBounds, lanterns, rail } from '../game/fair'
import { flying } from '../game/impacts'
import type { Game } from '../game/game'
import { spots, bund, streets, buildings, traffic, carX, walkSignal } from '../game/city'
import { pier, dock, tower, metro, skyline } from '../game/pudong'
import { activities, bridges } from '../game/roam'
import './city.css'

export function cityGuide(g: Game) {
  if (g.city?.yu) {
    const check = (id: string) => (g.news.seen.has('yu-' + id) ? '✓ ' : '')
    return (
      '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes"><b>' +
      check('tea') +
      '南翔送小笼</b>　按 E 取餐，沿金圈走。别翻滚！<br><b>' +
      check('toss') +
      '中心广场</b>　按 E 开局，光标进金框再按 E。<br><b>' +
      check('fish') +
      '园中寻鱼</b>　在三盏鱼灯旁按 X 扫尾点亮。<br><b>' +
      check('dance') +
      '鱼灯巡游</b>　集齐三件趣事，到九曲桥广场按 Q 举爪。</div>'
    )
  }
  if (g.city?.jing) {
    const mark = (id: string) => (g.news.seen.has('jing-' + id) ? '✓ ' : '')
    return (
      '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes"><b>' +
      mark('leaf') +
      '静安公园</b>　按 E 开始，跑到金圈接住七片落叶中的四片。<br><b>' +
      mark('nap') +
      '桂花茶铺</b>　在橘猫旁按 F 装睡两秒，醒来后它会跟着你。<br><b>' +
      mark('bell') +
      '风铃院</b>　按 E 看顺序，走近对应的铃按 X 扫尾。<br><b>' +
      mark('light') +
      '双尾灯会</b>　完成三件趣事，回山门前按 Q 举爪。</div>'
    )
  }
  if (g.city?.fair)
    return '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes"><b>云梢飞车</b>　穿过三道金环时分别按 Q 举爪。<br><b>旋风茶会</b>　连按跳跃，十秒转满六圈。<br><b>星灯巡游</b>　扫尾或翻滚点亮三颗星。<br><b>星愿钟楼</b>　按 E 迎来夜晚，放爪印烟花。星章越多，颜色越丰富。<br><b>合影</b>　到云朵摩天轮或风帆湾按 E，在快报收藏明信片。</div>'
  if (g.city?.east)
    return '<canvas id="bigMap" width="580" height="580"></canvas><div class="routes"><b>★ 东方明珠</b>　塔脚按 E 攀爬，空格加速。到上球体再跳，左右移动穿过金环。<br><b>M 陆家嘴站</b>　可前往静安寺、南京东路、人民广场和迪滋尼。<br><b>船 东昌路渡口</b>　乘东金线返回外滩。</div>'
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
    u =
      size /
      (large
        ? g.city?.yu
          ? 134
          : g.city?.jing
            ? 188
            : g.city?.fair
              ? 144
              : g.city?.east
                ? 114
                : 171
        : 102),
    time = g.city!.time
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#b3d4ab'
  c.fillRect(0, 0, size, size)
  c.translate(size / 2, size / 2)
  const rotation = large ? (g.city?.yu || g.city?.jing ? 0 : Math.PI / 2) : g.input.yaw
  c.rotate(rotation)
  c.scale(u, u)
  if (!large) c.translate(-g.pos.x, -g.pos.z)
  else if (g.city?.district === 'west') c.translate(29, -23)
  const rect = (x: number, z: number, w: number, h: number, k: string) => {
    c.fillStyle = k
    c.fillRect(x - w / 2, z - h / 2, w, h)
  }
  if (g.city?.yu) {
    rect(0, 0, 120, 104, '#fae4bb')
    rect(26, -37, 68, 29, '#a3c879')
    rect(44, -4, 30, 37, '#a3c879')
    rect(lake.x, lake.z, lake.w, lake.d, '#44bdbd')
    for (const b of spans) rect(b.x, b.z, b.w, b.d, '#fff3d7')
    for (const b of yuWalls) rect(b.x, b.z, b.w, b.d, '#5d6658')

    for (const [, x, z, w, d] of yuShops) rect(x, z, w, d, '#ba6541')
    rect(6, 3, 13, 9, '#ad4229')
  } else if (g.city?.jing) {
    rect(0, 0, jingBounds.x * 2, jingBounds.z * 2, '#f5dfb3')
    rect(0, 36, 55, 43, '#c4d67d')
    rect(0, 26, 9, 25, '#ffebbf')
    rect(0, 21, 48, 7, '#ffebbf')
    for (const x of crossStreets) rect(x, 0, 7.3, 136, '#6a7585')
    for (const z of [-43, 10, 62]) rect(0, z, 172, z === 62 ? 10 : 8, '#6a7585')
    for (const v of ponds) rect(v.x, v.z, v.w, v.d, '#358fbb')
    for (let i = -3; i <= 3; i++) rect(0, 10 + i, 5, 0.55, '#fffde1')
    for (const v of jingBlocks) rect(v.x, v.z, v.w, v.d, '#b9603b')
    for (const [i, v] of boulevard.entries()) {
      const x = carX(time, v)
      if (Math.abs(x) < jingBounds.x && !flying(g.scene, i))
        rect(x, v.z, v.bus ? 6 : 3.6, 1.8, '#f9af43')
    }
  } else if (!g.city?.fair) {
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
      for (const [i, car] of traffic.entries()) {
        if (flying(g.scene, i)) continue
        const x = carX(time, car)
        if (x > -54 && x < 37) rect(x, car.z, car.bus ? 6 : 3, 1.8, car.bus ? '#09ced9' : '#ffc22e')
      }
    }
  }
  const label = (x: number, z: number, txt: string, bg = '') => {
    c.save()
    c.translate(x, z)
    c.rotate(-rotation)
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
      c.strokeText(t(txt), 0, 0, 130)
    }
    c.fillText(t(txt), 0, 0, 130)
    c.restore()
  }
  if (g.city?.yu) {
    for (const [[x, z], k, id] of [
      [basket, '笼', 'tea'],
      [court, '壶', 'toss'],
      [shore, '舞', 'dance'],
    ] as const) {
      const done = g.news.seen.has('yu-' + id)
      label(x, z, done ? '✓' : k, done ? '#118665' : '#b74527')
    }
    fish.forEach(([x, z], i) => label(x, z, g.city!.bazaar.lit.has(i) ? '✓' : '鱼', '#167d6c'))
    label(-49, -30, 'M', '#175292')
    if (large) {
      label(-46, -22, '豫园站')
      label(-30, 10, '南翔')
      label(-12, 46, '中心广场')
      label(39, 26, '城隍庙')
      label(13, -42, '三穗堂')
      label(43, -19, '玉华堂')
      label(6, 3, '湖心亭')
      label(-12, -6, '九曲桥')
      label(38, 46, '方浜中路')
    }
  } else if (g.city?.jing) {
    for (const [loc, key, title, id] of [
      [autumn, '叶', '静安公园', 'leaf'],
      [tea, '猫', '桂花茶铺', 'nap'],
      [{ x: 0, z: bellZ }, '铃', '风铃院', 'bell'],
      [threshold, '灯', '山门', 'light'],
      [{ x: 0, z: 35.3 }, 'M', '静安寺站', 'metro'],
    ] as const) {
      const done = g.news.seen.has('jing-' + id)
      label(loc.x, loc.z, done ? '✓' : key, done ? '#117657' : key === 'M' ? '#175292' : '#b74527')
      if (large) {
        if (key === '灯' || key === '铃') label(loc.x + 14, loc.z, title)
        else label(loc.x, loc.z + 9, title)
      }
    }
    if (large) {
      label(-20, 10, '南京西路')
      label(-52, -29, '百乐门')
      label(37, -19, '久光')
      label(70, 30.5, '安义夜巷')
      label(-35, 36, '华山路')
      label(51, -34, '常德路')
      label(0, -43, '愚园路')
      label(18, 62, '延安高架')
    }
  } else if (g.city?.fair) {
    rect(0, 0, fairBounds.x * 2, fairBounds.z * 2, '#8ecb86')
    paths.forEach(([x, z, w, d]) => rect(x, z, w, d, '#ffe2a7'))
    c.fillStyle = '#52bcd2'
    c.beginPath()
    c.arc(pond.x, pond.z, pond.r, 0, Math.PI * 2)
    c.fill()
    rect(-48, -19, 18, 6, '#db6a5f')
    rect(0, -26, 20, 15, '#e67a6b')
    c.beginPath()
    for (const a of rail.getPoints(80)) c.lineTo(a.x, a.z)
    c.lineWidth = 1.5
    c.strokeStyle = '#cb5062'
    c.stroke()
    fairStops.forEach((s, i) => {
      label(s.x, s.z, ['车', '杯', '塔', 'M', '轮', '帆'][i], i === 3 ? '#983e54' : '#1b547e')
      if (large) label(s.x + 7, s.z, s.name)
    })
    lanterns.forEach(([x, z], i) => label(x, z, g.city!.festival.lit.has(i) ? '✓' : '★', '#c27b16'))
  } else {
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
      label(13, 52, 'M', '#1564a8')
      if (large) label(21, 52, '人民广场站')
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
  }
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
  const focusing =
    g.collection.flash > 0 ||
    (g.city?.yu && (g.city.bazaar.parade > 0 || g.city.bazaar.playing || g.city.bazaar.delivery > 0)) ||
    (g.city?.jing &&
      (g.city.autumn.posing || g.city.autumn.order.length > 0 || g.city.autumn.leafTime > 0))
  if (host.firstChild && (g.menu || !g.started || focusing)) host.replaceChildren()
  if (
    g.menu ||
    g.city?.ride ||
    focusing ||
    (g.city?.fair && g.city.festival.fireworks) ||
    !g.celebrations.length
  )
    return
  if (host.firstChild) return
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
