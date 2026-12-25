import {createRequire} from 'node:module'
const {chromium,firefox,webkit}=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
import assert from 'node:assert/strict'
const variant=process.env.ENGINE||'chrome'
const engine=({firefox,webkit})[variant]||chromium
const browser=await engine.launch(engine===chromium?{channel:variant==='msedge'?variant:'chrome',args:variant==='fallback'?['--disable-webgl']:[]}: {})
const timing=process.argv.includes('--timing')
const before=process.argv.includes('--before')
try{
 for(const [width,height] of (before?[[1280,720]]:[[1280,720],[390,844],[768,1024],[320,568],[844,390],[1440,900],[1024,768],[1920,864],[412,915]])){
 if(!timing&&![1280,390].includes(width))continue
 if(variant!=='chrome'&&![1280,390].includes(width))continue
 const size={width,height}
 const page=await browser.newPage({colorScheme:'dark',viewport:size,recordVideo:!timing&&(width===1280||width===390)?{dir:'proof',size}:undefined})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(()=>{
   window.thread=[]
   const proto=window.WebGL2RenderingContext?.prototype
   if(!proto)return
   const location=proto.getUniformLocation,write=proto.uniform1f
   let stitch
   proto.getUniformLocation=function(program,name){
     const slot=location.call(this,program,name)
     if(name==='embroidery')stitch=slot
     return slot
   }
   proto.uniform1f=function(slot,value){
     if(slot&&slot===stitch)window.thread.push(value)
     return write.call(this,slot,value)
   }
 })
 page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,160))})
 await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
 if(!before)await page.evaluate(()=>{
 window.samples=[]
 function sample(){
 const logo=document.querySelector('header strong')
 const art=logo.querySelector('svg').getBoundingClientRect()
 const target=logo.getBoundingClientRect()
 window.samples.push([art.x,art.y,art.width,target.x,target.y,target.width,!!document.querySelector('.opening'),performance.now(),Number(document.querySelector('.veil')?.getAnimations()[0]?.currentTime),!!document.querySelector('.draped')])
 if(window.samples.at(-1)[6])requestAnimationFrame(sample)
 }
 sample()
 })
 if(width===412){
   await page.waitForFunction(()=>document.querySelector('.veil')?.getAnimations().some(a=>a.currentTime>=2210))
   await page.setViewportSize({width:915,height:412})
 }
 await page.waitForSelector('main.revealed')
 if(variant==='chrome')await page.waitForSelector('section.silk')
 await page.waitForTimeout(800)
 await page.waitForFunction(()=>!document.querySelector('section.silk')||window.thread.at(-1)===1,null,{timeout:3000})
 if(!before){
 const data=await page.evaluate(()=>window.samples)
 const dt=data.slice(1).flatMap((r,i)=>r[9]&&r[8]>1830&&r[8]<3200?[r[7]-data[i][7]]:[]).sort((a,b)=>a-b)
 console.log('moving mesh samples',width,dt.length,'median / p95 ms',dt[Math.floor(dt.length*.5)],dt[Math.floor(dt.length*.95)])
 if(!dt.length)console.warn('CSS fallback or missed measurement',width)
 console.log('intro completion ms',Math.round(data.at(-1)[7]))
 const aligned=([x,y,w,a,b,c])=>Math.max(Math.abs(x-a),Math.abs(y-b),Math.abs(w-c))<1
 const result=await page.evaluate(()=>({
   silk:!!document.querySelector('section.silk'),
   frames:window.thread.filter(v=>v>0&&v<1).length,
   done:window.thread.at(-1),
   opacity:getComputedStyle(document.querySelector('.product')).opacity,
   clip:getComputedStyle(document.querySelector('.title')).clipPath
 }))
 console.log(variant,width,result)
 assert.deepEqual(errors,[])
 assert.equal(result.opacity,'1')
 assert.equal(result.clip,'none')
 const ticker=await page.evaluate(async()=>{
   const bar=document.querySelector('.ticker')
   const track=bar.firstElementChild
   const rect=bar.getBoundingClientRect()
   const first=track.firstElementChild.getBoundingClientRect()
   const second=track.lastElementChild.getBoundingClientRect()
   const controls=document.querySelector('.product').getBoundingClientRect()
   const hem=document.querySelector('section').getBoundingClientRect()
   await new Promise(resolve=>setTimeout(resolve,220))
   return {
     fits:document.documentElement.scrollWidth<=innerWidth&&rect.bottom<=innerHeight+1,
     clear:Math.abs(rect.top-hem.bottom)<1&&(controls.bottom<=rect.top||controls.top>=rect.bottom),
     loop:first.width>=rect.width-1&&Math.abs(second.x-first.right)<1&&Math.abs(second.width-first.width)<1,
     moves:Math.abs(first.x-track.firstElementChild.getBoundingClientRect().x)>1
   }
 })
 assert.deepEqual(ticker,{fits:true,clear:true,loop:true,moves:true})
 if(result.silk){assert(result.frames>0);assert.equal(result.done,1)}
 if(width<=1140)assert(data.at(-1)[0]+data.at(-1)[2]<page.viewportSize().width/2)
 assert(data.slice(0,-1).some(aligned)&&aligned(data.at(-1)))
 assert(await page.evaluate(()=>{const r=document.querySelector('header strong').getBoundingClientRect();return [...document.querySelectorAll('header button')].every(el=>{const b=el.getBoundingClientRect();return !b.width||b.left>=r.right||b.right<=r.left})}))
 if(width===390&&timing){
   await page.reload({waitUntil:'domcontentloaded'})
   await page.getByRole('button',{name:/Skip intro/}).click()
   await page.waitForSelector('main.revealed')
   assert(await page.evaluate(()=>getComputedStyle(document.querySelector('.stamp')).transform==='none'))
   console.log('Skip intro passed')
 }
 await page.screenshot({path:'proof/landing-'+variant+'-'+width+'.jpg'})
 }
 if(timing&&width===1280){
   await page.getByRole('button',{name:'Deep Navy',exact:true}).click()
   await page.waitForSelector('main[data-look="navy"][aria-busy=false]')
   console.log('Navy swatch after intro passed')
 }
 if(width===1280&&before){
   await page.setViewportSize({width:1920,height:864})
   await page.getByRole('button',{name:'Deep Navy',exact:true}).click()
   await page.waitForSelector('main[data-look="navy"][aria-busy=false]')
   await page.addStyleTag({content:'aside,aside div,aside p,aside b,aside small{background-color:#18191a!important}'})
   assert(await page.evaluate(()=>document.querySelector('aside').getClientRects().length===0))
   await page.screenshot({path:'proof/navy-overlay.jpg',quality:92})
 }
 const video=page.video()
 await page.close()
 if(video){await video.saveAs('proof/opening-'+(before?'before':'phase1b-'+width)+'.webm');await video.delete()}
 }
}finally{await browser.close()}
