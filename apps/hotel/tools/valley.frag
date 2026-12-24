#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;
uniform float uS;        // scene scale (1 landscape, >1 portrait shows more)
uniform float uHorizon;  // horizon height in uv
uniform vec3 uZen, uMid, uHor, uGlowCol, uLight, uHaze, uRidge, uSnowLit, uSnowSh, uMistCol, uCloud, uFg;
uniform vec2 uSun, uMoon;
uniform float uLayer;
uniform float uGlow, uDisc, uLx, uStars, uLights, uMist, uCloudA, uMoonOn, uLantern, uMilky, uPortrait;

float h1(float n){ return fract(sin(n*127.1)*43758.5453123); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453123); }
float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(h1(i), h1(i+1.0), f); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float fbm1(float x){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s+=a*n1(x); x=x*2.03+11.7; a*=0.5; } return s; }
float fbm2(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.02+vec2(7.3,3.1); a*=0.5; } return s; }
float ridged(float x){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*(1.0-abs(2.0*n1(x)-1.0)); x=x*2.11+5.3; a*=0.5; } return s; }
float pk(float x, float c, float h, float w){ return h*pow(max(0.0, 1.0-abs(x-c)/w), 1.45); }

float apk(float x, float c, float h, float wl, float wr){ float w = x < c ? wl : wr; return h*pow(max(0.0, 1.0-abs(x-c)/w), 1.3); }
float snowH(float x){
  float xw = x + 0.014*(fbm1(x*13.0+4.0)-0.5);
  float env = (0.016 + 0.030*fbm1(xw*2.6+1.7)) * (0.45 + 1.0*smoothstep(0.30, 0.72, fbm1(xw*1.9+7.0)));
  float m = 0.0;
  m = max(m, apk(xw,-0.215,0.050,0.110,0.050)); m = max(m, apk(xw,-0.135,0.034,0.040,0.060));
  m = max(m, apk(xw, 0.040,0.074,0.075,0.045)); m = max(m, apk(xw, 0.105,0.056,0.030,0.075));
  m = max(m, apk(xw, 0.265,0.040,0.055,0.065));
  m = max(m, apk(xw, 0.500,0.036,0.055,0.030)); m = max(m, apk(xw, 0.560,0.050,0.036,0.036)); m = max(m, apk(xw, 0.625,0.040,0.030,0.065));
  m = max(m, apk(xw,-0.520,0.040,0.090,0.070)); m = max(m, apk(xw,-0.730,0.030,0.080,0.080));
  float r1 = ridged(xw*6.3+2.0);
  float r2 = ridged(xw*21.0+9.0);
  return 0.008 + env*(0.40+0.95*r1) + m*(0.72+0.40*r1) + 0.011*r2*(0.35+r1);
}

float tipF(float x, float sf, float seed){
  float c = floor(x*sf+seed);
  return pow(h1(c+seed*1.7), 1.3) * pow(1.0-2.0*abs(fract(x*sf+seed)-0.5), 1.5);
}
float ridgeB(float x, float d, float i){
  float base = mix(0.004, -0.262, pow(d, 1.2));
  float amp = mix(0.016, 0.075, d);
  float freq = mix(3.4, 1.15, d);
  float h = base + amp*(fbm1(x*freq + i*17.31)*2.0-1.0);
  float sgn = mod(i, 2.0) < 0.5 ? 1.0 : -1.0;
  h += sgn * x * 0.085 * d;
  h += 0.006*(fbm1(x*freq*9.0 + i*3.7)-0.5)*(0.4+d);
  return h;
}
float ridgeT(float x, float d, float i){
  float sf = mix(520.0, 120.0, d);
  float tp = max(tipF(x, sf, i*31.0), 0.8*tipF(x, sf*1.63, i*11.0+5.0));
  return tp * mix(0.0004, 0.0085, d*d) * (0.5+0.9*n1(x*9.0+i*3.0));
}
float fgH(float u, float ya){
  float uu = u + 0.0012*(n1(ya*240.0+u*31.0)-0.5);
  float slope = 0.085 + 0.215*pow(smoothstep(0.46, -0.02, uu), 1.5) + 0.150*pow(smoothstep(0.70, 1.02, uu), 1.7);
  slope += 0.012*(fbm1(uu*7.0+2.0)-0.5);
  float tp = max(tipF(uu, 38.0, 3.0), max(0.8*tipF(uu, 63.0, 9.0), 0.5*tipF(uu, 131.0, 17.0)));
  float tall = 0.035 + 0.075*smoothstep(0.50, 0.0, uu) + 0.055*smoothstep(0.66, 1.0, uu);
  return slope + tp*tall*(0.55+0.7*n1(uu*5.0+1.0));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x/uRes.y;
  vec2 P = vec2((uv.x-0.5)*aspect, uv.y-uHorizon) * uS;
  vec2 F = vec2(uv.x*aspect, uv.y);
  float X = P.x, Y = P.y;

  // ---------- sky
  float t = clamp(Y/(0.56*uS), 0.0, 1.0);
  vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.34, t));
  col = mix(col, uZen, smoothstep(0.22, 1.0, t));
  vec2 ds = (P-uSun)*vec2(1.0, 1.7);
  float dsl = length(ds);
  col += uGlowCol * (exp(-dsl*3.2)*0.55 + exp(-dsl*11.0)*0.6) * uGlow;
  col += uGlowCol * exp(-abs(Y)*10.0) * exp(-abs(X-uSun.x)*1.5) * 0.42 * uGlow;
  // cirrus
  float cn = fbm2(vec2(X*1.5+4.0, Y*9.0+1.7) + 0.35*fbm2(vec2(X*3.0, Y*5.0)));
  float cw = smoothstep(0.50, 0.78, cn) * smoothstep(0.03, 0.16, Y) * smoothstep(0.52, 0.26, Y);
  vec3 cc = mix(uCloud, uCloud + uGlowCol*0.5, exp(-dsl*2.2)*uGlow);
  col = mix(col, cc, cw*uCloudA);
  // stars
  if (uStars > 0.001) {
    float sfade = smoothstep(0.015, 0.22, Y);
    for (int k=0;k<2;k++){
      float sc = k==0 ? 150.0 : 62.0;
      vec2 g = P*sc; vec2 id = floor(g); vec2 fr = fract(g);
      vec2 sp = vec2(h2(id+3.1), h2(id+9.7));
      float br = pow(h2(id+21.3), k==0 ? 9.0 : 16.0);
      float rr = k==0 ? 0.10 : 0.16;
      float st = smoothstep(rr, 0.0, length(fr-sp)) * br * (k==0 ? 1.4 : 3.0);
      vec3 sc3 = mix(vec3(0.8,0.87,1.0), vec3(1.0,0.9,0.78), h2(id+5.5));
      col += sc3 * st * uStars * sfade;
    }
    // Milky Way
    vec2 mc = P - vec2(0.02, 0.30);
    float md = dot(mc, normalize(vec2(0.52, 0.85)));
    float band = exp(-md*md/0.012) * smoothstep(0.02, 0.2, Y);
    float mn = fbm2(P*7.0+3.0);
    col += vec3(0.42,0.50,0.72) * band * (0.35+0.9*mn) * 0.20 * uMilky;
    col -= vec3(0.05,0.05,0.07) * band * smoothstep(0.55,0.75,fbm2(P*11.0+9.0)) * uMilky;
    vec2 g2 = P*260.0; vec2 id2 = floor(g2);
    float st2 = smoothstep(0.14, 0.0, length(fract(g2)-vec2(h2(id2+1.1), h2(id2+2.2)))) * pow(h2(id2+7.7), 3.0);
    col += vec3(0.8,0.86,1.0) * st2 * band * 0.9 * uMilky;
  }
  // moon
  if (uMoonOn > 0.001) {
    float md2 = length(P-uMoon);
    float disc = smoothstep(0.0215, 0.0195, md2);
    float cut = smoothstep(0.0225, 0.0200, length(P-uMoon-vec2(0.011, 0.004)));
    float mm = disc*(1.0 - cut*0.92);
    float crater = 0.86+0.14*fbm2((P-uMoon)*150.0);
    col += vec3(0.55,0.63,0.85)*exp(-md2*16.0)*0.22*uMoonOn;
    col = mix(col, vec3(0.97,0.95,0.86)*crater, mm*uMoonOn);
  }
  // sun disc
  float sd = smoothstep(0.024, 0.021, length(P-uSun));
  col = mix(col, vec3(1.0,0.95,0.82), sd*uDisc);

  if (uLayer > 0.5 && uLayer < 1.5) {
    vec2 vq0 = uv-0.5;
    col *= 1.0 - 0.20*dot(vq0, vq0)*1.6;
    col += (h2(gl_FragCoord.xy)-0.5)/255.0;
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }
  float cov = 0.0;
  if (uLayer > 1.5) col = vec3(0.0);
  // ---------- snow range
  float e = 0.0045;
  float sh = snowH(X);
  if (Y < sh + 0.002) {
    float slope = (snowH(X+e)-snowH(X-e))/(2.0*e);
    float rel = clamp(Y/max(sh, 0.001), 0.0, 1.0);
    float gul = fbm2(vec2(X*95.0 + Y*60.0*sign(slope), Y*120.0));
    float lit = smoothstep(-0.7, 0.7, -slope*uLx*0.8 + (gul-0.5)*1.5);
    lit = mix(0.72, lit, abs(uLx));
    vec3 snow = mix(uSnowSh, uSnowLit, lit);
    float rock = smoothstep(0.62, 0.20, rel + (gul-0.5)*0.55);
    vec3 rockc = mix(uHaze*0.62, snow, 0.28);
    vec3 sc = mix(snow, rockc, rock*0.85);
    sc = mix(sc, uHor, 0.16 + 0.62*pow(1.0-rel, 1.6));  // peaks float on the haze
    float a = smoothstep(sh+0.0012, sh-0.0006, Y);
    col = mix(col, sc, a); cov = mix(cov, 1.0, a);
  }

  // ---------- ridges, far to near
  vec3 lightsCol = vec3(0.0);
  for (int li=0; li<6; li++){
    float i = float(li);
    float d = i/5.0;
    float hb = ridgeB(X, d, i);
    float h = hb + ridgeT(X, d, i);
    float q = hb - Y;
    if (h - Y > -0.003) {
      float fog = mix(0.84, 0.0, pow(d, 0.78));
      vec3 c = mix(uRidge, uHaze, fog);
      float slope = (ridgeB(X+0.03, d, i)-ridgeB(X-0.03, d, i))/0.06;
      float lit = smoothstep(-0.5, 0.5, -slope*uLx);
      float tex = fbm2(vec2(X*(260.0-150.0*d), Y*(380.0-200.0*d)) + i*13.0);
      c *= 1.0 - (1.0-fog)*0.30*(tex-0.35);
      c += uLight * (1.0-fog) * (0.05 + 0.13*lit*abs(uLx)) * (0.6+0.8*tex) * smoothstep(0.16, 0.0, q);
      float mn = fbm2(vec2(X*(4.0-1.6*d) + i*5.3, Y*13.0 + i*2.1));
      float m = smoothstep(0.004, 0.085+0.11*d, q) * (0.35+0.9*mn) * uMist * (1.0-0.55*d);
      float wisp = smoothstep(0.50, 0.74, fbm2(vec2(X*2.6 + i*9.1, Y*22.0 + i*4.0))) * smoothstep(0.0, 0.05, q) * uMist * (1.0-d)*0.55;
      c = mix(c, uMistCol, clamp(m + wisp, 0.0, 0.93));
      float a = smoothstep(h+0.0010, h-0.0006, Y);
      col = mix(col, c, a); cov = mix(cov, 1.0, a);
      lightsCol *= (1.0-a);
      if (uLights > 0.001 && li >= 1 && li <= 4) {
        float cs = mix(0.0075, 0.0125, d);
        vec2 g = vec2(X, Y)/cs; vec2 id = floor(g);
        vec2 tc = vec2(0.16-0.22*d, -0.035-0.21*d);
        for (int ox=-1; ox<=1; ox++) for (int oy=-1; oy<=1; oy++) {
          vec2 cid = id + vec2(float(ox), float(oy));
          vec2 sid = cid + i*37.0;
          vec2 lp = (cid + vec2(h2(sid+1.3), h2(sid+4.1)))*cs;
          vec2 tv = (lp-tc)*vec2(1.0,2.6);
          float town = exp(-dot(tv,tv)/0.010);
          float cluster = smoothstep(0.60, 0.80, n2(sid*0.11)) * 0.55 + town;
          float on = step(1.0 - 0.42*clamp(cluster,0.0,1.0) - 0.02, h2(sid+8.8)) * step(h2(sid+2.2), 0.35 + 0.65*uLights);
          float lq = ridgeB(lp.x, d, i) - lp.y;
          on *= smoothstep(0.006, 0.02, lq);
          float rr = mix(0.0009, 0.0016, d) * (0.7+0.7*h2(sid+6.6));
          float dd = length(vec2(X,Y)-lp);
          float glow = exp(-dd*dd/(rr*rr)) + 0.22*exp(-dd/(rr*2.6));
          vec3 lc = mix(vec3(1.0,0.70,0.36), vec3(1.0,0.90,0.72), step(0.8, h2(sid+12.0)));
          lightsCol += lc * glow * on * a;
        }
      }
    }
  }
  col += lightsCol * min(uLights*1.25, 1.0) * 1.15;

  // ---------- foreground (soft focus): terrace wall, lantern, deodars
  float wallTop = 0.070 + 0.014*uv.x + 0.0025*n1(uv.x*14.0);
  float fg = smoothstep(wallTop+0.004, wallTop-0.003, uv.y);
  vec3 fgc = uFg * (0.9 + 0.25*n2(F*vec2(40.0, 130.0)));
  float cop = smoothstep(0.016, 0.004, wallTop-uv.y);
  fgc = mix(fgc, mix(uFg, uHor, 0.22), cop*0.8);
  float fh = fgH(uv.x, uv.y);
  float tr = smoothstep(fh+0.004, fh-0.004, uv.y);
  vec3 trc = uFg * (0.80 + 0.45*n2(F*vec2(150.0, 70.0))) + uLight*0.03*n2(F*50.0)*smoothstep(0.08, 0.0, fh-uv.y);
  col = mix(col, trc, tr); cov = mix(cov, 1.0, tr);
  col = mix(col, fgc, fg); cov = mix(cov, 1.0, fg);
  // lantern on the wall
  vec2 lpos = vec2(uPortrait < 0.5 ? aspect*0.705 : aspect*0.640, 0.0);
  lpos.y = 0.070 + 0.014*(lpos.x/aspect) + 0.004;
  vec2 lq = F - lpos;
  float body = smoothstep(0.0022, 0.0, max(abs(lq.x)-0.0085*(1.0-0.25*smoothstep(0.0,0.03,lq.y)), abs(lq.y-0.016)-0.014));
  float capb = smoothstep(0.0018, 0.0, max(abs(lq.x)-0.0105, abs(lq.y-0.0015)-0.0022));
  float capt = smoothstep(0.0018, 0.0, max(abs(lq.x)-0.0075*(1.0-smoothstep(0.030,0.040,lq.y)), abs(lq.y-0.034)-0.0045));
  float ring = smoothstep(0.0016, 0.0, abs(length(lq-vec2(0.0,0.046))-0.0065)-0.0009);
  vec3 glass = mix(uFg*1.6 + uHor*0.10, vec3(1.0,0.80,0.46), uLantern);
  glass = mix(glass, vec3(1.0,0.96,0.80), uLantern*smoothstep(0.008, 0.0, length(lq-vec2(0.0,0.013))));
  col = mix(col, glass, body); cov = mix(cov, 1.0, body);
  col = mix(col, uFg*0.7, max(capb, max(capt, ring))); cov = mix(cov, 1.0, max(capb, max(capt, ring)));
  float ld = length(lq-vec2(0.0,0.016));
  col += vec3(1.0,0.62,0.26) * (exp(-ld*26.0)*0.55 + exp(-ld*7.0)*0.10) * uLantern * (1.0-body);
  col += vec3(1.0,0.60,0.25) * exp(-abs(lq.x)*16.0) * cop * fg * 0.55 * uLantern;

  // ---------- finish
  vec2 vq = uv-0.5;
  col *= 1.0 - 0.20*dot(vq, vq)*1.6;
  col += (h2(gl_FragCoord.xy)-0.5)/255.0;
  if (uLayer > 1.5) { outColor = vec4(min(clamp(col, 0.0, 1.0), vec3(cov)), cov); return; }
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
