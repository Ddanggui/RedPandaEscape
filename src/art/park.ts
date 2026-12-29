import { loose } from '../game/impacts'
import * as T from 'three'
import { ball, blob, box, group, rod, sign, tube, bake, texture, put, type Parent } from './shapes'
import { cfg, random, wet } from '../game/rules'
import { fences } from '../game/layout'
const rng = random(4271),
  pick = (a: string[]) => a[Math.floor(rng() * a.length)]
const bark = '#834332',
  wood = '#c16e36',
  honey = '#f4ad58',
  leaf = ['#418f50', '#7abc44', '#329356', '#9ac63e', '#4aac57']
function floor(p: Parent) {
  const map = texture(2048, 2048, (c) => {
    c.scale(2048 / 42, 2048 / 42)
    c.translate(21, 21)
    c.fillStyle = '#96d451'
    c.fillRect(-21, -21, 42, 42)
    const dot = (x: number, z: number, w: number, h: number, k: string) => {
      c.fillStyle = k
      c.beginPath()
      c.ellipse(x, z, w, h, 0, 0, 7)
      c.fill()
    }
    for (let i = 0; i < 1900; i++)
      dot(
        rng() * 42 - 21,
        rng() * 42 - 21,
        rng() * 1.6,
        rng() * 0.84,
        pick(['#71bc3f48', '#c0e34d58', '#60c86945']),
      )
    for (const [size, color] of [
      [4.7, '#ddac65'],
      [4.45, '#ffd78c'],
    ] as const) {
      c.strokeStyle = color
      c.lineWidth = size
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(0, -20)
      c.bezierCurveTo(-1, -3, 1, 2, 0, 13)
      c.stroke()
      c.lineWidth = size * 0.63
      c.beginPath()
      c.moveTo(-11, 2)
      c.bezierCurveTo(-7, -0.5, -4, -2, 0, -1)
      c.bezierCurveTo(4, 0, 3, -4, 8, -4)
      c.stroke()
      c.beginPath()
      c.moveTo(0, 8)
      c.quadraticCurveTo(5, 7, 11, 4)
      c.stroke()
    }
    for (let i = 0; i < 15500; i++)
      dot(
        rng() * 38 - 19,
        rng() * 38 - 19,
        0.018 + rng() * 0.068,
        rng() * 0.041,
        pick(['#fffee060', '#f6fa9e75', '#7c601522']),
      )
    for (let i = 0; i < 100; i++) {
      const x = rng() * 3.4 - 1.7,
        z = 12 - rng() * 26
      dot(x, z, 0.08 + rng() * 0.12, 0.04 + rng() * 0.081, '#da985338')
    }
    dot(7.3, 1.4, 3.85, 2.85, '#fae0a2')
  })
  const f = put(p, new T.Mesh(new T.PlaneGeometry(42, 42), new T.MeshStandardMaterial({ map })), 0, 0, 0)
  f.rotation.x = -Math.PI / 2
  f.receiveShadow = true
}
export function tree(p: Parent, x: number, z: number, h: number, large = false) {
  const g = group(p, x, 0, z),
    b = h * 0.6
  tube(g, bark, 0, b * 0.5, 0, h * 0.046, h * 0.088, b, 9)
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a),
      y = b + h * rng() * 0.12
    rod(g, bark, [0, b * 0.55, 0], [dx * h * 0.2, y, dz * h * 0.2], h * 0.047, h * 0.021)
    rod(g, bark, [0, 0.67, 0], [dx * h * 0.12, 0.02, dz * h * 0.12], h * 0.05, h * 0.018)
    ball(g, pick(leaf), dx * h * 0.169, y, dz * h * 0.169, h * 0.241, h * 0.212, h * 0.237, 1)
  }
  ball(g, '#81bd39', 0, h * 0.84, 0, h * 0.3, h * 0.235, h * 0.3, 1)
  if (large) {
    for (let i = 0; i < 6; i++) {
      tube(g, i % 2 ? '#ffd367' : '#f05a21', 0, 1.35 + i * 0.066, 0, 0.48, 0.49, 0.074, 14)
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      ball(g, '#fa4a24', Math.cos(a) * 1.8, 3.73 + rng(), Math.sin(a) * 1.8, 0.135, 0.153, 0.135, 1)
    }
  }
}
function fence(p: Parent, x: number, z: number, x2: number, z2: number, h = 2) {
  const l = Math.hypot(x2 - x, z2 - z),
    n = Math.ceil(l / 1.75),
    m = group(p, x, 0, z)
  m.rotation.y = -Math.atan2(z2 - z, x2 - x)
  for (const y of [0.27, h * 0.7]) box(m, bark, l / 2, y, 0, l, 0.16, 0.18)
  for (let i = 0; i <= n * 4; i++) {
    const post = i % 4 === 0,
      k = post ? h + 0.16 : h * 0.87 + Math.sin(i * 1.4) * 0.041
    box(
      m,
      post ? bark : i % 2 ? wood : '#da8344',
      (i * l) / (n * 4),
      k / 2,
      0,
      post ? 0.24 : 0.29,
      k,
      post ? 0.31 : 0.1,
    )
    if (post) box(m, honey, (i * l) / (n * 4), k, 0, 0.28, 0.104, 0.35)
  }
}
export function roof(p: Parent, x: number, y: number, z: number, w: number, d: number) {
  for (const s of [-1, 1]) {
    const g = group(p, x, y, z)
    g.rotation.x = s * 0.32
    box(g, '#1c6155', 0, 0, (s * d) / 4, w, 0.18, d / 2 + 0.05)
    box(g, '#123f43', 0, -0.08, (s * d) / 2, w + 0.15, 0.2, 0.14)
    for (let i = -w / 2; i <= w / 2; i += 0.26)
      rod(g, '#368976', [i, 0.093, 0], [i, 0.093, (s * d) / 2], 0.057)
  }
}
function entrance(p: Parent, d: Parent) {
  for (const s of [-1, 1]) {
    box(p, '#a33f27', s * 2.7, 2, -12, 0.53, 4, 0.57)
    box(p, '#f0cd8f', s * 2.7, 0.42, -12, 0.83, 0.84, 0.83)
    for (const y of [1, 3.2, 3.64]) box(p, honey, s * 2.7, y, -12, 0.69, 0.12, 0.68)
    const x = s * 3.49
    rod(p, bark, [x, 4, -12], [x, 3, -12], 0.03)
    ball(p, '#ed3322', x, 3, -12, 0.36, 0.42, 0.36, 1)
    for (const y of [2.62, 3.38]) tube(p, '#ffd060', x, y, -12, 0.21, 0.21, 0.09)
    tube(p, '#f94a21', x, 2.47, -12, 0.05, 0.094, 0.32)
  }
  box(p, '#a93e24', 0, 3.89, -12, 8.1, 0.5, 0.63)
  roof(p, 0, 4.8, -12, 8.85, 2.84)
  box(p, honey, 0, 3.86, -11.65, 5.3, 1.33, 0.19)
  sign(d, '小 熊 猫 馆', 0, 3.86, -11.546, 5.12, 1.21)
}
export function flags(p: Parent, ax: number, az: number, bx: number, bz: number, y: number) {
  const n = 14,
    colors = ['#ff6137', '#ffcc32', '#fff4c0', '#14aca3']
  const pt = (t: number) => [ax + t * (bx - ax), y - Math.sin(t * Math.PI) * 0.88, az + t * (bz - az)]
  for (let i = 0; i < n; i++) {
    const a = pt(i / n),
      b = pt((i + 1) / n)
    rod(p, '#76472e', a, b, 0.017)
    const m = group(p, ...(pt((i + 0.5) / n) as [number, number, number]))
    m.rotation.y = -Math.atan2(bz - az, bx - ax)
    tube(m, colors[i % 4], 0, -0.25, 0, 0.244, 0.02, 0.51, 4).scale.z = 0.27
  }
}
export function skyline(s: Parent) {
  const b = group(s),
    city = group(b, 0, 0, -34)
  for (let i = -19; i < 20; i++) {
    const h = 3 + rng() * 7
    box(city, pick(['#91cde0', '#9dd0d5', '#a1bbda']), i * 1.8, h / 2, -rng() * 4, 1.56, h, 2)
  }
  for (const i of [-1, 0, 1]) rod(city, '#d6dae2', [-9 + i * 1.91, 0, 0], [-9 + i * 0.33, 12, 0], 0.19)
  for (const y of [6, 12.7, 15.7]) {
    const r = y === 6 ? 1.6 : y === 12.7 ? 1.1 : 0.44
    ball(city, '#e66f88', -9, y, 0, r, r, r, 1)
    tube(city, '#f7c9aa', -9, y, 0, r + 0.02, r + 0.02, 0.21)
  }
  tube(city, '#dde1ed', -9, 9, 0, 0.057, 0.35, 18)
  for (let j = 0; j < 14; j++)
    box(city, '#73b1d5', -4, j + 0.5, 0, 2 - j * 0.055, 1, 1.75).rotation.y = j * 0.063
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4,
      x = 30 * Math.sin(a),
      z = 30 * Math.cos(a)
    if (z > -25 || Math.abs(x) > 10) ball(b, '#77b38d', x, -0.2, z, 6, 3 + rng() * 4, 5, 1)
    const c = group(b, x, 8 + rng() * 11 + (z < 0 && Math.abs(x) < 12 ? 7 : 0), z)
    for (let j = -1; j <= 1; j++) ball(c, '#fffef2', j * 1.9, 0, 0, 2.6, j ? 1 : 1.7, 1.65, 1)
  }
  bake(b, false)
}
export class Park {
  gate = new T.Group()
  key = new T.Group()
  water: T.Mesh[] = []
  wheel: T.Group
  constructor(public scene: T.Scene) {
    const s = scene
    s.background = new T.Color('#8edcf7')
    s.fog = new T.FogExp2('#c2ebf9', 0.022)
    const sky = put(
      s,
      new T.Mesh(
        new T.SphereGeometry(65, 32, 18),
        new T.ShaderMaterial({
          side: T.BackSide,
          depthWrite: false,
          vertexShader:
            'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec3 v; void main(){gl_FragColor=vec4(mix(vec3(.78,.94,1.),vec3(.16,.68,.98),smoothstep(.0,.56,normalize(v).y)),1.);}',
        }),
      ),
    )
    sky.renderOrder = -2
    const sunlight = put(s, new T.DirectionalLight('#fff2d0', 2.06), 10, 18, 8)
    sunlight.castShadow = true
    Object.assign(sunlight.shadow.camera, {
      left: -22,
      right: 22,
      top: 22,
      bottom: -22,
      near: 0.2,
      far: 60,
    })
    sunlight.shadow.mapSize.set(2048, 2048)
    sunlight.shadow.normalBias = 0.025
    sunlight.shadow.bias = -0.00018
    s.add(new T.HemisphereLight('#fffaff', '#e5c69e', 1.8))
    floor(s)
    skyline(s)
    const b = group(s),
      gr = group(s)
    entrance(b, s)
    for (const a of fences) {
      const along = a.w > a.d
      fence(
        b,
        a.x - (along ? a.w / 2 : 0),
        a.z - (along ? 0 : a.d / 2),
        a.x + (along ? a.w / 2 : 0),
        a.z + (along ? 0 : a.d / 2),
        a.h,
      )
    }

    for (let j = 0; j < 46; j++) {
      const x = j % 2 ? 14.4 + rng() * 2.5 : -14.4 - rng() * 2.5,
        z = rng() * 31 - 15
      tree(b, x, z, 3 + rng() * 4)
      if (j % 4 === 0) tree(b, rng() * 26 - 13, 14.1 + rng() * 2, 3 + rng() * 4)
      if (j % 3 === 0) tree(b, (j % 2 ? 1 : -1) * (4 + rng() * 10), -14.8, 3 + rng() * 4)
    }
    for (const [x, z] of [
      [-9, -7],
      [10, 8],
      [-6.8, 9.8],
      [11, -3.8],
    ]) {
      const p = group(s, x, 0, z)
      tree(p, 0, 0, 5.8)
      loose(bake(p), -1, true)
    }
    tree(b, -10, 2, 6.97, true)
    sign(s, '↑  攀 爬 树', -10, 1.8, 2.57, 1.82, 0.54)
    flags(b, -10, 2, -3.8, -12, 4.38)
    flags(b, 3.8, -12, 11, -3.8, 4.36)
    this.wheel = group(s, 12, 6.7, -23)
    const w = this.wheel
    for (let i = 0; i < 16; i++) {
      const pt = (j: number, r: number) => [
        r * Math.cos((j * Math.PI) / 8),
        r * Math.sin((j * Math.PI) / 8),
        0,
      ]
      rod(w, '#fff3bc', pt(i, 5), pt(i + 1, 5), 0.125)
      rod(w, '#fff8dc', [0, 0, 0], pt(i, 5), 0.05)
      ball(
        w,
        ['#fa7350', '#fcd756', '#12b3bf', '#fa927e'][i % 4],
        ...(pt(i, 5) as [number, number, number]),
        0.51,
        0.51,
        0.53,
        1,
      )
    }
    ball(w, '#ec7359', 0, 0, 0, 0.83)
    for (const k of [-1, 1]) rod(b, '#f4e1ac', [12, 6.7, -23], [12 + k * 2.6, 0, -23], 0.23)
    bake(w, false)
    s.add(this.gate, this.key)
    this.gate.position.set(-2.4, 0, -12)
    for (let i = 0; i <= 14; i++) box(this.gate, '#266056', i * 0.34, 1.14, 0, 0.102, 2.28, 0.15)
    for (const y of [0.27, 1.85, 2.22]) box(this.gate, '#164a44', 2.4, y, 0, 4.94, 0.15, 0.18)
    bake(this.gate)
    sign(this.gate, '🔒  出 口', 2.4, 1.4, 0.2, 1.87, 0.57, '#60301c', '#ffd34a')
    this.key.position.set(-4, 1.27, -1.35)
    const gold = '#ffb808'
    const ring = put(
      this.key,
      new T.Mesh(
        new T.TorusGeometry(0.22, 0.073, 8, 24),
        new T.MeshStandardMaterial({ color: gold, emissive: '#a56b00' }),
      ),
      0,
      0.25,
      0,
    )
    ring.castShadow = true
    box(this.key, gold, 0, -0.17, 0, 0.134, 0.53, 0.13)
    box(this.key, gold, 0.098, -0.39, 0, 0.23, 0.1, 0.12)
    blob(s, -4, -1.35, 0.6)
    // Snack kiosk
    box(b, '#f89744', -6, 0.6, -3.7, 3.5, 1.2, 1.55)
    for (let i = 0; i < 10; i++)
      box(b, i % 2 ? '#ffd869' : '#ef5b32', -7.575 + i * 0.35, 0.57, -2.91, 0.35, 1.12, 0.07)
    for (const k of [-1, 1]) box(b, wood, -6 + k * 1.56, 1.8, -3.82, 0.12, 2, 0.14)
    box(b, honey, -6, 1.23, -3.7, 3.7, 0.14, 1.76)
    for (let i = 0; i < 12; i++) {
      const c = i % 2 ? '#fff0be' : '#ed482b',
        x = -7.98 + i * 0.36
      box(b, c, x, 2.72, -3.7, 0.36, 0.14, 2.35).rotation.x = 0.13
      ball(b, c, x, 2.51, -2.54, 0.185, 0.185, 0.103, 1)
    }
    sign(s, '鲜果小铺', -6, 2.91, -2.53, 2.06, 0.64, '#fff5d2', '#c34829')
    for (let i = 0; i < 15; i++)
      ball(
        b,
        i % 2 ? '#e13322' : '#ffab15',
        -7.3 + rng() * 2.6,
        1.45,
        -3.24 + rng() * 0.4,
        0.14,
        0.16,
        0.14,
        1,
      )
    // Pond
    const [px, pz] = cfg.pond
    const pond = tube(b, '#23bacc', px, 0.005, pz, 3.63, 3.63, 0.071, 40)
    pond.scale.z = 0.71
    for (let i = 0; i < 41; i++) {
      const a = i * 2.4
      ball(
        gr,
        pick(['#9f9e87', '#cec6a3', '#868781']),
        px + Math.sin(a) * 3.64,
        0.054,
        pz + Math.cos(a) * 2.59,
        0.29 + rng() * 0.26,
        0.14 + rng() * 0.19,
        0.31,
        0,
      )
    }
    for (let i = 0; i < 13; i++) {
      const x = px + (rng() - 0.5) * 4.4,
        z = pz + (rng() - 0.5) * 3
      if (i % 3 === 0) {
        tube(b, '#389a58', x, 0.06, z, 0.285, 0.285, 0.04)
        ball(b, '#ffa7ba', x, 0.126, z, 0.116, 0.117, 0.116, 1)
      } else this.water.push(box(s, '#a0ffff', x, 0.054, z, 0.29 + rng() * 0.57, 0.018, 0.04))
    }
    // Ramp and bench
    box(b, bark, 8, 1, -10.5, 3.85, 2, 2.25)
    for (let i = 0; i < 17; i++)
      box(b, i % 2 ? wood : honey, 8, 0.046 + i * 0.12, -4.38 - i * 0.31, 3.85, 0.14, 0.34).rotation.x =
        0.367
    for (const k of [-1, 1])
      rod(b, bark, [8 + k * 1.83, 0.07, -4.12], [8 + k * 1.83, 2.05, -9.48], 0.113)
    sign(s, '↑  飞 跃  ↑', 8, 2.53, -11.75, 2.65, 0.72, '#643324', '#ffd464')
    const bench = group(s, -4.65, 0, 3.3)
    for (let i = -1; i <= 1; i++) box(bench, honey, 0, 0.63, i * 0.27, 2.7, 0.12, 0.24)
    for (const k of [-1, 1]) box(bench, bark, k, 0.31, 0, 0.18, 0.62, 0.69)
    loose(bake(bench), -1, true)
    // ground foliage
    for (let i = 0; i < 460; i++) {
      const x = rng() * 25 - 12.5,
        z = rng() * 23 - 11.5
      if (
        Math.abs(x) < 2.5 ||
        wet(x, z) ||
        (x > 5.7 && z < -3.9) ||
        (z > 4 && x > 0 && Math.abs(z - 8 + x * 0.31) < 1.9)
      )
        continue
      if (Math.abs(x) > 11.53 || Math.abs(z) > 10.7)
        ball(gr, pick(leaf), x, 0.3, z, 0.82, 0.45 + rng() * 0.45, 0.77, 0)
      for (let j = -1; j <= 1; j++) {
        const h = 0.14 + rng() * 0.23
        tube(gr, j ? '#62ac30' : '#acce29', x + j * 0.065, h / 2, z, 0.009, 0.06, h, 4).rotation.z =
          -j * 0.44
      }
      if (i % 4 === 0) {
        const c = pick(['#fff9d3', '#ffb659', '#ff87ac'])
        for (let j = 0; j < 5; j++)
          ball(
            gr,
            c,
            x + Math.cos(j * 1.26) * 0.063,
            0.264,
            z + Math.sin(j * 1.26) * 0.063,
            0.055,
            0.04,
            0.055,
            0,
          )
        ball(gr, '#ee8314', x, 0.29, z, 0.046, 0.046, 0.046, 0)
      }
    }
    bake(b)
    bake(gr, false)
  }
  update(t: number, open: boolean) {
    this.wheel.rotation.z = 0.045 * t
    this.key.rotation.y = t * 2.4
    this.key.position.y = 1.3 + Math.sin(t * 3) * 0.12
    this.gate.rotation.y = T.MathUtils.lerp(this.gate.rotation.y, open ? Math.PI * 0.51 : 0, 0.11)
    this.water.forEach((m, i) => (m.scale.x = 0.5 + 0.45 * Math.sin(t * 2 + i)))
  }
}
