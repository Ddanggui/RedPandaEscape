import type { Game } from './game'
import { bund, east, spots, near, rideDuration, carX, traffic, streets, walkSignal } from './city'

export class CityRun {
  time = 0
  ride = 0
  returning = false
  bounce = 0
  steam = 0
  caughtBun = false
  won = false
  constructor(private g: Game) {}
  headline(i: number) {
    const g = this.g
    if (!g.news.trend(i)) return
    g.add(350, 18)
    g.burst(g.pos, 25)
    if (i === 1) g.award('dumpling')
    if (i === 2) g.award('metro')
    if (g.news.trends.size === 3) g.award('cityStar')
    g.ding('chirp')
  }
  pose() {
    const g = this.g
    if (near(g.pos, spots[0])) this.headline(0)
    if (!this.won && near(g.pos, bund) && g.news.trends.size >= 2) {
      this.won = true
      g.add(1500, 0)
      g.award('cover')
      g.end = '登上外滩头版'
      g.facing = 0
      g.input.reset()
      g.news.finish(g.score, g.catchCount)
      g.celebrations = [{ label: '外滩头版 · ' + g.score + ' 分', type: '第三关完成' }]
    }
  }
  whisk() {
    if (this.steam <= 0 && near(this.g.pos, spots[1])) {
      this.steam = 2
      this.headline(1)
    }
  }
  interact() {
    const g = this.g,
      p = g.pos
    const at = spots.findIndex((s) => near(p, s))
    const back = near(p, east)
    const road = streets.findIndex((z) => Math.abs(z - p.z) < 6.6)
    if (at === 2 || back) {
      g.context = back ? 'E · 返回人民广场' : 'E · 搭地铁到外滩'
      if (g.input.press('KeyE')) {
        g.drop(false)
        this.ride = rideDuration
        this.returning = back
        g.input.reset()
        g.spin = g.roll = g.charge = g.show = g.showCd = 0
        g.dead = false
        g.facing = 0
        g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
        g.news.pending = []
        this.headline(2)
      }
    } else if (at >= 0) {
      const s = spots[at]
      g.context =
        at === 1 && this.steam > 0.77 && !this.caughtBun
          ? '空格 · 跳起来接小笼'
          : at === 0 && g.showCd > 0
            ? '举手冷却 · ' + Math.ceil(g.showCd) + ' 秒'
            : s.button + ' · ' + s.action
    } else if (near(p, bund)) {
      g.context = this.won
        ? '已登上头版 · 自由探索'
        : g.news.trends.size < 2
          ? '还差 ' + (2 - g.news.trends.size) + ' 条同城热搜'
          : g.showCd > 0
            ? '举手冷却 · ' + Math.ceil(g.showCd) + ' 秒'
            : 'Q · 举手拍外滩头版照'
    } else if (road >= 0 && !g.context)
      g.context = walkSignal(this.time, road) ? '绿灯 · 可以过街' : '车流通过 · 小心弹起'
  }
  tick(dt: number) {
    const g = this.g
    this.time += dt
    this.steam = Math.max(0, this.steam - dt)
    this.bounce = Math.max(0, this.bounce - dt)
    if (
      !this.caughtBun &&
      this.steam > 0.77 &&
      this.steam < 1.84 &&
      g.pos.y > 1.36 &&
      Math.hypot(g.pos.x + 9, g.pos.z - 10.76) < 2.36
    ) {
      this.caughtBun = true
      g.add(500, 12)
      g.energy = 100
      g.burst(g.pos, 32)
      g.ding('chirp')
      g.award('snack')
      g.news.social(
        'bunCatch',
        '追更',
        '飞天小笼有了下落，落进熊猫嘴里',
        '记者刚发完上一条，小熊猫就跳起来接住了一个。热腾腾的小笼包还补满了体力。',
        520,
        '不用调料，直接蘸着风吃。',
        0,
      )
    }
    if (!this.ride) return false
    this.ride = Math.max(0, this.ride - dt)
    g.input.reset()
    g.context =
      this.ride > 3.5
        ? '列车进站 · 请候车'
        : this.ride > 1.9
          ? '车门已开 · 自动上车'
          : '下一站 · ' + (this.returning ? '人民广场' : '外滩')
    if (!this.ride) {
      if (g.news.latest?.id === 'trend2' && g.news.live > 0) g.news.live = 4.5
      const target = this.returning ? spots[2] : east
      g.pos.set(target.x, 0.44, target.z + 0.25)
      g.sim.player.setTranslation(g.pos, true)
      g.aim.set(g.pos.x, 0.83, g.pos.z)
      g.input.yaw = 0
      g.input.pitch = 0.21
      g.zoom = 0
      g.energy = 100
      g.ding('chirp')
    }
    return true
  }
  traffic() {
    const g = this.g,
      p = g.pos
    if (this.bounce || p.y > 2.35) return
    for (const car of traffic) {
      if (Math.abs(car.z - p.z) > 1.3 || Math.abs(carX(this.time, car) - p.x) > (car.bus ? 3.55 : 2.1))
        continue
      this.bounce = 1.5
      g.sim.player.setTranslation({ x: p.x, y: car.bus ? 2.89 : 2.06, z: p.z }, true)
      g.sim.player.setLinvel({ x: car.dir * 3, y: 10, z: -2 }, true)
      g.dead = false
      g.burst(p)
      g.ding('jump')
      g.award('bounce')
      g.add(80, 6)
      g.news.social(
        'cab',
        '路况',
        '斑马线上空发现一颗弹跳毛球',
        '车顶变成了蹦床。司机探头张望，乘客已经把视频传上了同城热榜。',
        360,
        '刚才飞过去的是不是我的拼车搭子？',
        0.33,
      )
      return
    }
  }
}
