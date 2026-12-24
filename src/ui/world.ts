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
  den: [78, 324],
  gift: [157, 353],
  zoo: [156, 300],
  park: [94, 202],
  road: [184, 158],
  flowers: [144, 122],
  mart: [230, 137],
  bakery: [201, 208],
  post: [139, 40],
  creek: [222, 76],
  bund: [280, 172],
  pearl: [386, 114],
  green: [421, 238],
  aquarium: [444, 159],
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
 <path fill="#a1cf83" d="M0 242L52 254L97 236L219 275L243 400H0ZM39 161L110 153L135 218L64 240Z M364 202Q420 154 489 227L463 298L380 264Z"/>
 <g fill="none" stroke="#6bc5db"><path stroke-width="51" d="M275 -15Q393 89 301 229T360 432"/><path stroke-width="23" d="M-11 62C45 123 69 44 145 77S241 60 334 95"/></g>
 <g fill="none" stroke="#fff7da" stroke-width="9" stroke-linecap="round"><path d="M28 212L145 166L280 147M183 36L237 236M84 26L134 130L134 244M414 70L394 242L460 303"/></g>
 <path d="M180 154L278 143L386 114" stroke="#0a966b" stroke-width="4" stroke-dasharray="7 4" fill="none"/>
 <path d="M134 318Q245 296 187 160" stroke="#bf6732" stroke-width="4" stroke-dasharray="6 6" fill="none"/>
 <g font-size="16" font-weight="900" fill="#175844" text-anchor="middle"><text x="76" y="142">人民公园</text><text x="232" y="37">苏州河</text><text x="232" y="239">南京东路</text><text x="128" y="387">野生动物园</text><text x="419" y="78">陆家嘴</text><text x="269" y="286" transform="rotate(-72 269 286)" fill="#14536c">黄浦江</text></g>
 </svg>${markers}</div><div class="legend">● 交通与地标　<em>● 可盖章</em>　<b>● 已打卡</b></div></div>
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
