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
    expect(g.end).toBe('钥匙开门')
  })
  it('climbs the trunk and clears the west fence', () => {
    start(-9, 2.9)
    tap('KeyE')
    ticks(76)
    expect(g.pos.y).toBeGreaterThan(3.4)
    tap('Space')
    ticks(64)
    expect(g.end, JSON.stringify(g.pos)).toBe('树顶飞跃')
  })
  it('runs up ramp and jumps the north-east wall', () => {
    start(8, -3.6)
    ticks(66, ['ShiftLeft', 'KeyW'])
    expect(g.pos.y, JSON.stringify(g.pos)).toBeGreaterThan(2.28)
    tap('Space')
    ticks(55, ['KeyW', 'ShiftLeft'])
    expect(g.end, JSON.stringify(g.pos)).toBe('翻越围栏')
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
