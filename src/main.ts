import { t } from './ui/locale'
import { Treasures } from './art/treasures'
import { installAudio } from './audio/effects'
import licenses from '../THIRD-PARTY.txt?raw'
import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { setClocks } from './art/river'
import { Daylight } from './art/daylight'
import { Reporter } from './art/reporter'
import { Game } from './game/game'
import { cfg } from './game/rules'
import { Hud, mount } from './ui/hud'
async function boot() {
  const canvas = document.querySelector('canvas')!
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  document.body.appendChild(document.createComment(licenses))
  await R.init()
  mount()
  const treasures = new Treasures()
  const reporter = new Reporter(),
    daylight = new Daylight()
  const game = new Game(canvas),
    hud = new Hud(game)
  const updateAudio = installAudio(game)
  const resize = () => {
    const { innerWidth: w, innerHeight: h } = window
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.45 : 1.65))
    renderer.setSize(w, h, false)
    game.camera.aspect = w / h
    game.camera.fov = w / h < 1 ? 68 : 53
    game.camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  addEventListener('blur', () => {
    game.input.reset()
    if (game.started && !game.menu) game.panel('pause')
  })
  let then = performance.now(),
    acc = cfg.dt
  function frame(now: number) {
    const dt = Math.max(0, Math.min(0.09, (now - then) * 0.001))
    then = now
    acc += dt
    while (acc >= cfg.dt) {
      game.step()
      acc -= cfg.dt
    }
    if (game.menu === 'metro') game.cityView!.subway.showPlatform(game, renderer)
    else if (!game.menu) {
      game.draw(dt)
      treasures.update(game)
      daylight.update(game)
      setClocks(game.scene, game.roam.stories.hour)
      reporter.glide(game, renderer)
      const queue = game.news.pending
      for (let i = queue.length - 1; i >= 0; i--) {
        if (queue[i].delay > 0) continue
        const [{ story }] = queue.splice(i, 1)
        if (!story.photo) reporter.shoot(game, renderer, story)
        game.news.captured(story)
      }
      renderer.render(game.scene, game.camera)
      if (!game.city?.busy && game.news.canShow(game.city?.fair ? game.city.festival.fireworks : 0))
        game.panel('special')
    }
    updateAudio()
    hud.tick()
    requestAnimationFrame(frame)
  }
  frame(then)
  document.getElementById('load')?.remove()
}
boot().catch((e) => {
  console.error(e)
  document.getElementById('load')!.textContent = t('无法初始化 3D 场景，请用支持 WebGL 2 的浏览器打开。')
})
