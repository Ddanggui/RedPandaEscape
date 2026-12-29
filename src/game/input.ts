import { clamp } from './rules'
export class Input {
  keys = new Set<string>()
  taps = new Set<string>()
  yaw = 0
  pitch = 0.29
  distance = 4.86
  stickX = 0
  stickY = 0
  drag = -1
  lastX = 0
  lastY = 0
  stickId = -1
  held = (key: string) => this.keys.has(key)
  press = (key: string) => this.taps.delete(key)
  reset() {
    this.keys.clear()
    this.taps.clear()
    this.stickX = this.stickY = 0
    this.drag = this.stickId = -1
    document.getElementById('nub')!.style.transform = ''
  }
  constructor(
    canvas: HTMLCanvasElement,
    public pause: () => void,
  ) {
    const down = (k: string) => {
      this.keys.add(k)
      this.taps.add(k)
    }
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
        e.preventDefault()
      if (e.repeat) return
      if (
        e.code === 'Escape' ||
        ((e.code === 'KeyB' ||
          e.code === 'KeyH' ||
          e.code === 'KeyJ' ||
          e.code === 'KeyN' ||
          e.code === 'KeyM') &&
          !document.getElementById('modal')?.hidden)
      ) {
        pause()
        return
      }
      down(e.code)
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    canvas.oncontextmenu = (e) => e.preventDefault()
    canvas.onpointerdown = (e) => {
      if (e.button === 2) {
        this.taps.add('KeyC')
        return
      }
      canvas.setPointerCapture(e.pointerId)
      this.drag = e.pointerId
      this.lastX = e.clientX
      this.lastY = e.clientY
    }
    canvas.onpointermove = (e) => {
      if (e.pointerId !== this.drag) return
      const dx = e.clientX - this.lastX,
        dy = e.clientY - this.lastY
      this.yaw -= dx * 0.006
      this.pitch = clamp(this.pitch + dy * 0.005, 0.12, 1.03)
      this.lastX = e.clientX
      this.lastY = e.clientY
    }
    canvas.onpointerup = (e) => {
      if (e.pointerId === this.drag) {
        if (
          Math.hypot(e.clientX - this.originX, e.clientY - this.originY) < 7 &&
          e.pointerType === 'mouse'
        )
          this.taps.add('KeyX')
        this.drag = -1
      }
    }
    canvas.onpointercancel = () => {
      this.drag = -1
    }
    canvas.addEventListener('pointerdown', (e) => {
      this.originX = e.clientX
      this.originY = e.clientY
    })
    canvas.onwheel = (e) => (this.distance = clamp(this.distance + e.deltaY * 0.003, 2.65, 7))
    for (const el of document.querySelectorAll<HTMLElement>('[data-key]')) {
      const k = el.dataset.key!
      el.onpointerdown = (e) => {
        e.preventDefault()
        el.setPointerCapture(e.pointerId)
        down(k)
      }
      el.onlostpointercapture = () => this.keys.delete(k)
    }
    const stick = document.getElementById('stick')!,
      nub = document.getElementById('nub')!
    const move = (e: PointerEvent) => {
      if (this.stickId !== e.pointerId) return
      const r = stick.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2,
        l = Math.max(38, Math.hypot(x, y))
      this.stickX = x / l
      this.stickY = y / l
      nub.style.transform = 'translate(' + this.stickX * 34 + 'px,' + this.stickY * 34 + 'px)'
    }
    stick.onpointerdown = (e) => {
      this.stickId = e.pointerId
      stick.setPointerCapture(e.pointerId)
      move(e)
    }
    stick.onpointermove = move
    stick.onlostpointercapture = () => {
      this.stickId = -1
      this.stickX = this.stickY = 0
      nub.style.transform = ''
    }
  }
  originX = 0
  originY = 0
  axes() {
    const k = (a: string, b: string) => Number(this.held(a) || this.held(b))
    const x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + this.stickX,
      z = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + this.stickY,
      l = Math.max(1, Math.hypot(x, z)),
      a = this.yaw
    return { x: (x * Math.cos(a) + z * Math.sin(a)) / l, z: (z * Math.cos(a) - x * Math.sin(a)) / l }
  }
}
