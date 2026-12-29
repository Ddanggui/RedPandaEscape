import { loose } from '../game/impacts'
import * as T from 'three'
import { group, ball, box, tube, rod, bake, put, sign, texture, type Parent } from './shapes'
import { flags, roof, skyline, tree } from './park'
import { Residents } from './animals'
import { storefront, busStop } from './shops'
import { random } from '../game/rules'
import { groves, stands, landmarks, pads } from '../game/safari'
const green = '#155148',
  red = '#d94c29',
  brown = '#844128',
  gold = '#ffbd33',
  sand = '#ffe19b',
  paper = '#fff3df'
function terrain(s: T.Scene) {
  const rng = random(61)
  const map = texture(2048, 2048, (c) => {
    c.translate(1024, 1024)
    c.scale(2048 / 110, 2048 / 110)
    const oval = (x: number, z: number, w: number, d: number, col: string) => {
      c.fillStyle = col
      c.beginPath()
      c.ellipse(x, z, w, d, 0, 0, 7)
      c.fill()
    }
    c.fillStyle = '#92d453'
    c.fillRect(-56, -56, 112, 112)
    oval(-17, 18, 17, 12, '#d6dc5b')
    oval(-18, -17, 14, 11, '#65c878')
    for (let i = 0; i < 4800; i++)
      oval(rng() * 100 - 50, rng() * 100 - 50, rng() * 3, rng() * 1.4, i % 2 ? '#64ad382b' : '#d4ff702a')
    oval(15, 15, 9.1, 7.33, '#ffe39f')
    c.lineCap = 'round'
    for (const [extra, col] of [
      [0.68, '#d89b55'],
      [0, '#ffe3a4'],
    ] as const) {
      for (const [x, z, u, v, w] of [
        [0, -51, 0, 44, 8],
        [-27, 2, 25, 2, 4],
        [-27, 2, -27, -27, 4],
        [25, 2, 25, -26, 4],
        [-27, -27, 25, -26, 4],
        [-21, 27, 17, 27, 4],
        [-22, 27, -22, 2, 4],
        [24, 26, 25, 2, 4],
        [-12, 18, 0, 25, 3.65],
        [0, 25, 10, 18, 3.65],
        [0, -19, -14, -15, 3.8],
        [0, -16, 21, -16, 4],
      ]) {
        c.lineWidth = w + extra
        c.strokeStyle = col
        c.beginPath()
        c.moveTo(x, z)
        c.lineTo(u, v)
        c.stroke()
      }
      oval(0, 2, 8, 8, col)
      oval(0, -36, 10, 6, col)
    }
    for (let i = 0; i < 33000; i++)
      oval(
        rng() * 87 - 43,
        rng() * 97 - 48,
        0.05 + rng() * 0.11,
        rng() * 0.07,
        i % 2 ? '#fff8bc66' : '#c089382b',
      )
    for (let i = -40; i <= 37; i += 3) for (const k of [-1, 1]) oval(k * 3.71, i, 0.085, 0.19, '#f4ae63')
  })
  const floor = put(s, new T.Mesh(new T.PlaneGeometry(110, 110), new T.MeshStandardMaterial({ map })))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
}
function palm(p: Parent, x: number, z: number, h: number) {
  const a = group(p, x, 0, z)
  for (let j = 0; j < 9; j++)
    tube(
      a,
      j % 2 ? '#b46135' : '#9a502e',
      0,
      ((j + 0.5) * h) / 9,
      0,
      0.245 - j * 0.009,
      0.297 - j * 0.009,
      h / 9 + 0.01,
    )
  for (let i = 0; i < 10; i++) {
    const f = group(a, 0, h, 0)
    f.rotation.y = i * 2.4
    const g = i % 2 ? '#56ac39' : '#86c830'
    const y = 0.59 + Math.sin(i * 7) * 0.37
    const frond = ball(f, g, 0, y * 0.5, 0.92, 0.48, 0.13, 1.21, 1)
    frond.rotation.x = -y * 0.48
    ball(f, g, 0, y - 0.29, 2.22, 0.42, 0.13, 0.88, 1).rotation.x = 0.47
  }
  for (const k of [-1, 1]) ball(a, '#9a4d28', 0.23 * k, h - 0.12, 0.18, 0.255, 0.283, 0.25, 1)
}
function landmark(s: T.Scene, b: Parent) {
  for (const k of [-1, 1]) {
    const x = k * 4.1
    box(b, '#b33922', x, 3, -43, 0.95, 6, 0.93)
    for (const y of [0.5, 4.4, 5.3]) box(b, sand, x, y, -43, 1.16, y === 0.5 ? 1 : 0.2, 1.2)
    box(b, '#ffc66f', k * 7.45, 1.7, -41.8, 4.7, 3.4, 2.6)
    box(b, green, k * 7.45, 1.74, -40.47, 3.68, 1.46, 0.13)
    box(b, '#78c4cd', k * 7.45, 1.74, -40.38, 3.48, 1.31, 0.07)
    box(b, brown, k * 7.45, 1.09, -40.29, 3.95, 0.13, 0.46)
    for (const j of [-1, 0, 1]) box(b, green, k * 7.45 + j, 1.74, -40.31, 0.07, 1.4, 0.09)
    roof(b, k * 7.45, 3.97, -41.8, 5.62, 4.37)
    sign(s, k === 1 ? '游客服务' : '出 园 口', k * 7.45, 2.96, -40.41, 2.43, 0.69)
    ball(b, red, k * 5.86, 4.9, -42, 0.5, 0.59, 0.5, 1)
    tube(b, gold, k * 5.86, 4.25, -42, 0.1, 0.13, 0.43)
  }
  box(b, red, 0, 5.66, -43, 13.67, 0.84, 1.4)
  roof(b, 0, 7.18, -43, 14.42, 4.15)
  box(b, gold, 0, 5.96, -42.31, 8.78, 1.87, 0.34)
  box(b, gold, 0, 5.96, -43.71, 8.78, 1.87, 0.34)
  sign(s, '上海野生动物园', 0, 5.96, -43.9, 8.53, 1.68, '#ffe891', green).rotation.y = Math.PI
  sign(s, '上海野生动物园', 0, 5.96, -42.12, 8.53, 1.68, '#ffe891', green)
  for (let i = 0; i < 5; i++) box(b, paper, 0, 0.022, -45 - i, 6.2, 0.02, 0.56)
}
function wheel(s: Parent, b: Parent) {
  const w = group(s, 20, 10.3, -18)
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8,
      pt = (a: number, r: number, d = 0) => [Math.cos(a) * r, Math.sin(a) * r, d]
    for (const d of [-0.54, 0.54]) {
      rod(w, paper, pt(a, 8, d), pt(a + Math.PI / 8, 8, d), 0.131)
      rod(w, '#fcd997', [0, 0, d], pt(a, 8, d), 0.061)
    }
    const g = group(w, ...(pt(a, 8) as [number, number, number]))
    const c = [red, gold, '#1abdbc', '#f46799'][i % 4]
    ball(g, c, 0, 0, 0, 0.76, 0.83, 0.78, 1)
    ball(g, '#a6f3fb', 0, 0.17, 0, 0.778, 0.51, 0.788, 1)
  }
  for (const k of [-1, 1]) rod(b, '#e56736', [20 + k * 2.8, 0, -17.1], [20, 10.3, -17.1], 0.39)
  ball(w, red, 0, 0, 1, 1.48, 1.48, 0.52, 1)
  ball(w, gold, 0, 0, 1.29, 1.15, 1.15, 0.56, 1)
  return bake(w, false)
}
function border(b: Parent, x: number, z: number, x2: number, z2: number) {
  const l = Math.hypot(x - x2, z - z2),
    g = group(b, x, 0, z)
  g.rotation.y = -Math.atan2(z2 - z, x2 - x)
  box(g, '#d69660', l / 2, 1.23, 0, l, 2.46, 0.55)
  box(g, '#874335', l / 2, 2.54, 0, l, 0.22, 0.64)
  for (let i = 0; i < l; i += 3.5) {
    box(g, brown, i, 1.36, 0, 0.5, 2.72, 0.73)
    box(g, green, i, 2.82, 0, 0.75, 0.19, 0.86)
  }
}
function ribbon(p: Parent, x: number, z: number, x2: number, z2: number) {
  const l = Math.hypot(x - x2, z - z2),
    g = group(p, x, 0, z)
  g.rotation.y = -Math.atan2(z2 - z, x2 - x)
  for (let i = 0; i <= l; i += 2) tube(g, brown, i, 0.52, 0, 0.113, 0.147, 1.04)
  for (const y of [0.42, 0.85]) box(g, '#cc793b', l / 2, y, 0, l, 0.14, 0.12)
}
function marker(p: Parent, x: number, z: number, text: string, angle: number, color: string) {
  const a = group(p, x, 0, z)
  a.rotation.y = angle
  const g = group(a)
  tube(g, brown, 0, 1.13, 0, 0.086, 0.117, 2.26)
  box(g, brown, 0, 1.95, 0, 3.52, 1.02, 0.14)
  loose(a)
  sign(a, text, 0, 1.95, 0.082, 3.42, 0.93, paper, color)
  bake(g)
}
export class SafariPark {
  gate = new T.Group()
  residents: Residents
  wheel: T.Group
  bell: T.Group
  sunlight: T.DirectionalLight
  markers: T.Group[] = []
  balloons: T.Group[] = []
  constructor(s: T.Scene) {
    const rand = random(8241)
    s.fog = new T.FogExp2('#ccedfb', 0.0123)
    s.background = new T.Color('#8edbff')
    const sky = put(
      s,
      new T.Mesh(
        new T.SphereGeometry(146, 36, 18),
        new T.ShaderMaterial({
          side: T.BackSide,
          depthWrite: false,
          vertexShader:
            'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec3 v; void main(){gl_FragColor=vec4(mix(vec3(.81,.96,1.),vec3(.11,.66,.98),smoothstep(.0,.47,normalize(v).y)),1.);}',
        }),
      ),
    )
    sky.renderOrder = -2
    s.add(new T.HemisphereLight('#fffcfa', '#e3c395', 1.78))
    const sun = (this.sunlight = put(s, new T.DirectionalLight('#fff2cf', 2.1), 13, 24, 9))
    sun.castShadow = true
    s.add(sun.target)
    Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 0.1, far: 78 })
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.normalBias = 0.028
    sun.shadow.bias = -0.00022
    terrain(s)
    const distant = group(s)
    distant.scale.setScalar(2.27)
    skyline(distant)
    const b = group(s),
      edge = group(s),
      plants = group(s)
    for (const k of [-1, 1]) {
      border(edge, k * 42, 45, k * 42, -43)
      border(edge, 3.6 * k, -43, 42 * k, -43)
      for (let j = 0; j < 16; j++) {
        tree(edge, k * (44 + rand() * 3), -43 + j * 5.94, 5 + rand() * 6)
        if (j !== 7 && j !== 8) tree(edge, -44 + j * 5.85, 47 * k, 4.3 + rand() * 6.1)
      }
    }
    border(edge, -42, 45, 42, 45)
    for (const [x, z] of groves) {
      const plant = group(s, x, 0, z)
      if (Math.abs(x) < 12 || z > 28) palm(plant, 0, 0, 5 + rand() * 2)
      else tree(plant, 0, 0, 5 + rand() * 3)
      loose(bake(plant), -1, true)
      for (let j = 0; j < 6; j++)
        ball(
          plants,
          j % 2 ? '#64ad39' : '#438a45',
          x + Math.sin(j),
          0.38,
          z + Math.cos(j),
          0.9,
          0.43 + rand() * 0.51,
          0.89,
          0,
        )
    }
    for (let i = 0; i < 640; i++) {
      const x = rand() * 80 - 40,
        z = rand() * 80 - 39
      if (Math.abs(x - 17) < 4.7 && Math.abs(z - 30) < 3.6) continue
      if (
        Math.abs(x) < 5 ||
        Math.abs(z - 2) < 3 ||
        Math.abs(z - 27) < 3 ||
        Math.abs(z + 26) < 3 ||
        Math.abs(Math.abs(x) - 25) < 4 ||
        Math.hypot(x - 15, z - 15) < 10
      )
        continue
      for (const k of [-1, 1])
        tube(
          plants,
          i % 2 ? '#56af3d' : '#b5d433',
          x + 0.056 * k,
          0.12,
          z,
          0.006,
          0.07,
          0.26 + rand() * 0.2,
          4,
        ).rotation.z = k * 0.44
      if (i % 4 === 0)
        ball(plants, i % 8 === 0 ? '#fff6d8' : '#ff8e38', x, 0.29, z, 0.119, 0.088, 0.121, 0)
    }
    for (const x of [-1, 1]) {
      for (let n = 0; n < 8; n++) {
        const z = 31 - n * 9.4
        tube(b, green, x * 5.5, 1.93, z, 0.063, 0.12, 3.86)
        ball(b, sand, x * 5.5, 3.97, z, 0.25, 0.32, 0.25, 1)
        const banner = group(b, x * 5.5, 0, z)
        banner.rotation.y = -x * 0.35
        const col = [red, '#13939e', gold][n % 3]
        box(banner, col, x * 0.61, 2.77, 0, 1.03, 1.63, 0.064)
        for (const f of [-1, 1])
          ball(banner, paper, x * 0.61 + f * 0.145, 2.995, 0.05, 0.081, 0.124, 0.045, 1)
        ball(banner, paper, x * 0.61, 2.71, 0.05, 0.233, 0.177, 0.052, 1)
      }
    }
    flags(b, -9, 32, -5.5, 31, 4.02)
    flags(b, 5.5, 31, 10, 32, 4.02)
    flags(b, -5.5, 2.8, 5.5, 2.8, 3.81)
    flags(b, -5.5, -34.8, 5.5, -34.8, 4.07)
    for (const [i, [x, z]] of stands.entries()) {
      box(b, i % 2 ? '#51acac' : '#ff9d45', x, 1.12, z, 4, 2.25, 2.5)
      box(b, green, x, 1.45, z + 1.255, 3.46, 1.31, 0.06)
      for (let j = 0; j < 12; j++)
        box(
          b,
          j % 2 ? paper : i % 2 ? green : red,
          x - 2.09 + j * 0.38,
          2.64,
          z,
          0.38,
          0.22,
          3.39,
        ).rotation.x = 0.105
      box(b, sand, x, 0.91, z + 1.46, 4.2, 0.2, 0.74)
      sign(
        s,
        ['野趣小卖部', '湖畔冰室', '园区快报', '竹林茶社'][i],
        x,
        2.88,
        z + 1.71,
        2.51,
        0.73,
        paper,
        i % 2 ? green : red,
      )
    }
    landmark(s, b)
    s.add(this.gate)
    this.gate.position.z = -43
    for (let i = -10; i <= 10; i++) box(this.gate, green, i * 0.352, 2, 0, 0.107, 4, 0.19)
    for (const y of [0.3, 2.43, 3.93]) box(this.gate, green, 0, y, 0, 7.29, 0.19, 0.22)
    bake(this.gate)
    sign(this.gate, '正 门 出 口', 0, 2.05, 0.15, 3.85, 1.03, '#4b361c', gold)
    storefront(s, 'gift', 17, 33)
    busStop(s, -6, 36, '巴士 · 南京东路')
    this.wheel = wheel(s, b)
    for (const [x, z] of pads) {
      tube(b, '#167778', x, 0.038, z, 1.55, 1.6, 0.112, 24)
      tube(b, gold, x, 0.103, z, 1.35, 1.38, 0.035, 24)
      for (const k of [-1, 1])
        box(b, green, x + k * 0.37, 0.135, z, 0.299, 0.02, 1.21).rotation.y = 0.74 * k
    }
    const pool = tube(b, '#28bbcf', 15, 0.013, 15, 8.6, 8.6, 0.074, 58)
    pool.scale.z = 6.7 / 8.6
    for (let j = 0; j < 71; j++) {
      const a = j * 2.4
      ball(
        plants,
        j % 2 ? '#b8ac8f' : '#969888',
        15 + Math.cos(a) * 8.61,
        0.057,
        15 + Math.sin(a) * 6.68,
        0.45,
        0.33 * rand(),
        0.55,
        0,
      )
      const r = rand() * 0.86
      box(
        b,
        '#a8f3eb',
        15 + r * Math.cos(a) * 8.6,
        0.067,
        15 + r * Math.sin(a) * 6.7,
        0.28 + rand() * 0.54,
        0.015,
        0.06,
      )
    }
    for (let j = 0; j < 24; j++) {
      const x = -15 + Math.sin(j * 2.41) * 6,
        z = -20 + Math.cos(j * 2.41) * 2.31,
        h = 2 + rand() * 3
      tube(b, '#54922d', x, h / 2, z, 0.074, 0.109, h)
      for (let k = 1; k < 5; k++) {
        tube(b, '#a8cf44', x, (k * h) / 5, z, 0.115, 0.115, 0.079)
        ball(
          plants,
          '#78bb33',
          x + 0.23 * (k % 2 ? -1 : 1),
          (k * h) / 5 + 0.15,
          z,
          0.52,
          0.102,
          0.136,
          0,
        ).rotation.z = k % 2 ? -0.54 : 0.54
      }
    }
    tube(b, brown, -14, 1.14, -16, 0.092, 0.116, 2.28)
    box(b, brown, -14, 2.32, -16, 1.42, 0.17, 0.19)
    this.bell = group(s, -13.56, 2.26, -16)
    tube(this.bell, gold, 0, -0.44, 0, 0.128, 0.312, 0.54)
    ball(this.bell, brown, 0, -0.73, 0, 0.085)
    ribbon(b, -21.5, 13, -21.5, 24)
    ribbon(b, -21, 12, -12, 12)
    ribbon(b, -20, -13, -20, -18)
    marker(s, -5.86, 24, '← 长颈鹿草原', 0.53, '#a55619')
    marker(s, 5.86, 24, '火烈鸟湖 →', -0.53, '#b63953')
    marker(s, -5.89, -10, '← 熊猫竹林', 0.38, green)
    marker(s, 5.89, -10, '摩天轮乐园 →', -0.38, '#186499')
    marker(s, -4.95, 5.49, '↑  正门出口', 0.32, green)
    for (const [i, l] of landmarks.entries()) {
      const g = group(s, l.x, 3.74, l.z)
      tube(g, l.tint, 0, -0.38, 0, 0.42, 0.015, 0.63, 5)
      ball(g, l.tint, 0, 0.23, 0, 0.528, 0.528, 0.528, 1)
      sign(
        g,
        ['举手合影', '翻滚入水', '敲响饭铃'][i],
        0,
        0.24,
        0.517,
        2.72,
        0.74,
        paper,
        ['#9c5013', '#b93259', green][i],
      )
      this.markers.push(g)
    }
    for (const [x, y, z] of [
      [-27, 15, -21],
      [32, 13, 7],
      [4, 20, -58],
    ]) {
      const p = group(s, x, y, z)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        ball(
          p,
          i % 2 ? paper : x < 0 ? red : '#13a7c6',
          Math.sin(a) * 1.16,
          0,
          Math.cos(a) * 1.16,
          1.12,
          2.67,
          1.12,
          1,
        )
      }
      tube(p, honey, 0, -2.46, 0, 1.47, 0.54, 1.45)
      box(p, brown, 0, -4, 0, 0.89, 0.64, 0.88)
      for (const k of [-1, 1]) rod(p, brown, [k * 0.52, -2.76, 0], [k * 0.42, -4, 0], 0.034)
      this.balloons.push(bake(p, false))
    }
    bake(b)
    bake(plants, false)
    bake(edge, false)
    this.residents = new Residents(s)
  }
  update(t: number, open: boolean, p: T.Vector3, reaction: number[], featured: Set<number>) {
    this.sunlight.position.set(p.x + 14, 25, p.z + 10)
    this.sunlight.target.position.set(p.x, 0, p.z)
    this.gate.position.y = T.MathUtils.lerp(this.gate.position.y, open ? 4.5 : 0, 0.32)
    this.gate.visible = this.gate.position.y < 4.25
    this.bell.rotation.z = Math.sin(t * 13) * reaction[2] * 0.19
    this.residents.update(t, reaction)
    this.wheel.rotation.z = t * 0.064
    this.balloons.forEach((a, i) => {
      a.position.y = [15, 13, 20][i] + Math.sin(t * 0.61 + i) * 0.8
    })
    this.markers.forEach((m, i) => {
      m.visible = !featured.has(i)
      m.position.y = 3.82 + Math.sin(t * 3 + i) * 0.2
      m.rotation.y = Math.atan2(p.x - m.position.x, p.z - m.position.z)
    })
  }
}
const honey = '#dd9332'
