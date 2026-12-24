import * as T from 'three'
import { ball, bake, box, group, tube, blob } from './shapes'
export class Person {
  root = new T.Group()
  arms: T.Group[] = []
  legs: T.Group[] = []
  cam = group(this.root, 0, 1.31, 0.365)
  constructor(keeper: boolean, col: string, index: number) {
    const b = group(this.root),
      skin = ['#ffbd90', '#efaa70', '#ffd2a0'][index % 3],
      hair = index % 2 ? '#432b29' : '#652f20',
      pants = keeper ? '#2b463e' : '#344a6e'
    tube(b, col, 0, 0.93, 0, 0.285, 0.245, 0.62)
    box(b, skin, 0, 1.51, 0, 0.59, 0.62, 0.55, 0.17)
    box(b, hair, 0, 1.773, -0.03, 0.637, 0.266, 0.59, 0.126)
    box(b, hair, 0, 1.512, -0.19, 0.62, 0.49, 0.24, 0.105)
    if (keeper || index % 3 === 2) {
      const c = keeper ? '#396443' : '#ffc234'
      tube(b, c, 0, 1.83, 0, 0.246, 0.357, 0.22)
      tube(b, c, 0, 1.753, 0.045, 0.431, 0.431, 0.061, 18)
      if (keeper) {
        box(b, '#623321', 0, 0.74, 0, 0.538, 0.082, 0.52)
        box(b, '#ffd955', 0.112, 1.099, 0.253, 0.117, 0.078, 0.027)
      }
    }
    if (!keeper && index % 4 === 1) {
      box(b, '#883c2a', 0, 1, -0.26, 0.49, 0.55, 0.26, 0.07)
      box(b, '#ffc156', 0, 1.08, -0.393, 0.43, 0.11, 0.04)
      for (const k of [-1, 1]) box(b, '#894637', 0.17 * k, 1.06, 0.19, 0.058, 0.46, 0.083)
    }
    if (!keeper && index % 4 === 2) {
      box(b, '#343043', 0, 1.53, 0.286, 0.44, 0.024, 0.028)
      for (const k of [-1, 1]) box(b, '#384863', 0.128 * k, 1.53, 0.285, 0.201, 0.128, 0.036, 0.016)
    }
    for (const j of [-1, 1]) {
      ball(b, '#231727', j * 0.124, 1.53, 0.267, 0.029, 0.046, 0.024)
      ball(b, '#fb8f73', j * 0.167, 1.46, 0.264, 0.048, 0.02, 0.011)
      const leg = group(this.root, j * 0.139, 0.68, 0)
      this.legs.push(leg)
      box(leg, pants, 0, -0.27, 0, 0.22, 0.62, 0.25, 0.042)
      box(leg, '#433231', 0, -0.594, 0.047, 0.23, 0.165, 0.339, 0.047)
      bake(leg)
      const arm = group(this.root, j * 0.315, 1.166, 0)
      this.arms.push(arm)
      tube(arm, col, 0, -0.103, 0, 0.12, 0.115, 0.24)
      tube(arm, skin, 0, -0.32, 0, 0.089, 0.085, 0.24)
      ball(arm, skin, 0, -0.46, 0, 0.103)
      bake(arm)
    }
    box(b, hair, 0, 1.399, 0.274, 0.083, 0.017, 0.016)
    bake(b)
    box(this.cam, '#36323c', 0, 0, 0, 0.356, 0.24, 0.157, 0.036)
    ball(this.cam, '#437b89', 0, 0, 0.093, 0.094)
    bake(this.cam)
    blob(this.root, 0, 0, 0.495)
  }
  pose(t: number, move: boolean, mode: string) {
    this.root.rotation.x = mode === 'inspect' ? 0.34 : 0
    this.cam.visible = mode === 'photo'
    this.legs.forEach((l, i) => {
      const s = i ? 1 : -1
      l.rotation.x = move ? Math.sin(t * 10) * s * 0.51 : 0
      const a = this.arms[i]
      a.rotation.z = mode === 'run' ? s * 2.65 : mode === 'photo' ? -s * 0.41 : 0
      a.rotation.x = mode === 'photo' ? -1.86 : mode === 'stun' ? -1.42 : -l.rotation.x
      if (mode === 'cheer' || (mode === 'wave' && i === 1)) {
        a.rotation.z = s * (2.5 + Math.sin(t * 12) * 0.4)
        a.rotation.x = -0.25
      }
    })
  }
}
