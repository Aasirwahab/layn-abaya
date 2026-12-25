import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const [engine,width,height] of [['chrome',1280,720],['chrome',390,844],['firefox',1440,900],['webkit',390,844],['chrome',768,1024],['msedge',844,390],['chrome',320,568]]){
 if(process.argv.length>2&&!process.argv.includes(String(width))&&!process.argv.includes(engine))continue
 const desktop=width>1140
 const browser=await (pw[engine]||pw.chromium).launch(pw[engine]?{}:{channel:engine})
 const id='proof/moods-'+engine+'-'+width
 try{
   const p=await browser.newPage({viewport:{width,height},hasTouch:!desktop})
   p.setDefaultTimeout(30000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
   await p.waitForSelector('main.revealed')
   await p.waitForSelector('.swatches button[aria-pressed]:enabled')
   if(!desktop)await p.getByRole('button',{name:'Menu',exact:true}).tap()
   const link=p.getByRole('button',{name:/^Collections/})
   if(desktop)await link.click()
   else await link.tap()
   await p.waitForTimeout(1000)
   console.log(engine,width,await p.evaluate(()=>[scrollY,document.activeElement?.id,document.querySelector('dialog').open,document.querySelector('#collections').getBoundingClientRect().top,document.querySelector('.portal').getBoundingClientRect().height]))
   await p.waitForSelector('.portal.arrived')
   await p.waitForTimeout(1500)
   await p.screenshot({path:id+'-closed.jpg',quality:90})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   const buttons=p.locator('.portal-trigger')
   assert.equal(await buttons.count(),6)
   const keys=['burgundy','emerald','navy','champagne','plum','black']
   for(const i of [0,1,3,4,5,2]){
     const btn=buttons.nth(i)
     if(desktop)await btn.hover()
     else await btn.tap()
     await p.waitForFunction(i=>document.querySelectorAll('.portal-trigger')[i].getAttribute('aria-expanded')==='true',i)
     assert.equal(await p.locator('.portal[data-open=true]').count(),1)
     if(i===2||i===0){
       await p.waitForTimeout(920)
       await p.screenshot({path:id+'-open'+i+'.jpg',quality:90})
     }
     assert((await p.locator('.portal[data-open=true] .muse').getAttribute('src')).includes(keys[i]))
   }
   const view=p.locator('.portal[data-open=true] .edit-details button')
   if(desktop)await view.click()
   else await view.tap()
   await p.waitForSelector('main[data-look=navy][aria-busy=false]')
   await p.waitForFunction(()=>window.scrollY<2)
   assert.deepEqual(errors,[])
   console.log('PASS',engine,width)
 }catch(e){console.error('FAIL',engine,width,e.message.slice(0,380));process.exitCode=1}
 finally{await browser.close()}
}
