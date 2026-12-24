import * as T from 'three'
import type { Game } from '../game/game'
import type { Article } from '../game/news'
// A second, fixed-aspect camera keeps the subject in frame on portrait screens.
// Its viewport is used for one render only. The main view is rendered immediately afterwards.
export class Reporter {
  private lens = new T.PerspectiveCamera(49, 16 / 9, 0.06, 196)
  shoot(g: Game, renderer: T.WebGLRenderer, article: Article) {
    const camera = this.lens,
      p = g.pos,
      id = article.id
    const cv = document.createElement('canvas')
    cv.width = 640
    cv.height = 360
    const ctx = cv.getContext('2d')
    if (!ctx) return
    let x = p.x,
      z = p.z,
      y = 1.23,
      range = 5,
      alt = 2.43,
      angle = g.input.yaw
    if (id === 'report0') {
      x = (p.x - 16) * 0.5
      z = (p.z + 17) * 0.5
      y = 2.48
      range = 9.85
      alt = 3.7
      angle = 0.26
      y = 3.05
    } else if (id === 'report1') {
      x = (p.x + 15) * 0.5
      z = (p.z + 15) * 0.5
      y = 1.75
      alt = 4.17
      range = 10.52
      angle = -0.3
    } else if (id === 'report2') {
      x = (p.x - 16) * 0.5
      z = (p.z - 16.4) * 0.5
      alt = 3
      range = 7.68
      angle = 0.32
    } else if (id === 'win') {
      x = p.x * 0.54
      z = -42.64
      range = 9.59
      alt = 1.34
      y = 3.39
      angle = Math.PI
    } else if (id === 'arrive') {
      y = 1.76
      alt = 2.61
      range = 5.9
      angle = 0
    } else if (id === 'gate') {
      x = 0
      z = -42
      y = 3.1
      range = 9.6
      alt = 2.44
      angle = 0
    } else {
      const f = g.camera.position
      range = Math.max(3.54, Math.hypot(f.x - p.x, f.z - p.z))
      if (id === 'jump') {
        alt = 5
        range = 8
        y = 3.2
      } else {
        y = p.y + 0.61
        alt = f.y
      }
    }
    camera.position.set(x + Math.sin(angle) * range, alt, z + Math.cos(angle) * range)
    camera.lookAt(x, y, z)
    const viewport = renderer.getViewport(new T.Vector4()),
      size = renderer.getSize(new T.Vector2())
    const w = Math.min(size.x, (size.y * 16) / 9, 960),
      h = (w * 9) / 16
    const markers = g.outside ? g.outdoor!.markers : [],
      wasVisible = markers.map((m) => m.visible)
    markers.forEach((m) => (m.visible = false))
    const hidden = g.npcs.filter((n) => !n.model.root.visible)
    if (id.startsWith('report') || id === 'win') {
      for (const n of g.npcs) n.model.root.visible = false
    }
    try {
      renderer.setViewport(0, 0, w, h)
      renderer.render(g.scene, camera)
      const canvas = renderer.domElement,
        r = renderer.getPixelRatio()
      ctx.drawImage(
        canvas,
        0,
        canvas.height - Math.floor(h * r),
        Math.floor(w * r),
        Math.floor(h * r),
        0,
        0,
        640,
        360,
      )
      article.photo = cv.toDataURL('image/jpeg', 0.86)
    } finally {
      renderer.setViewport(viewport)
      for (const n of g.npcs) n.model.root.visible = !hidden.includes(n)
      markers.forEach((m, i) => (m.visible = wasVisible[i]))
    }
  }
}
