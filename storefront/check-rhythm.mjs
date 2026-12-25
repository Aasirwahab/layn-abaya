import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
const engine=process.env.ENGINE||'chrome'
const browser=await (pw[engine]||pw.chromium).launch(pw[engine]?{}:{channel:engine})
const label=process.argv[2]||'after'
try{
for(const width of (process.argv.slice(3).map(Number))){
 const height=({1883:780,1900:870,1280:720,390:844,320:568,768:1024,844:390})[width]
 const page=await browser.newPage({viewport:{width,height}})
 page.on('pageerror',e=>console.error(e.message))
 await page.addInitScript(()=>{
   window.calls={}
   const request=window.requestAnimationFrame
   window.requestAnimationFrame=function(cb){
     return request.call(window,t=>{
       const k=cb.name||'inline'
       window.calls[k]=(window.calls[k]||0)+1
       cb(t)
     })
   }
 })
 await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded',timeout:60000})
 await page.waitForSelector('main.revealed')
 await page.waitForTimeout(800)
 const stats=await page.evaluate(async()=>{
   const frames=[], delays=[]
   let last=0
   const stops=Array.from(document.querySelectorAll('main>div[id],.hero-stage')).map(e=>e.offsetTop)
   const wait=ms=>new Promise(r=>setTimeout(r,ms))
   const monitor=async()=>{
     const start=performance.now()
     await new Promise(resolve=>{
       function scrollFrame(t){
         if(last)delays.push(t-last)
         last=t
         scrollTo(0,Math.min(1,(t-start)/3200)*(stops[2]+innerHeight))
         if(t-start<3200)requestAnimationFrame(scrollFrame)
         else resolve()
       }
       requestAnimationFrame(scrollFrame)
     })
   }
   const passes=[]
   for(let pass=0;pass<3;pass++){
     if(pass){
       scrollTo(0,0)
       await wait(1200)
     }
     last=0
     delays.length=0
     await monitor()
     passes.push([delays.length,delays.filter(d=>d>34).length,Math.round(Math.max(...delays))])
   }
   console.log('Scroll samples',passes)
   for(const selector of ['.moods','.styling']){
     document.querySelector(selector).scrollIntoView({behavior:'instant'})
     await wait(1150)
     window.calls={}
     await wait(650)
     frames.push([selector,window.calls,document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName)])
   }
   const headings=Array.from(document.querySelectorAll('main>div[id] h2')).map(e=>[e.innerText.slice(0,6),Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().top-e.closest('[id][role=region]').getBoundingClientRect().top)])
   return {frames,headings,overflow:document.documentElement.scrollWidth-innerWidth,passes}
 })
 console.log(width,JSON.stringify(stats))
 assert.equal(stats.overflow,0)
 if(label==='perf'){
   await page.locator('.inspect').first().hover()
   await page.waitForSelector('.piece:first-child[data-chosen=true]')
   await page.waitForTimeout(750)
   const gap=await page.evaluate(()=>document.querySelector('.walker[data-lead=true] .walk-photo').getBoundingClientRect().top-document.querySelector('.lineup').getBoundingClientRect().top)
   console.log(engine,width,'portrait clearance',Math.round(gap))
   await page.screenshot({path:'proof/portrait-'+engine+'-'+width+'.jpg',quality:90})
   assert(gap>=0)
   await page.locator('.inspect').nth(4).hover()
   await page.waitForSelector('.piece:nth-child(5)[data-chosen=true]')
   await page.mouse.move(0,0)
   await page.waitForSelector('.styling[data-detail=false]')
   await page.getByLabel('Next look',{exact:true}).click()
   await page.waitForSelector('.styling[data-style="2"][data-turning=false]')
   await page.locator('#gallery').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
   await page.waitForSelector('.runway-model:visible')
   await page.waitForTimeout(450)
   await page.screenshot({path:'proof/runway-'+engine+'-'+width+'.jpg',quality:90})
   await page.locator('#gallery').getByLabel('Next design').click()
   await page.waitForSelector('.gallery-info[data-moving=false] h3:text("Ruby Lehenga")')
   await page.locator('#all-abayas').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
   await page.waitForSelector('.arc-track:not([data-pending])')
   await page.getByRole('button',{name:'Next abaya',exact:true}).click()
   await page.waitForSelector('.arc-card[data-front=true]:has-text("Lina")')
   console.log('Interactions passed',engine,width)
   await page.close()
   continue
 }
 for(const [name,sel] of [['moods','.moods'],['styling','.styling'],['arc','.arc'],['rail','.layn-rail'],['reels','.reel-room']]){
  if(label==='before'&&name!=='moods'&&name!=='styling')continue
  await page.locator(sel).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  await page.waitForTimeout(name==='moods'?1200:650)
  await page.screenshot({path:'proof/'+label+'-'+name+'-'+width+'.jpg',quality:85})
 }
 assert.equal(stats.overflow,0)
 await page.close()
}
}finally{await browser.close()}
