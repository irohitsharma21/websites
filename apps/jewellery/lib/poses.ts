import type { Pose } from './ring/scene'

export const POSES: Record<'hero' | 'stone' | 'claws' | 'inside' | 'metals', Pose> = {
  hero: { yaw: -0.55, pitch: 0.62, zoom: 1.08, focus: 0.1, free: 1, drift: 1 },
  stone: { yaw: -0.3, pitch: 1.12, zoom: 2.5, focus: 1, free: 1, drift: 0.35 },
  claws: { yaw: 0.95, pitch: 0.02, zoom: 2.3, focus: 0.8, free: 1, drift: 0.25 },
  inside: { yaw: 0, pitch: 0.98, zoom: 1.45, focus: 0, free: 0, drift: 0 },
  metals: { yaw: -0.9, pitch: 0.42, zoom: 1.02, focus: 0.05, free: 1, drift: 1 },
}
