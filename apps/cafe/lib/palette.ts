// The colour of the whole page follows the hour in India: deep blue at night, oven orange when the first
// batch comes out, butter through the day, a red-orange dusk, blue again when the shutter comes down.
// Self-contained and written plainly on purpose: the root layout inlines this function's source so the
// right colours are set before the first paint.
export function applyPalette(m: number) {
  var stops = [
    [0, 16, 26, 68],
    [305, 22, 32, 86],
    [342, 168, 60, 40],
    [360, 255, 138, 42],
    [480, 255, 214, 92],
    [960, 255, 214, 92],
    [1080, 255, 178, 46],
    [1170, 244, 114, 48],
    [1205, 130, 44, 52],
    [1235, 16, 26, 68],
    [1440, 16, 26, 68],
  ]
  var a = stops[0]
  var b = stops[stops.length - 1]
  for (var i = 0; i < stops.length - 1; i++) {
    if (m >= stops[i][0] && m <= stops[i + 1][0]) {
      a = stops[i]
      b = stops[i + 1]
      break
    }
  }
  var k = b[0] === a[0] ? 0 : (m - a[0]) / (b[0] - a[0])
  k = k * k * (3 - 2 * k)
  var r = Math.round(a[1] + (b[1] - a[1]) * k)
  var g = Math.round(a[2] + (b[2] - a[2]) * k)
  var bl = Math.round(a[3] + (b[3] - a[3]) * k)
  // the ink is whichever of cocoa and pale butter reads better on this hour's colour
  var lin = function (c: number) {
    var v = c / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  var lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl)
  var dark = 0.87 / (lum + 0.05) > (lum + 0.05) / 0.068
  var orange = !dark && g < 190
  var mix = function (c: number, t: number, p: number) {
    return Math.round(c + (t - c) * p)
  }
  var rgb = function (x: number, y: number, z: number) {
    return 'rgb(' + x + ',' + y + ',' + z + ')'
  }
  var el = document.documentElement
  var s = el.style
  s.setProperty('--bg', rgb(r, g, bl))
  // in the few minutes when the colour is half way, both inks go to their limit so small text still reads
  var mid = lum > 0.05 && lum < 0.36
  var ink = dark ? (mid ? '#fffbe8' : '#ffe9a6') : mid ? '#190803' : '#3a1d12'
  s.setProperty('--ink', ink)
  s.setProperty('--ink-2', mid ? ink : dark ? 'rgba(255,233,166,0.86)' : 'rgba(58,29,18,0.9)')
  s.setProperty('--line', dark ? 'rgba(255,233,166,0.26)' : 'rgba(58,29,18,0.22)')
  s.setProperty('--surface', dark ? lum > 0.05 ? rgb(mix(r, 0, 0.14), mix(g, 0, 0.14), mix(bl, 0, 0.14)) : rgb(mix(r, 255, 0.1), mix(g, 255, 0.1), mix(bl, 255, 0.1)) : rgb(mix(r, 255, 0.66), mix(g, 250, 0.66), mix(bl, 232, 0.66)))
  s.setProperty('--tape', dark ? rgb(mix(r, 0, 0.3), mix(g, 0, 0.3), mix(bl, 0, 0.3)) : rgb(mix(r, 58, 0.08), mix(g, 29, 0.08), mix(bl, 18, 0.08)))
  s.setProperty('--glow', orange ? '#fff3cf' : '#ff7a1a')
  el.setAttribute('data-lit', dark ? '0' : '1')
}
