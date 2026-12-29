import { Studio } from '../art/studio'
import type { Game } from '../game/game'
import { areas } from '../game/roam'
import { fruits, outfits, grades, inks, slots, duration, price, drawPool } from '../game/catalog'
import './collection.css'

const fruitIcon =
  '<svg viewBox="0 0 40 40"><path d="M20 13C15 5 6 8 4 17S10 37 16 36Q20 34 24 36C31 38 38 23 36 16Q32 6 20 13Z" fill="#ff587e"/><path d="M19 12Q20 5 26 2M21 10Q12 11 11 3Q20 2 21 10" fill="#7af486"/><path fill="white" stroke="none" d="M13 12L15 17L20 19L15 21L13 26L11 21L6 19L11 17Z"/></svg>'
const houseIcon =
  '<svg viewBox="0 0 40 40"><path fill="#fff1bf" d="M6 16H34V35H6Z"/><path fill="#ff7952" d="M2 18L20 3L38 18L34 23L20 11L6 23Z"/><path fill="#41b8a9" d="M15 35V27A5 5 0 0 1 25 27V35Z"/></svg>'
const lock =
  '<svg viewBox="0 0 20 20"><path d="M5 9V6C5 0 15 0 15 6V9" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="3" y="8" width="14" height="10" rx="3" fill="currentColor"/></svg>'
export const collectionBar = `<div id="collect">
<button id="book" title="超奇苹果图鉴 (B)" aria-label="超奇苹果图鉴">${fruitIcon}<span>苹果图鉴</span><kbd>B</kbd></button>
<button id="home" title="小熊猫之家 (H)" aria-label="小熊猫之家">${houseIcon}<span>小熊猫之家</span><kbd>H</kbd><i id="ticketBadge"></i></button></div>
<div id="ability"></div><div id="jackpot" role="status"></div>`
const num = (n: number) => String(n + 1).padStart(2, '0')
const get = (id: string) => document.getElementById(id)!
export class CollectionUI {
  private studio?: Studio
  private chosen = 0
  private selected = -1
  private preview: string[] = []
  private serial = 0
  private result = false
  private filter = -1
  constructor(private g: Game) {
    for (const id of ['book', 'home'])
      get(id).onclick = () => {
        if (!g.city?.busy) g.panel(id)
      }
  }
  tick() {
    const g = this.g,
      c = g.collection
    get('collect').hidden = !!g.city?.busy
    if (g.menu === 'book' || g.menu === 'home')
      this.studio?.update(performance.now() * 0.001, this.preview)
    const badge = get('ticketBadge'),
      n = c.stash.tickets
    const tickets = n && c.stash.owned.length < outfits.length ? String(n) : ''
    if (badge.textContent !== tickets) badge.textContent = tickets
    const fx = get('jackpot'),
      timer = get('ability')
    timer.hidden = !c.left || !!g.menu || !!g.city?.busy
    fx.hidden = !c.flash || !!g.menu || !!g.city?.busy
    if (!c.left) return
    const a = fruits.find((v) => v.id === c.active)!
    if (this.serial !== c.serial) {
      this.serial = c.serial
      this.chosen = fruits.indexOf(a)
      timer.style.setProperty('--tone', a.colors[0])
      timer.innerHTML = fruitIcon + '<span>' + a.name.replace('苹果', '') + '</span><b></b>'
      fx.innerHTML =
        '<div><small>' +
        (c.reward ? '✦　新苹果入藏　✦' : '✦　能力启动　✦') +
        '</small><strong>' +
        a.name +
        '</strong><span>' +
        (c.reward ? '+' + c.reward.toLocaleString() + ' 分　' : '') +
        duration +
        ' 秒</span></div>' +
        Array.from(
          { length: 20 },
          (_, i) => '<i style="--a:' + i * 18 + 'deg;--c:' + a.colors[i % a.colors.length] + '"></i>',
        ).join('')
    }
    const remain = Math.ceil(c.left) + 's'
    if (timer.lastElementChild!.textContent !== remain) timer.lastElementChild!.textContent = remain
    timer.style.setProperty('--left', (c.left / duration) * 100 + '%')
  }
  show(host: HTMLElement) {
    this.studio ??= new Studio()
    this.result = false
    this.selected = -1
    this.filter = -1
    this.render(host)
  }
  private render(host: HTMLElement) {
    const g = this.g,
      c = g.collection,
      s = c.stash,
      home = g.menu === 'home',
      studio = this.studio!
    const i = home ? this.selected : this.chosen,
      a = fruits[this.chosen],
      item = outfits[this.selected]
    const unlocked = home ? item && s.owned.includes(item[0]) : s.found.includes(a.id)
    const equipped = item && s.wear.includes(item[0])
    const tone = home ? (item ? inks[item[3]] : '#10816a') : a.colors[0]
    const total = home ? outfits.length : fruits.length,
      owned = home ? s.owned.length : s.found.length
    const grid = Array.from({ length: total }, (_, k) => {
      const o = outfits[k],
        f = fruits[k]
      if (home && this.filter !== -1 && o[2] !== this.filter) return ''
      const has = home ? s.owned.includes(o[0]) : s.found.includes(f.id)
      const name = home ? o[1] : f.name.replace('苹果', '')
      const bg = home ? inks[o[3]] : f.colors[0]
      return `<button data-tile="${k}" aria-pressed="${i === k}" style="--tint:${bg}" title="${name}" class="tile ${has ? 'owned' : ''}"><img alt="" src="${studio.thumbnail(home, k)}"><b>${name}</b><small>${home ? grades[o[3]] : num(k)}</small><i>${!has ? lock : home && s.wear.includes(o[0]) ? '穿' : home ? '' : '✓'}</i></button>`
    }).join('')
    const tabs = ['超奇苹果图鉴', '小熊猫之家']
      .map(
        (title, j) =>
          `<button data-panel="${j ? 'home' : 'book'}" aria-pressed="${home === !!j}">${j ? houseIcon : fruitIcon}<span>${title}</span></button>`,
      )
      .join('')
    const filters = ['全部', ...slots]
      .map(
        (v, k) => `<button data-filter="${k - 1}" aria-pressed="${this.filter === k - 1}">${v}</button>`,
      )
      .join('')
    this.preview = [...s.wear]
    if (home && item) this.preview[item[2]] = item[0]
    const title = home ? (item ? item[1] : '今日造型') : a.name
    const eyebrow = home
      ? item
        ? grades[item[3]] + '　/　' + slots[item[2]]
        : '我的衣橱'
      : num(i) + '　/　' + areas[a.area]
    const description = home ? (item ? item[4] : '挑一件装饰试试，三种部位可以混搭。') : a.power
    const action = home
      ? item
        ? unlocked
          ? equipped
            ? '卸下装饰'
            : '穿上装饰'
          : '试穿中 · 抽取后可穿戴'
        : '随机试穿'
      : !unlocked
        ? '尚未收集'
        : c.left
          ? '能力中 · 剩 ' + Math.ceil(c.left) + ' 秒'
          : '释放能力　' + duration + 's'
    const { weights, total: weight } = drawPool(s)
    const odds = grades
      .map(
        (grade, i) => `<span>${grade} ${weight ? +((weights[i] * 100) / weight).toFixed(1) : 0}%</span>`,
      )
      .join(' ')
    host.innerHTML = `<section id="vault" class="${home ? 'closet' : 'codex'}" style="--tone:${tone}">
 <div class="vaultTabs">${tabs}<button id="exitVault" aria-label="继续游戏">×</button></div>
 <div class="vaultBody"><div class="hero ${this.result ? 'wonPiece' : ''}">
 <div class="edLabel">${this.result ? '✦ 抽到新装饰 ✦' : eyebrow}</div>
 <div class="stage" title="拖动旋转"></div>
 <div class="bio">${this.result ? '<small>' + eyebrow + '</small>' : ''}<h2>${title}</h2><p>${description}</p>
 <button id="activate" ${(home ? item && !unlocked : !unlocked || c.left) ? 'disabled' : ''}>${action}</button></div>
 </div><div class="shelf">
 <div class="inventory"><h2>${home ? '换装间' : '超奇苹果图鉴'}</h2><span>${owned} <small>/ ${total}</small></span></div>
 ${home ? '<div class="filters">' + filters + '<button id="clearPreview">看当前穿搭</button></div>' : '<div class="meter"><b style="width:' + (100 * owned) / total + '%"></b></div>'}
 <div class="tiles">${grid}</div>
 ${
   home
     ? `<div class="drawPanel"><div><b>抽奖券 × ${s.tickets}</b><small>再得 ${price - s.progress} 分领一张</small></div><button id="draw" ${!s.tickets || owned === total ? 'disabled' : ''}>${owned === total ? '已集齐' : '抽一次　−1'}</button></div>
 <div class="odds">每 10,000 分一抽，奖品不重复。<div class="rates">${odds}</div></div>`
     : `<div class="clue"><b>${unlocked ? '✓ 已收集' : areas[a.area] + ' · 寻果线索'}</b>
 <span>${unlocked ? '能力结束后可在这里再次释放。再次释放不重复加分。' : a.hint}</span>
 ${!unlocked && a.condition ? '<em>' + (a.ready?.(g) ? '✓ 已满足 · ' : '解锁条件 · ') + a.condition + '</em>' : ''}</div>`
 }
 </div></div></section>`
    const bind = (attr: string, fn: (key: string) => void) =>
      host
        .querySelectorAll<HTMLButtonElement>('[data-' + attr + ']')
        .forEach((el) => (el.onclick = () => fn(el.dataset[attr]!)))
    const refresh = () => {
      const scroll = host.querySelector('.tiles')!.scrollTop
      this.render(host)
      host.querySelector('.tiles')!.scrollTop = scroll
    }
    bind('panel', (id) => {
      if (g.menu !== id) g.panel(id)
    })
    bind('tile', (v) => {
      this.result = false
      if (home) this.selected = +v
      else this.chosen = +v
      refresh()
    })
    bind('filter', (v) => {
      this.filter = +v
      this.render(host)
    })
    get('exitVault').onclick = () => g.panel('')
    get('activate').onclick = () => {
      if (!home) {
        c.release(a.id)
        return
      }
      this.result = false
      if (item) {
        c.equip(item[0])
        if (equipped) this.selected = -1
      } else this.selected = Math.floor(Math.random() * outfits.length)
      refresh()
    }
    if (home) {
      get('clearPreview').onclick = () => {
        this.selected = -1
        this.result = false
        refresh()
      }
      get('draw').onclick = () => {
        const won = c.draw()
        if (!won) return
        this.selected = outfits.indexOf(won)
        this.filter = -1
        this.result = true
        this.render(host)
        host
          .querySelector<HTMLElement>('[data-tile="' + this.selected + '"]')
          ?.scrollIntoView({ block: 'nearest' })
      }
    }
    studio.open(
      host.querySelector('.stage')!,
      home,
      i,
      this.preview,
      home && item?.[2] === 2,
      home && item?.[2] !== 0 ? g.roam.hat : '',
    )
  }
}
