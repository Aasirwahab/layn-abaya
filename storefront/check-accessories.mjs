import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const name of ['chrome','webkit','firefox']){
  if(process.argv.length>2&&!process.argv.includes(name))continue
  const browser=await (pw[name]||pw.chromium).launch(pw[name]?{}:{channel:name})
  try{
    const mobile=name==='webkit'
    const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1076,height:812},hasTouch:mobile})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
    await p.waitForSelector('main.revealed')
    await p.locator('.story button').first().click()
    await p.waitForTimeout(1200)
    for(let n=2;n<(name==='chrome'?10:4);n++){
      const slot=n%8
      await p.getByRole('button',{name:'Next look'}).click()
      await p.waitForSelector('.styling[data-style="'+slot+'"][data-turning=false]')
      await p.waitForTimeout(600)
      assert.equal(await p.locator('.walker[data-lead=true] .worn').count(),1)
      const selected=await p.locator('.worn-bag image').evaluate(el=>[el.x.baseVal.value,el.y.baseVal.value])
      assert.deepEqual(selected,[-264*(slot%2)||0,-264*(Math.floor(slot/2)%2)||0])
      assert.equal(await p.locator('.worn-bag image').getAttribute('href'),slot<4?'/grip-1.webp':'/grip-2.webp')
      for(const detail of (slot===2||slot===3?[4,3,2,1,5]:[4])){
        const item=p.locator('.inspect').nth(detail)
        if(mobile)await item.tap()
        else await item.hover()
        await p.waitForSelector('.piece[data-chosen=true]')
        await p.waitForTimeout(700)
        assert.equal(await p.locator('.piece[data-chosen=true] .inspect').getAttribute('aria-label'),await item.getAttribute('aria-label'))
        await p.screenshot({path:'proof/worn-'+name+'-'+slot+'-'+detail+'.png'})
      }
    }
    assert.deepEqual(errors,[])
    console.log(name,'passed')
  }catch(e){console.log(name,e.message.slice(0,250));process.exitCode=1}
  finally{await browser.close()}
}
