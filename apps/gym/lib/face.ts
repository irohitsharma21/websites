const CHALK = '#f3f1ea'

/** The lettering on a plate's face. Drawn by the page, which has the typeface, and handed over as a picture. */
export function drawFace(x: CanvasRenderingContext2D, kg: number, family: string) {
  x.fillStyle = CHALK
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.font = `900 60px ${family}`
  const text = `BHAAR  ${kg} KG  BHAAR  ${kg} KG  `
  const widths = [...text].map((ch) => x.measureText(ch).width + 3)
  const total = widths.reduce((a, b) => a + b, 0)
  const R = 204
  let ang = -Math.PI / 2
  ;[...text].forEach((ch, i) => {
    const w = (widths[i] / total) * Math.PI * 2
    x.save()
    x.translate(256, 256)
    x.rotate(ang + w / 2 + Math.PI / 2)
    x.fillText(ch, 0, -R)
    x.restore()
    ang += w
  })
  x.strokeStyle = CHALK
  x.lineWidth = 5
  x.beginPath()
  x.arc(256, 256, 250, 0, Math.PI * 2)
  x.stroke()
}
