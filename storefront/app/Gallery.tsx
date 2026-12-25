import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {runway,pitch} from './runway'
import './gallery.css'

// Boundaries in the transparent gaps of the 1536 x 1024 editorial sheet.
const looks=[
  {name:'Teal Kaftan',colour:'Henna night',sample:'#004544',center:161,
    copy:'Gold vines frame the neckline and trail down the wide sleeves.',
    cut:'0 0,21% 0,21% 53%,18.5% 70%,18.5% 90%,20.3% 96%,20.3% 100%,0 100%'},
  {name:'Bridal Abaya',colour:'Pearl ivory',sample:'#efd9ba',center:544,
    copy:'A veil of embroidered flowers falls over a pearl-trimmed bodice.',
    cut:'21% 0,49.7% 0,49.7% 78%,49% 82%,48.4% 86%,47.7% 90%,46.5% 96%,46.5% 100%,20.3% 100%,20.3% 96%,18.5% 90%,18.5% 70%,21% 53%'},
  {name:'Ruby Lehenga',colour:'Wedding reception',sample:'#89132b',center:954,
    copy:'A gold-edged dupatta crosses a ruby skirt embroidered with flowers.',
    cut:'49.7% 0,77.45% 0,77.45% 100%,46.5% 100%,46.5% 96%,47.7% 90%,48.4% 86%,49% 82%,49.7% 78%'},
  {name:'Blush Cape Gown',colour:'Evening',sample:'#da988f',center:1368,
    copy:'Silver beading follows the shoulders into a softly draped cape.',
    cut:'77.45% 0,100% 0,100% 100%,77.45% 100%'}
]
export function Gallery({intro}:{intro:boolean}){
  const [detail,setDetail]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  const step=useRef((delta:number)=>{void delta})
  const [index,setIndex]=useState(1)
  const [moving,setMoving]=useState(false)
  const look=looks[index]
  useEffect(()=>{
    if(intro)return
    const surface=canvas.current!
    const abort=new AbortController()
    const {signal}=abort
    let width=0,height=0
    let position=1,target=1,last=0,time=0,frame=0,visible=false
    let drag:{id:number;x:number;start:number;at:number;speed:number;lastX:number}|undefined
    let shown=1,moving=false,origin=1,progress=1
    // Sizing and shader linking can finish in either order.
    const {draw,stop}=runway(surface,looks,drawStill)
    function drawStill(){
      if(width&&height&&!document.hidden)draw(position,time,width,height)
    }
    function goTo(destination:number){
      setDetail(false)
      origin=position
      target=destination
      progress=0
      wake()
    }
    function paint(now:number){
      frame=0
      if(!visible||document.hidden)return
      const dt=Math.min(.05,(now-last)/1000)
      last=now
      time+=dt
      if(!drag&&progress<1){
        progress=Math.min(1,progress+dt/(.42+.36*Math.min(1,Math.abs(target-origin))))
        position=origin+(target-origin)*progress*progress*(3-2*progress)
      }
      const near=Math.round(position)
      const next=(near%looks.length+looks.length)%looks.length
      const busy=!!drag||Math.abs(position-target)>.075||Math.abs(position-near)>.39
      if(busy!==moving){moving=busy;setMoving(busy)}
      if(next!==shown){shown=next;setIndex(next)}
      draw(position,time,width,height)
      frame=requestAnimationFrame(paint)
    }
    function wake(){
      if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(paint)}
    }
    function size([entry]:ResizeObserverEntry[]){
      // Preserve fractional CSS positions and the original integer pixel budget.
      width=entry.contentRect.width
      height=entry.contentRect.height
      const cw=surface.clientWidth,ch=surface.clientHeight
      const dpr=Math.min(devicePixelRatio,1.5,1600/cw)
      const w=Math.round(cw*dpr),h=Math.round(ch*dpr)
      if(surface.width!==w)surface.width=w
      if(surface.height!==h)surface.height=h
      drawStill()
    }
    const resize=new ResizeObserver(size)
    resize.observe(surface)
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.12
      if(visible&&!document.hidden){
        draw(position,time,width,height)
        wake()
      }
    },{threshold:.12})
    observer.observe(surface)
    document.addEventListener('visibilitychange',wake,{signal})
    step.current=delta=>goTo(target+delta)
    const stride=()=>pitch(width,height)
    surface.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return
      setDetail(false)
      surface.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,start:position,at:e.timeStamp,lastX:e.clientX,speed:0}
    },{signal})
    surface.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return
      const elapsed=Math.max(8,e.timeStamp-drag.at)
      drag.speed=.45*drag.speed+.55*(drag.lastX-e.clientX)/elapsed
      drag.lastX=e.clientX
      drag.at=e.timeStamp
      position=drag.start+(drag.x-e.clientX)/stride()
    },{signal})
    surface.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return
      const offset=e.clientX-surface.getBoundingClientRect().left-width/2
      const glide=e.timeStamp-drag.at<90?Math.max(-.7,Math.min(.7,drag.speed*100/stride())):0
      goTo(Math.round(position+(Math.abs(e.clientX-drag.x)<5?offset/stride():glide)))
      drag=undefined
    },{signal})
    surface.addEventListener('lostpointercapture',e=>{
      if(drag?.id===e.pointerId){goTo(Math.round(position));drag=undefined}
    },{signal})
    return ()=>{
      abort.abort()
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      stop()
    }
  },[intro])
  return <div className="gallery" id="gallery" role="region" aria-label="Bridal and occasionwear preview" aria-roledescription="carousel" tabIndex={0} inert={intro}
    onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step.current(e.key==='ArrowRight'?1:-1)}}}>
    <div className="occasion-stage" aria-hidden="true">
      <img className="palace" src="/runway-dusk.webp" alt="" loading="lazy"/>
      {looks.map(item=><div className="runway-model" key={item.name} data-detail={detail&&look===item}
        style={{'--offset':50-225*item.center/1536+'%','--axis':item.center/1536*100+'%','--cut':'polygon('+item.cut+')'} as CSSProperties}>
        <img src="/occasion-edit.webp" alt="" loading="lazy"/>
        <span className="reflection"><img src="/occasion-edit.webp" alt="" loading="lazy" decoding="async"/></span>
      </div>)}
      <canvas ref={canvas}/>
    </div>
    <div className="gallery-title"><div>Bridal &amp; occasionwear　 /　Preview</div><h2>Elegance<br/><em>in motion.</em></h2></div>
    <div className="gallery-nav">
      <button aria-label="Previous design" onClick={()=>step.current(-1)}>‹</button>
      <span>{index+1} of {looks.length}</span>
      <button aria-label="Next design" onClick={()=>step.current(1)}>›</button>
    </div>
    <div className="gallery-info" data-moving={moving}>
      <div>{look.colour}</div>
      <h3 aria-live="polite">{look.name}</h3>
      <p>{look.copy}</p>
      <div className="gallery-buy">
        <button className="pill" disabled={moving} aria-pressed={detail} onClick={()=>setDetail(!detail)}>{detail?'Full look　−':'View details　＋'}</button>
      </div>
    </div>
  </div>
}
