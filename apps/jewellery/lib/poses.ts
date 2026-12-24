import type { Pose } from './ring/scene'

const base = { fov: 24, sx: 0, sy: 0 }
/** Camera poses of the home story. `wide` is a landscape screen: the ring moves aside for the words. */
export function storyPoses(wide: boolean) {
  const hero: Pose = { ...base, yaw: -0.55, pitch: 0.62, zoom: wide ? 1.5 : 1.64, focus: 0.1, free: 1, drift: 1, sy: wide ? 0 : 0.16 }
  const claws: Pose = { ...base, yaw: 0.95, pitch: 0.02, zoom: wide ? 2.4 : 2.2, focus: 0.8, free: 1, drift: 0.2, sx: wide ? 0.34 : 0, sy: wide ? -0.16 : 0.2 }
  const stone: Pose = { ...base, yaw: -0.4, pitch: 1.12, zoom: wide ? 2.5 : 2.25, focus: 1, free: 1, drift: 0.3, sx: wide ? 0.58 : 0, sy: wide ? -0.26 : 0.3 }
  const metal: Pose = { ...base, yaw: -1.1, pitch: 0.5, zoom: wide ? 1.55 : 1.5, focus: 0.05, free: 1, drift: 0.5, sx: wide ? 0.2 : 0, sy: wide ? 0 : 0.2 }
  const config: Pose = { ...base, yaw: -0.55, pitch: 0.7, zoom: 1.18, focus: 0.14, free: 1, drift: 1, sx: wide ? -0.72 : 0, sy: wide ? 0 : 1.2 }
  return {
    hero,
    config,
    keys: [
      [0, hero],
      [0.12, hero],
      [0.95, claws],
      [1.7, { ...claws, yaw: 1.5 }],
      [2.3, stone],
      [5.3, { ...stone, yaw: 1.9 }],
      [5.9, metal],
      [7.6, { ...metal, yaw: -0.1 }],
      [8.25, { ...base, yaw: 1.2, pitch: 1.2, zoom: 6, focus: 1, free: 1, drift: 0.3 }],
      [9.0, { ...base, yaw: 1.7, pitch: 1.2, zoom: 150, focus: 1, free: 1, drift: 1.6, fov: 66 }],
      [9.4, { ...base, yaw: 2.3, pitch: 1.2, zoom: 330, focus: 1, free: 1, drift: 1.6, fov: 66 }],
      [10, config],
    ] as [number, Pose][],
  }
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export function poseAt(keys: [number, Pose][], u: number): Pose {
  if (u <= keys[0][0]) return keys[0][1]
  for (let i = 0; i < keys.length - 1; i++) {
    const [ua, a] = keys[i]
    const [ub, b] = keys[i + 1]
    if (u <= ub) {
      const t = ease((u - ua) / (ub - ua))
      const m = (x: number | undefined, y: number | undefined, d = 0) => (x ?? d) + ((y ?? d) - (x ?? d)) * t
      return {
        yaw: m(a.yaw, b.yaw),
        pitch: m(a.pitch, b.pitch),
        zoom: Math.exp(m(Math.log(a.zoom), Math.log(b.zoom))),
        focus: m(a.focus, b.focus),
        free: m(a.free, b.free),
        drift: m(a.drift, b.drift),
        fov: m(a.fov, b.fov, 24),
        sx: m(a.sx, b.sx),
        sy: m(a.sy, b.sy),
      }
    }
  }
  return keys[keys.length - 1][1]
}
