import { collectionBar, CollectionUI } from './collection'
import { chooseStation } from './metro'
import type { Game } from '../game/game'
import { awards, hints, type Award, save } from '../game/rules'
import './style.css'
import { toolbar, bindJobs, updateJobs, journal } from './jobs'
import { showWorld, worldButton } from './world'
import { cityGuide, cityMap, celebrate } from './cityHud'
import { pressUI, bulletin, paper, directory, drawGardenMap } from './safariHud'
import { watchHud, t } from './locale'
import { extras, share, shareButton } from './share'
import './shell.css'
import './locales.css'
const icon = (path: string) =>
  '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  path +
  '"/></svg>'
const cup = icon('M6 4h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-4 1h8')
const pause = icon('M8 5h1v14H8zM15 5h1v14h-1z')
const help = icon('M8 8a4 4 0 1 1 6 3.4q-2 1-2 3M12 19h.01')
const audio = (on: boolean) =>
  icon('M3 9h4l5-4v14l-5-4H3z ' + (on ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 10l5 5m0-5-5 5'))
const flag = icon('M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0')
const paw =
  '<svg viewBox="0 0 36 36" width="24" height="24" fill="currentColor"><ellipse cx="6" cy="16" rx="4" ry="5"/><ellipse cx="14" cy="9" rx="4" ry="6"/><ellipse cx="24" cy="9" rx="4" ry="6"/><ellipse cx="31" cy="17" rx="4" ry="5"/><path d="M8 25Q18 7 28 25Q32 34 20 31Q18 30 15 31Q3 34 8 25"/></svg>'
const panda = `<svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="41" fill="#ffe27b" stroke="#fff3d6" stroke-width="4"/><g stroke="#502f21" stroke-width="3" stroke-linejoin="round"><path fill="#fff2d0" d="M13 42Q-2-4 34 21L55 21Q91-4 74 44"/><path fill="#703733" stroke="none" d="M15 32L13 16L27 24M73 32L75 16L61 24"/><path d="M10 46Q13 20 44 20T78 46L82 52L76 53L79 58Q42 86 9 58L12 53L6 52Z" fill="#f16424"/></g><g fill="#fff3d4"><path d="M10 49Q22 34 31 53Q43 72 57 53Q66 34 78 49L73 51L77 56Q44 81 11 56L15 51"/><ellipse cx="44" cy="55" rx="13" ry="10"/><path d="M19 37Q31 23 32 35L22 39M69 37Q57 23 56 35L66 39"/></g><g fill="#42261f"><ellipse cx="29" cy="46" rx="3.5" ry="5"/><ellipse cx="59" cy="46" rx="3.5" ry="5"/><path d="M39 53Q44 50 49 53Q44 62 39 53"/></g></svg>`
const controls = [
  ['Space', '跳跃', 'Space'],
  ['R', '翻滚', 'KeyR'],
  ['Q', '举手', 'KeyQ'],
  ['X', '扫尾', 'KeyX'],
  ['C', '叼 / 扔', 'KeyC'],
  ['F', '装死', 'KeyF'],
  ['E', '互动', 'KeyE'],
]
const get = (id: string) => document.getElementById(id)!
export function mount() {
  get('hud').innerHTML =
    `<section id="status"><div id="portrait">${panda}</div><div id="scorebar">${paw}<strong id="score">0</strong><small>捣蛋分</small></div><div id="stamina"><b></b></div></section>
 <div id="mission">${flag}<div><b id="goal">逃出小熊猫馆</b><span id="task">找钥匙 · 爬树 · 翻栏</span></div></div>
 <header><button id="audio" title="静音"></button><button id="trophy" title="成就">${cup}</button><button id="help" title="玩法说明">${help}</button><button id="pause" title="暂停">${pause}</button></header>
 <div id="heat"><span>关注度</span><b></b></div>
 <div id="toast"></div><div id="combo"></div><div id="charge"></div><div id="prompt"></div>
 <div id="mapbox"><canvas id="map" width="260" height="260"></canvas><div>小熊猫馆</div></div>
 <div id="stick"><div id="nub"></div></div>
 <nav>${controls.map(([k, a, c]) => '<button data-key="' + c + '"><kbd>' + k + '</kbd>' + a + '</button>').join('')}</nav>
 <aside id="tips"><b>WASD</b> 移动　<b>Shift</b> 冲刺　拖动转向</aside>
 ${toolbar}${collectionBar}${worldButton}${pressUI}<div id="prize" role="status"></div><div id="bubbles"></div><div id="modal" hidden></div>`
  watchHud(get('hud'))
}
const guide = `<p><b>超奇苹果图鉴 · B</b>　按线索寻果，碰到后自动收藏并启动 35 秒能力。新苹果替换当前能力，结束后可再次释放。</p><p><b>小熊猫之家 · H</b>　每累计 10,000 分获得一张抽奖券。点击装饰试穿，拖动预览旋转，再按穿上装饰。图鉴和衣橱保存在本机。</p><p><b>上海的一天</b>　点左上角时钟或按 T 快进到下一时段。按 J 查看街坊委托，前往地点后靠近委托人按 E 接单。点左侧追踪提示可重新选目标。</p><p><b>全城漫游</b>　按 M 或点「全城」可随时选择目的地，保留本局新闻和分数。动物园与南京东路有往返巴士。九个打卡点按 E 互动收集爪印。到地铁口按 E 选站，可在静安寺、人民广场、南京东路、豫园、陆家嘴与迪滋尼之间往返。</p><p>先离开小熊猫馆，到外园制造两条动物头条，趁门卫离开时逃出上海野生动物园。</p>
 <div class="routes"><b>正门</b> 到左侧鲜果铺前按 E 拿钥匙，回正门按 E 开锁。<br><b>西侧</b> 到缠黄绳的大树旁按 E，爬到顶后跳出。<br><b>东侧</b> 沿木坡冲刺，在坡顶起跳越过围栏。</div>
 <p><b>外园任选两项</b>　长颈鹿旁按 Q 举手、火烈鸟湖里按 R 翻滚、熊猫竹林按 E 敲饭铃。往北到正门按 E 开闸，再冲出大门。点击左上角任务查看地图，N 打开园区快报。</p>
 <p><b>上海市区</b>　步行街按 Q 街拍、点心铺按 X 扫尾、地铁口按 E 乘车。任选两项后到外滩星标处按 Q 举手拍头版。按 N 查看读者热评，点击任务看地图。地铁可往返，过街留意红绿灯。</p>
 <p><b>飞越陆家嘴</b>　外滩金陵东路渡口按 E 登船，途中按 Q 与海鸥合影。抵达东昌路渡口后向东方明珠跑，在金圈按 E 攀爬，空格加速。爬到上球体按空格滑翔，左右控制穿环。</p><p><b>豫园</b>　看导览找南翔小笼、投壶和园中鱼灯。完成三件趣事后，到九曲桥广场按 Q 迎接鱼灯巡游。</p><p><b>静安寺</b>　点左上角导览，在静安公园接银杏叶、茶铺陪橘猫打盹、内院挑战风铃。三件趣事集齐后，山门前按 Q 开启双尾灯会。</p><p><b>迪滋尼乐园</b>　飞车穿金环时按 Q，旋转茶杯连按空格转满六圈，扫尾或翻滚点亮三盏星灯。去钟楼前按 E 放烟花，星章越多颜色越丰富。</p>
 <p>电脑用 WASD 移动、Shift 冲刺、空格跳跃，拖动画面转向，滚轮缩放。手机左手摇杆推到底冲刺，右手滑动转向。</p>
 <p>按住 R 蓄力，松开翻滚。左键或 X 扫尾，右键或 C 叼起、扔出。E 吃苹果恢复体力。Q 举手让游客拍照，也能吓愣饲养员。被追时按 F 装死，移动起身。</p>
 <p>连续撞击能加倍得分。关注度越高，饲养员追得越快。被捉后保留得分和钥匙。</p>`
export class Hud {
  last = '-'
  audio?: boolean
  map = (get('map') as HTMLCanvasElement).getContext('2d')!
  bubbles: HTMLDivElement[] = []
  private collection: CollectionUI
  constructor(public g: Game) {
    this.collection = new CollectionUI(g)
    bindJobs(g)
    get('world').onclick = () => {
      if (!g.city?.ride && !g.city?.festival.ride) g.panel('world')
    }
    get('audio').onclick = () => this.toggleSound()
    for (const k of ['pause', 'help', 'trophy']) get(k).onclick = () => g.panel(k)
    for (const k of ['press', 'dispatch']) get(k).onclick = () => g.panel('news')
    for (const k of ['mission', 'mapbox'])
      get(k).onclick = () => {
        if (!g.indoor) g.panel('map')
      }
    this.bubbles = g.npcs.map(() => get('bubbles').appendChild(document.createElement('div')))
  }
  private toggleSound() {
    const g = this.g
    g.data.sound = !g.data.sound
    save(g.data)
    if (g.data.sound) g.ding('leaf')
  }
  private audioSettings(section: HTMLElement) {
    const g = this.g
    const panel = document.createElement('div')
    panel.className = 'soundPanel'
    const button = document.createElement('button')
    button.id = 'muteAll'
    const refresh = () => {
      button.innerHTML = audio(g.data.sound) + (g.data.sound ? '全部静音' : '恢复声音')
      button.setAttribute('aria-pressed', String(!g.data.sound))
    }
    refresh()
    button.onclick = () => {
      this.toggleSound()
      refresh()
    }
    panel.append(button)
    for (const [key, title] of [
      ['musicVolume', '音乐'],
      ['effectVolume', '音效'],
    ] as const) {
      const row = document.createElement('label')
      row.innerHTML =
        title +
        '<input type="range" min="0" max="100" aria-label="' +
        title +
        '音量" id="' +
        key +
        '"><output></output>'
      const slider = row.querySelector('input')!
      const value = row.querySelector('output')!
      slider.value = String(g.data[key])
      value.value = slider.value + '%'
      slider.oninput = () => {
        g.data[key] = slider.valueAsNumber
        value.value = slider.value + '%'
        save(g.data)
      }
      slider.onchange = () => {
        if (key === 'effectVolume') g.ding('leaf')
      }
      slider.onkeydown = (e) => {
        if (e.key !== 'Escape') e.stopPropagation()
      }
      panel.append(row)
    }
    section.querySelector('footer')!.before(panel)
  }
  modal() {
    const g = this.g,
      k = g.menu
    if (k === this.last) return
    this.last = k
    const el = get('modal')
    el.hidden = !k
    if (!k) return
    if (k === 'book' || k === 'home') return this.collection.show(el)
    if (k === 'jobs') {
      journal(g, el)
      return
    }
    if (k === 'world') {
      showWorld(g, el)
      return
    }
    if (k === 'metro') return chooseStation(g, el)
    const special = k === 'special'
    if (special || k === 'news') {
      el.innerHTML =
        '<section class="pressPage"><h1>' +
        (special ? '上海快报 · 号外' : g.city ? '上海快报' : '园区快报') +
        '</h1>' +
        paper(g) +
        '<footer>' +
        (special ? '<button id="archive">全部快报</button>' : '') +
        shareButton(true) +
        '<button id="closePaper">继续游戏</button></footer></section>'
      const story = special ? g.news.special : g.news.latest
      get('share').onclick = () => share(get('share'), g.score, story)
      if (special) get('archive').onclick = () => g.panel('news')
      get('closePaper').onclick = () => g.panel('')
      return
    }
    if (k === 'map') {
      el.innerHTML =
        '<section class="mapPage"><h1>' +
        (g.city?.yu
          ? '豫园导览'
          : g.city?.jing
            ? '静安寺导览'
            : g.city?.fair
              ? '迪滋尼乐园导览'
              : g.city
                ? '上海街区导览'
                : '野生动物园导览') +
        '</h1>' +
        (g.city ? cityGuide(g) : directory(g)) +
        '<footer><button id="back">继续游戏</button></footer></section>'
      ;(g.city ? cityMap : drawGardenMap)(
        (get('bigMap') as HTMLCanvasElement).getContext('2d')!,
        g,
        true,
      )
      get('back').onclick = () => g.panel('')
      return
    }
    const title = k === 'trophy' ? '成就手册' : k === 'help' ? '出逃指南' : '小熊猫出逃计划'
    const content =
      k === 'help'
        ? guide
        : k === 'trophy'
          ? `<p>已解锁 ${g.data.awards.length} / ${Object.keys(awards).length}　·　最佳 ${g.data.best} 分</p><div class="list">${(Object.keys(awards) as Award[]).map((a) => '<div class="' + (g.data.awards.includes(a) ? 'won' : '') + '"><b>' + awards[a] + '</b><small>' + hints[a] + '</small></div>').join('')}</div><p>出馆记录　${g.data.routes.join(' · ') || '等待首次出馆'}</p>`
          : `<p>${g.roam.location}　·　捣蛋分 ${g.score}　·　历史最高 ${g.data.best}</p>
${extras(panda)}<div class="pocket"><button id="pauseBook"><small>超奇苹果图鉴</small><b>${g.collection.stash.found.length} / 15</b></button><button id="pauseHome"><small>小熊猫之家</small><b>抽奖券 × ${g.collection.stash.tickets}</b></button></div>`
    el.innerHTML = `<section class="panel-${k}"><div class="logo">${panda}</div><h1>${title}</h1>${content}<footer><button id="resume">继续游戏</button>${k === 'pause' ? '<button id="guide">玩法</button><button id="restart">重新开始</button>' : ''}</footer></section>`
    if (k === 'pause') {
      get('share').onclick = () => share(get('share'), g.score)
      get('language').onkeydown = (e) => e.stopPropagation()
      this.audioSettings(el)
      if (g.city?.busy) get('pauseHome').parentElement!.hidden = true
      else {
        get('pauseBook').onclick = () => g.panel('book')
        get('pauseHome').onclick = () => g.panel('home')
      }
    }
    if (k === 'pause' && !g.outside && g.unlocked && !g.city?.busy) {
      const shortcut = document.createElement('button')
      shortcut.textContent = '前往外园'
      shortcut.onclick = () => (g.started ? g.travel('zoo') : g.resumeGarden())
      el.querySelector('footer')!.appendChild(shortcut)
    }
    if (k === 'pause' && !g.city?.busy) {
      const shortcut = document.createElement('button')
      shortcut.textContent = '前往市区'
      shortcut.onclick = () => g.travel('road')
      const metro = document.createElement('button')
      metro.textContent = '前往地铁站'
      metro.onclick = () => g.travel('subway')
      el.querySelector('footer')!.appendChild(metro)
      el.querySelector('footer')!.appendChild(shortcut)
    }
    if (get('resume')) get('resume').onclick = () => g.panel('')
    if (get('restart')) get('restart').onclick = () => g.reset(true)
    if (get('guide')) get('guide').onclick = () => g.panel('help')
  }
  drawMap() {
    const g = this.g,
      c = this.map
    if (g.city) return cityMap(c, g)
    if (g.outside) return drawGardenMap(c, g)
    c.setTransform(1, 0, 0, 1, 130, 130)
    c.fillStyle = '#aacf6f'
    c.fillRect(-130, -130, 260, 260)
    c.rotate(g.input.yaw)
    const circle = (x: number, z: number, r: number, k: string) => {
      c.fillStyle = k
      c.beginPath()
      c.arc(x * 7, z * 7, r, 0, 7)
      c.fill()
    }
    c.fillStyle = '#f6d696'
    c.fillRect(-15, -120, 30, 220)
    c.fillRect(-86, -11, 91, 22)
    c.fillStyle = '#6acee6'
    c.beginPath()
    c.ellipse(51, 10, 25, 18, 0, 0, 7)
    c.fill()
    c.lineWidth = 5
    c.strokeStyle = '#85603f'
    c.strokeRect(-91, -84, 182, 168)
    c.fillStyle = '#246f50'
    c.fillRect(-17, -90, 34, 12)
    c.fillStyle = '#ca7842'
    c.fillRect(43, -81, 26, 49)
    circle(-10, 2, 16, '#428650')
    circle(-10, 2, 11, '#63a047')
    if (!g.key) {
      circle(-4, -1, 10, '#b87620')
      circle(-4, -1, 7, '#ffdc28')
    }
    for (const n of g.npcs) circle(n.pos.x, n.pos.z, n.keeper ? 9 : 4, n.keeper ? '#e23b36' : '#fff5df')
    c.fillStyle = '#304735'
    c.font = 'bold 21px sans-serif'
    c.textAlign = 'center'
    c.fillText('N', 0, -101)
    c.translate(g.pos.x * 7, g.pos.z * 7)
    c.rotate(-g.facing)
    c.fillStyle = '#ff641e'
    c.lineWidth = 4
    c.strokeStyle = '#fff'
    c.beginPath()
    c.moveTo(0, 16)
    c.lineTo(-11, -9)
    c.lineTo(11, -9)
    c.closePath()
    c.fill()
    c.stroke()
  }
  tick() {
    const g = this.g
    this.modal()
    this.collection.tick()
    document.body.classList.toggle('fishShow', !!g.city?.yu && g.city.bazaar.parade > 0 && !g.menu)
    document.body.classList.toggle(
      'starShow',
      (!!g.city?.yu && g.city.bazaar.parade > 0 && !g.menu) ||
        (!!g.city?.jing && g.city.autumn.posing && !g.menu) ||
        (!!g.city?.fair &&
          !g.menu &&
          (g.city.festival.takingPhoto ||
            (g.city.festival.fireworks > 0 && Math.hypot(g.pos.x, g.pos.z + 12) < 5))),
    )
    document.body.classList.toggle('gliding', !!g.city?.pearl.flying)
    celebrate(g, cup)
    if (this.audio !== g.data.sound) {
      this.audio = g.data.sound
      get('audio').innerHTML = audio(this.audio)
      get('audio').title = this.audio ? '静音' : '恢复声音'
      get('audio').setAttribute('aria-label', get('audio').title)
    }
    if (this.last) return
    if (this.bubbles.length !== g.npcs.length) {
      get('bubbles').replaceChildren()
      this.bubbles = g.npcs.map(() => get('bubbles').appendChild(document.createElement('div')))
    }
    bulletin(g)
    updateJobs(g)
    get('world').hidden = !!(g.city?.ride || g.city?.festival.ride)
    if (g.roam.active && !g.city?.busy && !g.city?.pearl.flying) {
      get('pointer').hidden = true
      get('goal').textContent = g.roam.location
      get('task').textContent = '自由漫游 · 爪印 ' + g.roam.count + ' / 9'
    }
    if (g.city?.yu) {
      get('goal').textContent = '豫园'
      get('task').textContent = g.city.bazaar.instruction
      get('pointer').hidden = true
    } else if (g.city?.jing) {
      get('goal').textContent = '静安寺'
      get('task').textContent = g.city.autumn.instruction
      get('pointer').hidden = true
    } else if (g.city?.fair) {
      get('goal').textContent =
        g.city.festival.ride === 'cups' ? '旋风茶会' : g.city.festival.ride ? '云梢飞车' : '迪滋尼乐园'
      get('task').textContent = g.city.festival.instruction
      get('pointer').hidden = true
    } else if (g.roam.speed || g.roam.spring) {
      get('task').textContent =
        (g.roam.speed ? '加速 ' + Math.ceil(g.roam.speed) + 's  ' : '') +
        (g.roam.spring ? '高跳 ' + Math.ceil(g.roam.spring) + 's' : '')
    }
    if (g.roam.stories.tracked >= 0 && !g.city?.busy) get('pointer').hidden = true
    this.drawMap()
    const str = (id: string, s: string) => {
      const e = get(id)
      if (e.textContent !== t(s)) e.textContent = s
    }
    str('score', String(g.score))
    get('status').classList.toggle('bigScore', g.score >= 100000)
    if (g.indoor && !g.roam.active)
      str('goal', g.open ? '快冲出正门！' : g.key ? '去正门开锁' : '逃出小熊猫馆')
    if (g.indoor && !g.roam.active)
      str('task', g.open ? '沿主路向北跑' : g.key ? '靠近大门，按 E 互动' : '找钥匙 · 爬树 · 翻栏')
    const bar = get('stamina').firstElementChild as HTMLElement
    bar.style.width = g.energy + '%'
    const h = get('heat').lastElementChild!
    if (h.getAttribute('data-n') !== String(g.level)) {
      h.setAttribute('data-n', String(g.level))
      h.innerHTML = '<i>' + '★'.repeat(g.level) + '</i>' + '★'.repeat(5 - g.level)
    }
    str('toast', g.toastTime ? g.toast : '')
    str('combo', g.chain > 0 ? '+' + g.points + (g.combo > 1 ? '   ×' + g.combo + ' 连击' : '') : '')
    get('tips').hidden = !!g.context || g.alerted || g.dead || !!g.capture
    str(
      'prompt',
      g.capture
        ? '快躲开！按 F 装死'
        : g.dead
          ? g.city?.jing && g.city.autumn.nap > 0 && !g.city.autumn.friend
            ? '嘘… 陪橘猫睡一会儿'
            : '装死中 · 移动起身'
          : (matchMedia('(max-width:850px),(pointer:coarse)').matches
              ? g.context
                  .replace('F · ', '装死 · ')
                  .replace('X 扫尾', '扫尾')
                  .replace('E 重看', '互动重看')
                  .replace('空格 · ', '跳跃 · ')
                  .replace('X · 扫尾掀小笼', '扫尾 · 掀飞小笼包')
                  .replace('Q · ', '举手 · ')
                  .replace('R · ', '翻滚 · ')
                  .replace('E · ', '互动 · ')
                  .replace('右键 · ', '叼 / 扔 · ')
              : g.context) || (g.alerted ? '饲养员追来了！' : ''),
    )
    str('charge', g.charge ? '翻滚蓄力 ' + Math.floor(g.charge * 100) + '%' : '')
    document.body.classList.toggle('danger', g.capture > 0)
    for (const [i, n] of g.npcs.entries()) {
      const el = this.bubbles[i],
        txt = n.line
          ? n.line
          : n.state === 'photo'
            ? '咔嚓！'
            : n.state === 'chase'
              ? '别跑！'
              : n.state === 'stun'
                ? '?!'
                : n.state === 'run'
                  ? '哇！'
                  : ''
      if (!txt || !n.model.root.visible) {
        el.hidden = true
        continue
      }
      const v = n.pos.clone()
      v.y += 2.22
      v.project(g.camera)
      el.hidden = v.z > 1 || Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.88
      if (!el.hidden) {
        if (el.textContent !== t(txt)) el.textContent = txt
        el.style.left = (v.x + 1) * 50 + '%'
        el.style.top = (1 - v.y) * 50 + '%'
      }
    }
  }
}
