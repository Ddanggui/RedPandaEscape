// Metres. Y up, positive Z toward the starting viewpoint.
export type Solid = { x: number; y: number; z: number; w: number; h: number; d: number; tilt?: number }
export const blocks: Solid[] = []
function add(x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
  blocks.push({ x, y, z, w, h, d, tilt })
}
add(0, -0.25, 0, 48, 0.5, 48)
for (const s of [-1, 1]) {
  add(18 * s, 1, 0, 0.4, 3, 35)
  add(0, 1, s * 17, 36, 3, 0.4)
  add(13 * s, 1, -6.25, 0.31, 2, 11.5)
  add(13 * s, 1, 8.25, 0.31, 2, 7.5)
}
add(-13, 1, 2, 0.31, 2, 5)
add(13, 1, 2, 0.31, 2, 5)
add(0, 1, 12, 26, 2, 0.32)
add(-7.8, 1, -12, 10.4, 2, 0.35)
add(4.3, 1, -12, 3.4, 2, 0.35)
add(8, 1.31, -12, 4, 2.62, 0.35)
add(11.5, 1, -12, 3, 2, 0.35)
export const fences = blocks.slice(1)
add(-10, 2.3, 2, 0.93, 4.6, 0.93)
add(8, 1, -10.5, 3.85, 2, 2.25)
add(8, 0.83, -6.81, 3.85, 0.4, 5.55, Math.atan(2 / 5.2))
for (const [x, z] of [
  [-9, -7],
  [10, 8],
  [-6.8, 9.8],
  [11, -3.8],
])
  add(x, 1.6, z, 0.65, 3.2, 0.65)
add(-6, 1, -3.7, 3.5, 2, 1.55)
add(-4.65, 0.32, 3.3, 2.7, 0.64, 0.78)
export const slope = (x: number, z: number) =>
  Math.abs(x - 8) < 2 && z <= -4.15 && z >= -11.8 ? Math.min(2, ((-z - 4.15) * 2) / 5.2) : 0
