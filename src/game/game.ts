import { Collection } from './collection'
import { accrue } from './catalog'
import { YuyuanView } from '../art/yuyuanView'
import { yuWalls } from './yuyuan'
import { impacts, restore } from './impacts'
import { JinganView } from '../art/jinganView'
import { templeWalls } from './jingan'
import { FairView } from '../art/fairView'
import { fairWalls } from './fair'
import * as T from 'three'
import { cfg, clamp, angle, stars, wet, exitAt, read, save, awards, type Award } from './rules'
import { Panda } from '../art/panda'
import { Park } from '../art/park'
import { blob, box } from '../art/shapes'
import { crowd } from './people'
import { Physics, type Item } from './physics'
import { Input } from './input'
import { sound, type Effect } from '../audio/effects'
import { SafariPark } from '../art/safariPark'
import { Gazette } from './news'
import { garden, nearReport, parkPond, pads, atMainGate, free, zooScenery, landmarks } from './safari'
import { PudongView } from '../art/pudongView'
import { skyline } from './pudong'
import { CityView } from '../art/cityView'
import { CityRun } from './cityRun'
import { cityStart, cityScenery } from './city'
import { Roam, destinations, type District } from './roam'
import { slope } from './layout'

export class Game {
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(53, 1, 0.045, 95)
  park = new Park(this.scene)
  panda = new Panda()
  sim = new Physics(this.scene)
  npcs = crowd(this.scene)
  private gardenWorld?: {
    scene: T.Scene
    park: SafariPark
    sim: Physics
    npcs: ReturnType<typeof crowd>
  }
  private urbanWorld?: { scene: T.Scene; park: CityView; sim: Physics; npcs: ReturnType<typeof crowd> }
  private eastWorld?: { scene: T.Scene; park: PudongView; sim: Physics; npcs: ReturnType<typeof crowd> }
  private festivalWorld?: {
    scene: T.Scene
    park: FairView
    sim: Physics
    npcs: ReturnType<typeof crowd>
  }
  private yuWorld?: { scene: T.Scene; park: YuyuanView; sim: Physics; npcs: ReturnType<typeof crowd> }
  private jingWorld?: { scene: T.Scene; park: JinganView; sim: Physics; npcs: ReturnType<typeof crowd> }
  switchBank(area: District) {
    const fair = area === 'fair',
      east = area === 'east'
    if (this.city!.yu) this.city!.bazaar.leave()
    if (area === 'yu' && !this.yuWorld) {
      const scene = new T.Scene()
      this.yuWorld = {
        scene,
        park: new YuyuanView(scene),
        sim: new Physics(scene, false, true, area),
        npcs: crowd(scene, false, true, area),
      }
    }
    if (this.city!.jing) this.city!.autumn.leave()
    if (area === 'jing' && !this.jingWorld) {
      const scene = new T.Scene()
      this.jingWorld = {
        scene,
        park: new JinganView(scene),
        sim: new Physics(scene, false, true, area),
        npcs: crowd(scene, false, true, area),
      }
    }
    if (fair && !this.festivalWorld) {
      const scene = new T.Scene()
      this.festivalWorld = {
        scene,
        park: new FairView(scene),
        sim: new Physics(scene, false, true, 'fair'),
        npcs: crowd(scene, false, true, 'fair'),
      }
    }
    this.city!.district = area
    if (east && !this.eastWorld) {
      const scene = new T.Scene()
      this.eastWorld = {
        scene,
        park: new PudongView(scene),
        sim: new Physics(scene, false, true, 'east'),
        npcs: crowd(scene, false, true, 'east'),
      }
    }
    const world =
      area === 'yu'
        ? this.yuWorld!
        : area === 'jing'
          ? this.jingWorld!
          : fair
            ? this.festivalWorld!
            : east
              ? this.eastWorld!
              : this.urbanWorld!
    if (!this.roam.visited.has(area)) {
      world.npcs.forEach((n) => n.reset())
      world.sim.items.forEach((it) => world.sim.reset(it))
      this.roam.visited.add(area)
    }
    this.scene = world.scene
    this.sim = world.sim
    this.npcs = world.npcs
    this.scene.add(this.panda.root, this.shadow, ...this.bits.map((b) => b.m))
    this.zoom = 0
  }
  roam = new Roam(this)
  travel(id: string) {
    const d = destinations[id],
      r = this.roam
    if (!d || this.city?.ride || this.city?.festival.ride) return
    this.drop(false)
    if (this.indoor) {
      r.denOpen = this.open
      r.key = this.key
    }
    if (this.outside) r.gardenOpen = this.open
    if (this.city) {
      r.city = this.city
      if (this.city.yu) this.city.bazaar.leave()
      if (this.city.jing) this.city.autumn.leave()
      this.city.pearl.height = 0
      this.city.pearl.flying = false
      this.city.festival.portrait = 0
    }
    const area = d.area,
      city = area !== 'den' && area !== 'zoo'
    this.useWorld(d.area === 'zoo', city)
    if (city) {
      if (r.city) this.city = r.city
      this.switchBank(area)
    }
    if (!r.visited.has(d.area)) {
      this.sim.items.forEach((it) => this.sim.reset(it))
      r.visited.add(d.area)
    }
    this.key = this.indoor && r.key
    this.open = this.indoor ? r.denOpen : this.outside && r.gardenOpen
    this.sim.gate.setEnabled(!city && !this.open)
    this.reset(false)
    this.started = true
    this.pos.set(d.x, 0.44, d.z)
    this.aim.set(d.x, 0.83, d.z)
    this.sim.player.setTranslation(this.pos, true)
    this.input.yaw = d.yaw
    this.facing = d.yaw + Math.PI
    this.input.pitch =
      id === 'yuyuan'
        ? 0.068
        : id === 'jingan'
          ? 0.075
          : id === 'wheel' || id === 'sail'
            ? 0.025
            : id === 'dizney'
              ? 0.13
              : id === 'bund'
                ? 0.04
                : id === 'aquarium'
                  ? 0.035
                  : id === 'pearl' || id === 'road'
                    ? 0.12
                    : 0.21
    this.input.distance =
      id === 'yuyuan' ? 6.5 : id === 'aquarium' ? 4.48 : id === 'gift' ? 6.22 : id === 'bund' ? 6.8 : 5.6
    this.news.special = undefined
    this.news.pending = []
    this.news.live = 0
    this.toastTime = 0
    r.active = true
    this.ding('jump')
  }
  city?: CityRun
  get cityView() {
    return this.urbanWorld?.park
  }
  get indoor() {
    return !this.outside && !this.city
  }
  celebrations: { label: string; type: string }[] = []
  private exhibit = { scene: this.scene, sim: this.sim, npcs: this.npcs }
  news = new Gazette()
  outside = false
  padCd = 0
  zone = -1
  responses = [0, 0, 0]
  get alerted() {
    return this.npcs.some((n) => n.chasing)
  }
  get unlocked() {
    return this.data.routes.length > 0
  }
  get outdoor() {
    return this.gardenWorld?.park
  }
  useWorld(outside: boolean, city = false) {
    if (city && !this.urbanWorld) {
      const scene = new T.Scene()
      this.urbanWorld = {
        scene,
        park: new CityView(scene),
        sim: new Physics(scene, false, true),
        npcs: crowd(scene, false, true),
      }
    }
    this.city = city ? new CityRun(this) : undefined
    if (outside && !this.gardenWorld) {
      const scene = new T.Scene()
      this.gardenWorld = {
        scene,
        park: new SafariPark(scene),
        sim: new Physics(scene, true),
        npcs: crowd(scene, true),
      }
    }
    const world = city ? this.urbanWorld! : outside ? this.gardenWorld! : this.exhibit
    this.scene = world.scene
    this.sim = world.sim
    this.npcs = world.npcs
    this.outside = outside
    this.camera.far = city ? 245 : outside ? 196 : 95
    this.camera.updateProjectionMatrix()
    this.scene.add(this.panda.root, this.shadow, ...this.bits.map((b) => b.m))
    this.zone = -1
    this.padCd = 0
    this.zoom = 0
    this.shake = 0
  }
  enter(route: string) {
    if (this.roam.visited.has('zoo')) {
      this.travel('zoo')
      return
    }
    this.roam.denOpen = this.open
    this.roam.key = this.key
    this.roam.visited.add('zoo')
    this.drop(false)
    this.useWorld(true)
    this.sim.gate.setEnabled(true)
    this.sim.items.forEach((it) => this.sim.reset(it))
    this.open = this.key = false
    this.responses = [0, 0, 0]
    this.reset(false)
    this.started = true
    this.toastTime = 0
    this.facing = Math.PI
    this.outdoor!.gate.position.y = 0
    this.news.arrive(route)
    this.heat = 12
    this.ding('chirp')
  }
  enterCity(escaped = false) {
    this.roam.active = true
    if (this.roam.visited.has('west')) {
      this.travel('road')
      if (escaped) this.news.shanghai(true)
      return
    }
    this.roam.gardenOpen = this.outside && this.open
    this.roam.visited.add('west')
    this.drop(false)
    this.useWorld(false, true)
    this.eastWorld?.sim.items.forEach((it) => this.eastWorld!.sim.reset(it))
    this.eastWorld?.npcs.forEach((n) => n.reset())
    this.sim.items.forEach((it) => this.sim.reset(it))
    this.open = this.key = false
    this.reset(false)
    this.started = true
    this.toastTime = 0
    this.news.shanghai(escaped)
    this.ding('chirp')
  }
  resumeCity() {
    this.reset(true)
    this.enterCity()
  }
  resumeGarden() {
    if (!this.unlocked) return
    this.reset(true)
    this.enter(this.data.routes[0])
  }
  report(i: number) {
    if (!this.news.report(i)) return
    this.responses[i] = 4
    this.add(250, 16)
    this.burst(this.pos, 25)
    this.ding('chirp')
    if (this.news.featured.size === 2) this.award('reporter')
    if (this.news.featured.size === 3) this.award('all')
  }
  shadow = blob(this.scene, 0, 0, 0.86, 1.04)
  data = read()
  collection = new Collection(this)
  input: Input
  pos = new T.Vector3(0, 0.43, cfg.spawn[1])
  facing = 0.45
  aim = new T.Vector3()
  time = 0
  heat = 0
  score = 0
  energy = 100
  started = false
  key = false
  open = false
  held?: Item
  wet = false
  dead = false
  climbing = false
  roll = 0
  rollPhase = 0
  rollHits = 0
  rollSpeed = 0
  rollDir = 0
  charge = 0
  spin = 0
  show = 0
  showCd = 0
  grace = 0
  combo = 0
  chain = 0
  apples = 0
  capture = 0
  catchCount = 0
  shake = 0
  jumpBuffer = 0
  coyote = 0
  toast = ''
  toastTime = 0
  context = ''
  mode = ''
  menu = ''
  zoom = 0
  points = 0
  bits = Array.from({ length: 46 }, (_, i) => ({
    m: box(
      this.scene,
      ['#fff3b0', '#ff8b23', '#f2382e', '#fff9db'][i % 4],
      0,
      -5,
      0,
      0.084,
      0.11,
      0.066,
    ),
    v: new T.Vector3(),
    life: 0,
  }))
  constructor(canvas: HTMLCanvasElement) {
    this.scene.add(this.panda.root)
    this.input = new Input(canvas, () => {
      this.panel(this.menu ? '' : 'pause')
    })
    this.aim.set(0, 0.82, this.pos.z)
  }
  get level() {
    return stars(this.heat)
  }
  get keeper() {
    return this.npcs[0]
  }
  panel(n: string) {
    this.input.reset()
    if (n === 'news' || this.menu === 'special') this.news.special = undefined
    this.menu = n
  }
  notify(msg: string, seconds = 2) {
    this.toast = msg
    this.toastTime = seconds
  }
  ding(k: Effect) {
    sound(k, this.data.sound)
  }
  burst(p: T.Vector3, count = 9) {
    for (const b of this.bits)
      if (b.life <= 0) {
        b.m.position.copy(p)
        b.m.visible = true
        b.life = 0.35 + Math.random() * 0.44
        b.v.set(Math.random() * 6 - 3, 2 + Math.random() * 3, Math.random() * 6 - 3)
        if (!--count) break
      }
  }
  award(k: Award) {
    if (this.data.awards.includes(k)) return
    this.data.awards.push(k)
    this.ding('reward')
    save(this.data)
    this.celebrations.push({ label: awards[k], type: '成就解锁' })
    this.burst(this.pos, 14)
  }
  credit(points: number) {
    this.score += points
    this.data.best = Math.max(this.data.best, this.score)
    accrue(this.data.stash, points)
    save(this.data)
  }
  get reach() {
    return this.spin
      ? this.collection.has('orbit')
        ? 5.16
        : 2.58
      : this.collection.has('comet')
        ? 2.65
        : 1.53
  }
  add(n: number, h: number) {
    this.combo = this.chain > 0 ? Math.min(9, this.combo + 1) : 1
    this.chain = this.collection.has('leaf') ? 8 : 2.32
    this.points = n * this.combo * (this.collection.has('gold') ? 2 : 1)
    this.credit(this.points)
    if (Math.floor(this.score / 2000) > Math.floor((this.score - this.points) / 2000))
      this.celebrations.push({ label: this.score + ' 捣蛋分', type: '积分里程碑' })
    this.heat = clamp(this.heat + h, 0, 100)
    if (this.combo >= 5) this.award('combo')
  }
  drop(force = true) {
    const item = this.held
    if (!item) return
    item.held = false
    item.body.setEnabled(true)
    this.held = undefined
    item.body.setTranslation(item.obj.position, true)
    item.body.setLinvel(
      {
        x: Math.sin(this.facing) * (force ? 6 : 1),
        y: force ? 3 : 0.1,
        z: Math.cos(this.facing) * (force ? 6 : 1),
      },
      true,
    )
    item.cool = 1
  }
  reset(full: boolean) {
    this.drop(false)
    this.input.reset()
    if (full) {
      for (const w of [
        this.exhibit,
        this.gardenWorld,
        this.urbanWorld,
        this.eastWorld,
        this.festivalWorld,
        this.yuWorld,
        this.jingWorld,
      ])
        if (w) restore(w.scene)
      if (!this.indoor) this.useWorld(false)
      this.collection.reset()
      this.roam = new Roam(this)
      this.celebrations = []
      this.news = new Gazette()
      this.score = this.apples = this.catchCount = 0
      this.started = false
      this.key = this.open = false
      this.park.key.visible = true
      this.sim.gate.setEnabled(true)
      this.sim.items.forEach((it) => this.sim.reset(it))
      this.park.gate.rotation.y = 0
    }
    for (const b of this.bits) {
      b.life = 0
      b.m.visible = false
    }
    this.npcs.forEach((n) => n.reset())
    const start = this.city ? cityStart : this.outside ? garden.spawn : cfg.spawn[1]
    this.pos.set(0, 0.44, start)
    this.sim.player.setTranslation(this.pos, true)
    this.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
    this.aim.set(0, 0.82, this.pos.z)
    this.input.yaw = 0
    this.input.pitch = this.city ? 0.21 : this.outside ? 0.32 : 0.29
    this.input.distance = !this.indoor ? 5.55 : 4.86
    this.facing = !this.indoor ? Math.PI : 0.45
    this.menu = this.toast = this.context = ''
    this.heat =
      this.charge =
      this.chain =
      this.combo =
      this.show =
      this.roll =
      this.spin =
      this.capture =
      this.showCd =
      this.coyote =
      this.jumpBuffer =
        0
    this.climbing = this.dead = this.wet = false
    this.grace = 2
    this.energy = 100
    if (!full && this.city) this.notify('回到步行街，热搜和积分保留')
    else if (!full)
      this.notify(this.outside ? '被送回迎宾大道，头条和积分保留' : '回到小熊猫馆，进度已保留', 3)
  }
  nearest(apple = false) {
    let best: Item | undefined,
      d = 1.86
    for (const it of this.sim.items) {
      if (it.eaten || it.held || (apple && it.kind !== 'apple')) continue
      const n = this.pos.distanceTo(it.obj.position)
      if (n < d) {
        d = n
        best = it
      }
    }
    return best
  }
  interact() {
    const p = this.pos,
      i = this.input
    this.zone = this.outside ? nearReport(p.x, p.z) : -1
    const gate = this.outside && atMainGate(p.x, p.z)
    const nearKey = this.indoor && !this.key && this.park.key.position.distanceTo(p) < 2.04,
      nearDoor = this.indoor && !this.open && Math.abs(p.x) < 2.55 && p.z < -9.63
    const nearTree = this.indoor && Math.hypot(p.x - cfg.tree[0], p.z - cfg.tree[1]) < 2.02
    const apple = this.held?.kind === 'apple' ? this.held : this.nearest(true)
    const obj = this.nearest()
    this.context = this.climbing
      ? p.y > 3.46
        ? '跳跃 · 翻过西侧围栏'
        : '正在爬树…'
      : nearKey
        ? 'E · 拿金钥匙'
        : nearDoor
          ? this.key
            ? 'E · 打开正门'
            : '需要鲜果铺前的金钥匙'
          : nearTree
            ? 'E · 爬树'
            : apple
              ? 'E · 吃苹果'
              : this.held
                ? '右键 · 扔出去'
                : obj
                  ? '右键 · 叼住道具'
                  : ''
    if (this.outside) {
      if (gate)
        this.context = this.open
          ? '大门已开，冲出去！'
          : this.news.ready
            ? 'E · 拉开正门'
            : '门卫还在，先制造两条动物头条'
      else if (this.zone >= 0 && !this.news.featured.has(this.zone)) {
        const l = landmarks[this.zone]
        this.context = l.button + ' · ' + l.action
      }
    }
    this.city?.interact()
    if (!this.city?.busy) {
      if (!this.roam.stories.talk()) this.roam.interact()
    }
    if (this.city?.busy || this.menu) return
    if (!this.climbing && i.press('KeyC')) {
      if (this.held) {
        this.drop()
        this.ding('jump')
      } else if (obj) {
        this.held = obj
        obj.held = true
        obj.body.setEnabled(false)
        this.ding('bonk')
      } else this.notify('靠近道具再叼住', 1)
    }
    if (!i.press('KeyE') || this.climbing) return
    if (gate) {
      if (this.open) return
      if (!this.news.ready) {
        this.notify('任选两个动物区制造新闻')
        return
      }
      this.open = true
      this.sim.gate.setEnabled(false)
      this.ding('bonk')
      this.news.post(
        'gate',
        '快讯',
        '门卫赶去疏导游客，正门已经打开',
        '眼下只差最后几步。穿过绿色闸门，跑到大门外！',
      )
      return
    }
    if (this.zone === 2 && !this.news.featured.has(2)) {
      this.report(2)
      return
    }
    if (nearKey) {
      this.key = true
      this.park.key.visible = false
      this.add(100, 16)
      this.award('key')
      this.ding('chirp')
    } else if (nearDoor) {
      if (this.key) {
        this.open = true
        this.sim.gate.setEnabled(false)
        this.notify('大门打开了，快跑！')
        this.ding('bonk')
      } else this.notify('金钥匙在鲜果铺前面')
    } else if (nearTree) {
      this.drop(false)
      this.climbing = true
      this.roll = this.spin = 0
      this.dead = false
      this.facing = -Math.PI / 2
      this.show = 0
      this.charge = 0
      this.ding('jump')
    } else if (apple) {
      if (this.held === apple) this.held = undefined
      apple.held = false
      apple.eaten = true
      apple.body.setEnabled(false)
      this.energy = 100
      this.add(30, 2)
      this.notify('苹果 +30 · 体力恢复')
      if (++this.apples >= 3) this.award('food')
      this.ding('bite')
    } else
      this.notify(
        this.city
          ? '靠近地铁口乘车，或吃苹果恢复体力'
          : this.outside
            ? '在竹林敲铃、吃苹果或在正门开闸'
            : '靠近苹果、金钥匙、攀爬树或正门',
        1.6,
      )
  }
  attack() {
    this.city?.whisk()
    this.spin = 0.34
    this.shake = 0.12
    this.show = 0
    this.ding('sweep')
  }
  scare() {
    if (this.showCd > 0) return
    this.show = 1.6
    this.showCd = this.collection.has('moon') ? 0 : 4.5
    if (this.collection.has('carp')) this.spin = 0.42
    this.ding('chirp')
    this.facing = this.input.yaw
    let photos = 0
    for (const n of this.npcs)
      if (n.pos.distanceTo(this.pos) < (this.collection.has('moon') ? 14 : 6.8)) {
        n.set(n.keeper ? 'stun' : 'photo', n.keeper ? 2.9 : 3.15)
        if (!n.keeper) photos++
      }
    this.add(photos * 20 + 10, 8)
    this.notify(photos ? photos + ' 名游客正在拍照！' : '嗷！我可是猛兽', 1.45)
    if (photos) this.ding('shutter')
    if (photos >= 3) {
      this.award('photo')
      if (this.zone !== 0 && !this.city)
        this.news.post(
          'fan',
          '人气',
          photos + ' 名游客同时按下快门',
          '小熊猫试图用举手吓退围观人群，结果收获了一群摄影师。',
        )
    }
    if (this.zone === 0) this.report(0)
    this.city?.pose()
    this.roam.stories.pose()
  }
  motion(dt: number) {
    const p = this.pos,
      b = this.sim.player,
      i = this.input,
      k = i.axes(),
      move = Math.hypot(k.x, k.z) > 0.13
    const v = b.linvel()
    if (i.press('Space')) this.jumpBuffer = 0.17
    if (this.climbing) {
      const h = Math.min(3.58, p.y + dt * 3.1)
      b.setTranslation({ x: -9.82, y: h, z: 3.07 }, true)
      b.setLinvel({ x: 0, y: 0.25, z: 0 }, true)
      if (h > 3.49) {
        this.award('tree')
        if (this.jumpBuffer > 0) {
          this.climbing = false
          this.jumpBuffer = 0
          this.ding('roll')
          this.roll = 0.88
          this.rollSpeed = 8.7
          this.rollDir = -Math.PI / 2
          this.rollHits = 0
          b.setLinvel({ x: -9, y: 4, z: 0 }, true)
        }
      }
      return
    }
    if (i.press('KeyF')) {
      this.dead = !this.dead
      this.roll = this.show = this.charge = 0
      if (this.dead) {
        this.drop(false)
        this.ding('bonk')
        if (this.npcs.some((n) => n.chasing && n.pos.distanceTo(p) < 6)) {
          this.heat = 0
          for (const n of this.npcs) if (n.keeper) n.set('stun', 3.2)
          this.news.post(
            'dead',
            '目击',
            '追捕中断，嫌疑熊就地睡着了',
            '工作人员上前查看时，地上的毛团翻了个身。',
          )
          this.award('fake')
        }
      }
    }
    if (this.dead) {
      if (move || this.jumpBuffer > 0) this.dead = false
      else return
    }
    if (i.press('KeyQ') && this.roll <= 0) this.scare()
    if (i.press('KeyX') && this.spin <= 0 && this.roll <= 0) this.attack()
    const grounded = this.sim.grounded() && v.y < 2.2
    if (grounded) {
      this.coyote = 0.105
      this.collection.extraJump = true
    }
    if ((i.held('KeyR') || i.press('KeyR')) && this.roll <= 0 && this.energy >= 12)
      this.charge = Math.min(1, this.charge + dt * 1.16)
    if (this.charge > 0 && !i.held('KeyR')) {
      this.roll = 0.65 + this.charge * 0.47
      this.rollSpeed = (8.4 + this.charge * 5) * (this.collection.has('comet') ? 1.65 : 1)
      this.rollHits = 0
      this.rollDir = move ? Math.atan2(k.x, k.z) : i.yaw + Math.PI
      this.energy -= 12
      this.charge = this.show = 0
      this.drop(false)
      this.ding('roll')
    }
    const sprint =
      (i.held('ShiftLeft') || i.held('ShiftRight') || Math.hypot(i.stickX, i.stickY) > 0.96) &&
      move &&
      this.energy > 1 &&
      !this.charge &&
      !this.roll
    let speed = this.charge > 0 ? 1.8 : sprint ? cfg.sprint : cfg.walk
    if (this.roam.speed > 0) speed *= 1.55
    if (this.collection.has('rainbow')) speed *= 1.25
    if (this.collection.has('neon')) speed *= 1.65
    if (this.wet && !this.collection.has('tide')) speed *= 0.57
    if (move && this.show < 1.36) this.show = 0
    if (this.show > 0) speed = 0
    if (move && this.show <= 0) this.facing = angle(this.facing, Math.atan2(k.x, k.z), 0.235)
    this.energy = clamp(
      this.energy + dt * (sprint ? -18 : this.roll > 0 || this.charge ? 0 : 10),
      0,
      100,
    )
    let vx = k.x * speed,
      vz = k.z * speed,
      vy = v.y
    if (this.roll > 0) {
      if (move) this.rollDir = angle(this.rollDir, Math.atan2(k.x, k.z), 0.043)
      this.rollSpeed = clamp(
        this.rollSpeed + (this.indoor && slope(p.x, p.z) > 0 ? Math.cos(this.rollDir) * 6 : -1) * dt,
        6,
        this.collection.has('comet') ? 23 : 15,
      )
      this.facing = this.rollDir
      vx = Math.sin(this.rollDir) * this.rollSpeed
      vz = Math.cos(this.rollDir) * this.rollSpeed
      this.rollPhase += this.rollSpeed * dt * 2.3
    }
    if (this.collection.has('soda') && vy < -2.6) vy = -2.6
    if (
      this.jumpBuffer > 0 &&
      (this.coyote > 0 || (this.collection.has('cloud') && this.collection.extraJump))
    ) {
      if (this.coyote <= 0) {
        this.collection.extraJump = false
        this.burst(p, 12)
      }
      vy = this.roam.spring > 0 ? 13.5 : this.collection.has('tide') ? 11.9 : cfg.jump
      this.coyote = this.jumpBuffer = 0
      this.show = 0
      this.ding('jump')
    }
    if (
      this.outside &&
      !this.padCd &&
      p.y < 0.8 &&
      pads.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1.42)
    ) {
      this.padCd = 1.5
      vy = 13.8
      this.coyote = 0
      this.jumpBuffer = 0
      this.ding('jump')
      this.burst(p)
      this.news.post(
        'jump',
        '游乐',
        '弹跳垫上飞起一只小熊猫',
        '园方提醒，弹跳垫本来只供游客体验。',
        0.52,
      )
    }
    if (this.city?.east && this.roam.spray > 3.94 && Math.hypot(p.x - 20, p.z + 31) < 6) vy = 19
    const gain = this.roll > 0 ? 0.48 : grounded ? 0.34 : 0.078
    b.setLinvel({ x: v.x + (vx - v.x) * gain, y: vy, z: v.z + (vz - v.z) * gain }, true)
  }
  collisions() {
    for (const it of this.sim.items) {
      if (it.held || it.eaten) continue
      it.cool -= cfg.dt
      if (it.cool > 0) continue
      const q = it.body.translation(),
        x = q.x - this.pos.x,
        z = q.z - this.pos.z,
        d = Math.hypot(x, z),
        v = it.body.linvel()
      const direct =
        d < (this.spin || this.roll ? this.reach - 0.25 : 0.86) && Math.abs(q.y - this.pos.y) < 1.3
      if (direct && (this.spin > 0 || this.roll > 0 || Math.hypot(v.x, v.z) > 1.35)) {
        const force = this.spin > 0 ? 12 : this.roll > 0 ? 15 : 3
        it.body.setLinvel(
          { x: (x / (d || 1)) * force, y: force * 0.58, z: (z / (d || 1)) * force },
          true,
        )
        it.body.setAngvel({ x: force, y: 3, z: -4 }, true)
        this.shake = 0.076
        if (this.roll > 0 && ++this.rollHits >= 3) this.award('roll')
      } else if (Math.hypot(v.x, v.z) < 3.45 || this.time < 0.6) continue
      it.cool = 1.65
      this.award('first')
      this.add(10, 4)
      if (this.combo >= 5)
        this.news.post(
          'combo',
          '现场',
          (this.city ? '街头' : '园区') + '上演毛球保龄球，连击突破五次',
          '目击者说，一道橘色闪电过去，路锥和木箱就换了位置。',
        )
      this.ding('bonk')
      this.burst(it.obj.position, 5)
    }
  }
  step() {
    const dt = cfg.dt,
      i = this.input
    if (this.menu) return
    if (!this.city?.busy) {
      if (i.press('KeyB')) {
        this.panel('book')
        return
      }
      if (i.press('KeyH')) {
        this.panel('home')
        return
      }
    }
    if (i.press('KeyT')) this.roam.stories.skip()
    if (i.press('KeyJ') && !this.city?.ride && !this.city?.festival.ride) {
      this.panel('jobs')
      return
    }
    if (i.press('KeyM') && !this.city?.ride && !this.city?.festival.ride) {
      this.panel('world')
      return
    }
    if (i.press('KeyN')) {
      this.panel('news')
      return
    }
    this.time += dt
    this.roam.tick(dt)
    if (this.started) this.news.tick(dt)
    this.padCd = Math.max(0, this.padCd - dt)
    if (this.outside) for (let j = 0; j < 3; j++) this.responses[j] = Math.max(0, this.responses[j] - dt)
    if (i.taps.size || i.keys.size || i.stickX || i.stickY) this.started = true
    for (const k of [
      'show',
      'showCd',
      'roll',
      'spin',
      'grace',
      'chain',
      'shake',
      'toastTime',
      'jumpBuffer',
      'coyote',
    ] as const)
      this[k] = Math.max(0, this[k] - dt)
    this.heat = Math.max(0, this.heat - dt * (this.dead ? 10 : 1.45))
    if (this.city?.tick(dt)) return
    if (!this.city?.pearl.flying) {
      this.interact()
      if (this.city?.busy || this.menu) return
      this.motion(dt)
    }
    this.sim.world.step()
    i.taps.clear()
    this.pos.copy(this.sim.player.translation())
    const p = this.pos
    if (p.y < -2) {
      this.reset(false)
      return
    }
    if (this.city?.pearl.flying) {
      this.city.pearl.afterStep()
    }
    this.collection.tick(dt)
    impacts(this)
    this.roam.stories.strike()
    if (this.city?.fair) this.city.festival.strike()
    else this.city?.traffic()
    this.collisions()
    let caught = false
    for (const n of this.npcs) {
      if ((this.spin || this.roll) && p.y < 2 && n.pos.distanceTo(p) < this.reach) n.launch(this)
      if (
        n.tick(
          p,
          this.time,
          dt,
          this.heat,
          this.dead,
          this.started,
          this.outside && this.news.ready,
          this.roam.stories.night,
          !!this.roam.dance,
          this.city?.time ?? 0,
        )
      )
        caught = true
    }
    if (caught && !this.grace && !this.collection.has('crystal')) this.capture += dt
    else this.capture = Math.max(0, this.capture - dt * 3)
    if (this.capture > 0.86) {
      this.catchCount++
      this.news.post(
        'caught' + Math.min(3, this.catchCount),
        '追踪',
        '第 ' + this.catchCount + ' 次被抓，逃跑计划仍在继续',
        '饲养员把小熊猫送回了' + (this.outside ? '迎宾大道' : '展馆') + '，现场留下的捣蛋记录依然有效。',
      )
      this.reset(false)
      return
    }
    if ((this.outside ? parkPond(p.x, p.z) : this.indoor && wet(p.x, p.z)) && p.y < 0.8) {
      if (this.outside && this.roll) this.report(1)
      if (!this.wet) {
        this.burst(p)
        this.ding('splash')
        this.award('water')
      }
      this.wet = true
    } else this.wet = false
    if (this.outside && free(p.x, p.z, this.open)) {
      this.add(1000, 0)
      this.award('free')
      this.enterCity(true)
      return
    }
    const route = !this.indoor ? '' : exitAt(p.x, p.z, this.open)
    if (route) {
      this.add(500, 0)
      this.award('escape')
      if (!this.data.routes.includes(route)) this.data.routes.push(route)
      save(this.data)
      this.enter(route)
      return
    }
    for (const b of this.bits)
      if (b.life > 0) {
        b.v.y -= 12 * dt
        b.m.position.addScaledVector(b.v, dt)
        b.m.rotation.x += dt * 10
        b.life -= dt
        b.m.visible = b.life > 0
      }
  }
  draw(dt: number) {
    const t = this.time,
      p = this.pos,
      i = this.input
    if (this.outside) this.outdoor!.update(t, this.open, p, this.responses, this.news.featured)
    else if (this.indoor) this.park.update(t, this.open)
    this.sim.sync()
    const v = this.sim.player.linvel()
    this.mode = this.city?.pearl.flying
      ? 'glide'
      : this.dead
        ? 'dead'
        : this.climbing || this.city?.pearl.height
          ? 'climb'
          : this.roll
            ? 'roll'
            : this.show
              ? 'show'
              : 'walk'
    const body = this.panda.root
    body.position.copy(p)
    body.position.y -= 0.43 + (this.wet ? 0.145 : 0)
    body.rotation.set(0, this.facing, 0)
    this.panda.cap.visible = this.roam.hat === 'gift'
    this.panda.blooms.visible = this.roam.hat === 'flowers'
    if (this.roam.dance && this.city && this.city.district === 'west' && Math.hypot(p.x, p.z - 68) < 6) {
      body.position.y += Math.abs(Math.sin(t * 6)) * 0.43
      body.rotation.y += Math.sin(t * 5) * 0.93
      this.mode = 'show'
    }
    body.scale.set(
      1 + this.charge * 0.11,
      1 - this.charge * 0.23,
      this.roll ? 0.72 : 1 + this.charge * 0.11,
    )
    this.panda.animate(
      t,
      dt,
      Math.hypot(v.x, v.z),
      this.mode,
      this.rollPhase,
      this.spin ? Math.PI * 2 * (1 - this.spin / 0.34) : 0,
    )
    if (this.held) {
      this.held.obj.position
        .copy(p)
        .add(new T.Vector3(Math.sin(this.facing) * 1.19, 0.12, Math.cos(this.facing) * 1.19))
      this.held.obj.rotation.y = this.facing
    }
    this.shadow.position.set(
      p.x,
      !this.indoor ? (this.wet ? 0.073 : 0.04) : Math.max(0.035, slope(p.x, p.z) + 0.04),
      p.z,
    )
    this.shadow.rotation.x =
      -Math.PI / 2 + (this.indoor && slope(p.x, p.z) > 0 && p.z > -9.4 ? 0.367 : 0)
    this.aim.lerp(new T.Vector3(p.x, p.y + 0.39 + this.charge * 0.16, p.z), 1 - Math.exp(-dt * 15))
    const dir = new T.Vector3(
      Math.sin(i.yaw) * Math.cos(i.pitch),
      Math.sin(i.pitch),
      Math.cos(i.yaw) * Math.cos(i.pitch),
    )
    let dist = i.distance + (this.roll ? 0.65 : 0)
    // Sweep toward the camera, avoiding the kiosk and tree trunks.
    for (let u = 0.7; u < dist; u += 0.18) {
      const x = p.x + dir.x * u,
        z = p.z + dir.z * u,
        y = this.aim.y + dir.y * u
      if (!this.indoor) {
        if (
          (this.city?.yu
            ? yuWalls
            : this.city?.jing
              ? templeWalls
              : this.city?.fair
                ? fairWalls
                : this.city?.east
                  ? skyline
                  : this.city
                    ? cityScenery
                    : zooScenery
          ).some(
            (b) =>
              y < b.h + 0.32 && Math.abs(x - b.x) < b.w / 2 + 0.25 && Math.abs(z - b.z) < b.d / 2 + 0.25,
          )
        ) {
          dist = Math.max(1.2, u - 0.12)
          break
        }
        continue
      }
      if (
        (y < 3.2 && Math.abs(x + 6) < 2.14 && Math.abs(z + 3.7) < 1.33) ||
        [
          [-10, 2],
          [-9, -7],
          [10, 8],
          [-6.8, 9.8],
          [11, -3.8],
        ].some(([a, b]) => Math.hypot(x - a, z - b) < 0.73)
      ) {
        dist = Math.max(1.28, u - 0.15)
        break
      }
    }
    this.zoom =
      dist < this.zoom || !this.zoom ? dist : T.MathUtils.lerp(this.zoom, dist, 1 - Math.exp(-dt * 5))
    const cam = this.camera
    cam.position.copy(this.aim).addScaledVector(dir, this.zoom)
    const edge = this.city
      ? 0
      : this.outside
        ? Math.max(Math.abs(cam.position.x) - 41.25, cam.position.z - 44.5)
        : Math.max(Math.abs(cam.position.x) - 12.55, Math.abs(cam.position.z) - 11.75)
    if (edge > 0) cam.position.y = Math.max(cam.position.y, 2.15 + Math.min(1.82, edge * 0.87))
    // When backing against a storefront, lift the camera over the player
    // instead of forcing it into the facade at minimum follow distance.
    if ((this.city?.jing || this.city?.yu) && dist < 2.5) {
      const lift = 1 - T.MathUtils.smoothstep(dist, 1.2, 2.5)
      cam.position.lerp(this.aim, lift * 0.87)
      cam.position.y += lift * 3.16
    }
    cam.position.x += this.shake * Math.sin(t * 125)
    cam.lookAt(
      this.aim.x,
      this.aim.y + (cam.aspect < 1 ? 0.22 : 0.53) * Math.min(1, this.zoom / 4.5),
      this.aim.z,
    )
    if (this.city?.yu) this.yuWorld!.park.update(this, this.city.bazaar)
    else if (this.city?.jing) this.jingWorld!.park.update(this, this.city)
    else if (this.city?.fair) this.festivalWorld!.park.update(this, this.city.festival)
    else if (this.city?.east) this.eastWorld!.park.update(this, this.city)
    else if (this.city) this.cityView!.update(this, this.city)
  }
}
