import { t } from './locale'
import type { Game } from '../game/game'
import { jobs } from '../game/stories'
import { destinations } from '../game/roam'
import './jobs.css'

export const toolbar =
  '<button id="clock" title="切换时段 T"></button><button id="jobs"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="5" width="20" height="15" rx="3"/><path d="M3 7l9 7 9-7"/></svg>街坊委托 <kbd>J</kbd></button><button id="follow"></button>'
const el = (id: string) => document.getElementById(id)!
export function bindJobs(g: Game) {
  el('clock').onclick = () => g.roam.stories.skip()
  el('jobs').onclick = el('follow').onclick = () => {
    if (!g.city?.ride && !g.city?.festival.ride) g.panel('jobs')
  }
}
export function updateJobs(g: Game) {
  const story = g.roam.stories,
    i = story.tracked
  const clock = (story.night ? '☾ ' : story.hour > 17 || story.hour < 7 ? '◒ ' : '☀ ') + story.time
  if (el('clock').textContent !== clock) el('clock').textContent = clock
  el('clock').classList.toggle('dark', story.night)
  el('jobs').hidden = !!(g.city?.ride || g.city?.festival.ride)
  const follow = el('follow')
  follow.hidden = i < 0 || !!g.city?.busy || !!g.city?.pearl.flying
  if (!follow.hidden) {
    const hint = '◆ ' + story.hint(i)
    if (follow.textContent !== t(hint)) follow.textContent = hint
  }
}
export function journal(g: Game, host: HTMLElement) {
  const story = g.roam.stories
  host.innerHTML = `<section id="journal"><div class="atlasTop"><div><small>SHANGHAI　/　街坊来信</small><h1>街坊委托</h1></div><b>完成　${story.done} / 4</b></div>
 <div class="letters">${jobs
   .map((j, i) => {
     const done = story.progress[i] < 0,
       dest = destinations[story.target(i)]
     return (
       '<article style="--accent:' +
       j.color +
       '"><small>' +
       j.person +
       '　/　' +
       destinations[j.start].name +
       '</small><h2>' +
       j.name +
       '</h2><p>“' +
       j.line +
       '”</p><strong>' +
       story.hint(i) +
       '</strong>' +
       (done
         ? '<b>✓ 已获 550 分</b>'
         : '<button data-job="' + i + '">前往' + dest.name + '　→</button>') +
       '</article>'
     )
   })
   .join('')}</div>
 <footer><span>到角色身边按 E 接委托<br>点时钟或按 T 切换时段</span>${story.tracked >= 0 ? '<button id="untrack">取消追踪</button>' : ''}<button id="jobBack">返回</button></footer></section>`
  host.querySelectorAll<HTMLButtonElement>('[data-job]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = Number(b.dataset.job)
        story.tracked = id
        g.travel(story.target(id))
      }),
  )
  if (story.tracked >= 0)
    el('untrack').onclick = () => {
      story.tracked = -1
      g.panel('')
    }
  el('jobBack').onclick = () => g.panel('')
}
