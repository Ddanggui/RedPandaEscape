import * as T from 'three'
import type { Game } from '../game/game'
import type { Article } from '../game/news'
// A second, fixed-aspect camera keeps the subject in frame on portrait screens.
// Its viewport is used for one render only. The main view is rendered immediately afterwards.
export class Reporter {
  private lens = new T.PerspectiveCamera(49, 16 / 9, 0.06, 196)
  // Photograph the glide beside the first ring, but publish only after landing.
  glide(g: Game, renderer: T.WebGLRenderer) {
    const run = g.city?.pearl
    if (!run?.flying || run.finished || run.flightPhoto || g.pos.z < -3.4) return
    const frame: Article = { id: 'airborne', title: '', tag: '', copy: '', time: '' }
    this.shoot(g, renderer, frame)
    run.flightPhoto = frame.photo
  }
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
    if (id === 'airborne') {
      angle = 0.51
      range = 5.45
      alt = p.y + 2.13
      y = p.y + 0.18
    } else if (id.startsWith('yu-')) {
      angle = 0
      range = 7
      alt = 2.34
      y = 1.46
      if (id === 'yu-dance') {
        x = 1
        z = 14
        range = 15
        alt = 2.95
        y = 3.66
      }
      if (id === 'yu-tea') {
        angle = -0.85
        range = 6.2
        alt = 2.55
        y = 1.72
      }
      if (id === 'yu-toss') {
        z -= 2
        range = 8
        alt = 3
      }
    } else if (id.startsWith('jing-')) {
      angle = 0
      if (id === 'jing-light') {
        x += 0.58
        range = 10.6
        alt = 4.36
        y = 3.68
      } else if (id === 'jing-nap') {
        x += 0.72
        z = (z + 21) * 0.5
        range = 4.45
        alt = 2.03
        y = 0.82
      } else if (id === 'jing-bell') {
        x *= 0.44
        range = 10
        alt = 2.5
        y = 2.65
      } else {
        range = 6.3
        alt = 1.6
        y = 1.94
        angle = 0.21
      }
    } else if (id.startsWith('postcard-')) {
      const wheel = id === 'postcard-wheel'
      angle = 0
      range = wheel ? 10 : 7.9
      alt = wheel ? 1.5 : 3.1
      y = wheel ? 3.39 : 2.49
    } else if (id.startsWith('sky')) {
      x = 0
      z = -22
      range = 46
      y = 14
      alt = 3
      angle = 0
    } else if (id === 'night-bund' || id === 'errand0') {
      angle = id === 'night-bund' ? 0 : Math.PI / 2
      range = 5.4
      alt = 1.06
      y = 2.22
    } else if (id.startsWith('visit-')) {
      range = 5.7
      alt = p.y + 1.65
      y = p.y + 0.69
      if (id === 'visit-green') {
        range = 11
        alt = 5
        y = 4
      }
      if (id === 'visit-creek') {
        angle = 0.32
        range = 8
        alt = 3.5
        y = 1.95
      }
    } else if (g.city?.ferry) {
      const body = g.panda.root.position
      x = body.x
      z = body.z
      range = 6.8
      alt = 2.35
      y = 3.26
      angle = g.city.returning ? Math.PI : 0
    } else if (id === 'pearl') {
      x = p.x
      z = p.z
      range = 5.8
      alt = p.y + 2.2
      y = p.y + 0.6
      angle = -0.75
    } else if (id === 'pilot' || id === 'hoops' || id === 'lu') {
      range = 6.1
      alt = 0.97
      y = 2.58
      angle = 0
    } else if (id === 'report0') {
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
    } else if (id === 'cover') {
      range = 5.3
      alt = 0.81
      y = 2.21
      angle = 0
    } else if (id === 'trend2' && g.city?.ride) {
      x = 0
      z = 112
      range = 6.8
      alt = 1.42
      y = 1.96
      angle = 0
    } else if (
      id === 'escape-city' ||
      id === 'shanghai' ||
      id === 'trend0' ||
      id === 'trend1' ||
      id === 'bunCatch'
    ) {
      range = 6.8
      angle = 0
      alt = 1.52
      y = 2.27
    } else if (id === 'cab') {
      range = 8
      alt = 3.5
      y = 3
      angle = 0.2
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
    const markers = g.outside ? g.outdoor!.markers : g.city && !g.city.east ? g.cityView!.markers : [],
      wasVisible = markers.map((m) => m.visible)
    markers.forEach((m) => (m.visible = false))
    const hidden = g.npcs.filter((n) => !n.model.root.visible)
    if (
      id.startsWith('report') ||
      id.startsWith('yu-') ||
      id === 'escape-city' ||
      id === 'cover' ||
      id === 'pilot'
    ) {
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
