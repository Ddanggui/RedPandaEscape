import { Yuyuan } from './yuyuan'
import { flying } from './impacts'
import { stations } from './metro'
import type { District } from './roam'
import { Jingan, boulevard } from './jingan'
import { Festival } from './fair'
import type { Game } from './game'
import { pier, dock, tower, voyage, PearlRun, cabAt } from './pudong'
import { bund, spots, near, rideDuration, carX, traffic, streets, walkSignal } from './city'

export class CityRun {
  time = 0
  ride = 0
  returning = false
  bounce = 0
  steam = 0
  caughtBun = false
  won = false
  district: District = 'west'
  get east() {
    return this.district === 'east'
  }
  get fair() {
    return this.district === 'fair'
  }
  bazaar: Yuyuan
  get yu() {
    return this.district === 'yu'
  }
  get jing() {
    return this.district === 'jing'
  }
  get cars() {
    return this.yu ? [] : this.jing ? boulevard : traffic
  }
  autumn: Jingan
  origin = 1
  destination = 2
  festival: Festival
  board(to: number) {
    if (this.g.menu !== 'metro' || !stations[to] || to === this.origin) return
    this.destination = to
    this.depart(false)
  }
  ferry = false
  waved = false
  pearl: PearlRun
  constructor(private g: Game) {
    this.pearl = new PearlRun(g)
    this.bazaar = new Yuyuan(g)
    this.autumn = new Jingan(g)
    this.festival = new Festival(g)
  }
  get busy() {
    return !!(this.ride || this.pearl.height || this.festival.ride)
  }
  sail() {
    this.depart(true)
  }
  depart(byBoat: boolean) {
    const g = this.g
    this.returning = byBoat ? this.east : this.origin > this.destination
    this.ferry = byBoat
    this.waved = false
    g.drop(false)
    if (this.district !== 'west') g.switchBank('west')
    this.ride = byBoat ? voyage : rideDuration
    g.panel('')
    g.spin = g.roll = g.charge = g.show = g.showCd = g.jumpBuffer = g.coyote = g.toastTime = 0
    g.dead = false
    g.facing = 0
    g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
    g.news.special = undefined
    g.news.pending = []
    for (const b of g.bits) {
      b.life = 0
      b.m.visible = false
    }
    if (!byBoat) this.headline(2)
    else {
      g.news.social(
        'voyage',
        '轮渡',
        '东金线开船了，甲板上多了一条大尾巴',
        '小熊猫搭上了往返金陵东路与东昌路的轮渡。甲板上举手，试试能不能让海鸥入镜。',
        666,
        '靠窗的位置让给尾巴了。',
        2.3,
      )
      g.ding('chirp')
    }
  }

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
    if (this.yu) return this.bazaar.pose()
    if (this.jing) return this.autumn.pose()
    if (this.east || this.fair) return
    const g = this.g
    if (near(g.pos, spots[0])) this.headline(0)
    if (!this.won && near(g.pos, bund) && g.news.trends.size >= 2) {
      this.won = true
      g.add(1500, 0)
      g.award('cover')
      g.facing = 0
      g.input.reset()
      g.news.finish(g.score, g.catchCount)
      g.celebrations = [{ label: '外滩头版 · ' + g.score + ' 分', type: '上海特别版' }]
    }
  }
  whisk() {
    if (this.yu) return this.bazaar.whisk()
    if (this.jing) return this.autumn.whisk()
    if (this.east || this.fair) return
    if (this.steam <= 0 && near(this.g.pos, spots[1])) {
      this.steam = 2
      this.headline(1)
    }
  }
  interact() {
    const g = this.g,
      p = g.pos
    const index = stations.findIndex((s) => s.area === g.roam.area && near(p, s))
    if (index >= 0) {
      this.origin = index
      g.context = 'E · ' + stations[index].name + '站 · 选择目的地'
      if (g.input.press('KeyE')) g.panel('metro')
      return
    }
    if (this.yu) return this.bazaar.interact()
    if (this.jing) return this.autumn.interact()
    if (this.fair) {
      this.festival.interact()
      return
    }
    if (near(p, this.east ? dock : pier)) {
      g.context = this.east ? 'E · 乘轮渡回外滩' : 'E · 轮渡去陆家嘴'
      if (g.input.press('KeyE')) this.sail()
      return
    }
    if (this.east) {
      if (near(p, tower)) {
        g.context = 'E · 攀爬东方明珠'
        if (g.input.press('KeyE')) this.pearl.start()
      }
      return
    }
    const at = spots.findIndex((s) => near(p, s))
    const road = streets.findIndex((z) => Math.abs(z - p.z) < 6.6)
    if (at >= 0) {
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
    } else if (road >= 0 && p.x > -54 && !g.context)
      g.context = walkSignal(this.time, road) ? '绿灯 · 可以过街' : '车流通过 · 小心弹起'
  }
  tick(dt: number) {
    const g = this.g
    this.time += dt
    if (this.yu) {
      this.bazaar.tick(dt)
      return false
    }
    if (this.jing) {
      this.autumn.tick(dt)
      this.bounce = Math.max(0, this.bounce - dt)
      return false
    }
    if (this.fair) return this.festival.tick(dt)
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
      g.ding('bite')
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
    if (!this.ride) return this.east ? this.pearl.tick(dt) : false
    if (this.ferry && g.input.press('KeyQ') && !this.waved) {
      this.waved = true
      g.show = 1.65
      g.award('gull')
      g.add(250, 8)
      g.news.social(
        'gull',
        '江面',
        '小熊猫一举手，海鸥也张开了翅膀',
        '船上的摄影师抓拍到了这次跨物种合影。',
        820,
        '这张我要拿来当壁纸！',
        0,
      )
      g.ding('shutter')
    }
    this.ride = Math.max(0, this.ride - dt)
    g.input.reset()
    g.context = this.ferry
      ? this.waved
        ? '海鸥已入镜 · ' + (this.returning ? '金陵东路' : '东昌路') + '方向'
        : 'Q · 在甲板上和海鸥合影'
      : this.ride > 3.5
        ? '列车进站 · 请候车'
        : this.ride > 1.9
          ? '车门已开 · 自动上车'
          : '即将到达 · ' + stations[this.destination].name + '站'
    if (!this.ride) {
      if (g.news.latest?.id === 'trend2' && g.news.live > 0) g.news.live = 4.5
      const station = stations[this.destination]
      g.switchBank(this.ferry ? (this.returning ? 'west' : 'east') : station.area)
      g.npcs.forEach((n) => (n.model.root.visible = true))
      if (this.ferry && !this.returning) g.award('boat')
      const target = this.ferry ? (this.returning ? pier : dock) : station
      g.ding(this.ferry ? 'chirp' : 'metro')
      this.ferry = false
      g.show = 0
      g.context = ''
      if (this.east) {
        g.news.post(
          'lu',
          '浦东',
          '陆家嘴，向东方明珠出发！',
          '在塔前金圈按互动攀爬。到上球体后跳起，左右控制尾巴穿过金环，落到滨江。',
          0.45,
        )
      }

      g.pos.set(
        target.x,
        0.44,
        this.yu
          ? target.z + 3
          : this.jing
            ? 30.7
            : this.fair
              ? 31.4
              : target === dock
                ? 34.2
                : target.z + 0.25,
      )
      g.facing = this.yu || this.east || this.fair || this.jing ? Math.PI : 0
      g.sim.player.setTranslation(g.pos, true)
      g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
      g.aim.set(g.pos.x, 0.83, g.pos.z)
      g.input.yaw = 0
      g.input.pitch = this.jing ? 0.075 : this.fair ? 0.13 : target === dock ? 0.12 : 0.21
      g.input.distance = target === dock ? 7.2 : 5.55
      g.zoom = 0
      g.energy = 100
      if (this.yu) g.notify('豫园站 · 向东南走到九曲桥广场', 4)
      if (this.jing) g.notify('静安寺 · 点左上角找三件趣事', 3)
      if (this.fair) g.notify('欢迎来到迪滋尼 · 点左上角看乐园导览', 3)
    }
    return true
  }
  traffic() {
    if (this.yu) return
    const g = this.g,
      p = g.pos
    if (this.bounce || p.y > 2.35 || this.pearl.flying) return
    if (this.east) {
      for (let i = 0; i < 3; i++) {
        if (flying(g.scene, i)) continue
        const cab = cabAt(this.time, i)
        if (Math.hypot(p.x - cab.x, p.z - cab.z) > 1.9) continue
        this.bounce = 1.6
        g.sim.player.setTranslation({ x: p.x, y: 2.1, z: p.z }, true)
        g.sim.player.setLinvel(
          { x: 10 * Math.cos(cab.angle), y: 11, z: -10 * Math.sin(cab.angle) },
          true,
        )
        g.dead = false
        g.add(120, 6)
        g.award('bounce')
        g.ding('jump')
        g.burst(p)
        g.news.social(
          'roundabout',
          '环岛',
          '小熊猫在陆家嘴打到一辆弹射出租车',
          '绕过环形天桥，橘色乘客在车顶提前下车。',
          428,
          '师傅，去天上怎么打表？',
          0.33,
        )
        break
      }
      return
    }
    for (const [i, car] of this.cars.entries()) {
      if (flying(g.scene, i)) continue
      if (!this.jing && carX(this.time, car) < -54) continue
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
