import { fruits, restoreStash, accrue, drawOutfit, outfits, duration } from '../src/game/catalog'
import { destinations } from '../src/game/roam'
import { blocks } from '../src/game/layout'
import { walls as safariWalls } from '../src/game/safari'
import { cityWalls } from '../src/game/city'
import { eastWalls } from '../src/game/pudong'
import { templeWalls } from '../src/game/jingan'
import { fairWalls } from '../src/game/fair'
import { yuWalls, inWater } from '../src/game/yuyuan'
import { fish, bends, basket, court, shore } from '../src/game/yuyuan'
import { beforeAll, describe, it, expect, vi } from 'vitest'
import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { loose, flying, bindProp } from '../src/game/impacts'
import { carX, traffic } from '../src/game/city'
import { Game } from '../src/game/game'
import { exitAt, stars, wet } from '../src/game/rules'
// Replace only the output devices. Run actual input mapping, state machine and Rapier ticks.
vi.hoisted(() => {
  vi.stubGlobal('document', {
    createElement: () => ({
      getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
    getElementById: () => ({ style: {} }),
    querySelectorAll: () => [],
  })
  vi.stubGlobal('addEventListener', () => {})
})
vi.mock('../src/audio/effects', () => ({ sound: () => {} }))
vi.mock('../src/art/park', () => ({
  Park: class {
    key = new T.Group()
    gate = new T.Group()
    constructor() {
      this.key.position.set(-4, 1.27, -1.35)
    }
    update() {}
  },
}))
vi.mock('../src/art/pudongView', () => ({
  PudongView: class {
    update() {}
  },
}))
vi.mock('../src/art/cityView', () => ({
  CityView: class {
    update() {}
  },
}))
vi.mock('../src/art/safariPark', () => ({
  SafariPark: class {
    gate = new T.Group()
    update() {}
  },
}))
vi.mock('../src/art/yuyuanView', () => ({ YuyuanView: class {} }))
vi.mock('../src/art/jinganView', () => ({
  JinganView: class {
    update() {}
  },
}))
vi.mock('../src/art/fairView', () => ({
  FairView: class {
    update() {}
  },
}))
let g: Game
function ticks(n: number, keys: string[] = []) {
  for (const k of keys) g.input.keys.add(k)
  for (let i = 0; i < n; i++) {
    g.step()
    g.sim.sync()
  }
  g.input.keys.clear()
}
function start(x: number, z: number) {
  g.reset(true)
  g.sim.player.setTranslation({ x, y: 0.45, z }, true)
  ticks(8)
}
function tap(k: string) {
  g.input.taps.add(k)
  ticks(1)
}
beforeAll(async () => {
  await R.init()
  g = new Game({ addEventListener: () => {} } as unknown as HTMLCanvasElement)
})
describe('Zoo simulation', () => {
  it('calibrates heat and pond', () => {
    expect([0, 1, 21, 99, 110].map(stars)).toEqual([0, 1, 2, 5, 5])
    expect(wet(7, 2)).toBeTruthy()
    expect(wet(0, 0)).toBeFalsy()
  })
  it('keeps a closed entrance solid', () => {
    start(0, -10)
    ticks(60, ['KeyW'])
    expect(g.pos.z).toBeGreaterThan(-12)
    expect(exitAt(0, -12, false)).toBe('')
  })
  it('collects a key and unlocks the main gate', () => {
    start(-4, -1.4)
    tap('KeyE')
    expect(g.key).toBe(true)
    ticks(56, ['KeyD'])
    ticks(133, ['KeyW', 'ShiftLeft'])
    tap('KeyE')
    expect(g.open, JSON.stringify(g.pos)).toBe(true)
    ticks(44, ['KeyW'])
    expect(g.news.route).toBe('钥匙开门')
    expect(g.menu).toBe('')
    expect(g.outside).toBe(true)
    expect(g.score).toBeGreaterThanOrEqual(600)
  })
  it('climbs the trunk and clears the west fence', () => {
    start(-9, 2.9)
    tap('KeyE')
    ticks(76)
    expect(g.pos.y).toBeGreaterThan(3.4)
    tap('Space')
    ticks(64)
    expect(g.news.route, JSON.stringify(g.pos)).toBe('树顶飞跃')
  })
  it('runs up ramp and jumps the north-east wall', () => {
    start(8, -3.6)
    ticks(66, ['ShiftLeft', 'KeyW'])
    expect(g.pos.y, JSON.stringify(g.pos)).toBeGreaterThan(2.28)
    tap('Space')
    ticks(55, ['KeyW', 'ShiftLeft'])
    expect(g.news.route, JSON.stringify(g.pos)).toBe('翻越围栏')
  })
  it('scores a chain while rolling through cones', () => {
    start(0, -5.7)
    g.input.yaw = 0
    ticks(40, ['KeyR'])
    ticks(45)
    expect(g.rollHits).toBeGreaterThanOrEqual(3)
    expect(g.score).toBeGreaterThan(30)
  })
  it('scares tourists, offers photo points, cools down', () => {
    start(0, 7.8)
    tap('KeyQ')
    expect(g.npcs.filter((n) => n.state === 'photo').length).toBeGreaterThanOrEqual(3)
    const score = g.score
    tap('KeyQ')
    expect(g.score).toBe(score)
  })
  it('carries an item then throws it', () => {
    start(-2, 6.6)
    tap('KeyC')
    const it = g.held!
    expect(it.held).toBe(true)
    g.draw(0.016)
    tap('KeyC')
    expect(it.body.isEnabled()).toBe(true)
    expect(it.body.linvel().y).toBeGreaterThan(0)
  })
  it('enters the pond and exits onto dry ground', () => {
    start(7.3, 1.4)
    expect(g.wet).toBeTruthy()
    ticks(91, ['KeyS'])
    expect(g.wet).toBeFalsy()
  })
  it('hits a nearby crate with the tail', () => {
    start(-2, 6.6)
    tap('KeyX')
    ticks(9)
    expect(g.score).toBeGreaterThan(0)
  })
  it('pauses simulation and clears queued actions', () => {
    start(0, 7)
    g.input.taps.add('Space')
    g.panel('pause')
    const t = g.time
    ticks(10)
    expect(g.time).toBe(t)
    g.panel('')
    ticks(4)
    expect(g.pos.y).toBeLessThan(0.5)
  })
  it('eats an apple', () => {
    start(-1.4, 3.6)
    g.energy = 45
    tap('KeyE')
    expect(g.energy).toEqual(100)
    expect(g.apples).toBe(1)
  })
  it('keeper can be fooled by playing dead', () => {
    start(-6, -6)
    g.heat = 65
    ticks(1, ['KeyD'])
    tap('KeyF')
    expect(g.dead).toBe(true)
    expect(g.heat).toBe(0)
    ticks(80)
    expect(g.catchCount).toBe(0)
  })
  it('keeper returns player without erasing key or score', () => {
    start(-6, -6)
    g.heat = 65
    g.key = true
    g.score = 47
    ticks(1, ['KeyD'])
    ticks(202)
    expect(g.catchCount).toBe(1)
    expect(g.key).toBe(true)
    expect(g.score).toBe(47)
    expect(g.pos.z).toBeCloseTo(7.07)
  })
})
function garden() {
  g.reset(true)
  g.enter('树顶飞跃')
  ticks(3)
}
function place(x: number, z: number) {
  g.sim.player.setTranslation({ x, y: 0.44, z }, true)
  g.sim.player.setLinvel({ x: 0, y: 0, z: 0 }, true)
  ticks(3)
}
describe('Garden and press', () => {
  it('blocks a locked gate and the perimeter even after leaving the exhibit', () => {
    garden()
    place(0, -41)
    tap('KeyE')
    ticks(60, ['KeyW'])
    expect(g.open).toBe(false)
    expect(g.menu).toBe('')
    expect(g.pos.z).toBeGreaterThan(-43)
    place(39, 4)
    ticks(60, ['KeyD', 'ShiftLeft'])
    expect(g.pos.x).toBeLessThan(42)
    expect(g.menu).toBe('')
  })
  it('will not count twice for posing again, or for ordinary news', () => {
    garden()
    place(-13, 18)
    tap('KeyQ')
    expect(g.news.featured.size).toBe(1)
    g.showCd = 0
    tap('KeyQ')
    expect(g.news.featured.size).toBe(1)
    expect(g.news.ready).toBe(false)
    expect(g.news.stories.length).toBe(2)
  })
  it('unlocks the gate only after two headlines and enters the city only after walking through', () => {
    garden()
    place(-13, 18)
    tap('KeyQ')
    ticks(100)
    place(-15, -14)
    tap('KeyE')
    expect(g.news.featured.size).toBe(2)
    expect(g.open).toBe(false)
    expect(g.menu).toBe('')
    place(0, -41)
    tap('KeyE')
    expect(g.open).toBe(true)
    expect(g.menu).toBe('')
    ticks(55, ['KeyW'])
    expect(g.city).toBeDefined()
    expect(g.menu).toBe('')
    expect(g.news.latest.tag).toBe('沪上')
    expect(g.news.featured.size).toBe(2)
    expect(g.data.awards).toContain('free')
  })
  it('rolls through the flamingo lake and picks up a third headline', () => {
    garden()
    place(15, 19)
    ticks(12, ['KeyR'])
    ticks(6)
    expect(g.news.featured.has(1)).toBe(true)
    ticks(60)
    place(-15, -14)
    tap('KeyE')
    place(-12, 18)
    tap('KeyQ')
    expect(g.news.featured.size).toBe(3)
    expect(g.data.awards).toContain('all')
  })
  it('retains headlines after a capture then clears the new run', () => {
    garden()
    place(-14, -14)
    tap('KeyE')
    g.grace = 0
    g.heat = 45
    place(-25, 8)
    ticks(130)
    expect(g.catchCount).toBe(1)
    expect(g.outside).toBe(true)
    expect(g.pos.z).toBeCloseTo(35)
    expect(g.news.featured.size).toBe(1)
    expect(g.news.latest.tag).toBe('追踪')
    g.reset(true)
    expect(g.outside).toBe(false)
    expect(g.news.stories).toHaveLength(0)
  })
  it('launches the panda from an outdoor spring pad', () => {
    garden()
    place(7, 26)
    ticks(30)
    expect(g.pos.y).toBeGreaterThan(3.7)
    expect(g.news.featured.size).toBe(0)
  })
})
it('completes one continuous playthrough from a fresh exhibit', () => {
  g.reset(true)
  const walk = (n: number, ...keys: string[]) => ticks(n, keys)
  walk(70, 'KeyW')
  walk(125, 'KeyA')
  tap('KeyE')
  walk(75)
  tap('Space')
  walk(60)
  expect(g.outside).toBe(true)
  walk(135, 'KeyW', 'ShiftLeft')
  walk(90, 'KeyA', 'ShiftLeft')
  tap('KeyQ')
  walk(95)
  expect(g.news.featured.has(0)).toBe(true)
  walk(507, 'KeyW')
  tap('KeyE')
  walk(45)
  expect(g.news.ready).toBe(true)
  walk(90, 'KeyD', 'ShiftLeft')
  walk(230, 'KeyW', 'ShiftLeft')
  tap('KeyE')
  expect(g.open).toBe(true)
  walk(55, 'KeyW')
  expect(g.city).toBeDefined()
  expect(g.menu).toBe('')
  walk(65, 'ShiftLeft', 'KeyW')
  tap('KeyQ')
  walk(37)
  expect(g.news.trends.size).toBe(1)
  walk(153, 'ShiftLeft', 'KeyW')
  walk(70, 'ShiftLeft', 'KeyD')
  tap('KeyE')
  expect(g.menu).toBe('metro')
  g.city!.board(2)
  expect(g.city!.ride, JSON.stringify(g.pos)).toBeGreaterThan(0)
  walk(327)
  expect(g.news.trends.size).toBe(2)
  expect(g.city!.east).toBe(true)
  tap('KeyE')
  g.city!.board(1)
  walk(320)
  walk(74, 'ShiftLeft', 'KeyA')
  walk(327, 'ShiftLeft', 'KeyW')
  walk(288, 'KeyW')
  tap('KeyQ')
  expect(g.menu, JSON.stringify(g.pos)).toBe('')
  expect(g.news.latest.tag).toBe('特别版')
  expect(g.data.awards).toContain('cover')
})
describe('Shanghai', () => {
  it('keeps the city stories distinct and requires two to pose for the cover', () => {
    g.resumeCity()
    place(-9, 11)
    tap('KeyX')
    ticks(12)
    tap('Space')
    ticks(22)
    expect(g.news.seen.has('bunCatch')).toBe(true)
    expect(g.news.likes).toBe(1400)
    ticks(120)
    tap('KeyX')
    expect(g.news.trends.size).toBe(1)
    expect(g.news.likes).toBe(1400)
    place(0, -43)
    tap('KeyQ')
    expect(g.menu).toBe('')
    g.showCd = 0
    place(0, 32)
    tap('KeyQ')
    expect(g.news.trends.size).toBe(2)
    g.showCd = 0
    place(0, -43)
    tap('KeyQ')
    expect(g.menu).toBe('')
    expect(g.celebrations[0].type).toBe('上海特别版')
  })
  it('pauses during the ride, returns both ways without duplicating likes and resets cleanly', () => {
    g.resumeCity()
    place(9, 13)
    tap('KeyE')
    g.city!.board(2)
    ticks(30)
    const left = g.city!.ride
    g.panel('pause')
    ticks(50)
    expect(g.city!.ride).toBe(left)
    g.panel('')
    ticks(300)
    expect(g.pos.z).toBeCloseTo(6.25)
    expect(g.city?.east).toBe(true)
    tap('KeyE')
    g.city!.board(1)
    ticks(330)
    expect(g.pos.z).toBeCloseTo(13.25)
    expect(g.news.trends.size).toBe(1)
    expect(g.news.likes).toBe(1080)
    g.reset(true)
    expect(g.indoor).toBe(true)
    expect(g.news.stories).toHaveLength(0)
    expect(g.celebrations).toHaveLength(0)
  })
  it('turns traffic into a bounce with its own cooldown and an optional story', () => {
    g.resumeCity()
    place(-1.9, 22.05)
    ticks(24)
    expect(g.pos.y).toBeGreaterThan(3)
    expect(g.news.latest.tag).toBe('路况')
    expect(g.news.trends.size).toBe(0)
    expect(g.data.awards).toContain('bounce')
    expect(g.celebrations.length).toBeGreaterThan(0)
  })
})
describe('River and tower', () => {
  it('takes the ferry, climbs, glides and keeps records on the return ferry', () => {
    g.resumeCity()
    g.city!.sail()
    ticks(80)
    tap('KeyQ')
    g.panel('pause')
    const left = g.city!.ride
    ticks(10)
    expect(g.city!.ride).toBe(left)
    g.panel('')
    ticks(410)
    expect(g.city!.east).toBe(true)
    expect(g.news.seen.has('gull')).toBe(true)
    ticks(330, ['ShiftLeft', 'KeyW'])
    ticks(55, ['KeyW'])
    tap('KeyE')
    expect(g.city!.pearl.height, JSON.stringify(g.pos)).toBeGreaterThan(0)
    ticks(550)
    expect(g.pos.y).toBeCloseTo(36.43)
    tap('Space')
    ticks(117)
    ticks(32, ['KeyA'])
    ticks(110)
    expect(g.menu, JSON.stringify(g.pos)).toBe('')
    expect(g.city!.pearl.hits).toBe(3)
    expect(g.data.awards).toContain('pilot')
    const score = g.score
    place(0, 39)
    tap('KeyE')
    ticks(484)
    expect(g.city!.east).toBe(false)
    expect(g.score).toBe(score)
    expect(g.pos.x).toBeCloseTo(10)
    expect(g.news.seen.has('pilot')).toBe(true)
  })
})
describe('Street stories', () => {
  it('can trace the four checkpoints using movement only', () => {
    g.reset(true)
    g.travel('park')
    tap('KeyE')
    for (const [n, k] of [
      [112, ''],
      [99, 'KeyA'],
      [40, ''],
      [99, 'KeyD'],
      [33, ''],
      [120, 'KeyD'],
      [33, ''],
    ] as const) {
      ticks(n, k ? ['KeyW', k] : ['KeyW'])
    }
    expect(g.roam.stories.done).toBe(1)
  })

  it('carries the time of day through transfers and pauses the clock in a menu', () => {
    g.reset(true)
    g.travel('road')
    const story = g.roam.stories
    tap('KeyT')
    tap('KeyT')
    expect(story.night).toBe(true)
    const hour = story.hour
    g.panel('jobs')
    ticks(90)
    expect(story.hour).toBe(hour)
    g.travel('gift')
    ticks(60)
    expect(story.hour).toBeCloseTo(hour + 0.05)
    story.hour = 23.9999
    ticks(2)
    expect(story.hour).toBeLessThan(0.01)
  })
  it('requires two night photos and does not give parcel rewards twice', () => {
    g.reset(true)
    const story = g.roam.stories
    g.travel('bund')
    tap('KeyE')
    tap('KeyQ')
    expect(story.progress[0]).toBe(1)
    story.hour = 21
    ticks(275)
    tap('KeyQ')
    expect(story.progress[0]).toBe(2)
    place(-64, -30)
    ticks(275)
    tap('KeyQ')
    expect(story.done).toBe(1)
    g.travel('bakery')
    tap('KeyE')
    g.travel('gift')
    place(17, 31)
    tap('KeyE')
    expect(story.done).toBe(2)
    const score = g.score
    tap('KeyE')
    expect(g.score).toBe(score)
    expect(g.news.seen.has('errand1')).toBe(true)
  })
  it('restarts the timed route and requires the fountain before feeding fish', () => {
    g.reset(true)
    const story = g.roam.stories
    g.travel('park')
    tap('KeyE')
    place(0, 56)
    expect(story.timer).toBeGreaterThan(17)
    place(0, 60)
    ticks(1082)
    expect(story.progress[2]).toBe(1)
    for (const [x, z] of [
      [0, 56],
      [5, 63],
      [0, 71],
      [-6, 78],
    ])
      place(x, z)
    expect(story.done).toBe(1)
    g.travel('aquarium')
    tap('KeyE')
    place(-20, -32)
    tap('KeyE')
    expect(story.progress[3]).toBe(1)
    g.travel('green')
    place(20, -31)
    tap('KeyE')
    expect(story.progress[3]).toBe(2)
    g.travel('aquarium')
    place(-20, -32)
    tap('KeyE')
    expect(story.done).toBe(2)
    g.reset(true)
    expect(g.roam.stories.done).toBe(0)
  })
  it('waits at the kerb then crosses on green and investigates a motionless panda', () => {
    g.reset(true)
    g.travel('road')
    const walker = g.npcs.find((n) => n.home.x === -2.5 && n.home.z === 29.3)!
    ticks(80)
    expect(walker.pos.z).toBeCloseTo(29.3)
    ticks(250)
    expect(walker.pos.z).toBeCloseTo(18.7, 0)
    place(0, 32)
    tap('KeyF')
    ticks(5)
    expect(g.npcs.some((n) => n.state === 'inspect')).toBe(true)
  })
})
describe('Open city', () => {
  it('links the zoo and west by bus without a gate quota and carries the souvenir both ways', () => {
    g.reset(true)
    g.travel('gift')
    place(17, 31)
    tap('KeyE')
    const score = g.score
    expect(g.roam.hat).toBe('gift')
    expect(g.roam.count).toBe(1)
    place(-6, 36)
    tap('KeyE')
    expect(g.roam.area).toBe('west')
    expect(g.news.featured.size).toBe(0)
    place(6, 47)
    tap('KeyE')
    expect(g.outside).toBe(true)
    expect(g.roam.hat).toBe('gift')
    expect(g.score).toBe(score)
    expect(g.roam.count).toBe(1)
  })
  it('crosses the park on foot and traverses the truss bridge without changing scene', () => {
    g.reset(true)
    g.travel('road')
    const scene = g.scene
    ticks(385, ['KeyS'])
    expect(g.pos.z).toBeGreaterThan(64)
    tap('KeyE')
    expect(g.roam.dance).toBeGreaterThan(0)
    place(-52, -30)
    ticks(380, ['KeyA'])
    expect(g.pos.x).toBeLessThan(-75)
    expect(g.scene).toBe(scene)
  })
  it('does not duplicate stamps and resets buffs only on a new run', () => {
    g.reset(true)
    g.travel('mart')
    place(17, 37)
    tap('KeyE')
    const score = g.score
    tap('KeyE')
    expect(g.score).toBe(score)
    g.travel('green')
    expect(g.roam.speed).toBeGreaterThan(0)
    place(20, -31)
    tap('KeyE')
    ticks(25)
    expect(g.pos.y).toBeGreaterThan(4)
    g.travel('den')
    expect(g.roam.count).toBe(2)
    g.reset(true)
    expect(g.roam.speed).toBe(0)
    expect(g.roam.count).toBe(0)
  })
})

describe('Yuyuan', () => {
  function at([x, z]: number[]) {
    place(x, z)
    ticks(3)
  }
  it('keeps a courier above water, scores three games and lights the lake only once', () => {
    g.reset(true)
    g.travel('yuyuan')
    const a = g.city!.bazaar
    at(basket)
    tap('KeyE')
    expect(a.delivery).toBeGreaterThan(0)
    at(bends[0])
    at([0, 10])
    expect(a.delivery).toBe(0)
    expect(g.pos.x).toBeCloseTo(-16, 0)
    at(basket)
    tap('KeyE')
    for (const pt of bends.slice(0, 6)) at(pt)
    expect(g.news.seen.has('yu-tea')).toBe(true)
    at(court)
    tap('KeyE')
    for (let i = 0; i < 3; i++) {
      while (Math.abs(a.offset) > 0.4) ticks(1)
      tap('KeyE')
      ticks(33)
    }
    expect(a.hits).toBe(3)
    expect(g.news.seen.has('yu-toss')).toBe(true)
    at(shore)
    tap('KeyQ')
    expect(a.parade).toBe(0)
    for (const pt of fish) {
      at(pt)
      tap('KeyX')
      ticks(40)
    }
    expect(a.count).toBe(3)
    at(shore)
    ticks(155)
    tap('KeyQ')
    expect(a.parade).toBeGreaterThan(0)
    expect(g.news.seen.has('yu-dance')).toBe(true)
    for (const s of g.news.stories) g.news.captured(s)
    expect(g.news.special).toBeUndefined()
    g.travel('road')
    g.travel('yuyuan')
    expect(g.city!.bazaar.count).toBe(3)
    expect(a.parade).toBe(0)
    g.reset(true)
    g.travel('yuyuan')
    expect(g.city!.bazaar.count).toBe(0)
  })
  it('lets the player take the train to Yuyuan and back', () => {
    g.reset(true)
    g.travel('subway')
    ticks(2)
    tap('KeyE')
    g.city!.board(5)
    ticks(327)
    expect(g.city!.yu).toBe(true)
    expect(g.context).toContain('豫园站')
    tap('KeyE')
    g.city!.board(2)
    ticks(327)
    expect(g.city!.east).toBe(true)
  })
  it('limits the automatic feature to a real escape, cover, flight and first fireworks', () => {
    g.reset(true)
    const n = g.news
    n.shanghai()
    n.captured(n.latest)
    expect(n.special).toBeUndefined()
    n.shanghai(true)
    n.captured(n.latest)
    expect(n.canShow(0)).toBe(false)
    n.tick(1)
    expect(n.canShow(0)).toBe(true)
    g.panel('special')
    g.panel('')
    expect(n.canShow(0)).toBe(false)
    for (const id of ['cover', 'pilot', 'sky0', 'sky3', 'visit-mart', 'yu-dance']) {
      n.post(id, '', '', '')
      n.captured(n.latest)
      n.tick(1)
      expect(n.canShow(0)).toBe(['cover', 'pilot', 'sky0'].includes(id))
      if (id === 'sky0') expect(n.canShow(1)).toBe(false)
      g.panel('news')
      g.panel('')
    }
  })
})
describe('Jingan', () => {
  it('walks through the market and across the park bridge, with solid side doors', () => {
    g.reset(true)
    g.travel('jingan')
    place(26, 41)
    ticks(423, ['KeyD'])
    expect(g.pos.x).toBeGreaterThan(53)
    place(55, 30.5)
    ticks(356, ['KeyD'])
    expect(g.pos.x).toBeGreaterThan(78)
    place(-11.5, 37)
    ticks(232, ['KeyS'])
    expect(g.pos.z).toBeGreaterThan(51)
    place(-35, 1)
    ticks(770, ['KeyW'])
    expect(g.pos.z).toBeLessThan(-47)
    place(5.45, 3)
    ticks(108, ['KeyW'])
    expect(g.pos.z).toBeGreaterThan(0)
    place(0, 3)
    ticks(165, ['KeyW'])
    expect(g.pos.z).toBeLessThan(-7)
  })

  it('meets the tabby, catches leaves, repeats the bells and lights the gate', () => {
    g.reset(true)
    g.travel('subway')
    tap('KeyE')
    g.city!.board(4)
    ticks(320)
    expect(g.roam.area).toBe('jing')
    const run = g.city!.autumn
    place(17, 21)
    tap('KeyF')
    ticks(50)
    expect(run.friend).toBe(false)
    ticks(55)
    expect(run.friend).toBe(true)
    tap('KeyF')
    place(-16, 21)
    tap('KeyE')
    for (const x of [-16, -19, -13, -16]) {
      place(x, 21)
      ticks(114)
    }
    expect(run.caught).toBe(4)
    place(0, -15)
    tap('KeyE')
    ticks(180)
    place(-5, -15)
    tap('KeyX')
    expect(run.flash).toBeGreaterThan(2)
    ticks(175)
    for (const x of [0, -5, 5]) {
      place(x, -15)
      tap('KeyX')
      ticks(23)
    }
    expect(run.count).toBe(3)
    place(0, 3)
    tap('KeyQ')
    expect(g.roam.stories.night).toBe(true)
    expect(run.posing).toBe(true)
    expect(g.news.stories.filter((a) => a.id.startsWith('jing-'))).toHaveLength(4)
    for (const k of ['goldenPaws', 'catnap', 'windReader', 'twinTails'])
      expect(g.data.awards).toContain(k)
    expect(g.roam.count).toBe(0)
    g.travel('road')
    g.travel('jingan')
    expect(run.friend).toBe(true)
    expect(run.parade).toBe(0)
    tap('KeyE')
    expect(g.menu).toBe('metro')
    g.city!.board(0)
    ticks(325)
    expect(g.roam.area).toBe('west')
  })
  it('allows retry after missing the leaves, cancels on travel and resets on a new run', () => {
    g.reset(true)
    g.travel('jingan')
    place(-16, 21)
    tap('KeyE')
    ticks(831)
    expect(g.city!.autumn.caught).toBe(3)
    expect(g.city!.autumn.leafTime).toBe(0)
    tap('KeyE')
    expect(g.city!.autumn.caught).toBe(0)
    g.travel('dizney')
    g.travel('jingan')
    expect(g.city!.autumn.leafTime).toBe(0)
    expect(g.city!.autumn.count).toBe(0)
  })
})
describe('Dizney and metro', () => {
  it('keeps a single session on the platform and across all four stops', () => {
    g.reset(true)
    g.travel('subway')
    tap('KeyE')
    expect(g.menu).toBe('metro')
    g.panel('')
    expect(g.city!.ride).toBe(0)
    const run = g.city!
    for (const [i, area] of [
      [3, 'fair'],
      [0, 'west'],
      [2, 'east'],
      [1, 'west'],
    ] as const) {
      tap('KeyE')
      expect(g.menu).toBe('metro')
      run.board(i)
      ticks(322)
      expect(g.roam.area).toBe(area)
      expect(g.city).toBe(run)
    }
    expect(g.news.trends.size).toBe(1)
  })
  it('walks the new promenade and takes both postcards without earning ride stamps', () => {
    g.reset(true)
    g.travel('wheel')
    ticks(8)
    tap('KeyE')
    expect(g.news.seen.has('postcard-wheel')).toBe(true)
    expect(g.city!.festival.takingPhoto).toBe(true)
    ticks(300, ['KeyA', 'ShiftLeft'])
    expect(g.pos.x).toBeLessThan(-62)
    expect(g.pos.x).toBeGreaterThan(-64)
    expect(g.pos.y).toBeGreaterThan(0)
    g.travel('sail')
    ticks(8)
    tap('KeyE')
    expect(g.news.seen.has('postcard-sail')).toBe(true)
    ticks(240, ['KeyW', 'ShiftLeft'])
    expect(g.pos.z).toBeGreaterThan(-4.2)
    expect(g.pos.z).toBeLessThan(-3)
    expect(g.city!.festival.stars.size).toBe(0)
  })
  it('earns three park stamps, launches a show and returns without losing them', () => {
    g.reset(true)
    g.travel('dizney')
    const f = g.city!.festival
    for (const [x, z] of [
      [-6, 20],
      [6, 12],
      [0, -4],
    ]) {
      place(x, z)
      tap('KeyX')
      ticks(24)
    }
    expect(f.lit.size).toBe(3)
    place(-16, 5)
    tap('KeyE')
    expect(f.ride).toBe('coaster')
    for (let i = 1; i <= 842; i++) {
      if ([151, 403, 638].includes(i)) tap('KeyQ')
      else ticks(1)
    }
    expect(f.hits).toBe(3)
    place(16, 5)
    tap('KeyE')
    for (let i = 0; i < 21; i++) {
      tap('Space')
      ticks(29)
    }
    expect(f.stars.size).toBe(3)
    place(0, -12)
    tap('KeyE')
    expect(f.fireworks).toBeGreaterThan(9)
    expect(g.roam.stories.night).toBe(true)
    g.travel('road')
    g.travel('dizney')
    expect(g.city!.festival.stars.size).toBe(3)
    g.reset(true)
    g.travel('dizney')
    expect(g.city!.festival.stars.size).toBe(0)
  })
  it('launches nearby people with a sweep or roll and lets them land', () => {
    for (const key of ['KeyX', 'KeyR']) {
      g.reset(true)
      g.travel('dizney')
      place(-3, 24)
      const n = g.npcs[0]
      n.pos.set(-3.8, 0, 24)
      tap(key)
      ticks(12)
      expect(n.pos.y).toBeGreaterThan(1)
      ticks(120)
      expect(n.pos.y).toBe(0)
    }
  })
})
it('sends a car flying instead of bouncing the panda, then resumes traffic', () => {
  g.reset(true)
  g.travel('road')
  const i = traffic.findIndex((c) => Math.abs(carX(0, c)) < 4)
  const car = traffic[i]
  const node = new T.Group()
  g.scene.add(node)
  loose(node, i)
  const x = carX(g.city!.time, car)
  g.pos.set(x, 0.44, car.z)
  g.sim.player.setTranslation(g.pos, true)
  tap('KeyX')
  ticks(13)
  expect(g.pos.y).toBeLessThan(1)
  expect(flying(g.scene, i)).toBe(true)
  expect(node.position.y).toBeGreaterThan(1)
  ticks(125)
  expect(flying(g.scene, i)).toBe(false)
})
it('clears solid scenery during flight and waits for the player to move before restoring it', () => {
  g.reset(true)
  const node = new T.Group()
  node.position.set(0, 0, 6.2)
  g.scene.add(node)
  loose(node, -1, true)
  const wall = g.sim.world.createCollider(
    R.ColliderDesc.cuboid(0.1, 0.6, 0.1).setTranslation(0, 0.6, 6.2),
  )
  bindProp(g.scene, 0, 6.2, wall)
  tap('KeyX')
  ticks(9)
  expect(node.position.y).toBeGreaterThan(1)
  expect(wall.isEnabled()).toBe(false)
  ticks(130)
  expect(wall.isEnabled()).toBe(false)
  place(5, 4)
  expect(wall.isEnabled()).toBe(true)
  expect(node.position.z).toBe(6.2)
})

describe('Super apples and wardrobe', () => {
  it('keeps each hidden apple reachable from a spawn without passing through a wall', () => {
    const solids = {
      den: blocks,
      zoo: safariWalls,
      west: cityWalls,
      east: eastWalls,
      jing: templeWalls,
      fair: fairWalls,
      yu: yuWalls,
    }
    for (const [area, walls] of Object.entries(solids)) {
      const cells = new Set<number>()
      const pending = Object.values(destinations)
        .filter((v) => v.area === area)
        .map((d) => [Math.round(d.x), Math.round(d.z)])
      const targets = fruits.filter((f) => f.area === area)
      const left = new Set(targets)
      while (pending.length && left.size) {
        const [x, z] = pending.pop()!
        const id = (x + 110) * 230 + z
        if (cells.has(id) || Math.abs(x) > 105 || Math.abs(z) > 99) continue
        cells.add(id)
        if (
          walls.some(
            (v) =>
              v.y + v.h / 2 > 0.05 &&
              Math.abs(x - v.x) < v.w / 2 + 0.43 &&
              Math.abs(z - v.z) < v.d / 2 + 0.43,
          )
        )
          continue
        if (area === 'yu' && inWater(x, z)) continue
        for (const a of left) if (Math.hypot(x - a.x, z - a.z) < 1.01) left.delete(a)
        pending.push([x - 1, z], [x + 1, z], [x, z + 1], [x, z - 1])
      }
      expect(
        [...left].map((a) => a.id),
        area,
      ).toEqual([])
    }
  })
  it('draws at 60/27/10/3 with no pity and removes exhausted tiers', () => {
    const counts = [0, 0, 0, 0]
    for (let i = 0; i < 100; i++) {
      const s = restoreStash({ tickets: 1 })
      counts[drawOutfit(s, () => (i + 0.5) / 100)![3]]++
    }
    expect(counts).toEqual([60, 27, 10, 3])
    const s = restoreStash({ owned: outfits.filter((o) => !o[3]).map((o) => o[0]), progress: 9999 })
    expect(drawOutfit(s)).toBeUndefined()
    accrue(s, 1)
    expect(drawOutfit(s, () => 0)![3]).toBe(1)
  })
  it('handles old scores, many milestones at once, and no duplicates or lost tickets', () => {
    const s = restoreStash(undefined, 29999)
    expect(s.tickets).toBe(2)
    accrue(s, 30001)
    expect(s.progress).toBe(0)
    expect(s.tickets).toBe(6)
    for (let i = 0; i < 5; i++) expect(drawOutfit(s, () => 0)![3]).toBe(0)
    expect(drawOutfit(s, () => 0)![3]).toBe(0)
    expect(drawOutfit(s)).toBeUndefined()
    s.tickets = 20
    while (drawOutfit(s)) continue
    expect(new Set(s.owned).size).toBe(outfits.length)
    expect(s.tickets).toBe(8)
    expect(restoreStash(s, 999999).tickets).toBe(8)
  })
  it('requires touch and completion conditions, never duplicates collection score and pauses powers', () => {
    g.reset(true)
    g.data.stash = restoreStash()
    g.data.awards = []
    expect(g.collection.release('rainbow')).toBe(false)
    for (const a of fruits) {
      const id = Object.keys(destinations).find((k) => destinations[k].area === a.area)!
      g.travel(id)
      if (a.id === 'tide') g.roam.stories.hour = 13
      if (a.condition && a.id !== 'eclipse') expect(g.collection.available(a), a.id).toBe(false)
      if (a.id === 'bamboo') for (const k of [0, 1, 2]) g.news.featured.add(k)
      if (a.id === 'tide') g.roam.stories.hour = 20
      if (a.id === 'gold') g.award('collector')
      if (a.id === 'moon') g.award('twinTails')
      if (a.id === 'orbit') g.award('hoops')
      if (a.id === 'carp') g.award('carpNight')
      if (a.id === 'comet') g.news.seen.add('sky3')
      expect(g.collection.available(a), a.id).toBe(true)
      const score = g.score
      place(a.x, a.z)
      if (a.y) ticks(19)
      expect(g.collection.active, a.id).toBe(a.id)
      expect(g.score - score).toBeGreaterThanOrEqual(6000)
      expect(g.collection.available(a)).toBe(false)
    }
    expect(g.data.stash.found.length).toBe(15)
    const score = g.score
    expect(g.collection.release('gold')).toBe(false)
    g.panel('book')
    const left = g.collection.left
    ticks(60)
    expect(g.collection.left).toBe(left)
    g.collection.tick(duration)
    expect(g.collection.release('gold')).toBe(true)
    expect(g.score).toBe(score)
    g.chain = 0
    g.add(50, 2)
    expect(g.score).toBe(score + 100)
    g.reset(true)
    expect(g.collection.left).toBe(0)
    expect(g.collection.release('cloud')).toBe(true)
    ticks(5)
    tap('Space')
    ticks(18)
    tap('Space')
    expect(g.sim.player.linvel().y).toBeGreaterThan(7)
    expect(g.collection.extraJump).toBe(false)
  })
  it('swaps only the chosen slot and keeps clothing across a restart', () => {
    g.reset(true)
    g.data.stash = restoreStash({ owned: ['egg', 'round', 'wings', 'duck'] })
    for (const k of ['egg', 'round', 'wings', 'duck', 'dragon']) g.collection.equip(k)
    g.reset(true)
    expect(g.data.stash.wear).toEqual(['duck', 'round', 'wings'])
    g.collection.equip('round')
    expect(g.data.stash.wear).toEqual(['duck', '', 'wings'])
  })
})
