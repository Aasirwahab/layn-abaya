import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const pw=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
for(const engine of ['chrome','firefox','webkit','fallback']){
  const browser=await (pw[engine]||pw.chromium).launch(pw[engine]?{}:{channel:'chrome',args:engine==='fallback'?['--disable-webgl']:[]})
  try{
    const p=await browser.newPage({viewport:{width:1060,height:802}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://127.0.0.1:3218/',{waitUntil:'domcontentloaded'})
    await p.waitForSelector('main.revealed')
    await p.waitForSelector('.swatches [aria-pressed]:enabled')
    if(engine!=='fallback')await p.waitForSelector('section.silk')
    await p.evaluate(()=>{
      window.cuts=[]
      const root=document.querySelector('.models')
      new MutationObserver(()=>{
        if(root.children.length===2)window.cuts.push(root.querySelector('.garment').style.clipPath)
      }).observe(root,{attributes:true,subtree:true,childList:true})
    })
    await p.getByRole('button',{name:'Burgundy',exact:true}).click()
    await p.waitForSelector('main[data-look=burgundy][aria-busy=false]')
    const result=await p.evaluate(()=>{
      const img=document.querySelector('.figure')
      return [img.naturalWidth,img.naturalHeight,getComputedStyle(img).visibility,getComputedStyle(img.parentElement).clipPath,new Set(window.cuts).size]
    })
    console.log(engine,result)
    assert.deepEqual(result.slice(0,4),[1024,1536,'visible','none'])
    assert(result[4]>2)
    await p.mouse.move(530,310)
    await p.screenshot({path:'proof/native-'+engine+'.png'})
    const face={clip:{x:518,y:201,width:22,height:30}}
    const a=await p.screenshot(face)
    const cloth=await p.screenshot({clip:{x:100,y:360,width:120,height:100}})
    await p.mouse.move(160,420)
    await p.waitForTimeout(350)
    const diff=await p.evaluate(async frames=>{
      const data=await Promise.all(frames.map(async frame=>{
        const img=new Image()
        img.src='data:image/png;base64,'+frame
        await img.decode()
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,img.width,img.height).data
      }))
      return data[0].reduce((sum,v,i)=>sum+Math.abs(v-data[1][i]),0)/data[0].length
    },[a,await p.screenshot(face)].map(img=>img.toString('base64')))
    console.log('face mean pixel delta',diff)
    assert(diff<1)
    assert(!cloth.equals(await p.screenshot({clip:{x:100,y:360,width:120,height:100}})))
    await p.setViewportSize({width:390,height:844})
    await p.mouse.move(362,360)
    await p.mouse.down()
    await p.mouse.move(70,360,{steps:8})
    await p.mouse.up()
    await p.waitForSelector('main[data-look=champagne][aria-busy=false]')
    await p.screenshot({path:'proof/native-phone-'+engine+'.png'})
    assert.deepEqual(errors,[])
    console.log('PASS',engine)
  }catch(e){console.error(engine,e.message.slice(0,300));process.exitCode=1}
  finally{await browser.close()}
}
