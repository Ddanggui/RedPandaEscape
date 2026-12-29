import type { Game } from './game'

// Coordinates follow the city's street grid. Negative z is east, negative x is north.
export const trail = [
  [0, 56],
  [5, 63],
  [0, 71],
  [-6, 78],
]
export const jobs = [
  {
    name: '一江两张夜景',
    person: '摄影师阿岚',
    start: 'bund',
    x: -2.1,
    z: -39,
    color: '#b94f43',
    line: '外滩和外白渡桥，各拍一张举爪夜景吧！',
    news: '两张夜景，一双爪子抢走了风头',
  },
  {
    name: '蝴蝶酥专递',
    person: '面包师傅',
    start: 'bakery',
    x: -11,
    z: 35.2,
    color: '#ca7629',
    line: '替我把新鲜出炉的蝴蝶酥送到动物园纪念品店。',
    news: '首位毛绒快递员，准时送到一盒蝴蝶酥',
  },
  {
    name: '追风小队',
    person: '领跑员小夏',
    start: 'park',
    x: 2,
    z: 50.3,
    color: '#09856f',
    line: '穿过第一道光圈开始计时。18 秒跑完四个点！',
    news: '人民公园晨跑团有了四条腿的领跑员',
  },
  {
    name: '水花训练课',
    person: '饲养员小蓝',
    start: 'aquarium',
    x: -22,
    z: -27.8,
    color: '#2770a7',
    line: '先去中心绿地练一次喷泉跳，再来喂我的小鱼。',
    news: '跟着小熊猫练跳水，鱼群完成花式列队',
  },
]
export class Stories {
  progress = [0, 0, 0, 0]
  toss = jobs.map(() => ({ t: 0, dx: 0, dz: 0 }))
  strike() {
    const g = this.g
    if (!(g.roll || g.spin) || g.pos.y > 2) return
    this.toss.forEach((a, i) => {
      const j = jobs[i],
        x = j.x - g.pos.x,
        z = j.z - g.pos.z,
        d = Math.hypot(x, z)
      if (a.t || !this.local(i) || d > (g.spin ? 2.55 : 1.48)) return
      a.t = 1.25
      a.dx = d ? x / d : 1
      a.dz = d ? z / d : 0
      g.add(20, 4)
      g.burst(g.pos)
      g.ding('bonk')
    })
  }
  tracked = -1
  timer = 0
  constructor(private g: Game) {}
  get night() {
    return this.hour >= 19 || this.hour < 5.5
  }
  hour = 14
  get time() {
    const minutes = Math.floor(this.hour * 60)
    return [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')
  }
  skip() {
    this.hour = this.night ? 6 : this.hour < 11 ? 12 : this.hour < 17 ? 17.8 : 20
  }
  get done() {
    return this.progress.filter((x) => x === -1).length
  }
  get nextRing() {
    return this.progress[2] > 0 ? trail[this.progress[2] - 1] : undefined
  }
  target(i: number) {
    const step = this.progress[i]
    if (step <= 0) return jobs[i].start
    return [step === 1 ? 'bund' : 'creek', 'gift', 'park', step === 1 ? 'green' : 'aquarium'][i]
  }
  hint(i: number) {
    const step = this.progress[i]
    if (step < 0) return '已完成'
    if (!step) return '找' + jobs[i].person + ' · E 接单'
    return [
      (this.night ? '' : '切到夜晚 · ') + (step === 1 ? '外滩' : '外白渡桥') + '举爪 Q',
      '纪念品店 · E 交货',
      (this.timer ? this.timer.toFixed(1) + ' 秒 · ' : '') + '穿过光圈 ' + step + '/4',
      step === 1 ? '中心绿地 · E 喷泉跳' : '回水族馆 · E 喂鱼',
    ][i]
  }
  local(i: number) {
    const j = jobs[i],
      p = this.g.pos
    return (
      !!this.g.city &&
      this.g.city.district === (i === 3 ? 'east' : 'west') &&
      Math.hypot(p.x - j.x, p.z - j.z) < 3.25 &&
      p.y < 2
    )
  }
  talk() {
    const g = this.g
    if (!g.city || g.dead || g.roll) return false
    const i = jobs.findIndex((_, k) => !this.toss[k].t && this.local(k) && !this.progress[k])
    if (i < 0) return false
    const j = jobs[i]
    g.context = 'E · ' + j.person + '「' + j.name + '」'
    if (!g.input.press('KeyE')) return true
    this.tracked = i
    this.progress[i] = 1
    g.notify(j.line, 3)
    g.ding('chirp')
    return true
  }
  pose() {
    const g = this.g,
      p = g.pos,
      step = this.progress[0]
    if (step < 1 || !g.city || g.city.district !== 'west' || p.y > 2) return
    if ((step === 1 ? Math.hypot(p.x, p.z + 42) : Math.hypot(p.x + 64, p.z + 30)) > 6.6) return
    if (!this.night) {
      g.notify('等到夜晚再拍，点时钟切换时段', 2)
      return
    }
    if (step === 1) {
      this.progress[0] = 2
      g.news.post(
        'night-bund',
        '夜拍',
        '第一张成片 · 外滩举爪',
        '阿岚收到了照片。下一站，外白渡桥。',
        0.12,
      )
      g.notify('下一张 · 去外白渡桥上举爪', 2)
    } else this.complete(0)
  }
  action(id: string) {
    if (id === 'gift' && this.progress[1] === 1) this.complete(1)
    if (id === 'green' && this.progress[3] === 1) {
      this.progress[3] = 2
      this.g.notify('水花满分！回水族馆喂鱼', 2)
    }
    if (id === 'aquarium' && this.progress[3] === 2) this.complete(3)
  }
  tick(dt: number) {
    this.toss.forEach((a) => (a.t = Math.max(0, a.t - dt)))
    if (this.g.started) this.hour = (this.hour + dt / 20) % 24
    if (this.timer) {
      this.timer = Math.max(0, this.timer - dt)
      if (!this.timer) {
        this.progress[2] = 1
        this.g.notify('超时啦，回第一圈再试一次', 2)
      }
    }
    const ring = this.nextRing,
      p = this.g.pos
    if (
      !ring ||
      this.g.roam.area !== 'west' ||
      this.g.city?.ride ||
      p.y > 3 ||
      Math.hypot(p.x - ring[0], p.z - ring[1]) > 2.1
    )
      return
    if (this.progress[2] === 1) this.timer = 18
    if (this.progress[2] === trail.length) {
      this.timer = 0
      this.complete(2)
    } else {
      this.progress[2]++
      this.g.burst(p, 12)
      this.g.ding('jump')
    }
  }
  private complete(i: number) {
    const g = this.g,
      j = jobs[i]
    this.progress[i] = -1
    if (this.tracked === i) this.tracked = this.progress.findIndex((x) => x > 0)
    g.add(550, 0)
    g.burst(g.pos, 26)
    g.news.social(
      'errand' + i,
      '街坊委托',
      j.news,
      j.person + '的委托「' + j.name + '」完成。今天的城市小帮手获得了 550 分。',
      820,
      '这位帮手能再来一趟吗？',
      0.19,
    )
    g.celebrations.push({ type: '委托完成 · +550', label: j.name })
    if (this.done === jobs.length) g.award('neighbor')
    g.ding('chirp')
  }
}
