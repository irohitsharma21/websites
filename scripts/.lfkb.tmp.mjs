import { launchChrome } from './browser.mjs'
const b=await launchChrome();
for(const [w,h] of [[1440,900],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();await p.goto('http://localhost:4116');await p.waitForTimeout(1200)
const seq=[];for(let i=0;i<2;i++){await p.keyboard.press('Tab');seq.push(await p.evaluate(()=>document.activeElement.innerText))}
const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
const top=await p.evaluate(()=>document.querySelector('[aria-label="Main"]')?.closest('header')&&scrollY)
await p.evaluate(()=>{const e=document.querySelector('[data-live]');scrollTo(0,e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*0.6)});await p.waitForTimeout(1300)
await p.screenshot({path:process.env.OUT+`/desk3-${w}.png`})
await p.evaluate(()=>scrollTo(0,0));await p.keyboard.press('Enter');await p.waitForTimeout(200)
const vis=()=>p.evaluate(()=>getComputedStyle(document.querySelector('aside')).display)
const a=await vis();await p.reload();const r=await vis();await p.goto('http://localhost:4116/consult/');console.log(w,JSON.stringify(seq),'overflow',over,'afterEnter',a,'reload',r,'consult',await vis())
await p.screenshot({path:process.env.OUT+`/consult-${w}.png`})}
await b.close()
