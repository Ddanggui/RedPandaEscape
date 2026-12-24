import { beforeAll, describe, it, expect, vi } from 'vitest'
import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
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
    expect(g.end).toBe('')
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
    expect(g.end).toBe('')
    expect(g.pos.z).toBeGreaterThan(-43)
    place(39, 4)
    ticks(60, ['KeyD', 'ShiftLeft'])
    expect(g.pos.x).toBeLessThan(42)
    expect(g.end).toBe('')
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
    expect(g.end).toBe('')
    place(0, -41)
    tap('KeyE')
    expect(g.open).toBe(true)
    expect(g.end).toBe('')
    ticks(55, ['KeyW'])
    expect(g.city).toBeDefined()
    expect(g.end).toBe('')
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
  expect(g.end).toBe('')
  walk(65, 'ShiftLeft', 'KeyW')
  tap('KeyQ')
  walk(37)
  expect(g.news.trends.size).toBe(1)
  walk(153, 'ShiftLeft', 'KeyW')
  walk(70, 'ShiftLeft', 'KeyD')
  tap('KeyE')
  expect(g.city!.ride, JSON.stringify(g.pos)).toBeGreaterThan(0)
  walk(327)
  expect(g.news.trends.size).toBe(2)
  expect(g.city!.east).toBe(true)
  tap('KeyE')
  walk(320)
  walk(74, 'ShiftLeft', 'KeyA')
  walk(327, 'ShiftLeft', 'KeyW')
  walk(288, 'KeyW')
  tap('KeyQ')
  expect(g.end, JSON.stringify(g.pos)).toBe('登上外滩头版')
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
    expect(g.end).toBe('')
    g.showCd = 0
    place(0, 32)
    tap('KeyQ')
    expect(g.news.trends.size).toBe(2)
    g.showCd = 0
    place(0, -43)
    tap('KeyQ')
    expect(g.end).toBe('登上外滩头版')
    expect(g.celebrations[0].type).toBe('第三关完成')
  })
  it('pauses during the ride, returns both ways without duplicating likes and resets cleanly', () => {
    g.resumeCity()
    place(9, 13)
    tap('KeyE')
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
    g.resumeFourth()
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
    expect(g.end, JSON.stringify(g.pos)).toBe('飞越陆家嘴')
    expect(g.city!.pearl.hits).toBe(3)
    expect(g.data.awards).toContain('pilot')
    const score = g.score
    g.end = ''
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
