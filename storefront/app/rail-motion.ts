// One moving support per hanger. The top link carries the wooden hanger,
// and a constrained chain below it carries the fabric's weight.
type Point={x:number;y:number;px:number;py:number}
const count=9
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v))
function chain(){
  return {x:0,v:0,front:0,links:Array.from({length:count+1},():Point=>({x:0,y:0,px:0,py:0}))}
}
type Hanger=ReturnType<typeof chain>

function integrate(h:Hanger,target:number,top:number,length:number){
  const nodes=h.links
  h.v=(h.v+(target-h.x)*.067)*.72
  h.x+=h.v
  nodes[0].x=h.x
  nodes[0].y=top
  const segment=length/count
  for(let i=1;i<=count;i++){
    const p=nodes[i]
    const dx=(p.x-p.px)*.956,dy=(p.y-p.py)*.956
    p.px=p.x;p.py=p.y
    p.x+=dx
    p.y+=dy+segment*.095
  }
  // Pull neighbouring links back to their rest length, keeping the hook fixed.
  for(let k=0;k<12;k++){
    for(let i=1;i<=count;i++){
      const a=nodes[i-1],b=nodes[i]
      const dx=b.x-a.x,dy=b.y-a.y
      const correction=(1-segment/(Math.hypot(dx,dy)||1))*(i===1?1:.5)
      b.x-=dx*correction;b.y-=dy*correction
      if(i>1){a.x+=dx*correction;a.y+=dy*correction}
    }
  }
  // Keep the cloth from stretching under gravity.
  for(let i=1;i<=count;i++){
    const a=nodes[i-1],b=nodes[i]
    b.x=a.x+clamp(b.x-a.x,-segment*.54,segment*.54)
    b.y=a.y+Math.sqrt(segment**2-(b.x-a.x)**2)
  }
}

// A canvas decodes an <img> synchronously on its first draw, which stalls the
// page for all eight at once. Decode off the main thread and keep the results.
const bitmaps=new Map<string,Promise<ImageBitmap>>()
function bitmap(img:HTMLImageElement){
  let picture=bitmaps.get(img.src)
  if(!picture){
    picture=fetch(img.src).then(r=>r.ok?r.blob():Promise.reject()).then(blob=>createImageBitmap(blob))
    picture.catch(()=>bitmaps.delete(img.src))
    bitmaps.set(img.src,picture)
  }
  return picture
}

function render(c:CanvasRenderingContext2D,img:ImageBitmap|null,h:Hanger,width:number,dpr:number){
  if(!img)return
  const p=h.links
  // Sample a quadratic spline through the joints, keeping both ends pinned.
  const samples=count*4
  const row=img.height/samples
  let x=p[0].x,y=p[0].y
  for(let i=1;i<=samples;i++){
    const k=Math.round(i/4)
    const t=i/4-k+.5
    const a=p[Math.max(0,k-1)],b=p[k],d=p[Math.min(count,k+1)]
    const u=k===count?count-i/4:(1-t)**2/2
    const v=k===0?i/4:t*t/2
    const nx=b.x+(a.x-b.x)*u+(d.x-b.x)*v
    const ny=b.y+(a.y-b.y)*u+(d.y-b.y)*v
    c.setTransform(width*dpr,0,(nx-x)*dpr,(ny-y)*dpr,(x-width/2)*dpr,y*dpr)
    const overlap=.65/(ny-y)
    c.drawImage(img,0,(i-1)*row,img.width,row*(1+overlap),0,0,1,1+overlap)
    x=nx;y=ny
  }
}

export function mountRail(root:HTMLDivElement,select:(index:number)=>void){
  const canvas=root.querySelector('canvas')!
  const ctx=canvas.getContext('2d')!
  const shade=ctx.createRadialGradient(0,0,0,0,0,1)
  shade.addColorStop(0,'#39230848')
  shade.addColorStop(1,'#39190900')
  const buttons=Array.from(root.querySelectorAll<HTMLButtonElement>('button'))
  const images:(ImageBitmap|null)[]=buttons.map(()=>null)
  const hangers=buttons.map(chain)
  const n=hangers.length
  const abort=new AbortController()
  const {signal}=abort
  let w=0,height=0,dpr=1,step=0,offset=0,limit=0,shift=0,focused=-1
  let visible=false,frame=0,last=0,until=0,carry=0
  let pointer:{id:number;x:number;start:number;slot:number}|null=null
  function base(i:number){return w/2+(i-(n-1)/2)*step+offset}
  const railY=(x:number)=>height*(.052+.123*x/w)
  const size=(x:number)=>height*(.766-.175*clamp(x/w,0,1))
  function focus(i:number,scroll=false){
    if(i!==focused){
      if(focused>=0)buttons[focused].removeAttribute('data-brushed')
      focused=i
      if(i>=0)buttons[i].setAttribute('data-brushed','')
    }
    if(scroll&&i>=0)shift=clamp(((n-1)/2-i)*step,-limit,limit)
    wake()
  }
  function resize(){
    w=root.clientWidth;height=root.clientHeight
    if(!w||!height)return
    dpr=Math.min(devicePixelRatio,2,2200/w)
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(height*dpr)
    root.style.setProperty('--slope',Math.atan(.117*height/w)+'rad')
    step=Math.min(height*.44,Math.max(height*.226,(w-height*.36)/Math.max(1,n-1)))
    limit=Math.max(0,((n-1)*step+height*.35-w)/2)
    offset=shift=limit
    hangers.forEach((h,i)=>{
      h.x=base(i);h.v=0
      h.links.forEach((p,k)=>{
        p.x=p.px=h.x+Math.sin(i*1.6+1)*height*.076*k/count
        p.y=p.py=railY(h.x)+size(h.x)*k/count
      })
    })
    wake()
  }
  function paint(now:number){
    frame=0
    if(!visible||!w||!height)return
    carry+=Math.min(50,now-last)
    last=now
    while(carry>=1000/60){
      carry-=1000/60
      offset+=(shift-offset)*.23
      hangers.forEach((h,i)=>{
        const side=focused<0?0:Math.sign(i-focused)
        const room=focused<0?0:Math.min(height*.112,step*.46)
        const push=side*room*Math.max(0,1-(Math.abs(i-focused)-1)*.28)
        const target=base(i)+push*clamp(Math.min(base(i),w-base(i))/(height*.34),0,1)
        h.front+=((i===focused?1:0)-h.front)*.19
        integrate(h,target,railY(h.x),size(h.x))
      })
    }
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,w,height)
    const draw=(h:Hanger,i:number)=>{
      const len=size(h.x)
      const width=len*(.425+.085*h.front)
      const hem=h.links[count]
      const btn=buttons[i]
      btn.style.transform='translate3d('+(h.x-width*.43)+'px,'+railY(h.x)+'px,0)'
      const bw=Math.round(width*.86*2)/2+'px',bh=Math.round(len*2)/2+'px'
      const z=String(i===focused?n+1:n-i)
      if(btn.style.width!==bw)btn.style.width=bw
      if(btn.style.height!==bh)btn.style.height=bh
      if(btn.style.zIndex!==z)btn.style.zIndex=z
      if(h.x<-width||h.x>w+width)return
      ctx.save()
      ctx.translate(hem.x,hem.y+height*.036)
      ctx.scale(width*.55,height*.023)
      ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2)
      render(ctx,images[i],h,width,dpr)
      ctx.restore()
    }
    for(let i=n-1;i>=0;i--)if(i!==focused)draw(hangers[i],i)
    if(focused>=0)draw(hangers[focused],focused)
    if(now<until)frame=requestAnimationFrame(paint)
  }
  function wake(){
    until=performance.now()+2400
    if(visible&&!frame){last=performance.now();frame=requestAnimationFrame(paint)}
  }
  const locate=(x:number)=>clamp(Math.round((x-root.getBoundingClientRect().left-w/2-offset)/step+(n-1)/2),0,n-1)
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(visible)wake()
  },{rootMargin:'15% 0px',threshold:0})
  observer.observe(root)
  const resizeObserver=new ResizeObserver(resize)
  resizeObserver.observe(root)
  // Start a screen early so the garments are ready as the rail scrolls in.
  const approach=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    approach.disconnect()
    buttons.forEach((b,i)=>bitmap(b.querySelector('img')!).then(picture=>{
      if(signal.aborted)return
      images[i]=picture
      wake()
    },()=>{}))
  },{rootMargin:'100% 0px'})
  approach.observe(root)
  buttons.forEach((b,i)=>{
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))focus(i,true)},{signal})
    b.addEventListener('blur',()=>{if(!pointer)focus(-1)},{signal})
    b.addEventListener('click',e=>{if(e.detail===0)select(i)},{signal})
  })
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    const slot=buttons.findIndex(b=>b.contains(e.target as Node))
    pointer={id:e.pointerId,x:e.clientX,start:offset,slot}
    root.setPointerCapture(e.pointerId)
    focus(slot)
  },{signal})
  root.addEventListener('pointermove',e=>{
    if(pointer?.id===e.pointerId){
      shift=clamp(pointer.start+e.clientX-pointer.x,-limit,limit)
      focus(locate(e.clientX))
    }else if(e.pointerType==='mouse'){
      const i=buttons.findIndex(b=>b.contains(e.target as Node))
      focus(i<0?locate(e.clientX):i)
    }
  },{signal})
  root.addEventListener('pointerleave',()=>{if(!pointer)focus(-1)},{signal})
  root.addEventListener('lostpointercapture',()=>{if(pointer){pointer=null;focus(-1)}},{signal})
  root.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer?.id)return
    const {slot,x}=pointer
    pointer=null
    if(slot>=0&&Math.abs(e.clientX-x)<8){focus(slot);select(slot)}
    else focus(-1)
  },{signal})
  resize()
  return {
    step(dir:number){
      const next=focused<0?(dir>0?0:n-1):(focused+dir+n)%n
      focus(next,true)
    },
    stop(){abort.abort();approach.disconnect();observer.disconnect();resizeObserver.disconnect();cancelAnimationFrame(frame)}
  }
}
