import type { Game } from '../game/game'
import { stations, route, arrivalLine } from '../game/metro'
import './metro.css'
export function chooseStation(g: Game, host: HTMLElement) {
  const run = g.city!,
    from = run.origin
  const buttons = stations
    .map((s, i) =>
      i === from
        ? ''
        : '<button data-stop="' +
          i +
          '"><i data-line="' +
          arrivalLine(from, i) +
          '">' +
          arrivalLine(from, i) +
          '</i><span>' +
          s.name +
          '<small>' +
          (from === 5 || i === 5 ? route(from, i) : s.detail) +
          '</small></span>→</button>',
    )
    .join('')
  host.innerHTML =
    '<section id="station"><header><span>上海地铁　/　METRO</span><button id="exitMetro" aria-label="离开车站">×</button></header><h1>' +
    stations[from].name +
    '站</h1><p>选择目的地</p>' +
    buttons +
    (from === 3 ? '<div>返回市区 · 自动换乘<br>' : '<div>乐园线路 · 自动换乘<br>') +
    route(from, from === 3 ? 1 : 3) +
    '</div></section>'
  host
    .querySelectorAll<HTMLButtonElement>('[data-stop]')
    .forEach((b) => (b.onclick = () => run.board(Number(b.dataset.stop))))
  host.querySelector<HTMLButtonElement>('#exitMetro')!.onclick = () => g.panel('')
}
