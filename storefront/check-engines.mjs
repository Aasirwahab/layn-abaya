import {createRequire} from 'node:module'
const {chromium,firefox,webkit}=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
import assert from 'node:assert/strict'
for (const [engine,channel] of [[chromium,'msedge'],[firefox],[webkit]]) {
 if(process.argv.length>2&&!process.argv.includes(engine.name()))continue
 let browser
 try{
   browser=await engine.launch(channel?{channel}:{executablePath:process.env[engine.name().toUpperCase()+'_PATH']})
   const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1100,height:700}})
   page.on('pageerror',err=>console.log(err.message))
   await page.goto('http://127.0.0.1:3218/')
   await page.waitForSelector('.revealed')
   await page.waitForSelector('.swatches [aria-pressed]:enabled')
   assert(await page.evaluate(()=>matchMedia('(prefers-reduced-motion:reduce)').matches))
   assert.equal(await page.locator('header .motion').count(),0)
   await page.waitForTimeout(700)
   const a=await page.screenshot()
   await page.waitForTimeout(450)
   assert(!a.equals(await page.screenshot()))
   await page.evaluate(()=>{
     window.sweepSamples=[]
     new MutationObserver(()=>{if(document.querySelector('.ridge'))window.sweepSamples.push(performance.now())}).observe(document.querySelector('section'),{attributes:true,childList:true,subtree:true})
   })
   await page.getByRole('button',{name:'Burgundy',exact:true}).click()
   await page.waitForSelector('[data-look=burgundy][aria-busy=false]')
   assert(await page.evaluate(()=>sweepSamples.length>0))
   console.log(channel||engine.name(),await page.locator('section').getAttribute('class')||'CSS','motion + swatch OK')
 }catch(e){console.error(engine.name(),e.message.slice(0,380));process.exitCode=1}
 finally{await browser?.close()}
}

