// A thermal camera, drawn live: one fragment shader with a lifter squatting under a bar.
// Warm things glow, iron is cold. Fingers leave heat that fades. No images, no libraries.

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime,uHeat,uSquat,uScale,uLift;uniform vec2 uAt;uniform vec3 uTouch[6];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 pal(float t){t=clamp(t,0.,1.);
 vec3 a=vec3(.027,.008,.086),b=vec3(.125,.03,.35),c=vec3(.42,.05,.62),d=vec3(.84,.08,.43),e=vec3(1.,.33,.08),f=vec3(1.,.72,.12),g=vec3(1.,.97,.84);
 if(t<.16)return mix(a,b,t/.16);if(t<.34)return mix(b,c,(t-.16)/.18);if(t<.5)return mix(c,d,(t-.34)/.16);
 if(t<.67)return mix(d,e,(t-.5)/.17);if(t<.84)return mix(e,f,(t-.67)/.17);return mix(f,g,(t-.84)/.16);}
// distance to a tapered limb, and how far along it we are
vec2 limb(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return vec2(length(pa-ba*h)-mix(r1,r2,h),h);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
 vec2 q=vec2((uv.x-uAt.x)*asp,uv.y-uAt.y)/uScale;           // lifter space: feet at y=0, about 1.85 tall
 float T=uTime;
 // the room: slow cool air, warmer near the floor
 vec2 w=vec2(fbm(uv*vec2(asp,1.)*2.2+vec2(0.,-T*.05)),fbm(uv*vec2(asp,1.)*2.2+vec2(4.7,T*.04)));
 float room=.05+.2*fbm(uv*vec2(asp,1.)*1.7+w*1.4+vec2(0.,-T*.07));
 room+=.07*uHeat+.05*smoothstep(.6,0.,uv.y);
 float t=room;
 if(uLift>.0){
  float s=uSquat;float breathe=.006*sin(T*2.1);
  vec2 m=vec2(abs(q.x),q.y);
  float hipY=mix(.96,.5,s),shY=hipY+mix(.56,.5,s)+breathe,barY=shY+.045;
  vec2 foot=vec2(.27,.03),knee=vec2(mix(.25,.47,s),mix(.52,.54,s)),hip=vec2(.115,hipY);
  vec2 sh=vec2(.2,shY-.03),hand=vec2(.47,barY),elbow=vec2(.44,barY-.29);
  // heat rising off the body, only above and around it
  float plume=fbm(vec2(q.x*2.4+.35*fbm(vec2(q.x*2.,q.y*1.6-T*.5)),q.y*1.5-T*.62));
  float col=exp(-pow(q.x/(.34+.16*max(q.y-barY,0.)),2.))*smoothstep(-.1,.8,q.y)*exp(-max(q.y-barY-.1,0.)*1.1);
  t+=col*plume*(.5+.35*uHeat);
  // body
  vec2 th=limb(m,hip,knee,.125,.088),ca=limb(m,knee,foot+vec2(0.,.06),.088,.05),ft=limb(m,foot,foot+vec2(.07,-.005),.045,.035);
  vec2 ua=limb(m,sh,elbow,.074,.056),fa=limb(m,elbow,hand,.056,.04);
  float torso=limb(m,vec2(.055,hipY+.02),vec2(.105,shY-.13),.105,.125).x;
  float lats=limb(m,vec2(.1,shY-.12),sh,.12,.08).x;
  float neck=limb(q,vec2(0.,shY),vec2(0.,shY+.13),.085,.07).x;
  float head=length((q-vec2(0.,shY+.235))*vec2(1.12,.9))-.122;
  float legs=smin(th.x,ca.x,.04);legs=smin(legs,ft.x,.03);
  float arms=smin(ua.x,fa.x,.03);
  float trunk=smin(torso,lats,.07);trunk=smin(trunk,neck,.09);
  float body=smin(smin(trunk,legs,.05),arms,.045);body=smin(body,head,.02);
  // skin runs hot, cloth runs cooler
  float work=.5+.5*s;
  float skin=.86+.08*uHeat;
  float cloth=.54+.16*uHeat;
  float temp=cloth;
  temp=mix(temp,skin,smoothstep(.03,-.03,head));
  temp=mix(temp,skin-.02,smoothstep(.03,-.02,arms)*smoothstep(-.02,.03,trunk));
  temp=mix(temp,skin,smoothstep(.03,-.02,neck));
  float shorts=smoothstep(.62,.5,th.y);
  temp=mix(temp,mix(skin-.04+.08*work,cloth-.04,shorts),smoothstep(.02,-.03,legs)*smoothstep(-.04,.03,trunk));
  temp=mix(temp,.3,smoothstep(.02,-.02,ft.x)*step(q.y,.075));
  float inside=smoothstep(.012,-.035,body);
  float core=smoothstep(0.,-.1,body);
  float tex=(fbm(q*7.+vec2(0.,-s*1.5))-.5)*.2;
  t+=.42*exp(-max(body,0.)*8.5)*(1.-inside);
  t=mix(t,temp-.13+.2*core+tex+.05*work,inside);
  // iron: cold until the gym is hot
  float iron=.015+.62*uHeat*uHeat;
  float bend=.05*q.x*q.x*(.6+.6*s);
  float barD=abs(q.y-barY+bend)-.016;barD=max(barD,abs(q.x)-1.12);
  float pl=min(box(vec2(m.x-.79,q.y-barY+.031),vec2(.036,.25),.018),min(box(vec2(m.x-.875,q.y-barY+.038),vec2(.036,.25),.018),box(vec2(m.x-.95,q.y-barY+.045),vec2(.025,.16),.014)));
  float d=min(barD,pl);
  float grip=exp(-pow((m.x-.47)/.1,2.))*.55;
  float edge=smoothstep(.0,-.022,pl);
  t=mix(t,mix(iron+grip+.1*uHeat,iron,edge*.5),smoothstep(.006,-.006,d)*(1.-inside*step(shY+.1,q.y)));
  t+=.12*exp(-max(d,0.)*26.)*uHeat;
  // hands over the bar
  float hd=length(m-hand)-.052;t=mix(t,skin,smoothstep(.012,-.02,hd));
  // the floor gives the heat back
  if(q.y<0.){float r=exp(-pow((m.x-.27)/.22,2.))*exp(q.y*5.);t+=r*.5*(.8+.2*noise(vec2(q.x*20.,q.y*6.)));}
 }
 float hot=0.;for(int i=0;i<6;i++){vec3 h=uTouch[i];vec2 d=(uv-h.xy)*vec2(asp,1.);hot=max(hot,h.z*exp(-dot(d,d)*(18.+60.*h.z)));}
 t+=hot*.85*(1.-.75*clamp(t,0.,1.));
 // faint bands, like an isotherm map, and sensor grain
 float b=fract(t*13.);t+=(smoothstep(.0,.12,b)*smoothstep(1.,.88,b)-.8)*.012;
 t+=(hash(gl_FragCoord.xy+fract(T)*61.)-.5)*.03;
 gl_FragColor=vec4(pal(t),1.);
}`

export interface ThermalOptions {
  /** Where the lifter's feet stand, as a fraction of the canvas (y up), and the size of one body unit. */
  at?: [number, number]
  scale?: number
  lifter?: boolean
  still?: boolean
}
export interface ThermalHandle {
  setHeat(v: number): void
  /** Leave heat at a point (0..1, y down). */
  touch(x: number, y: number, strength?: number): void
  place(at: [number, number], scale: number): void
  destroy(): void
}

/** A squat: down in 1.5 s, a pause in the hole, up faster, a breath at the top. */
function squat(t: number) {
  const c = t % 5.2
  const ease = (x: number) => x * x * (3 - 2 * x)
  if (c < 1.5) return ease(c / 1.5)
  if (c < 1.8) return 1
  if (c < 2.9) return 1 - ease((c - 1.8) / 1.1)
  return 0
}

export function startThermal(canvas: HTMLCanvasElement, o: ThermalOptions = {}): ThermalHandle | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const x = gl.createShader(type)!
    gl.shaderSource(x, src)
    gl.compileShader(x)
    return x
  }
  const pr = gl.createProgram()!
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(pr, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(pr, n)
  const U = { res: u('uRes'), time: u('uTime'), heat: u('uHeat'), squat: u('uSquat'), scale: u('uScale'), at: u('uAt'), lift: u('uLift'), touch: u('uTouch') }

  let at = o.at ?? [0.5, 0.1]
  let scale = o.scale ?? 0.4
  let heat = 0.2
  let want = 0.2
  const touches = new Float32Array(18)
  let slot = 0
  let raf = 0
  let seen = true
  let last = 0
  let clock = o.still ? 0.62 : 0

  const size = () => {
    const r = canvas.getBoundingClientRect()
    // a thermal sensor is coarse: under one pixel per point is right for the look, and light on the phone
    const k = Math.min(1, 620 / Math.max(r.width, r.height, 1)) * Math.min(1.25, window.devicePixelRatio || 1)
    const w = Math.max(2, Math.round(r.width * k))
    const h = Math.max(2, Math.round(r.height * k))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, w, h)
  }
  const draw = () => {
    gl.uniform2f(U.res, canvas.width, canvas.height)
    gl.uniform1f(U.time, clock)
    gl.uniform1f(U.heat, heat)
    gl.uniform1f(U.squat, squat(clock))
    gl.uniform1f(U.scale, scale)
    gl.uniform2f(U.at, at[0], at[1])
    gl.uniform1f(U.lift, o.lifter === false ? 0 : 1)
    gl.uniform3fv(U.touch, touches)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const frame = (now: number) => {
    raf = seen && !document.hidden ? requestAnimationFrame(frame) : 0
    const dt = Math.min(0.05, (now - last) / 1000)
    if (dt < 0.015) return
    last = now
    clock += dt
    heat += (want - heat) * Math.min(1, dt * 2.2)
    for (let i = 2; i < 18; i += 3) touches[i] *= Math.exp(-dt * 1.15)
    draw()
  }
  const wake = () => {
    if (!raf && !o.still && seen && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  const ro = new ResizeObserver(() => {
    size()
    if (o.still) heat = want
    draw()
  })
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting
    wake()
  })
  io.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  size()
  draw()
  wake()

  return {
    setHeat(v) {
      want = Math.max(0, Math.min(1, v))
      if (o.still) {
        heat = want
        draw()
      }
    },
    touch(x, y, strength = 0.9) {
      if (o.still) return
      touches.set([x, 1 - y, strength], slot * 3)
      slot = (slot + 1) % 6
    },
    place(p, k) {
      at = p
      scale = k
      if (o.still) draw()
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
