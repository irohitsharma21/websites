// usage: node hdr.mjs in.hdr out.hdr preview.jpg W
import fs from 'node:fs'
import sharp from 'sharp'
const [,, inp, out, prev, Ws] = process.argv
const buf = fs.readFileSync(inp)
// parse radiance RGBE
let pos = 0
const readLine = () => { let s=''; while (buf[pos] !== 10) s += String.fromCharCode(buf[pos++]); pos++; return s }
let line; let w=0,h=0
while (true) { line = readLine(); const m = line.match(/^-Y (\d+) \+X (\d+)/); if (m) { h=+m[1]; w=+m[2]; break } }
const data = new Float32Array(w*h*3)
const scan = new Uint8Array(w*4)
for (let y=0;y<h;y++) {
  if (buf[pos]===2 && buf[pos+1]===2 && !(buf[pos+2]&0x80)) {
    pos+=4
    for (let c=0;c<4;c++) { let x=0; while (x<w) { let n=buf[pos++]; if (n>128) { n-=128; const v=buf[pos++]; while(n--) scan[(x++)*4+c]=v } else { while(n--) scan[(x++)*4+c]=buf[pos++] } } }
  } else { for (let x=0;x<w*4;x++) scan[x]=buf[pos++] }
  for (let x=0;x<w;x++) { const e=scan[x*4+3]; const f = e? Math.pow(2,e-136):0; data[(y*w+x)*3]=scan[x*4]*f; data[(y*w+x)*3+1]=scan[x*4+1]*f; data[(y*w+x)*3+2]=scan[x*4+2]*f }
}
const W=+Ws, H=W/2, k=w/W
const o = new Float32Array(W*H*3)
for (let y=0;y<H;y++) for (let x=0;x<W;x++) { let r=0,g=0,b=0,n=0; for (let yy=Math.floor(y*k); yy<Math.floor((y+1)*k); yy++) for (let xx=Math.floor(x*k); xx<Math.floor((x+1)*k); xx++) { r+=data[(yy*w+xx)*3]; g+=data[(yy*w+xx)*3+1]; b+=data[(yy*w+xx)*3+2]; n++ } o[(y*W+x)*3]=r/n; o[(y*W+x)*3+1]=g/n; o[(y*W+x)*3+2]=b/n }
// write flat RGBE
const head = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`, 'latin1')
const px = Buffer.alloc(W*H*4)
let mx=0
for (let i=0;i<W*H;i++) { const r=o[i*3],g=o[i*3+1],b=o[i*3+2]; const m=Math.max(r,g,b); mx=Math.max(mx,m); if (m<1e-32) continue; const e=Math.ceil(Math.log2(m)+1e-9); const s=Math.pow(2,8-e); px[i*4]=Math.min(255,r*s); px[i*4+1]=Math.min(255,g*s); px[i*4+2]=Math.min(255,b*s); px[i*4+3]=e+128 }
fs.writeFileSync(out, Buffer.concat([head, px]))
const p8 = Buffer.alloc(W*H*3)
for (let i=0;i<W*H*3;i++) p8[i]=Math.min(255, Math.pow(o[i]/(1+o[i]),1/2.2)*255)
await sharp(p8,{raw:{width:W,height:H,channels:3}}).jpeg({quality:80}).toFile(prev)
console.log(inp, w, h, '->', W, H, 'max', mx.toFixed(1), fs.statSync(out).size)
