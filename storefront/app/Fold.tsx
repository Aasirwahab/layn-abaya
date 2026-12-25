import {useEffect,useLayoutEffect,useRef} from 'react'
import {onPageScroll} from './scroll-motion'
import {stitchDuration} from './Opening'
import {drain,link,nextFrame,textureLoader} from './OpeningSilk'

// Match the garment clips to the projected fold, in viewport coordinates.
export function seam(y:number,p:number){
  return 1.06-1.12*p+Math.sin(Math.PI*p)*(.032*Math.sin(6.2*y-1.05)+.011*Math.sin(12*y+.55)+.024*(y-.5))
}
const edgeFunction=`
float edgeAt(float y,float p){
  return 1.06-1.12*p+sin(3.14159265*p)*(.032*sin(6.2*y-1.05)+.011*sin(12.*y+.55)+.024*(y-.5));
}`
const vertex=`#version 300 es
uniform vec2 grid;
uniform float time,progress,aspect;
out vec2 uv,woven,slope;
out float crest;
${edgeFunction}
void main(){
  int n=gl_VertexID;
  vec2 pos=vec2(n%int(grid.x+1.),n/int(grid.x+1.))/grid;
  float x=pos.x,y=pos.y,t=time,p=progress;
  float weight=sin(3.14159265*p);
  float freeEnd=.12+.88*y;
  // A slow lateral swell and shorter waves with different travel times.
  float gust=sin(1.17*t-3.8*y+4.6*x);
  float reply=sin(10.4*x+3.2*y-.73*t);
  float drift=freeEnd*(.027*gust+.012*reply)+.006*sin(1.4*t-6.*y);
  float a=35.*(x+drift)+1.12*sin(6.*x+2.*y+.79*t);
  float b=56.*(x+.47*drift)+1.6*sin(3.1*y-t+7.6*x)+.88*t;
  float d=x-edgeAt(y,p);
  float width=mix(.078,.054,smoothstep(.6,1.8,aspect));
  float s=d/width;
  float roll=exp(-s*s)*weight;
  float gather=exp(-.19*s*s)*weight;
  float z=(.013*sin(a)+.0045*cos(b)+.002*sin(2.*a-.6*t))*(.6+.4*y)
          +width*(1.08*roll-.22*gather);
  // Perspective projection. Keep the edges pinned to the viewport.
  vec2 pin=4.*pos*(1.-pos);
  vec2 projected=pos+pin*(pos-.5)*z*.64;
  uv=projected;
  gl_Position=vec4(projected*vec2(2.,-2.)+vec2(-1.,1.),-z,1.);
  float ca=cos(6.*x+2.*y+.79*t);
  float cb=cos(3.1*y-t+7.6*x);
  vec2 da=vec2(35.+6.72*ca,2.24*ca);
  vec2 db=vec2(56.+12.16*cb,4.96*cb);
  slope=((.013*cos(a)+.004*cos(2.*a-.6*t))*da-.0045*sin(b)*db)*(.6+.4*y);
  float bend=weight*(.1984*cos(6.2*y-1.05)+.132*cos(12.*y+.55)+.024);
  slope+=vec2(1.,-bend)*s*(-2.16*roll+.0836*gather);
  crest=roll;
  // Draw yarn into the crest and let the hanging hem trail the top.
  woven=pos;
  woven.x+=pin.x*(drift+.005*sin(a)+.003*sin(b)
                +d*(1.06*roll-.19*gather));
  woven.y+=pin.y*(freeEnd*(.014*sin(a*.62+t)+.005*sin(b))
                +.024*gather*sin(5.*y+2.*p)+.014*roll);
  woven.y+=.007*y*y*sin(16.*x-1.65*t+1.2*gust);
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D fabricA,fabricB,thread,letters;
uniform vec2 crop,pale,gloss;
uniform float direction,aspect,hemStart;
uniform float progress,embroidery;
uniform vec2 titleBand;
in vec2 uv,woven,slope;
in float crest;
out vec4 result;
${edgeFunction}
void main(){
  float delta=uv.x-edgeAt(uv.y,progress);
  float side=smoothstep(-.00055,.00055,delta);
  float lightCloth=mix(pale.x,pale.y,side);
  float satin=mix(gloss.x,gloss.y,side);
  vec2 st=(woven*vec2(.962,.972)+vec2(.019,.018))*crop+(1.-crop)*vec2(.5,1.);
  // Fit the embroidered band under the price on tall phone screens.
  if(hemStart>0.){
    float y=woven.y;
    st.y=y<hemStart ? mix(.018,.819,y/hemStart)
                    : mix(.819,.99,(y-hemStart)/(1.-hemStart));
  }
  vec3 base=mix(texture(fabricA,st).rgb,texture(fabricB,st).rgb,side);
  float micro=texture(thread,st).r-.5;
  vec3 normal=normalize(vec3(-slope.x+.18*micro,-slope.y,1.));
  float diffuse=max(0.,dot(normal,normalize(vec3(-.62,.25,1.))));
  float lobe=normal.x+.34;
  float shine=exp(-mix(10.,32.,satin)*lobe*lobe);
  float goldLight=.47+.53*diffuse+.25*shine;
  float weight=sin(3.14159265*progress);
  // Project a round shoulder into the outgoing cloth. The light follows
  // the crown and the contact shadow stays on the receding side.
  float radius=mix(.078,.054,smoothstep(.6,1.8,aspect));
  float u=delta*direction/radius;
  float flank=exp(-3.8*(u+.71)*(u+.71));
  float rim=exp(-16.*(u-.16)*(u-.16));
  float trough=exp(-4.2*(u-1.04)*(u-1.04));
  float lip=weight*exp(-38.*abs(u));
  float shade=(1.-weight*(.54*flank+.24*trough))*(.5+.56*diffuse+.2*shine);
  vec3 col=base*mix(shade,.34+.64*shade,lightCloth);
  col+=shine*(.012+.045*satin+.09*base)*(1.-.65*lightCloth);
  col+=weight*rim*(.085+.27*base)+vec3(1.,.87,.61)*lip*.58;
  vec2 textUV=mix(uv,woven,.68+.26*crest);
  float ink=texture(letters,textUV).a;
  float shadow=texture(letters,textUV-vec2(.001,.005)).a;
  float phase=(textUV.y+.19*textUV.x)*1360.;
  float stitch=sin(phase)*clamp(2.8-fwidth(phase),0.,1.);
  vec3 gold=mix(vec3(.98,.66,.21),vec3(1.,.91,.64),.5+.5*normal.x);
  gold=mix(gold,vec3(.32,.16,.055),lightCloth);
  // Fine gold strands resolve from top to bottom after the cloth clears.
  float wovenIn=1.;
  if(embroidery<1.){
    float strand=fract(sin(floor(textUV.x*620.)*17.3)*437.5);
    float depth=(textUV.y-titleBand.x)/titleBand.y;
    float needle=embroidery*1.27-.03-depth-.21*strand;
    wovenIn=smoothstep(-.014,.014,needle);
    gold+=vec3(.23,.16,.07)*(1.-smoothstep(0.,.065,needle));
  }
  ink*=wovenIn;
  col*=1.-.32*shadow*wovenIn;
  gold*=1.-.36*flank*weight;
  col=mix(col,gold*(goldLight+.07*stitch+.08*shine+.14*lip),ink);
  result=vec4(col,1.);
}`

type Fabric={slot:number,pale:boolean,gloss:number}

// Match the responsive HTML fallback, including each line's exact position.
function lettering(stage:HTMLElement,width:number,height:number){
  const sheet=document.createElement('canvas')
  sheet.width=width;sheet.height=height
  const ctx=sheet.getContext('2d')!
  const box=stage.getBoundingClientRect()
  ctx.scale(width/box.width,height/box.height)
  ctx.fillStyle='white'
  ctx.textBaseline='middle'
  for(const span of stage.querySelector('.title')!.querySelectorAll<HTMLElement>('span')){
    const css=getComputedStyle(span)
    ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
    ctx.letterSpacing=css.letterSpacing
    const line=span.getBoundingClientRect()
    const mobile=getComputedStyle(span.querySelector('br')!).display==='none'
    const values=mobile?[span.textContent!.trim()]:Array.from(span.childNodes).map(n=>n.textContent!.trim()).filter(Boolean)
    ctx.textAlign=mobile?'center':'left'
    values.forEach((v,i)=>ctx.fillText(v,line.left-box.left+(mobile?line.width/2:0),
      line.top-box.top+(i+.5)*parseFloat(css.lineHeight)))
  }
  return sheet
}

export type SweepDriver={running:boolean,held:boolean,revealAt:number,heroReady:boolean,curtainMoving:boolean,paint:((p:number,left:Fabric,right:Fabric,back:boolean)=>void)|null}
export default function Fold({p,left,right,paused,portraits,driver,back,onPrepared}:{onPrepared:()=>void,driver:SweepDriver,back:boolean,portraits:HTMLImageElement[],p:number,left:Fabric,right:Fabric,paused:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const state=useRef({p,left,right,paused,back})
  const paint=useRef<(()=>void)|null>(null)
  useLayoutEffect(()=>{
    if(driver.running&&driver.paint){
      state.current.paused=paused
      return
    }
    state.current={p,left,right,paused,back}
    paint.current?.()
  },[p,left,right,paused,back])
  useEffect(()=>{
    const c=canvas.current!, stage=c.parentElement!
    const gl=c.getContext('webgl2',{alpha:false,antialias:false,depth:false})
    if(!gl)return onPrepared()
    const images=textureLoader()
    let disposed=false,visible=true,frame=0,clock=0,last=0
    const stopped=()=>disposed
    const normal=new Image()
    normal.src='/fold-normal.png'
    const sources=[...stage.parentElement!.querySelectorAll<HTMLImageElement>('.source'),normal]
    const program=gl.createProgram()!
    const linked=link(gl,program,vertex,fragment,stopped)
    const uniform=(key:string)=>gl.getUniformLocation(program,key)
    const cols=144,rows=64,indices=[]
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const a=y*(cols+1)+x,b=a+cols+1
      indices.push(a,a+1,b,b,a+1,b+1)
    }
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    const letterSlot=sources.length,looksCount=letterSlot-1
    const textures=Array.from({length:letterSlot+1},()=>gl.createTexture()!)
    // Stable sampler units across every pairing. Only the bound images change.
    const samplers=['fabricA','fabricB','thread','letters']
    function configure(i:number){
      bindLook(i===letterSlot?3:i===letterSlot-1?2:4,i)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    }
    function upload(i:number,img:TexImageSource){
      configure(i)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    }
    let slowFrames=0,scale=1
    let time:WebGLUniformLocation,progress:WebGLUniformLocation
    let pale:WebGLUniformLocation,gloss:WebGLUniformLocation
    let direction:WebGLUniformLocation,embroidery:WebGLUniformLocation
    const resident=new Set<number>()
    let stitchTime=0
    let boundA=-1,boundB=-1
    function bindLook(unit:number,slot:number){
      gl.activeTexture(gl.TEXTURE0+unit)
      gl.bindTexture(gl.TEXTURE_2D,textures[slot])
    }
    function draw(driven=false){
      cancelAnimationFrame(frame)
      if(disposed||!visible||document.hidden)return
      const now=performance.now()
      const {p,left,right,paused,back}=state.current
      if(!resident.has(left.slot)||!resident.has(right.slot))return
      const animate=!paused
      // Only lower the pixel budget after sustained slow frames, once the
      // fabrics have loaded. Never recreate the buffer during a colour sweep.
      if(!animate||!last||now-last>250||resident.size<looksCount)slowFrames=0
      else if(now-last>39)slowFrames++
      else if(now-last>8)slowFrames=0
      if(slowFrames>=4&&scale===1&&c.width*c.height>500000&&!driver.running&&left===right&&boundA===boundB&&animate){
        scale=.68
        last=0
        // Only change the framebuffer. The title mask uses normalized UVs.
        c.width=Math.max(1,Math.round(c.width*scale))
        c.height=Math.max(1,Math.round(c.height*scale))
        gl.viewport(0,0,c.width,c.height)
      }
      const dt=Math.min(65,now-last)*.001
      if(animate)clock+=dt
      last=now
      gl.uniform1f(time,clock)
      gl.uniform1f(progress,p)
      const elapsed=Number(document.timeline.currentTime??now)-driver.revealAt
      // Preserve the travelling edge even when a slow GPU misses the handoff.
      // On fast devices this follows the document timeline frame for frame.
      if(!driver.revealAt||driver.running)stitchTime=stitchDuration
      else if(animate&&elapsed>0)
        stitchTime=Math.min(stitchDuration,stitchTime+85,elapsed)
      gl.uniform1f(embroidery,stitchTime/stitchDuration)
      gl.uniform1f(direction,back?-1:1)
      if(boundA!==left.slot)bindLook(0,boundA=left.slot)
      if(boundB!==right.slot)bindLook(1,boundB=right.slot)
      gl.uniform2f(gloss,left.gloss,right.gloss)
      gl.uniform2f(pale,Number(left.pale),Number(right.pale))
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
      stage.classList.add('silk')
      // A held drag keeps rippling between pointer moves.
      if(animate&&(driver.held||!driven&&!driver.running))frame=requestAnimationFrame(refresh)
    }
    function refresh(){draw()}
    let prevW=0,prevH=0,resizeFrame=0
    function resize(){
      cancelAnimationFrame(resizeFrame)
      if(disposed)return
      // Defer the title upload until the colour sweep settles.
      if(driver.running||state.current.left!==state.current.right){
        resizeFrame=requestAnimationFrame(resize)
        return
      }
      const w=c.clientWidth,h=c.clientHeight
      if(!w||!h||(prevW===w&&prevH===h))return
      prevW=w;prevH=h
      const budget=matchMedia('(pointer:coarse)').matches?1100000:1800000
      const ratio=Math.max(w*h<500000?1:0,Math.min(devicePixelRatio,1.75,Math.sqrt(budget/(w*h)))*scale)
      gl.uniform1f(uniform('aspect'),w/h)
      const product=stage.parentElement!.querySelector<HTMLElement>('.product')!
      const phone=matchMedia('(max-width:1024px) and (orientation:portrait)').matches
      gl.uniform1f(uniform('hemStart'),phone?Math.min(.91,(product.offsetTop+product.offsetHeight+12)/h):0)
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
      gl.viewport(0,0,c.width,c.height)
      const aspect=w/h>=2?1:w/h*sources[1].naturalHeight/sources[1].naturalWidth
      gl.uniform2f(uniform('crop'),Math.min(1,aspect),Math.min(1,1/aspect))
      const rect=stage.getBoundingClientRect()
      const title=stage.querySelector('.title')!.getBoundingClientRect()
      gl.uniform2f(uniform('titleBand'),(title.top-rect.top)/h,Math.max(1,title.height)/h)
      upload(letterSlot,lettering(stage,c.width,c.height))
      draw()
    }
    const observer=new ResizeObserver(resize)
    const intersection=new IntersectionObserver(([entry])=>{
      const next=entry.intersectionRatio>=.1
      if(visible===next)return
      visible=next;draw()
    },{threshold:.1})
    // Only background fabrics yield to scrolling. Keep drawing the silk.
    let scrolling=false
    const unsubscribe=onPageScroll(value=>{scrolling=value})
    const stop=()=>{
      disposed=true
      unsubscribe()
      driver.paint=null
      paint.current=null
      images.stop()
      stage.classList.remove('silk')
      cancelAnimationFrame(frame)
      cancelAnimationFrame(resizeFrame)
      observer.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange',refresh)
      c.removeEventListener('webglcontextlost',lost)
      textures.forEach(t=>gl.deleteTexture(t))
      gl.deleteBuffer(buffer)
      gl.useProgram(null)
      gl.deleteProgram(program)
    }
    const lost=()=>{if(!disposed){stop();onPrepared()}}
    c.addEventListener('webglcontextlost',lost)
    Promise.all([images.load(sources[1]),images.load(normal),portraits[1].decode(),linked]).then(async ([first,map])=>{
      if(disposed)return
      if(gl.isContextLost())return lost()
      gl.useProgram(program)
      gl.uniform2f(uniform('grid'),cols,rows)
      samplers.forEach((name,unit)=>gl.uniform1i(uniform(name),unit))
      time=uniform('time')
      progress=uniform('progress')
      pale=uniform('pale')
      gloss=uniform('gloss')
      direction=uniform('direction')
      embroidery=uniform('embroidery')
      upload(letterSlot-1,map)
      images.close(map)
      upload(1,first)
      images.close(first)
      resident.add(1)
      resize()
      paint.current=refresh
      driver.paint=(p,left,right,back)=>{
        state.current={...state.current,p,left,right,back}
        draw(true)
      }
      observer.observe(stage)
      intersection.observe(stage)
      document.addEventListener('visibilitychange',refresh)
      // The first frame must be resident before the compositor drops the veil.
      await drain(gl,stopped)
      if(disposed)return
      if(gl.isContextLost())return lost()
      driver.heroReady=true
      for(const slot of [2,0,3,4,5,6,7]){
        while(scrolling&&!disposed)await nextFrame()
        if(disposed)return
        const [img]=await Promise.all([images.load(sources[slot]),portraits[slot].decode()])
        if(disposed)return
        const {width,height}=img
        const band=Math.ceil(height/6)
        let y=0
        do{
          do{await nextFrame()}
          while(!disposed&&(scrolling||driver.curtainMoving&&driver.revealAt&&stitchTime<stitchDuration&&performance.now()<driver.revealAt+1300))
          if(disposed)return
          if(gl.isContextLost())return lost()
          if(img instanceof HTMLImageElement){
            upload(slot,img)
            break
          }
          if(!y){
            configure(slot)
            gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height)
          }else bindLook(4,slot)
          // Resize may upload the lettering canvas between any two bands.
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y)
          try{
            gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,width,Math.min(band,height-y),gl.RGBA,gl.UNSIGNED_BYTE,img)
          }finally{
            gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)
          }
          y+=band
        }while(y<height)
        images.close(img)
        resident.add(slot)
      }
      unsubscribe()
      images.stop()
      await drain(gl,stopped)
      if(disposed)return
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return lost()
      onPrepared()
    }).catch(lost)
    return ()=>{if(!disposed)stop()}
  },[])
  return <canvas className="fold" ref={canvas} aria-hidden="true"/>
}
