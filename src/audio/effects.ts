import chirp from './chirp.wav'
import jump from './jump.wav'
import bonk from './bonk.wav'
const clips = { chirp, jump, bonk }
let last = 0
export function sound(k: keyof typeof clips, enabled: boolean) {
  if (!enabled || performance.now() - last < 80) return
  last = performance.now()
  const a = new Audio(clips[k])
  a.volume = k === 'chirp' ? 0.29 : 0.52
  a.play().catch(() => {})
}
