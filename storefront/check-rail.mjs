import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const [name,width,height] of [['chrome',1280,720],['chrome',390,844],['webkit',768,1024],['firefox',1440,900],['chrome',320,568],['msedge',844,390]]){
 if(process.argv.length>2&&!process.argv.includes(String(width)))continue
 const browser=await (pw[name]||pw.chromium).launch(pw[name]?{}:{channel:name})
 try{
 const mobile=width<1000
 const page=await browser.newPage({viewport:{width,height},hasTouch:mobile})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded',timeout:60000})
 await page.waitForSelector('main.revealed',{timeout:30000})
 const rail=page.locator('#the-rail')
 const press=b=>mobile?b.tap():b.click()
 const shot=s=>page.screenshot({path:'proof/rail-'+s+'-'+width+'.jpg',quality:91})
 const btn=(area,label)=>area.getByRole('button',{name:label,exact:true})
 if(width===1280)await page.locator('.story button').last().click()
 else await rail.evaluate(el=>el.scrollIntoView({behavior:'instant'}))
 await page.waitForTimeout(1400)
 const line=rail.locator('.rail-line')
 await line.locator('img').first().evaluate(img=>img.decode())
 assert.equal(await line.locator('button').count(),8)
 const box=await line.boundingBox()
 assert.ok(box.y>0&&box.y<height*.4)
 if(mobile){
   await press(btn(rail,'Next hanger'))
 }else await page.mouse.move(width*.35,box.y+box.height*.36)
 await page.waitForTimeout(700)
 await shot('main')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 const x=width*.25,y=box.y+box.height*.38
 await page.mouse.move(x,y)
 await page.mouse.down()
 await page.mouse.move(x+width*.38,y,{steps:8})
 await page.mouse.up()
 await page.waitForTimeout(180)
 await shot('swing')
 if(width===390){
   const session=await page.context().newCDPSession(page)
   const last=line.locator('button').last()
   const before=(await last.boundingBox()).x
   for(let k=0;k<4;k++){
     const at=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
     await at('touchStart',330)
     for(let i=1;i<=8;i++)await at('touchMove',330-i*37)
     await at('touchEnd')
     await page.waitForTimeout(400)
   }
   await page.waitForTimeout(750)
   const end=await last.boundingBox()
   assert.ok(end.x<before&&end.x>0&&end.x<width)
   await last.tap()
   await page.locator('.fitting[open]').waitFor()
   assert.match(await page.locator('.fitting').innerText(),/Noura Abaya/)
   await page.locator('.fit-controls button').last().tap()
 }
 await press(rail.locator('.rail-filter button').filter({hasText:'Evening'}))
 assert.equal(await line.locator('button').count(),2)
 await page.waitForTimeout(650)
 await press(btn(rail,'View Qamar Abaya'))
 const fit=page.locator('.fitting')
 await fit.waitFor()
 assert.ok(await btn(fit,'Select a length').isDisabled())
 await press(btn(fit,'Back'))
 await page.waitForTimeout(950)
 await shot('back')
 assert.equal(await btn(fit,'Back').getAttribute('aria-pressed'),'true')
 await press(btn(fit,'Next garment'))
 await press(btn(fit,'Save Jawaher'))
 await press(btn(fit,'56'))
 await press(fit.locator('.fit-actions button').first())
 await page.locator('dialog[open]').waitFor()
 assert.match(await page.locator('dialog[open]').innerText(),/Jawaher Abaya · 56/)
 await page.getByLabel('Close',{exact:true}).click()
 if(width===1280||width===390){
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
   await page.getByLabel('Saved',{exact:true}).click()
   await page.locator('dialog .item').first().click()
   await fit.waitFor()
   assert.match(await fit.innerText(),/Jawaher Abaya/)
   await page.keyboard.press('Escape')
   await fit.waitFor({state:'detached'})
 }
 assert.deepEqual(errors,[])
 console.log('PASS',name,width)
 }catch(e){console.log(width,e.message.slice(0,450));process.exitCode=1}
 finally{await browser.close()}
}
