/** A suspended, travelling length of embroidered silk. The outer element
 * handles the drop on the compositor, independent of the GPU's frame rate. */
const vertex=`#version 300 es
uniform vec2 grid;
uniform float t,ratio;
out vec2 yarn;
out vec3 lighting;
void main(){
  int i=gl_VertexID;
  vec2 uv=vec2(i%int(grid.x+1.),i/int(grid.x+1.))/grid;
  float x=uv.x,y=uv.y;
  float tau=6.2831853;
  float a=tau*(x-.5);
  float sway=sin(t*3.8-4.8*y);
  float wave=sin(2.*a+3.1*t-3.*y);
  float count=clamp(6.*ratio,3.,10.);
  float phase=count*a+.95*sway+.55*wave+.58*sin(a+7.*y-2.7*t);
  float pleat=1.78*phase+1.6*sin(a+4.*y-2.*t);
  float h=sin(phase)+.28*sin(pleat);
  float slope=cos(phase)+.50*cos(pleat);
  // A heavy centre falls below the corners. Travelling tension in the
  // borders and the delayed second harmonic keep the two hems distinct.
  float bow=.032*cos(a)+.016*sin(1.7*a-4.*t+3.*y)+.008*wave;
  float lift=.007*h+.010*sin(a+8.*y-3.*t);
  vec2 screen=vec2(x,.057+.884*y);
  screen.x+=.018*sway+.009*wave+.039*h/count;
  screen.x=(screen.x-.5)*1.12+.5;
  screen.y+=bow+lift;
  float depth=.025*h+.024*wave;
  screen+=(screen-.5)*depth*.48;
  gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),-depth,1.);
  yarn=uv;
  vec3 n=normalize(vec3(-.74*slope,.14*wave,1.));
  float light=max(0.,dot(n,normalize(vec3(-.56,.32,1.))));
  float glint=exp(-18.*(n.x+.35)*(n.x+.35));
  lighting=vec3(light,glint,h);
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D silk,braid,monogram;
uniform float ratio;
in vec2 yarn;
in vec3 lighting;
out vec4 color;
void main(){
  vec2 edge=min(yarn,1.-yarn);
  float light=lighting.x,glint=lighting.y;
  float d=edge.y;
  float repeats=clamp(ratio,0.54,1.75);
  vec2 st=vec2(.5+(yarn.x-.5)*min(1.,.52+.49*ratio),.805*yarn.y);
  vec3 base=texture(silk,st).rgb;
  base*=.60+.48*light+.18*lighting.z;
  base+=vec3(.015,.15,.115)*glint;
  float side=edge.x*clamp(ratio,.6,1.35);
  // The same palm embroidery runs along the vertical edges and both hems.
  float horizontal=1.-smoothstep(.139,.141,d);
  float vertical=1.-smoothstep(.137,.139,side);
  float border=max(horizontal,vertical);
  if(border>0.){
    float across=horizontal>.5?yarn.x:1.-yarn.y;
    float inset=horizontal>.5?d:side;
    float palm=clamp((inset-.045)/.092,0.,1.);
    vec2 ornament=vec2(across*(horizontal>.5?repeats:1.12),.834+.138*palm);
    vec3 brocade=texture(silk,ornament).rgb;
    vec4 lace=texture(braid,vec2(across*2.7,.50+(inset-.028)*7.8));
    vec3 trim=mix(vec3(.004,.096,.067),lace.rgb,lace.a);
    vec3 thread=mix(trim,brocade,smoothstep(.044,.046,inset));
    if(horizontal>.5 && d<.046){
      vec4 name=texture(monogram,vec2(yarn.x*clamp(6.*ratio,2.5,9.),(yarn.y<.5?d:.046-d)/.046));
      thread=mix(vec3(.003,.075,.055),name.rgb,name.a);
    }
    float line=1.-smoothstep(.001,.002,min(abs(inset-.045),min(abs(inset-.137),abs(inset-.003))));
    thread=mix(thread,vec3(.95,.73,.36),line);
    thread*=.52+.55*light+.28*glint;
    thread+=vec3(.23,.16,.06)*glint*thread.r;
    base=mix(base,thread,border);
  }
  color=vec4(base,1.);
}`

export const nextFrame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))

export async function link(gl:WebGL2RenderingContext,program:WebGLProgram,vertex:string,fragment:string,stopped:()=>boolean){
  const ext=gl.getExtension('KHR_parallel_shader_compile')
  for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind)!
    gl.shaderSource(shader,code)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(ext){
    do{
      await nextFrame()
      if(stopped()||gl.isContextLost())throw new Error()
    }while(!gl.getProgramParameter(program,ext.COMPLETION_STATUS_KHR))
  }
  if(gl.isContextLost()||!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error()
}

export async function drain(gl:WebGL2RenderingContext,stopped:()=>boolean){
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  if(!fence)return
  while(!stopped()&&!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await nextFrame()
  gl.deleteSync(fence)
}

export function textureLoader(){
  const abort=new AbortController()
  const {signal}=abort
  const pending=new Map<number,(bitmap:ImageBitmap|null)=>void>()
  // Retain ownership even if another member of Promise.all rejects.
  const held=new Set<ImageBitmap>()
  let worker:Worker|undefined,id=0
  function terminate(){
    worker?.terminate()
    worker=undefined
    pending.forEach(resolve=>resolve(null))
    pending.clear()
  }
  try{
    if(typeof Worker!=='undefined'&&typeof createImageBitmap==='function'){
      worker=new Worker(new URL('./texture-worker.ts',import.meta.url),{type:'module'})
      worker.onerror=worker.onmessageerror=terminate
      worker.onmessage=({data:{id,bitmap}})=>{
        const resolve=pending.get(id)
        if(!resolve)return bitmap?.close()
        pending.delete(id)
        if(bitmap)held.add(bitmap)
        resolve(bitmap)
      }
    }
  }catch{terminate()}
  async function load(img:HTMLImageElement){
    // Let the element populate the cache before the worker requests the URL.
    if(!img.complete&&!signal.aborted)await new Promise<void>(resolve=>{
      const done=()=>{
        img.removeEventListener('load',done)
        img.removeEventListener('error',done)
        signal.removeEventListener('abort',done)
        resolve()
      }
      img.addEventListener('load',done)
      img.addEventListener('error',done)
      signal.addEventListener('abort',done)
    })
    signal.throwIfAborted()
    if(worker&&img.naturalWidth){
      const bitmap=await new Promise<ImageBitmap|null>(resolve=>{
        // A stalled worker fetch must not strand the swatches.
        const timeout=setTimeout(terminate,15000)
        pending.set(++id,value=>{
          clearTimeout(timeout)
          resolve(value)
        })
        try{worker!.postMessage({id,url:img.currentSrc||img.src})}
        catch{terminate()}
      })
      signal.throwIfAborted()
      if(bitmap)return bitmap
    }
    await img.decode()
    return img
  }
  function close(img:HTMLImageElement|ImageBitmap){
    if('close' in img&&held.delete(img))img.close()
  }
  function stop(){
    abort.abort()
    terminate()
    held.forEach(close)
  }
  return {load,close,stop}
}

export function hangSilk(veil:HTMLElement,ready:()=>void){
  const canvas=veil.querySelector('canvas')!
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'})
  if(!gl){ready();return ()=>{}}
  let disposed=false,frame=0
  const images=textureLoader()
  const program=gl.createProgram()!
  const textures:WebGLTexture[]=[]
  const index=gl.createBuffer()
  const stop=()=>{
    if(disposed)return
    disposed=true
    images.stop()
    observer.disconnect()
    cancelAnimationFrame(frame)
    veil.classList.remove('draped')
    textures.forEach(texture=>gl.deleteTexture(texture))
    gl.deleteBuffer(index)
    gl.useProgram(null)
    gl.deleteProgram(program)
    // The detached canvas is reclaimed by the browser. Forcing context loss
    // here can flush the GPU queue during the first headline stitches.
  }
  const source=document.querySelector<HTMLImageElement>('img.source[src="/emerald-backdrop.webp"]')!
  const braid=new Image()
  braid.src='/braid.webp'
  const stopped=()=>disposed
  const linked=link(gl,program,vertex,fragment,stopped)
  const uniform=(name:string)=>gl.getUniformLocation(program,name)
  const cols=104,rows=44
  const triangles:number[]=[]
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const n=y*(cols+1)+x
    triangles.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
  }
  const label=document.createElement('canvas')
  label.width=512
  label.height=144
  const ctx=label.getContext('2d')!
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 93px Georgia, serif'
  const gilt=ctx.createLinearGradient(0,25,0,115)
  gilt.addColorStop(0,'#cf9b45')
  gilt.addColorStop(.45,'#fff5c8')
  gilt.addColorStop(1,'#eeb864')
  ctx.fillStyle=gilt
  ctx.fillText('LAYN',256,77)
  ctx.font='50px Georgia'
  ctx.fillText('✦',32,75)
  ctx.fillText('✦',480,75)
  let constrained=false
  const observer=new ResizeObserver(()=>{
    if(!disposed)resize()
  })
  function resize(){
    const width=veil.clientWidth,height=veil.clientHeight
    const budget=constrained?(width<760?210000:320000):(width<760?400000:720000)
    const density=Math.min(devicePixelRatio,1.7,Math.sqrt(budget/(width*height)))
    const w=Math.round(width*density),h=Math.round(height*density)
    if(canvas.width!==w)canvas.width=w
    if(canvas.height!==h)canvas.height=h
    gl!.viewport(0,0,canvas.width,canvas.height)
    gl!.uniform1f(uniform('ratio'),width/height)
  }
  function lost(){
    if(disposed)return
    stop()
    ready()
  }
  canvas.addEventListener('webglcontextlost',lost)
  Promise.all([images.load(source),images.load(braid),linked]).then(async ([cloth,lace])=>{
    if(disposed)return
    if(gl.isContextLost())return lost()
    gl.useProgram(program)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW)
    gl.uniform2f(uniform('grid'),cols,rows)
    const time=uniform('t')
    const layers=[cloth,lace,label]
    const started=performance.now()
    layers.forEach((img,i)=>{
      const texture=gl.createTexture()!
      textures.push(texture)
      gl.activeTexture(gl.TEXTURE0+i)
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.uniform1i(uniform(['silk','braid','monogram'][i]),i)
    })
    images.stop()
    // Finish a full-size draw behind the HTML fallback before revealing silk.
    resize()
    gl.uniform1f(time,0)
    gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0)
    await drain(gl,stopped)
    if(disposed)return
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return lost()
    constrained=performance.now()-started>65
    resize()
    observer.observe(veil)
    const animation=veil.getAnimations()[0]
    const paint=()=>{
      if(disposed||gl.isContextLost())return
      const elapsed=Number(animation?.currentTime??0)
      if(elapsed>3230)return
      if(elapsed<1540&&veil.classList.contains('draped')){frame=requestAnimationFrame(paint);return}
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(time,elapsed*.001)
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0)
      veil.classList.add('draped')
      frame=requestAnimationFrame(paint)
    }
    paint()
    ready()
  }).catch(lost)
  return ()=>{
    canvas.removeEventListener('webglcontextlost',lost)
    stop()
  }
}
