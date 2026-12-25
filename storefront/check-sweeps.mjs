import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium,webkit,firefox}=createRequire(import.meta.url)(process.env.PW_DRIVER||'playwright-core')
const base=process.env.TEST_URL||'http://127.0.0.1:3218/'
const keys=['black','emerald','plum','navy','mocha','burgundy','champagne','ivory']
for(const [name,engine,width,height] of [
  ['chrome',chromium,1152,648],['phone',chromium,390,844],['msedge',chromium,844,390],
  ['firefox',firefox,1024,768],['webkit',webkit,390,844],['fallback',chromium,1280,720]
]){
  if(process.argv.length>2&&!process.argv.includes(name))continue
  let browser
  try{
    browser=await engine.launch(engine===chromium?{channel:name==='msedge'?name:'chrome',args:name==='fallback'?['--disable-webgl']:[]}: {})
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<900,deviceScaleFactor:width<500?2:1,reducedMotion:width<900?'reduce':'no-preference'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.stats=[]
      let current
      const proto=window.WebGL2RenderingContext?.prototype
      if(proto){
        const locate=proto.getUniformLocation,write=proto.uniform1f
        let progress
        proto.getUniformLocation=function(program,name){
          const location=locate.call(this,program,name)
          if(name==='progress')progress=location
          return location
        }
        proto.uniform1f=function(location,value){
          if(current&&progress&&location===progress&&value>0&&value<1)current.steps.push(value)
          return write.call(this,location,value)
        }
        const upload=proto.texImage2D
        proto.texImage2D=function(...args){
          if(current)current.uploads++
          return upload.apply(this,args)
        }
      }
      addEventListener('click',e=>{
        if(!e.target.closest('.swatches'))return
        const start=performance.now()
        current={uploads:0,frames:[],times:[],steps:[]}
        function sample(){
          const main=document.querySelector('main')
          current.times.push(Math.round(performance.now()-start))
          if(main.ariaBusy==='true'){
            current.frames.push(main.dataset.tone)
            requestAnimationFrame(sample)
          }else{
            window.stats.push(current)
            current=null
          }
        }
        requestAnimationFrame(sample)
      },true)
    })
    await page.goto(base,{waitUntil:'domcontentloaded'})
    const buttons=page.locator('.swatches [aria-pressed]')
    await page.waitForSelector('main.revealed')
    for(const i of [2,3,4,5,6,7,0,1]){
      if(width<900)await buttons.nth(i).tap()
      else await buttons.nth(i).click()
      await page.waitForSelector('main[data-look="'+keys[i]+'"][aria-busy=false]')
      await page.waitForFunction(()=>window.stats.length>0)
      const {frames,times,uploads,steps}=await page.evaluate(()=>window.stats.shift())
      const gap=Math.max(...times.map((t,j)=>t-(times[j-1]||0)))
      console.log(name,keys[i],times.at(-1),frames.length,gap,uploads,steps.length)
      if(await page.locator('section.silk').count()){
        assert(steps.length>1)
        assert(steps.every((v,j)=>!j||(i===0?v<=steps[j-1]:v>=steps[j-1])))
      }
      assert.equal(uploads,0)
      assert(frames.includes(keys[i])&&frames.length>=2)
      assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true')
    }
    console.log(name,await page.locator('section').getAttribute('class')||'CSS',errors)
    assert.deepEqual(errors,[])
  }catch(e){console.error(name,e.message.slice(0,360));process.exitCode=1}
  finally{await browser?.close()}
}
