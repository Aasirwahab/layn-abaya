import {createRequire} from 'node:module'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
const browser=await pw.chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1900,height:870}})
if(process.argv.includes('--cpu-silk'))await page.addInitScript(()=>{
 const context=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(type,opts){
   if(type==='2d'&&this.closest('.gallery'))return context.call(this,type,{...opts,willReadFrequently:true})
   return context.call(this,type,opts)
 }
})
const session=await page.context().newCDPSession(page)
const events=[]
session.on('Tracing.dataCollected',data=>events.push(...data.value))
await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
await page.waitForSelector('main.revealed')
if(process.env.HIDE)await page.addStyleTag({content:process.env.HIDE+'{visibility:hidden!important}'})
await page.waitForTimeout(800)
await session.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline.frame',transferMode:'ReportEvents'})
console.log(await page.evaluate(async()=>{
 const stats=[]
 const end=document.querySelector('.styling').offsetTop+innerHeight
 const start=performance.now()
 let prev=start
 await new Promise(resolve=>requestAnimationFrame(function advance(t){
   if(t-prev>45)stats.push([Math.round(scrollY),Math.round(t-prev)])
   prev=t
   scrollTo(0,end*Math.min(1,(t-start)/3200))
   if(t-start<3200)requestAnimationFrame(advance)
   else resolve()
 }))
 return stats
}))
const done=new Promise(resolve=>session.once('Tracing.tracingComplete',resolve))
await session.send('Tracing.end')
await done
const groups={}
for(const {name,dur} of events)if(dur){
 const a=groups[name]||=[0,0,0]
 a[0]++;a[1]+=dur;a[2]=Math.max(a[2],dur)
}
console.table(Object.entries(groups).sort((a,b)=>b[1][1]-a[1][1]).slice(0,18).map(([name,[count,total,max]])=>({name,count,total:Math.round(total/1000),max:Math.round(max/1000)})))
}finally{await browser.close()}
