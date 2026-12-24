'use client'
// Not a page for visitors: tools/capture.mjs opens it to photograph the ring (as a cut-out on a transparent
// background) for the posters, the turntable and the share image, so every picture comes from the same scene.
import { useEffect, useRef } from 'react'
import { DEFAULT_DESIGN, type Design } from '@/lib/design'
import type { Pose, RingApi } from '@/lib/ring/scene'

export default function Capture() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let api: RingApi | null = null
    let dead = false
    document.documentElement.style.background = 'transparent'
    document.body.style.background = 'transparent'
    import('@/lib/ring/scene').then(async ({ createRingScene, POSE_HERO }) => {
      if (!canvas.current || dead) return
      await document.fonts.ready
      const { drawEngraving, displayFamily } = await import('@/lib/ring/engrave')
      await document.fonts.load(`500 54px ${displayFamily()}`, 'For Meera · 2027')
      api = await createRingScene(canvas.current, { quality: 'high', envUrl: '/env/studio-384.hdr', dpr: 1, capture: true })
      api.setEngraving(drawEngraving('For Meera · 2027', displayFamily()))
      api.setSize(window.innerWidth, window.innerHeight)
      api.setPose(POSE_HERO, true)
      api.setDesign(DEFAULT_DESIGN)
      const w = window as unknown as { __cap: (d: Partial<Design>, p: Partial<Pose>) => void; __ready: boolean }
      w.__cap = (d, p) => {
        api!.setSize(window.innerWidth, window.innerHeight)
        api!.setDesign({ ...DEFAULT_DESIGN, ...d })
        api!.setPose({ ...POSE_HERO, fov: 24, sx: 0, sy: 0, ...p }, true)
        api!.renderNow()
        api!.renderNow()
      }
      w.__ready = true
    })
    return () => {
      dead = true
      api?.dispose()
    }
  }, [])
  return (
    <>
      <style>{'header, footer, .skip { display: none !important; }'}</style>
      <canvas ref={canvas} style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 100 }} />
    </>
  )
}
