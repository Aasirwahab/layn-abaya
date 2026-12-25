import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const [name,w,h] of [['chrome',1280,720],['chrome',390,844],['webkit',390,844],['firefox',1440,900],['msedge',844,390],['chrome',320,568],['chrome',768,1024]]){
 if(process.argv.length>2&&!process.argv.includes(String(w))&&!process.argv.includes(name))continue
 const browser=await (pw[name]||pw.chromium).launch(pw[name]?{}:{channel:name})
 const mobile=w<1000
 try{
   const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const snap=label=>page.screenshot({path:'proof/styling-'+name+'-'+w+'-'+label+'.jpg',quality:92})
   const btn=n=>page.getByRole('button',{name:n,exact:true})
   const press=b=>mobile?b.tap():b.click()
   await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
   await page.waitForSelector('.revealed')
   await press(page.locator('.story button').first())
   await page.waitForTimeout(1600)
   await snap('room')
   assert.equal(await page.locator('.piece').count(),6)
   const layout=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelector('.styling').getBoundingClientRect().top,document.querySelector('.piece-photo').getBoundingClientRect().width])
   console.log(name,w,layout)
   assert(layout[0]<=layout[1]&&layout[3]>20)
   assert(await page.evaluate(()=>document.querySelector('.set-actions').getBoundingClientRect().bottom<=innerHeight+1))
   const arrived=i=>page.waitForSelector('.styling[data-style="'+i+'"][data-turning=false]')
   for(let i=2;i<=(w===1280?9:2);i++){
     await press(btn('Next look'))
     await arrived(i%8)
     assert.equal(await page.locator('.walker[data-lead=true] img').first().getAttribute('src'),await page.locator('.piece img').first().getAttribute('src'))
   }
   const area=await page.locator('.lineup').boundingBox()
   await page.mouse.move(area.x+.66*area.width,area.y+.52*area.height)
   await page.mouse.down()
   await page.mouse.move(area.x+.34*area.width,area.y+.52*area.height,{steps:6})
   await page.mouse.up()
   await arrived(w===1280?2:3)
   await page.waitForTimeout(620)
   const pin=page.locator('.inspect').nth(1)
   if(name==='chrome'&&w===390){
     const session=await page.context().newCDPSession(page)
     const rect=await pin.boundingBox()
     const touchPoints=[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]
     await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints})
     await page.waitForSelector('.styling[data-detail=true]')
     await page.waitForTimeout(650)
     await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await page.waitForSelector('.styling[data-detail=false]')
     console.log('touch hold + release passed')
   }
   await pin.hover()
   await page.waitForSelector('.styling[data-detail=true]')
   await page.waitForTimeout(680)
   await snap('zoom')
   await page.mouse.move(3,3)
   await page.waitForTimeout(440)
   await press(page.locator('.whole-look'))
   assert.equal(await page.locator('dialog .item').count(),6)
   assert.match(await page.locator('dialog').innerText(),/Subtotal AED 1950/)
   await press(btn('Remove').last())
   assert.match(await page.locator('dialog').innerText(),/Subtotal AED 1595/)
   await press(btn('Close'))
   await press(page.locator('.piece-add').last())
   assert.match(await page.locator('dialog').innerText(),/Subtotal AED 1950/)
   assert.deepEqual(errors,[])
   console.log('PASS',name,w)
 }catch(e){console.error('FAIL',name,w,e.message.slice(0,350));process.exitCode=1}
 finally{await browser.close()}
}
