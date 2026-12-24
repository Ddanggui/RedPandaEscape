import { destinations, activities } from '../game/roam'
import type { Game } from '../game/game'
import './world.css'
export const worldButton =
  '<button id="world" title="全城地图 (M)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>全城 <kbd>M</kbd></button>'
const groups = [
  ['南京东路 · 外滩', 'road', 'mart', 'bakery', 'flowers', 'bund'],
  ['公园 · 苏州河', 'park', 'creek', 'post'],
  ['陆家嘴', 'pearl', 'green', 'aquarium'],
  ['野生动物园', 'zoo', 'gift', 'den'],
]
const points: Record<string, number[]> = {
  den: [387, 347],
  gift: [461, 328],
  zoo: [421, 305],
  park: [54, 198],
  road: [149, 159],
  mart: [117, 188],
  bakery: [105, 137],
  flowers: [185, 120],
  post: [140, 41],
  creek: [237, 83],
  bund: [260, 158],
  pearl: [349, 133],
  green: [441, 168],
  aquarium: [401, 90],
}
export function showWorld(g: Game, el: HTMLElement) {
  const r = g.roam,
    done = (id: string) => g.news.seen.has('visit-' + id)
  let n = 0,
    markers = ''
  const lists = groups
    .map(
      ([name, ...ids]) =>
        '<div class="zone"><h3>' +
        name +
        '</h3>' +
        ids
          .map((id) => {
            const d = destinations[id],
              num = ++n,
              [x, y] = points[id]
            const cls = done(id) ? 'stamped' : activities.some((a) => a[0] === id) ? 'stampable' : ''
            markers +=
              '<button data-go="' +
              id +
              '" aria-label="前往' +
              d.name +
              '" class="pin ' +
              cls +
              '" style="left:' +
              x / 5 +
              '%;top:' +
              y / 4 +
              '%">' +
              num +
              '</button>'
            return (
              '<button data-go="' +
              id +
              '" class="stop ' +
              cls +
              '"><i>' +
              num +
              '</i><span>' +
              d.name +
              '<small>' +
              d.detail +
              '</small></span>' +
              (done(id) ? '✓' : '') +
              '</button>'
            )
          })
          .join('') +
        '</div>',
    )
    .join('')
  el.innerHTML = `<section class="atlas"><div class="atlasTop"><div><small>SHANGHAI　/　自由漫游</small><h1>全城地图</h1></div><b>爪印　${r.count} / 9</b></div>
 <div class="atlasGrid"><div><div class="chart"><svg viewBox="0 0 500 400" width="100%" style="display:block">
 <defs><pattern id="blocks" width="53" height="39" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="53" height="39" fill="#ffefca"/><rect x="3" y="3" width="47" height="33" rx="5" fill="#ebd7ae"/></pattern></defs>
 <rect width="500" height="400" fill="url(#blocks)"/>
 <path fill="#a1cf83" d="M0 180L75 163L80 226L20 239L0 220Z M396 147L468 139L479 185L412 197Z M345 310L443 269L500 286L500 400H366Z"/>
 <g fill="none" stroke="#6bc5db"><path stroke-width="45" d="M356 -10 Q350 29 316 65 C275 113 337 175 289 228 S189 274 231 408"/><path stroke-width="20" d="M-8 55Q70 28 94 65 T184 76 C219 64 243 94 308 87"/></g>
 <g fill="none" stroke="#fff7da" stroke-width="8" stroke-linecap="round"><path d="M20 161L266 147M130 80L164 237M39 95L270 124M86 242L266 196M57 123L79 224M239 53L228 210M347 110L428 184L492 214M478 136L337 166M454 233L357 77"/></g>
 <path d="M76 175L171 155L234 152L335 163L464 205" stroke="#0a966b" stroke-width="4" stroke-dasharray="7 4" fill="none"/>
 <path d="M149 159Q176 295 421 305" stroke="#bf6732" stroke-width="4" stroke-dasharray="6 6" fill="none"/>
 <g font-size="15" font-weight="900" fill="#175844" text-anchor="middle"><text x="54" y="227">人民公园</text><text x="210" y="45">苏州河</text><text x="193" y="186">南京东路</text><text x="429" y="382">野生动物园</text><text x="382" y="203">陆家嘴</text><text x="258" y="133">外滩</text><text x="242" y="294" fill="#14536c">黄浦江</text><text x="81" y="307" opacity=".5" font-size="24">浦 西</text><text x="369" y="261" opacity=".5" font-size="24">浦 东</text><text x="471" y="26">北</text><path d="M471 32L463 57L471 52L479 57Z"/></g>
 </svg>${markers}</div><div class="legend">● 交通与地标　<em>● 可盖章</em>　<b>● 已打卡</b>　·　方位示意</div></div>
 <div class="zones">${lists}</div></div>
 <footer><span>点击地点直接前往，保留本局进度</span><button id="track">${r.active ? '追踪挑战' : '自由漫游'}</button><button id="atlasBack">继续游戏</button></footer></section>`
  el.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => {
    b.onclick = () => g.travel(b.dataset.go!)
  })
  el.querySelector<HTMLButtonElement>('#track')!.onclick = () => {
    r.active = !r.active
    g.panel('')
  }
  el.querySelector<HTMLButtonElement>('#atlasBack')!.onclick = () => g.panel('')
}
