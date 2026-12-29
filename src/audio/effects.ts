import chirp from './chirp.wav?inline'
import jump from './jump.wav?inline'
import bonk from './bonk.wav?inline'
import sweep from './sweep.wav?inline'
import roll from './roll.wav?inline'
import bell from './bell.wav?inline'
import bite from './bite.wav?inline'
import splash from './splash.wav?inline'
import shutter from './shutter.wav?inline'
import meow from './meow.wav?inline'
import pop from './pop.wav?inline'
import park from './park.mp3?inline'
import city from './city.mp3?inline'
import jing from './jing.mp3?inline'
import fair from './fair.mp3?inline'
import type { Game } from '../game/game'
import type { Area } from '../game/roam'

const songs = { park, city, jing, fair }
type Track = keyof typeof songs
const areaMusic: Record<Area, Track> = {
  den: 'park',
  zoo: 'park',
  west: 'city',
  east: 'city',
  jing: 'jing',
  yu: 'jing',
  fair: 'fair',
}
const clips = { chirp, jump, bonk, sweep, roll, bell, bite, splash, shutter, meow, pop }
type Clip = keyof typeof clips
// Each cue plays a recorded clip, with optional pitch, gain and start offset.
type Cue = [Clip, number, number?, number?]
const cues = {
  jump: [['jump', 0.45]],
  chirp: [['chirp', 0.43]],
  bonk: [['bonk', 0.65]],
  sweep: [['sweep', 0.84, 0.89]],
  roll: [
    ['roll', 0.76, 1.19],
    ['sweep', 0.28, 0.74],
  ],
  splash: [['splash', 0.69]],
  bite: [['bite', 0.71]],
  shutter: [['shutter', 0.63, 1, 0.18]],
  meow: [['meow', 0.44, 0.96]],
  pop: [['pop', 0.7, 0.82]],
  sun: [['bell', 0.91, 0.67]],
  moon: [['bell', 0.91, 0.84]],
  star: [['bell', 0.91, 1.01]],
  leaf: [['bell', 0.51, 1.35]],
  metro: [
    ['bell', 0.66, 0.86],
    ['bell', 0.58, 0.64, 0.22],
  ],
  reward: [
    ['bell', 0.61, 0.89],
    ['bell', 0.59, 1.12, 0.12],
    ['bell', 0.51, 1.34, 0.25],
  ],
} satisfies Record<string, Cue[]>
export type Effect = keyof typeof cues

// Vite embeds each clip in the single-file build. No network requests on file://.
async function decode(ctx: AudioContext, uri: string) {
  const raw = atob(uri.slice(uri.indexOf(',') + 1))
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return ctx.decodeAudioData(bytes.buffer)
}
function level(node: GainNode, value: number, seconds = 0.022) {
  const now = node.context.currentTime
  node.gain.cancelScheduledValues(now)
  node.gain.setTargetAtTime(value, now, seconds)
}

class Mixer {
  private ctx = new AudioContext()
  private music = this.ctx.createGain()
  private effects = this.ctx.createGain()
  private samples = new Map<Clip, Promise<AudioBuffer>>()
  private last = new Map<Effect, number>()
  private current?: { name: Track; voice: AudioBufferSourceNode; gain: GainNode; start: number }
  private positions = new Map<Track, number>()
  private wanted?: Track
  private bg = -1
  private fx = -1
  constructor(private game: Game) {
    const limiter = this.ctx.createDynamicsCompressor()
    limiter.threshold.value = -9
    limiter.ratio.value = 6
    this.music.gain.value = this.effects.gain.value = 0
    this.music.connect(limiter)
    this.effects.connect(limiter)
    limiter.connect(this.ctx.destination)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.ctx.suspend().catch(() => {})
      else this.resume()
    })
    this.resume()
    this.update()
  }
  resume() {
    if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume().catch(() => {})
  }
  update() {
    const { data, city, menu, roam } = this.game
    const fx = data.sound ? data.effectVolume / 100 : 0
    const focus = city?.jing && city.autumn.order.length > 0
    const bg = data.sound
      ? (data.musicVolume / 100) *
        (focus ? 0.26 : city?.ride ? 0.45 : menu && menu !== 'pause' ? 0.58 : 1)
      : 0
    if (fx !== this.fx) {
      level(this.effects, fx)
      this.fx = fx
    }
    if (bg !== this.bg) {
      level(this.music, bg, bg ? 0.12 : 0.012)
      this.bg = bg
    }
    // Hold the departure track through the ride instead of visiting the transfer scene's score.
    if (!bg || city?.ride) return
    const name = areaMusic[roam.area]
    if (name === this.wanted) return
    this.wanted = name
    if (name !== this.current?.name)
      void this.change(name).catch(() => {
        /* Unsupported codec: effects still work. */
      })
  }
  private async change(name: Track) {
    const ctx = this.ctx,
      buffer = await decode(ctx, songs[name])
    if (name !== this.wanted || name === this.current?.name) return
    const now = ctx.currentTime
    const old = this.current
    if (old) {
      this.positions.set(old.name, (now - old.start) % old.voice.buffer!.duration)
      level(old.gain, 0, 0.28)
      old.voice.stop(now + 1.65)
    }
    const voice = ctx.createBufferSource(),
      gain = ctx.createGain()
    voice.buffer = buffer
    voice.loop = true
    voice.connect(gain).connect(this.music)
    gain.gain.value = 0
    level(gain, name === 'city' ? 0.79 : 1, 0.35)
    const offset = this.positions.get(name) ?? 0
    voice.start(now, offset)
    this.current = { name, voice, gain, start: now - offset }
  }
  play(name: Effect) {
    if (!this.game.data.effectVolume || document.hidden) return
    const ctx = this.ctx
    const now = ctx.currentTime
    // Suppress piles of same-frame impacts without swallowing a bell or a jump.
    if (now - (this.last.get(name) ?? -1) < (name === 'bonk' ? 0.14 : name === 'reward' ? 0.6 : 0.065))
      return
    this.last.set(name, now)
    for (const [id, volume, rate = 1, delay = 0] of cues[name] as Cue[]) {
      let sample = this.samples.get(id)
      if (!sample) {
        sample = decode(ctx, clips[id])
        this.samples.set(id, sample)
      }
      sample
        .then((buffer) => {
          if (!this.game.data.sound || document.hidden || ctx.currentTime - now > 0.45) return
          const src = ctx.createBufferSource(),
            gain = ctx.createGain()
          src.buffer = buffer
          src.playbackRate.value = rate
          gain.gain.value = volume
          src.connect(gain).connect(this.effects)
          src.start(Math.max(ctx.currentTime, now + delay))
        })
        .catch(() => {})
    }
  }
}
let mixer: Mixer | undefined
export function installAudio(game: Game) {
  const unlock = () => {
    if (!window.AudioContext || !game.data.sound) return
    if (!mixer) mixer = new Mixer(game)
    else mixer.resume()
  }
  for (const event of ['pointerdown', 'keydown', 'touchend', 'click'])
    window.addEventListener(event, unlock)
  return () => mixer?.update()
}
export function sound(k: Effect, enabled: boolean) {
  if (enabled) mixer?.play(k)
}
