import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
 const record=!process.argv.includes('--timing-only')
 const size={width:1152,height:648}
 const page=await browser.newPage({viewport:size,recordVideo:record?{dir:'proof',size}:undefined})
 page.on('console',m=>{if(m.type()==='warning')console.log(m.text().slice(0,220))})
 await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype
   const locate=proto.getUniformLocation,write=proto.uniform1f,draw=proto.drawElements
   let progress,value=0
   proto.getUniformLocation=function(program,name){
     const location=locate.call(this,program,name)
     if(name==='progress')progress=location
     return location
   }
   proto.uniform1f=function(location,v){
     if(location===progress)value=v
     return write.call(this,location,v)
   }
   proto.drawElements=function(...args){
     const result=draw.apply(this,args)
     if(window.samples&&value>0&&value<1)window.samples.push([Math.round(performance.now()-window.start),Math.round(100*value)])
     return result
   }
 })
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('http://127.0.0.1:3218/')
 await page.waitForSelector('section.silk')
 await page.getByRole('button',{name:'Emerald',exact:true}).click()
 await page.waitForSelector('main[data-look="emerald"][aria-busy=false]')
 await page.waitForTimeout(500)
 for(const [name,key] of [['Royal Plum','plum'],['Deep Navy','navy'],['Champagne Gold','champagne'],['Emerald','emerald']]){
   await page.evaluate(()=>{
     window.samples=[]
     document.querySelector('.swatches').addEventListener('click',()=>{
       window.start=performance.now()
     },{once:true})
   })
   await page.getByRole('button',{name,exact:true}).click()
   await page.waitForSelector('main[data-look="'+key+'"][aria-busy=false]')
   await page.waitForTimeout(700)
   const steps=await page.evaluate(()=>window.samples)
   console.log(key,JSON.stringify(steps))
   assert(steps.length>=8)
   const sign=key==='emerald'?-1:1
   assert(steps.every(([,x],i)=>!i||sign*(x-steps[i-1][1])>=0),'fold reversed during click')
   assert(steps.some(([,x])=>x>38&&x<62))
 }
 const video=page.video()
 await page.close()
 if(video)await video.saveAs('proof/swatch-playback.webm')
 if(video)await video.delete()
}finally{await browser.close()}
