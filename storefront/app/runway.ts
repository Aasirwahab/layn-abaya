import {link} from './OpeningSilk'

type Portrait={sample:string}

const {abs,sin,cos,min,max,PI}=Math
const portrait=(w:number,h:number)=>w/h<=1.3
export function pitch(w:number,h:number){
  return portrait(w,h)?min(w*.405,h*.36):w*.28
}

// Each cross-section of chiffon follows the preceding one with a delay.
// Draw the translucent pleats from hem to hem, with a bright silk selvedge.
function chiffon(c:CanvasRenderingContext2D,w:number,h:number,t:number,pos:number,colour:string){
  const sweep=sin(PI*pos)**2
  const mobile=portrait(w,h)
  const wave=pos*PI*2
  const strips=72
  c.clearRect(0,0,w,h)
  let edge=new Float32Array(101),next=new Float32Array(101)
  const silk=c.createLinearGradient(0,0,w,0)
  silk.addColorStop(0,'#f1be74')
  silk.addColorStop(.26,colour)
  silk.addColorStop(.53,'#ffe6ba')
  silk.addColorStop(.78,colour)
  silk.addColorStop(1,'#f4c785')
  c.lineWidth=max(1,w/1500)
  for(let j=0;j<=strips;j++){
    const v=j/strips
    const p=t*1.15+v*1.8
    const seam=j===0||j===strips||j===3||j===strips-3
    c.beginPath()
    for(let i=0;i<=100;i++){
      const x=i/100
      const bend=cos(x*6.28)*.093
      const lift=sweep*(.30+.14*cos(4*x+wave+v))
      const base=(mobile?.83:.98)-bend-lift
      const fold=sin(9*x+p+wave)*.042+sin(16*x-p*.7+v)*.017
      const y=h*(base+fold+(v-.5)*(.17+.13*sweep)+.012*sin(24*v+7*x+t))
      c.lineTo(x*w,y)
      next[i]=y
    }
    if(seam){
      c.strokeStyle='#ffe199'
      c.globalAlpha=j===0||j===strips?.82:.45
      c.stroke()
    }
    if(j){
      for(let i=100;i>=0;i--)c.lineTo(i*w/100,edge[i])
      c.fillStyle=silk
      c.globalAlpha=.25+.19*cos(24*v+t)+.09*sweep
      c.fill()
      c.globalAlpha=.07
      c.strokeStyle='#fff4c9'
      c.stroke()
    }
    const swap=edge
    edge=next
    next=swap
  }
  c.globalAlpha=1
}

const vertex=`#version 300 es
precision highp float;
uniform vec2 size;
uniform float t,pos;
out float offset;
flat out float alpha;
flat out int part;
float wave,sweep;
vec2 pointAt(int i,float v){
  float x=float(i)/100.;
  float p=t*1.15+v*1.8;
  float bend=cos(x*6.28)*.093;
  float lift=sweep*(.30+.14*cos(4.*x+wave+v));
  float base=(size.x/size.y<=1.3?.83:.98)-bend-lift;
  float fold=sin(9.*x+p+wave)*.042+sin(16.*x-p*.7+v)*.017;
  float y=size.y*(base+fold+(v-.5)*(.17+.13*sweep)+.012*sin(24.*v+7.*x+t));
  return vec2(x*size.x,y);
}
void main(){
  // Repeat both ends to join four independent triangle strips per row.
  part=gl_VertexID/204;
  int n=clamp(gl_VertexID%204-1,0,201);
  int i=n/2,j=gl_InstanceID;
  bool outerHem=j==0||j==72;
  offset=0.;
  alpha=0.;
  gl_Position=vec4(0.,0.,0.,1.);
  if(part==0 ? !(outerHem||j==3||j==69) : j==0)return;
  wave=pos*3.14159265359*2.;
  sweep=sin(pos*3.14159265359);
  sweep*=sweep;
  float v=float(j)/72.;
  vec2 pixel;
  if(part==1){
    pixel=pointAt(i,float(j-n%2)/72.);
    alpha=.25+.19*cos(24.*v+t)+.09*sweep;
  }else{
    if(part==3)v=float(j-1)/72.;
    pixel=pointAt(i,v);
    // Shared pixel-space miters keep the two triangles at a join disjoint.
    vec2 a=pixel-pointAt(max(0,i-1),v);
    vec2 b=pointAt(min(100,i+1),v)-pixel;
    a=normalize(i==0?b:a);
    b=i==100?a:normalize(b);
    vec2 tangent=(a+b)/(1.+dot(a,b));
    offset=(float(n%2)-.5)*(max(1.,size.x/1500.)+1.);
    pixel+=offset*vec2(-tangent.y,tangent.x);
    alpha=part==0?(outerHem?.82:.45):.07;
  }
  gl_Position=vec4(pixel/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 size;
uniform vec3 colour;
in float offset;
flat in float alpha;
flat in int part;
out vec4 result;
void main(){
  vec3 rgb;
  float opacity=alpha;
  if(part==1){
    float x=gl_FragCoord.x/size.x;
    vec3 gold=vec3(255.,230.,186.);
    if(x<.26)rgb=mix(vec3(241.,190.,116.),colour,x/.26);
    else if(x<.53)rgb=mix(colour,gold,(x-.26)/.27);
    else if(x<.78)rgb=mix(gold,colour,(x-.53)/.25);
    else rgb=mix(colour,vec3(244.,199.,133.),(x-.78)/.22);
  }else{
    rgb=part==0?vec3(255.,225.,153.):vec3(255.,244.,201.);
    opacity*=clamp(.5*(max(1.,size.x/1500.)+1.)-abs(offset),0.,1.);
  }
  result=vec4(rgb*(opacity/255.),opacity);
}`

function ribbon(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext,onReady?:()=>void){
  let program:WebGLProgram|null=null
  let paint:((w:number,h:number,t:number,pos:number,rgb:number[])=>void)|undefined
  function release(){
    paint=undefined
    if(program&&!gl.isContextLost()){
      gl.useProgram(null)
      gl.deleteProgram(program)
    }
    program=null
  }
  function lost(event:Event){
    event.preventDefault()
    release()
  }
  async function restore(){
    const current=program=gl.createProgram()
    if(!current)return
    try{
      await link(gl,current,vertex,fragment,()=>program!==current)
    }catch{
      if(program===current)release()
      return
    }
    if(program!==current||gl.isContextLost())return
    gl.useProgram(current)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0,0,0,0)
    const uniform=(key:string)=>gl.getUniformLocation(current,key)
    const size=uniform('size'),time=uniform('t'),position=uniform('pos'),colour=uniform('colour')
    let width=0,height=0
    paint=(w,h,t,pos,rgb)=>{
      if(w!==width||h!==height){
        width=w
        height=h
        gl.viewport(0,0,w,h)
        gl.uniform2f(size,w,h)
      }
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(time,t)
      gl.uniform1f(position,pos)
      gl.uniform3fv(colour,rgb)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4*204,73)
    }
    onReady?.()
  }
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',restore)
  void restore()
  return {
    get paint(){return paint},
    stop(){
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',restore)
      release()
    }
  }
}

export function runway(canvas:HTMLCanvasElement,looks:Portrait[],onReady?:()=>void){
  const models=Array.from(canvas.parentElement!.querySelectorAll<HTMLElement>('.runway-model'))
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false,stencil:false})
  const silk=gl?ribbon(canvas,gl,onReady):null
  const c=gl?null:canvas.getContext('2d')
  let previous=NaN,lastWidth=0,lastHeight=0,lastTime=-1
  let cssWidth=0,cssHeight=0
  function draw(position:number,time:number,width:number,heightPx:number){
    const w=canvas.width,h=canvas.height
    if(!w||!h||!width||!heightPx)return
    // The backing width can stay capped while the stage keeps growing.
    const resized=w!==lastWidth||h!==lastHeight||width!==cssWidth||heightPx!==cssHeight
    const changed=previous!==position||resized
    if(changed){
      const mobile=portrait(w,h)
      const height=mobile?min(.57,w/h*1.12):min(.79,w/h*.47)
      const foot=mobile?.747:.91
      const n=models.length
      for(const [i,model] of models.entries()){
        const d=i-position-n*Math.round((i-position)/n)
        const distance=abs(d)
        const style=model.style
        if(resized)style.height=height*100+'%'
        const visibility=distance>=1.85?'hidden':'visible'
        if(style.visibility!==visibility)style.visibility=visibility
        if(distance>=1.85)continue
        const depth=1/(1+.72*d*d)
        const shift=pitch(w,h)*d/w
        const y=foot-(1-depth)*(mobile?.215:.39)
        const center=.5+shift
        const z=String(Math.round(depth*100))
        if(style.zIndex!==z)style.zIndex=z
        style.opacity=String(min(1,(1.85-distance)*1.55))
        style.transform='translate3d(calc('+center*width+'px - 50%),'+(y-height)*heightPx+'px,0) scale('+depth+')'
        style.filter='brightness('+(.52+.51*depth)+')'
      }
      previous=position
      lastWidth=w
      lastHeight=h
      cssWidth=width
      cssHeight=heightPx
    }
    if(!silk?.paint&&(!c||(!changed&&time-lastTime<1/30)))return
    lastTime=time
    const start=Math.floor(position)
    const index=(start%looks.length+looks.length)%looks.length
    const from=looks[index].sample,to=looks[(index+1)%looks.length].sample
    const rgb=[1,3,5].map(k=>{
      const a=parseInt(from.slice(k,k+2),16),b=parseInt(to.slice(k,k+2),16)
      return Math.round(a+(b-a)*(position-start))
    })
    if(c)chiffon(c,w,h,time,position,'rgb('+rgb.join(',')+')')
    else silk?.paint?.(w,h,time,position,rgb)
  }
  return {draw,stop:()=>silk?.stop()}
}
