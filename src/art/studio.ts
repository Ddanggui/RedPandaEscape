import * as T from 'three'
import { Panda } from './panda'
import { Wardrobe } from './wardrobe'
import { jewel } from './treasures'
import { outfits } from '../game/catalog'

// A single transparent preview surface for both pages. Capture each tile only once.
export class Studio {
  private renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  private scene = new T.Scene()
  private camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 30)
  private stage = new T.Group()
  private model = new Panda()
  private wardrobe = new Wardrobe()
  private apples = new Map<number, ReturnType<typeof jewel>>()
  private thumbs = new Map<string, string>()
  private subject?: ReturnType<typeof jewel>
  private rotation = 0.32
  private last = -1
  constructor() {
    const sun = new T.DirectionalLight('#fff9ec', 2.35)
    sun.position.set(-3, 6, 4)
    const rim = new T.DirectionalLight('#e2deff', 2.1)
    rim.position.set(3, 4, -4)
    this.scene.add(this.stage, sun, rim, new T.HemisphereLight('#fffaf5', '#ffd8b5', 1.87))
  }
  private apple(i: number) {
    if (!this.apples.has(i)) this.apples.set(i, jewel(i))
    return this.apples.get(i)!
  }
  private frame(center: number, r: number, tilt = 0.06) {
    const c = this.camera
    Object.assign(c, { left: -r, right: r, top: r, bottom: -r })
    c.position.set(0, center + tilt * 8, 8)
    c.lookAt(0, center, 0)
    c.updateProjectionMatrix()
  }
  thumbnail(home: boolean, i: number) {
    const key = (home ? 'wear' : 'fruit') + i
    if (!this.thumbs.has(key)) {
      this.renderer.setSize(128, 128, false)
      this.stage.clear()
      this.stage.rotation.y = 0
      if (home) {
        const piece = this.wardrobe.piece(outfits[i])
        piece.update(0.21)
        const object = piece.root.clone()
        object.rotation.y = outfits[i][2] === 2 ? Math.PI + 0.37 : 0.18
        const bounds = new T.Box3().setFromObject(object),
          v = bounds.getSize(new T.Vector3())
        object.position.sub(bounds.getCenter(new T.Vector3()))
        this.stage.add(object)
        this.frame(0, 0.61 * Math.max(v.x, v.y, v.z * 0.86), 0.17)
      } else {
        const a = this.apple(i)
        this.stage.add(a.root)
        a.update(0.13)
        this.frame(0.16, 1.52)
      }
      this.renderer.render(this.scene, this.camera)
      this.thumbs.set(key, this.renderer.domElement.toDataURL())
    }
    return this.thumbs.get(key)!
  }
  open(host: HTMLElement, home: boolean, index: number, wear: string[], turn: boolean, hat: string) {
    const el = this.renderer.domElement
    host.appendChild(el)
    this.renderer.setSize(448, 448, false)
    this.stage.clear()
    this.subject = undefined
    this.rotation = home ? (turn ? 2.84 : 0.29) : 0
    if (home) {
      this.stage.add(this.model.root)
      this.model.cap.visible = hat === 'gift'
      this.model.blooms.visible = hat === 'flowers'
      if (hat) wear[0] = ''
      this.wardrobe.dress(this.model, wear, 0)
      this.frame(turn ? 1.07 : 0.98, turn ? 1.65 : 1.5, 0.106)
    } else {
      this.subject = this.apple(index)
      this.stage.add(this.subject.root)
      this.frame(0.12, 1.55)
    }
    let x = 0
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      x = e.clientX
    }
    el.onpointermove = (e) => {
      if (el.hasPointerCapture(e.pointerId)) {
        this.rotation += (e.clientX - x) * 0.019
        x = e.clientX
      }
    }
    this.last = -1
    this.update(performance.now() * 0.001, wear)
  }
  update(t: number, wear: string[]) {
    if (t - this.last < 1 / 32) return
    this.last = t
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) t = 0
    if (this.subject) this.subject.update(t)
    else {
      this.model.animate(t, 0.033, 0, 'walk', 0, 0)
      this.wardrobe.dress(this.model, wear, t)
    }
    this.stage.rotation.y = this.rotation + 0.115 * Math.sin(t * 1.45)
    this.renderer.render(this.scene, this.camera)
  }
}
