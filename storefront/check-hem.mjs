import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const name of ['chrome','webkit','firefox','fallback']){
 const browser=await (pw[name]||pw.chromium).launch(pw[name]?{}:{channel:'chrome',args:name==='fallback'?['--disable-webgl']:[]})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('main.revealed')
  await page.waitForSelector('.swatches [aria-pressed]:enabled')
  const check=async(direction)=>{
    await page.evaluate(()=>{
      window.angles=[]
      const models=document.querySelector('.models')
      const obs=new MutationObserver(()=>{
        const layer=models.firstElementChild
        if(!layer.querySelector('.train'))return
        window.angles.push(parseFloat(layer.querySelector('.garment').style.getPropertyValue('--train')))
      })
      obs.observe(models,{childList:true,attributes:true,subtree:true})
      window.stopTest=()=>obs.disconnect()
    })
    const key=direction===1?'Royal Plum':'Midnight Black'
    await page.getByRole('button',{name:key,exact:true}).click()
    await page.waitForSelector('main[data-look='+(direction===1?'plum':'black')+'][aria-busy=false]')
    const angles=await page.evaluate(()=>{window.stopTest();return window.angles})
    console.log(name,key,angles.length,Math.round(Math.max(...angles.map(x=>-direction*x))))
    assert(angles.some(x=>-direction*x>6))
    assert.equal(await page.locator('.train').count(),0)
  }
  if(name==='chrome'){
    await page.mouse.move(1100,350)
    await page.mouse.down()
    for(const [x,label] of [[1090,'rest'],[657,'crest'],[580,'mid'],[420,'fall']]){
      await page.mouse.move(x,350)
      await page.waitForTimeout(120)
      await page.screenshot({path:'proof/hem-'+label+'.png',clip:{x:406,y:266,width:480,height:420}})
    }
    await page.mouse.move(1090,350)
    await page.mouse.up()
    await page.waitForSelector('main[data-look=emerald][aria-busy=false]')
  }
  await check(1)
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(350)
  await check(-1)
 }catch(e){console.error(name,e.message.slice(0,220));process.exitCode=1}
 finally{await browser.close()}
}
