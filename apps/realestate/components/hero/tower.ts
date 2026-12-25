// The tower in real time. Every pane of glass belongs to a real home in content/homes.ts and only homes on sale are lit.
// Behind each pane the shader works out a room (walls, ceiling lights, curtains, furniture) from the angle you look
// at it; in front of it the glass reflects a photographed dusk sky, each pane set very slightly out of true.
import * as THREE from 'three'
import geometry from '@/content/geometry.json'
import { homes } from '@/content/homes'

export const BANDS = geometry.bands
const status = new Map(homes.map((h) => [h.id, h.status]))
const F = geometry.floorToFloor
const BASE = geometry.levels.residentialBase
const GAP = 11
const COLS = 24
const ROWS = 36
const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
/** Rooms along each face: first pane, number of panes. The 4 BHK has panes 0 to 4 of the south face and the whole west face. */
const SOUTH = [[0, 2], [2, 3], [5, 2], [7, 2], [9, 2], [11, 3]]
const WEST = [[0, 3], [3, 4], [7, 3]]

const COMMON = /* glsl */ `
uniform sampler2D uEnv; uniform sampler2D uLit; uniform float uTime;
float h1(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 env(vec3 d, float lod){
  vec2 uv = vec2(atan(d.z,d.x)*0.1591549+0.5, 0.5+asin(clamp(d.y,-1.,1.))*0.3183099);
  vec3 c = textureLod(uEnv, uv, lod).rgb; return pow(c, vec3(2.2))*6.0*vec3(.60,.70,.95);
}
vec3 film(vec3 x){ x*=.92; vec3 c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); return c; }
`
// The floor a visitor points at grows (wider, deeper, taller) and everything above it makes room.
const SWELL = /* glsl */ `
uniform float uOut[36]; uniform float uRise[36]; uniform float uK; uniform float uBase;
float grown(float level){ return uOut[int(clamp(level+.5,0.,35.))]; }
vec3 swell(vec3 p, float level, float lid){
  int i = int(clamp(level+.5,0.,35.)); float o = uOut[i];
  float yb = uBase+(level-2.)*${F.toFixed(2)}-.34;
  p.y = yb+(p.y-yb)*(1.+uK*o)+uRise[i];
  float w = o; if (lid>.5 && i>0) w = max(o, uOut[i-1]);   // a slab is also the ceiling of the floor below
  p.xz *= 1.+uK*w; return p;
}`
const GLASS_V = /* glsl */ `
${SWELL}
attribute vec4 aRoom; // offset in the room, room width, room depth, seed
attribute vec4 aCell; // column, row, pane width, pane height
varying vec2 vP; varying vec3 vD; varying vec4 vRoom; varying vec4 vCell; varying vec3 vT; varying vec3 vN; varying vec3 vW; varying float vFace;
void main(){
  mat4 m = modelMatrix*instanceMatrix; vec4 l0 = instanceMatrix*vec4(position,1.); l0.xyz = swell(l0.xyz, aCell.y, 0.); vec4 w = modelMatrix*l0;
  vT = normalize(m[0].xyz); vec3 B = vec3(0.,1.,0.); vN = normalize(cross(vT,B));
  vec3 d = w.xyz-cameraPosition; vD = vec3(dot(d,vT),d.y,-dot(d,vN));
  vP = uv*aCell.zw; vRoom = aRoom; vCell = aCell; vW = w.xyz; vFace = aCell.x<14. ? 0. : 1.;
  gl_Position = projectionMatrix*viewMatrix*w;
}`
const GLASS_F = /* glsl */ `
${COMMON}
varying vec2 vP; varying vec3 vD; varying vec4 vRoom; varying vec4 vCell; varying vec3 vT; varying vec3 vN; varying vec3 vW; varying float vFace;
void main(){
  float W = vRoom.y, H = vCell.w, D = vRoom.z, s = vRoom.w;
  vec3 d = normalize(vD), p = vec3(vP.x+vRoom.x, vP.y, 0.);
  float lit = textureLod(uLit, vec2((vCell.x+.5)/${COLS}., (vCell.y+.5)/${ROWS}.), 0.).r*3.;
  // the box of the room: which wall does this ray meet?
  vec3 inv = 1./(abs(d)+1e-4);
  float tx = (d.x>0. ? W-p.x : p.x)*inv.x, ty = (d.y>0. ? H-p.y : p.y)*inv.y, tz = D*inv.z;
  float t = min(tx,min(ty,tz)); vec3 q = p+d*t;
  vec3 warm = mix(vec3(1.,.60,.28), vec3(1.,.80,.56), h1(s*3.1));
  vec3 lamp = vec3(W*(.25+.5*h1(s)), 2.3, D*.55), alb; float glow = 0.;
  if (t==tz) {
    alb = mix(vec3(.72,.62,.50), vec3(.50,.42,.36), step(.55,h1(s*5.)));
    vec2 a = vec2((q.x-W*(.3+.4*h1(s*7.)))/(W*.17), (q.y-1.75)/.5); if (max(abs(a.x),abs(a.y))<1.) alb = mix(vec3(.10,.16,.25), vec3(.42,.2,.1), step(0.,a.y+.2));
    if (abs(q.x-W*.88)<.45 && q.y<2.35) alb *= .35;
  } else if (t==ty) {
    if (d.y>0.) { alb = vec3(.86,.80,.72); vec2 g = vec2(fract(q.x/1.55)-.5, fract((q.z-.5)/1.5)-.5); glow = 1.-smoothstep(.10,.16+fwidth(q.x)*.4,length(g)); }
    else alb = vec3(.30,.18,.10);
  } else alb = vec3(.62,.53,.44);
  float r = length(q-lamp);
  vec3 inside = alb*warm*(.42+1.5/(1.+r*r*.55)) + warm*glow*3.6;
  // things standing in the room, as layers between the glass and the back wall
  float z1 = 1.1+h1(s*11.)*1.4; vec3 f = p+d*(z1*inv.z);
  float sx = W*(.15+.3*h1(s*13.)), sw = min(2.4,W*.5);
  if (z1<D && f.x>sx && f.x<sx+sw && f.y>0. && f.y<.82-.2*step(sx+sw*.86,f.x)) inside = mix(vec3(.20,.17,.15),vec3(.07,.10,.16),h1(s*17.))*warm*.8;
  float z2 = 2.0+h1(s*19.); vec3 l = p+d*(z2*inv.z); float lx = W*(.62+.25*h1(s*23.));
  if (z2<D) {
    float sh = (1.-smoothstep(.2,.26,abs(l.x-lx)))*smoothstep(1.28,1.34,l.y)*(1.-smoothstep(1.62,1.68,l.y));
    inside += warm*(sh*4.5 + .55*exp(-3.*length(vec2(l.x-lx,l.y-1.5))));
  }
  inside *= lit*.62;
  inside += alb*env(vec3(0.,.25,0.)+vN,5.)*.05;               // a dark room still catches a little dusk
  // curtains
  vec3 c = p+d*(.18*inv.z); float cw = W*(.08+.42*h1(s*29.)*step(.35,h1(s*31.))), cx = h1(s*37.)<.5 ? c.x : W-c.x;
  if (cx<cw) { float fold = .72+.28*sin(c.x*22.+sin(c.x*5.)*2.); inside = mix(inside, vec3(.78,.69,.57)*(warm*lit*(.34+.16*sin(c.y*.9)) + env(vN,5.)*.09)*fold, .84); }
  // glass: every pane sits a few minutes of arc out of true, so reflections break from pane to pane
  float id = vCell.x*7.+vCell.y*13.; vec3 up = vec3(0.,1.,0.);
  vec3 n = normalize(vN + vT*((h1(id)-.5)*.034+(vP.x/vCell.z-.5)*.02) + up*((h1(id+3.)-.5)*.022+sin(vP.y*1.7+id)*.004));
  vec3 v = normalize(vW-cameraPosition), rf = reflect(v,n);
  float cosv = clamp(-dot(v,n),0.,1.), fr = .13+.87*pow(1.-cosv,4.);
  float depth = vFace>.5 ? 2.4 : .6, hit = vP.y+rf.y/max(dot(rf,vN),.05)*depth;
  vec3 sky = env(rf,1.2+1.2*h1(id+9.));
  float soffit = smoothstep(H-.12,H+.12,hit); sky = mix(sky, warm*lit*.16+env(vec3(rf.x,-.12,rf.z),4.)*.28, soffit);
  sky = sky/(1.+.55*sky);                                    // the low sun must not outshine a lit room
  vec3 col = inside*(1.-fr)*vec3(.94,.98,1.) + sky*fr*1.15;
  // frames
  vec2 e = min(vP, vCell.zw-vP), aa = fwidth(vP); float fm = 1.-min(smoothstep(.035,.035+aa.x,e.x),smoothstep(.05,.05+aa.y,e.y));
  col = mix(col, vec3(.030,.026,.026)+env(vN,5.)*.10+warm*lit*.03, fm);
  col += (h2(gl_FragCoord.xy)-.5)*.004;
  gl_FragColor = vec4(film(col),1.);
}`
const SOLID_V = /* glsl */ `
${SWELL}
attribute vec3 aTint; attribute vec2 aKind; // kind, level
varying float vGrow; varying vec3 vW; varying vec3 vL; varying vec3 vNw; varying vec3 vNl; varying vec3 vTint; varying vec2 vKind; varying vec3 vBox; varying vec3 vSize;
void main(){
  float lid = aKind.x<.5 ? 1. : 0.; vec4 l0 = instanceMatrix*vec4(position,1.); l0.xyz = swell(l0.xyz, aKind.y, lid);
  vGrow = aKind.x<1.5 ? max(grown(aKind.y), lid*grown(aKind.y-1.)) : 0.;
  mat4 m = modelMatrix*instanceMatrix; vec4 w = modelMatrix*l0; vW = w.xyz; vL = (instanceMatrix*vec4(position,1.)).xyz;
  vNl = normal; vNw = normalize((modelMatrix*vec4(normal,0.)).xyz); vTint = aTint; vKind = aKind; vBox = position;
  vSize = vec3(length(instanceMatrix[0]),length(instanceMatrix[1]),length(instanceMatrix[2]));
  gl_Position = projectionMatrix*viewMatrix*w;
}`
const SOLID_F = /* glsl */ `
${COMMON}
uniform float uBase;
varying float vGrow; varying vec3 vW; varying vec3 vL; varying vec3 vNw; varying vec3 vNl; varying vec3 vTint; varying vec2 vKind; varying vec3 vBox; varying vec3 vSize;
float litAt(float col, float row){ return textureLod(uLit, vec2((col+.5)/${COLS}., (row+.5)/${ROWS}.), 0.).r*3.; }
void main(){
  vec3 n = normalize(vNw); float k = vKind.x;
  vec3 amb = env(normalize(n+vec3(0.,.18,0.)),5.5);
  vec3 sun = vec3(1.5,.62,.30)*pow(max(dot(n,normalize(vec3(-1.,.16,-.05))),0.),1.2)*.62;
  float ao = 1.; vec3 spill = vec3(0.); vec3 warm = vec3(1.,.66,.36);
  if (k<1.5) {
    // light from the homes above and below falls on slabs, blades and handrails
    float ds = vL.z-11.9, dw = -17.6-vL.x, west = step(ds,dw), dist = max(max(ds,dw),0.);
    float c = west>.5 ? 14.+clamp((vL.z+11.9)/2.38,0.,9.) : clamp((vL.x+17.6)/2.51,0.,13.);
    float below = litAt(c,vKind.y-1.), here = litAt(c,vKind.y);
    float by = clamp(vBox.y+.5,0.,1.);
    if (k<.5) { // slab
      if (vNl.y<-.5) { spill = warm*below*1.15*exp(-dist*.62); ao = mix(.22,.75,clamp(dist/2.4,0.,1.)); }
      else if (vNl.y>.5) { spill = warm*here*.75*exp(-dist*.9); ao = mix(.35,1.,clamp(dist/2.4,0.,1.)); }
      else spill = warm*(below*(1.-by)*.18+here*by*.05);
    } else { spill = warm*here*.30*(.5+.5*by); ao = .72; }
  }
  if (k>1.5 && k<2.5) spill = vec3(1.,.62,.30)*1.5*exp(-(vBox.y+.5)*2.3)*(.35+.65*abs(vNl.x)); // crown, lit from its foot
  if (k>2.5 && k<3.5) { spill = vec3(1.,.64,.33)*(.05+.35*max(-n.y,0.)); ao = .8; }                // podium
  if (k>3.5) { ao = .55+.45*n.y; amb *= .8; }                                                       // planting
  if (n.y>.5 && k>2.5) ao *= .42;                                                                    // roofs and paving
  float grain = .94+.12*h2(floor(vL.xz*3.)+floor(vL.y*3.));
  vec3 col = vTint*grain*(amb*ao*.62+sun*ao+spill);
  float fres = pow(1.-max(dot(n,normalize(cameraPosition-vW)),0.),5.); col += env(reflect(normalize(vW-cameraPosition),n),4.)*fres*.18*step(k,3.5);
  col += vec3(1.,.56,.24)*vGrow*.2;                                                                  // the floor being looked at is edged in lamp light
  gl_FragColor = vec4(film(col),1.);
}`
const RAIL_F = /* glsl */ `
${COMMON}
varying vec2 vP; varying vec3 vD; varying vec4 vRoom; varying vec4 vCell; varying vec3 vT; varying vec3 vN; varying vec3 vW; varying float vFace;
void main(){
  vec3 v = normalize(vW-cameraPosition), n = normalize(vN+vT*(h1(floor(vP.x/2.4)+vCell.y*5.)-.5)*.05); float fr = .07+.75*pow(1.-clamp(-dot(v,n),0.,1.),4.);
  vec3 c = env(reflect(v,n),1.5)*fr*1.2; float joint = 1.-smoothstep(.02,.02+fwidth(vP.x),abs(fract(vP.x/2.4)-.5)*-2.4+1.2);
  c = film(c); float a = clamp(fr*.8+.05+joint*.25,0.,.8); gl_FragColor = vec4(c*(1.-joint*.5),a);
}`
const GLOW_V = /* glsl */ `
${SWELL}
attribute vec4 aGlow; varying vec2 vQ; varying float vI; uniform sampler2D uLit;
void main(){ vQ = position.xy*2.; vec4 l0 = instanceMatrix*vec4(0.,0.,0.,1.); l0.xyz = swell(l0.xyz, aGlow.y, 0.); vec4 c = modelMatrix*l0; vI = textureLod(uLit, vec2((aGlow.x+.5)/${COLS}.,(aGlow.y+.5)/${ROWS}.),0.).r*3.*aGlow.z;
  vec4 m = viewMatrix*c; m.xy += position.xy*aGlow.w*(1.+uK*grown(aGlow.y)); m.z += 3.; gl_Position = projectionMatrix*m; }`
const GLOW_F = /* glsl */ `varying vec2 vQ; varying float vI; void main(){ float r = dot(vQ,vQ); if (r>1.) discard; gl_FragColor = vec4(vec3(1.,.52,.20)*pow(1.-r,2.6)*vI,0.); }`

export function mountTower(canvas: HTMLCanvasElement, progress: () => number, onReady: () => void, onPick: (level: number) => void = () => {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace // the shaders write finished screen colour
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(20, 1, 10, 2000)
  const root = new THREE.Group()
  scene.add(root)

  const litData = new Uint8Array(COLS * ROWS * 4)
  const litTex = new THREE.DataTexture(litData, COLS, ROWS)
  const target = new Float32Array(COLS * ROWS)
  const startAt = new Float32Array(COLS * ROWS)
  const outs = new Float32Array(36)
  const rise = new Float32Array(36)
  const uniforms = { uEnv: { value: null as THREE.Texture | null }, uLit: { value: litTex }, uTime: { value: 0 }, uBase: { value: BASE }, uOut: { value: outs }, uRise: { value: rise }, uK: { value: 0.9 } }
  const glassM = new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: GLASS_F, uniforms })
  const solidM = new THREE.ShaderMaterial({ vertexShader: SOLID_V, fragmentShader: SOLID_F, uniforms })
  const railM = new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: RAIL_F, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const glowM = new THREE.ShaderMaterial({ vertexShader: GLOW_V, fragmentShader: GLOW_F, uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation })
  const disposables: { dispose(): void }[] = [renderer, litTex, glassM, solidM, railM, glowM]

  const box = new THREE.BoxGeometry(1, 1, 1)
  const ico = new THREE.IcosahedronGeometry(0.5, 1)
  const plane = new THREE.PlaneGeometry(1, 1)
  const m4 = new THREE.Matrix4()
  const q0 = new THREE.Quaternion()
  const qW = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2)
  const pos = new THREE.Vector3()
  const scl = new THREE.Vector3()
  const CONCRETE = [0.62, 0.6, 0.58]
  const BRONZE = [0.36, 0.2, 0.11]
  const STONE = [0.42, 0.38, 0.35]
  const LEAF = [0.045, 0.085, 0.04]

  type Solid = { at: number[]; tint: number[]; kind: number; level?: number }
  const solids = (g: THREE.Object3D, list: Solid[], geo: THREE.BufferGeometry = box) => {
    const gg = geo.clone()
    gg.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((s) => s.tint)), 3))
    gg.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((s) => [s.kind, s.level ?? 0])), 2))
    const im = new THREE.InstancedMesh(gg, solidM, list.length)
    list.forEach((s, i) => im.setMatrixAt(i, m4.makeScale(s.at[3], s.at[4], s.at[5]).setPosition(s.at[0], s.at[1], s.at[2])))
    im.frustumCulled = false
    g.add(im)
    disposables.push(gg, im)
    return im
  }
  type Pane = { x: number; y: number; z: number; w: number; h: number; west: boolean; room: number[]; cell: number[] }
  const panesOf = (g: THREE.Object3D, list: Pane[], mat: THREE.Material, order = 0) => {
    const gg = plane.clone()
    gg.setAttribute('aRoom', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p.room)), 4))
    gg.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p.cell)), 4))
    const im = new THREE.InstancedMesh(gg, mat, list.length)
    list.forEach((p, i) => im.setMatrixAt(i, m4.compose(pos.set(p.x, p.y, p.z), p.west ? qW : q0, scl.set(p.w, p.h, 1))))
    im.frustumCulled = false
    im.renderOrder = order
    g.add(im)
    disposables.push(gg, im)
  }

  const groups = BANDS.map((b) => {
    const g = new THREE.Group()
    root.add(g)
    const s: Solid[] = []
    const panes: Pane[] = []
    const rails: Pane[] = []
    const green: Solid[] = []
    if (b.id === 'podium') {
      s.push({ at: [0, 10.2, 0, 56, 0.7, 38], tint: STONE, kind: 3 }, { at: [0, 5.6, 0, 56, 0.5, 38], tint: STONE, kind: 3 }, { at: [0, 5, 0, 51, 10, 33], tint: [0.1, 0.09, 0.08], kind: 3 })
      s.push({ at: [2, -0.4, 4, 104, 0.8, 86], tint: [0.12, 0.12, 0.125], kind: 3 }, { at: [2, 0.05, 27, 104, 0.12, 9], tint: [0.05, 0.05, 0.055], kind: 3 })
      for (let x = -27.6; x <= 27.7; x += 2.4) s.push({ at: [x, 5, 18.6, 0.5, 10, 0.8], tint: STONE, kind: 3 })
      for (let z = -18.6; z <= 18.7; z += 2.4) s.push({ at: [-27.6, 5, z, 0.8, 10, 0.5], tint: STONE, kind: 3 })
      const lobby = (x: number, z: number, w: number, west: boolean, k: number) => {
        for (const [y, h] of [[0, 5.3], [5.9, 3.9]]) panes.push({ x, y: y + h / 2, z, w, h, west, room: [0, w, 6, 900 + k + y], cell: [west ? 14 + (k % 10) : k % 14, 35, w, h] })
      }
      for (let k = 0; k < 12; k++) lobby(-24.75 + 4.5 * k, 17, 4.5, false, k)
      for (let k = 0; k < 8; k++) lobby(-26, -14.9 + 4.25 * k, 4.25, true, k)
      for (let i = 0; i < 240; i++) {
        const front = i % 2
        const a = rnd(i + 0.3)
        const sz = 1.8 + rnd(i * 3) * 3.6
        const at = front ? [-46 + a * 96, 2 + rnd(i * 11) * 3.4, 34 + rnd(i * 5) * 10] : [-34 - rnd(i * 5) * 13, 2 + rnd(i * 11) * 3.4, -36 + a * 74]
        green.push({ at: [at[0], at[1], at[2], sz, sz * 1.05, sz], tint: LEAF, kind: 4 })
      }
      for (let i = 0; i < 34; i++) green.push({ at: [-26 + i * 1.6, 11, 17.2, 1.7, 1.2 + rnd(i), 1.5], tint: LEAF, kind: 4 })
      for (let i = 0; i < 22; i++) green.push({ at: [-26.2, 11, -17 + i * 1.6, 1.5, 1.2 + rnd(i + 50), 1.7], tint: LEAF, kind: 4 })
    }
    for (let n = Math.max(2, b.from); n <= b.to; n++) {
      const y = BASE + (n - 2) * F
      const tall = n === 33 ? 4.5 : F
      s.push({ at: [0, y - 0.17, 0, 40, 0.34, 25], tint: CONCRETE, kind: 0, level: n })
      const h = tall - 0.34
      const face = (rooms: number[][], west: boolean) =>
        rooms.forEach(([first, count], ri) => {
          const pw = west ? 2.38 : 2.51
          const unit = west || first < 5 ? '03' : '02'
          const st = n === 33 ? 'sold' : status.get(n >= 31 ? `${n}01` : `${n}${unit}`)
          const seed = rnd(n * 31 + ri * 7 + (west ? 50 : 0)) * 90 + 1
          for (let j = 0; j < count; j++) {
            const k = first + j
            const at = west ? -11.9 + pw * (k + 0.5) : -17.6 + pw * (k + 0.5)
            const loggia = !west && ((at > -14 && at < -8) || (at > 7 && at < 13))
            const col = west ? 14 + k : k
            const cell = n * COLS + col
            if (st === 'available') {
              target[cell] = 0.42 + rnd(seed) * 0.68
              startAt[cell] = 100 + (n - 2) * 26 + rnd(n * 3 + unit.charCodeAt(1)) * 420 + rnd(seed + 5) * 260
            }
            // a west pane runs north to south, so its room offset counts from the other end
            panes.push({ x: west ? -17.6 : at, y: y + h / 2, z: west ? at : loggia ? 10.1 : 11.9, w: pw, h, west, room: [j * pw, count * pw, 4.2 + rnd(seed + 2) * 2.4, seed], cell: [col, n, pw, h] })
          }
        })
      face(SOUTH, false)
      face(WEST, true)
      for (let k = 0; k <= 14; k++) s.push({ at: [-17.6 + 2.51 * k, y + h / 2, 12.15, k % 7 === 0 ? 0.5 : 0.1, h, 0.5], tint: k % 7 === 0 ? STONE : BRONZE, kind: 1, level: n })
      s.push({ at: [-19.85, y + 1.08, 0, 0.09, 0.06, 24.8], tint: BRONZE, kind: 1, level: n }, { at: [-18.7, y + 1.08, 12.4, 2.3, 0.06, 0.09], tint: BRONZE, kind: 1, level: n })
      s.push({ at: [-18.2, y + h / 2, -11.6, 0.5, h, 0.9], tint: STONE, kind: 1, level: n }, { at: [-18.2, y + h / 2, 3.5, 0.5, h, 0.8], tint: STONE, kind: 1, level: n })
      if (n < 33) {
        rails.push({ x: -19.85, y: y + 0.54, z: 0, w: 24.8, h: 1.05, west: true, room: [0, 1, 1, n], cell: [14, n, 24.8, 1.05] })
        rails.push({ x: -18.7, y: y + 0.54, z: 12.42, w: 2.3, h: 1.05, west: false, room: [0, 1, 1, n], cell: [0, n, 2.3, 1.05] })
        for (const x of [-11.3, 10]) rails.push({ x, y: y + 0.54, z: 12.42, w: 5.0, h: 1.05, west: false, room: [0, 1, 1, n], cell: [2, n, 5, 1.05] })
        for (let i = 0; i < 3; i++) if (rnd(n * 9 + i) > 0.45) green.push({ at: [-19.2, y + 0.62, -11 + rnd(n * 5 + i) * 21, 0.75, 1.25 + rnd(n + i) * 0.7, 0.75], tint: LEAF, kind: 4, level: n })
      }
    }
    if (b.id !== 'podium') s.push({ at: [0.5, BASE + ((b.from + b.to + 1) / 2 - 2) * F, -1.5, 33, (b.to - b.from + 1) * F - 0.3, 20], tint: [0.05, 0.05, 0.06], kind: 3 })
    if (b.id === 'sky') {
      for (let x = -19.6; x <= 19.7; x += 1.12) s.push({ at: [x, 119.6, 12.1, 0.16, 5.2, 0.7], tint: [0.55, 0.36, 0.22], kind: 2, level: 34 })
      for (let z = -12; z <= 12.1; z += 1.12) s.push({ at: [-19.6, 119.6, z, 0.7, 5.2, 0.16], tint: [0.55, 0.36, 0.22], kind: 2, level: 34 })
      s.push({ at: [0, 117.1, 0, 40, 0.5, 25], tint: CONCRETE, kind: 0, level: 34 }, { at: [0, 122.3, 12.1, 40, 0.35, 0.8], tint: CONCRETE, kind: 3, level: 34 }, { at: [-19.6, 122.3, 0, 0.8, 0.35, 25], tint: CONCRETE, kind: 3, level: 34 })
    }
    solids(g, s)
    if (green.length) solids(g, green, ico)
    panesOf(g, panes, glassM)
    if (rails.length) panesOf(g, rails, railM, 3)
    // a soft bloom round every lit pane, added to the sky behind it as a lens would
    const lamps = panes.filter((p) => p.cell[1] === 35 ? p.cell[3] > 5 : target[p.cell[1] * COLS + p.cell[0]] > 0)
    if (lamps.length) {
      const gg = plane.clone()
      gg.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap((p) => [p.cell[0], p.cell[1], 0.035, 13])), 4))
      const im = new THREE.InstancedMesh(gg, glowM, lamps.length)
      lamps.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)))
      im.frustumCulled = false
      im.renderOrder = 5
      g.add(im)
      disposables.push(gg, im)
    }
    return g
  })
  for (let c = 0; c < COLS; c++) target[35 * COLS + c] = 0.95
  const core = solids(root, [{ at: [0, 0.5, 0, 10, 1, 8], tint: [0.2, 0.22, 0.26], kind: 3 }])
  disposables.push(box, ico, plane)

  /** t in ms since the lights began to come on. */
  const light = (t: number) => {
    for (let i = 0; i < target.length; i++) {
      const k = clamp((t - startAt[i]) / 260)
      // a tube of light catches, dips, then holds
      const v = k >= 1 ? 1 : k < 0.35 ? k * 1.6 : 0.56 - Math.sin((k - 0.35) * 9) * 0.2 + (k - 0.35) * 0.68
      litData[i * 4] = Math.round(clamp((target[i] * v) / 3) * 255)
    }
    litTex.needsUpdate = true
  }
  litTex.magFilter = litTex.minFilter = THREE.LinearFilter

  let cw = 1
  let ch = 1
  const size = () => {
    const r = canvas.getBoundingClientRect()
    if (!r.width || !r.height) return
    renderer.setSize(r.width, r.height, false)
    cam.aspect = r.width / r.height
    cam.updateProjectionMatrix()
    cw = r.width
    ch = r.height
    // how much a floor grows: on a tall screen it must still fit between the edges
    uniforms.uK.value = cam.aspect <= 1 ? 0.42 : cam.aspect < 1.5 ? 0.62 : 0.9
  }

  // Which floor is under the pointer: a ray against the box of each band of floors (they move apart on scroll).
  const stage = canvas.parentElement as HTMLElement
  let card: HTMLElement | null = null
  const caster = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const inv = new THREE.Matrix4()
  const bx = new THREE.Box3()
  const hit = new THREE.Vector3()
  const anchor = new THREE.Vector3()
  let px = 0
  let py = 0
  let over = false
  let held = 0 // the floor chosen by a tap
  let picked = 0
  const levelAt = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2)
    if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return 0
    caster.setFromCamera(ndc, cam)
    caster.ray.applyMatrix4(inv.copy(root.matrixWorld).invert())
    let best = Infinity
    let level = 0
    BANDS.forEach((b, i) => {
      const from = Math.max(2, b.from)
      const to = Math.min(32, b.to)
      if (to < from) return
      const oy = groups[i].position.y
      bx.min.set(-20, BASE + (from - 2) * F - 0.34 + oy, -12.5)
      bx.max.set(20, BASE + (to - 1) * F - 0.34 + oy, 12.5)
      if (!caster.ray.intersectBox(bx, hit)) return
      const d = hit.distanceToSquared(caster.ray.origin)
      if (d < best) {
        best = d
        level = Math.min(to, Math.max(from, Math.floor((hit.y - oy - BASE + 0.34) / F) + 2))
      }
    })
    return level
  }
  const hover = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    px = e.clientX
    py = e.clientY
    over = true
  }
  const leave = () => {
    over = false
  }
  let down: { x: number; y: number; t: number } | null = null
  const press = (e: PointerEvent) => {
    if (e.pointerType === 'touch') down = { x: e.clientX, y: e.clientY, t: e.timeStamp }
  }
  const lift = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' || !down) return
    const tap = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && e.timeStamp - down.t < 500
    down = null
    if (!tap || (e.target as HTMLElement).closest('a, button, [data-card]')) return
    const l = levelAt(e.clientX, e.clientY)
    held = l === held ? 0 : l
  }
  let mx = 0
  let sx = 0
  let raf = 0
  let visible = true
  let lit = false
  let t0 = 0
  let dead = false
  const move = (e: PointerEvent) => {
    mx = e.clientX / innerWidth - 0.5
  }
  function frame(now: number) {
    raf = 0
    if (dead) return
    const t = now - t0
    const p = progress()
    const open = ease(clamp((p - 0.12) / 0.6))
    // the floor under the pointer, while the tower is still whole
    if (p >= 0.1) held = 0
    const want = p < 0.1 ? held || (over ? levelAt(px, py) : 0) : 0
    if (want !== picked) {
      picked = want
      onPick(want)
    }
    let lifted = 0
    for (let n = 2; n <= 34; n++) {
      rise[n] = lifted
      outs[n] += ((n === picked ? 1 : 0) - outs[n]) * 0.13
      if (outs[n] < 0.002) outs[n] = 0
      lifted += F * uniforms.uK.value * outs[n]
    }
    if (!lit) {
      light(t)
      lit = t > 2400
    }
    groups.forEach((g, i) => {
      g.position.y = i * GAP * ease(clamp(open * 1.8 - (groups.length - 1 - i) * 0.16))
    })
    core.scale.y = 112 + groups[groups.length - 1].position.y
    sx += (mx - sx) * 0.06
    root.rotation.y = 0.72 + sx * 0.35 + Math.sin(t / 5200) * 0.03 + open * 0.18
    const narrow = cam.aspect <= 1
    cam.position.set(0, 26 + open * 200, (narrow ? 455 : 330) + open * (narrow ? 260 : 270))
    cam.lookAt(narrow ? open * 26 : open * 34, (narrow ? 69 : 93) + open * (narrow ? 7 : -7), 0)
    renderer.render(scene, cam)
    if (picked) {
      // the right-hand end of the grown floor, for the line that runs to its card
      const k = 1 + uniforms.uK.value * outs[picked]
      const bi = BANDS.findIndex((b) => picked >= b.from && picked <= b.to)
      anchor.set(20 * k, BASE + (picked - 2) * F - 0.34 + (F * k) / 2 + rise[picked] + groups[bi].position.y, 12.5 * k).applyMatrix4(root.matrixWorld).project(cam)
      const ax = (anchor.x * 0.5 + 0.5) * cw
      const ay = (0.5 - anchor.y * 0.5) * ch
      stage.style.setProperty('--ax', `${ax.toFixed(1)}px`)
      stage.style.setProperty('--ay', `${ay.toFixed(1)}px`)
      // The line runs from the floor's end to the nearest point on the card's edge: level when the card can sit
      // beside the floor, slanted when it cannot (the lowest floors), and gone when the card is over the floor's end.
      card ??= stage.querySelector<HTMLElement>('[data-card]')
      if (card) {
        const dx = card.offsetLeft - ax
        const ly = Math.min(Math.max(ay, card.offsetTop + 18), card.offsetTop + card.offsetHeight - 18)
        stage.style.setProperty('--ll', dx > 6 ? `${Math.hypot(dx, ly - ay).toFixed(1)}px` : '0px')
        stage.style.setProperty('--la', `${Math.atan2(ly - ay, Math.max(dx, 1)).toFixed(4)}rad`)
      }
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (!raf && visible && !document.hidden && t0) raf = requestAnimationFrame(frame)
  }
  size()
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  addEventListener('pointermove', move, { passive: true })
  stage.addEventListener('pointermove', hover, { passive: true })
  stage.addEventListener('pointerleave', leave)
  stage.addEventListener('pointerdown', press, { passive: true })
  stage.addEventListener('pointerup', lift, { passive: true })
  document.addEventListener('visibilitychange', wake)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    wake()
  })
  io.observe(canvas)
  new THREE.TextureLoader().load('/img/dusk-env.webp', async (tex) => {
    if (dead) return tex.dispose()
    tex.wrapS = THREE.RepeatWrapping
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.generateMipmaps = true
    uniforms.uEnv.value = tex
    disposables.push(tex)
    renderer.initTexture(tex)
    // compile off the main thread, so the first frame does not hold up the scroll
    await renderer.compileAsync(scene, cam).catch(() => {})
    if (dead) return
    t0 = performance.now()
    onReady()
    frame(t0)
  })
  return () => {
    dead = true
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    removeEventListener('pointermove', move)
    stage.removeEventListener('pointermove', hover)
    stage.removeEventListener('pointerleave', leave)
    stage.removeEventListener('pointerdown', press)
    stage.removeEventListener('pointerup', lift)
    document.removeEventListener('visibilitychange', wake)
    disposables.forEach((d) => d.dispose())
  }
}
