import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const name of ['chrome','webkit','firefox']){
  const browser=await (pw[name]||pw.chromium).launch(pw[name]?{}:{channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
    await page.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
    await page.waitForSelector('.revealed')
    await page.waitForSelector('.swatches [aria-pressed]:enabled')
    await page.waitForTimeout(800)
    for(const [width,height] of (name==='chrome'?[[390,844],[320,568],[375,667],[430,932],[768,1024],[844,390],[1280,720]]:[[390,844],[320,568]])){
      await page.setViewportSize({width,height})
      await page.waitForTimeout(450)
      const result=await page.evaluate(()=>{
        const box=q=>document.querySelector(q).getBoundingClientRect()
        const bar=box('.ticker'),brand=box('.brand'),logo=box('.stamp svg')
        const rail=[...document.querySelectorAll('.swatches [aria-pressed]')].map(b=>b.getBoundingClientRect())
        const fit=bar.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth
        const aligned=Math.abs(brand.left-logo.left)<1&&Math.abs(brand.top-logo.top)<1
        if(innerWidth>innerHeight)return {fit,aligned}
        return {fit,aligned,header:logo.right<box('.tools').left&&box('.tools').right<=box('.menu').left+1,
          title:box('.title').bottom<=box('.garment').top,buttons:box('.product .add').bottom<=box('.story').top&&box('.story').bottom<=bar.top,
          rail:rail.length===8&&rail[0].top>box('.title').bottom&&rail[7].bottom<box('.product').top&&rail.every((b,i)=>!i||b.top>=rail[i-1].bottom-1)}
      })
      console.log(name,width,JSON.stringify(result))
      await page.screenshot({path:'proof/phone-header-'+name+'-'+width+'.png'})
      if(Object.values(result).includes(false))process.exitCode=1
    }
    await page.setViewportSize({width:390,height:844})
    for(const [label,key] of [['Midnight Black','black'],['Emerald','emerald'],['Royal Plum','plum'],['Deep Navy','navy'],['Mocha Brown','mocha'],['Burgundy','burgundy'],['Champagne Gold','champagne'],['Pearl Ivory','ivory']]){
      await page.getByRole('button',{name:label,exact:true}).tap()
      await page.waitForSelector('main[data-look="'+key+'"][aria-busy=false]')
    }
    await page.getByRole('button',{name:'Add to bag',exact:true}).tap()
    await page.waitForSelector('dialog[open]')
    assert.match(await page.locator('dialog').innerText(),/Maryam/)
    await page.getByRole('button',{name:'Close'}).tap()
    await page.getByRole('button',{name:'Menu',exact:true}).tap()
    await page.getByRole('button',{name:/^Collections/}).tap()
    await page.waitForSelector('.portal.arrived')
    console.log(name,'swatches, bag and menu passed')
  }catch(e){console.error(name,e.message.slice(0,300));process.exitCode=1}
  finally{await browser.close()}
}
