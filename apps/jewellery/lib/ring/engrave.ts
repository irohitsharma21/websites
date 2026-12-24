// The lettering inside the band is drawn by the page (it has the fonts), then handed to the renderer.
export function drawEngraving(text: string, fontFamily: string): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 96
  const ctx = c.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 54px ${fontFamily}, "Bodoni 72", Didot, serif`
  try {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '5px'
  } catch {
    /* older browsers: default spacing */
  }
  ctx.fillStyle = 'rgba(255,246,226,0.5)'
  ctx.fillText(text, 512, 51.5)
  ctx.fillStyle = 'rgba(38,18,8,0.74)'
  ctx.fillText(text, 512, 49)
  return c
}

export function displayFamily(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--font-display').split(',')[0].trim() || 'serif'
}
