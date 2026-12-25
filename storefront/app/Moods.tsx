import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import './moods.css'
import {onPageScroll} from './scroll-motion'

const edits=[
  [5,'Wedding Guest','The garden reception'],
  [1,'Garden Brunch','Among the palms'],
  [3,'After Dark','A lantern-lit walk'],
  [6,'Golden Hour','Sunset in the dunes'],
  [2,'City Lights','Dinner on the terrace'],
  [0,'Quiet Luxury','Under marble arches']
] as const
type Box={x:number;w:number}
type Motion={from:Box;to:Box;animations:Animation[]}
function measure(row:HTMLDivElement){
  return Array.from(row.children,child=>{
    const portal=child as HTMLElement
    const to={x:portal.offsetLeft,w:portal.offsetWidth}
    return {portal,from:to,to,animations:[] as Animation[]}
  })
}
function cancel(motions:Motion[]){
  for(const m of motions)for(const a of m.animations)a.cancel()
}
type Look={name:string;colour:string;cloth:string;model:string;preview:string;sample:string}
const arch='M3 497 V196 Q3 158 24 147 Q18 104 51 95 Q51 52 100 12 Q149 52 149 95 Q182 104 176 147 Q197 158 197 196 V497 Z'

export function Moods({looks,viewLook,ready,intro}:{looks:Look[],viewLook:(index:number)=>void,ready:boolean,intro:boolean}){
  const row=useRef<HTMLDivElement>(null)
  const [active,setActive]=useState(-1)
  const [pinned,setPinned]=useState(-1)
  const motions=useRef<Motion[]>([])
  useLayoutEffect(()=>{
    const reset=()=>{
      cancel(motions.current)
      motions.current=measure(row.current!)
    }
    window.addEventListener('resize',reset)
    return ()=>{
      window.removeEventListener('resize',reset)
      cancel(motions.current)
      motions.current=[]
    }
  },[])
  useLayoutEffect(()=>{
    const previous=motions.current,next=measure(row.current!)
    if(previous.length&&next.every(({to},i)=>to.x===previous[i].to.x&&to.w===previous[i].to.w))return
    motions.current=next
    if(!previous.length)return
    // Effect progress includes easing, so a new hover starts at the displayed box.
    next.forEach((m,i)=>{
      const {from,to,animations}=previous[i]
      const t=animations[0]?.effect?.getComputedTiming().progress??1
      m.from={x:from.x+(to.x-from.x)*t,w:from.w+(to.w-from.w)*t}
    })
    cancel(previous)
    const timing={duration:520,easing:'cubic-bezier(.22,.76,.22,1)'}
    for(const {portal,from,to,animations} of next){
      const dx=from.x-to.x,delta=from.w-to.w
      if(!to.w||!from.w||(!dx&&!delta))continue
      const s=from.w/to.w
      const play=(selector:string,frames:Keyframe[])=>{
        animations.push(portal.querySelector(selector)!.animate(frames,timing))
      }
      play('.arch-window',[{transform:'translateX('+dx+'px) scaleX('+s+')'},{transform:'none'}])
      // Compensate for the centred origin without touching the muse's own zoom.
      play('.muse',Array.from({length:17},(_,i)=>{
        const inv=1/(s+(1-s)*i/16)
        return {scale:inv+' 1',translate:(inv-1)*50+'% 0'}
      }))
      const centre=[{translate:(dx+delta/2)+'px'},{translate:'0px'}]
      play('.edit-name',centre)
      play('.edit-details',centre)
    }
  },[active])
  useEffect(()=>{
    if(intro)return
    let moving=false
    const pending=new Set<Element>()
    function reveal(){
      if(moving)return
      for(const card of pending){
        card.classList.add('arrived')
        observer.unobserve(card)
      }
      pending.clear()
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.intersectionRatio>=.28)pending.add(entry.target)
        else pending.delete(entry.target)
      }
      reveal()
    },{threshold:.28})
    const unwatch=onPageScroll(value=>{moving=value;reveal()})
    for(const card of row.current!.children)observer.observe(card)
    return ()=>{unwatch();observer.disconnect()}
  },[intro])
  return <div className="moods" role="region" id="collections" aria-labelledby="moods-heading" tabIndex={-1} inert={intro}
    onKeyDown={e=>{if(e.key==='Escape'){setActive(-1);setPinned(-1)}}}>
    <svg width="0" height="0" className="arch-defs" aria-hidden="true">
      <defs>
        <clipPath id="portal" clipPathUnits="objectBoundingBox"><path transform="scale(.005 .002)" d={arch}/></clipPath>
        <linearGradient id="brass" x2=".78" y2="1">
          <stop stopColor="#866132"/><stop offset=".28" stopColor="#fff0bf"/><stop offset=".52" stopColor="#b1884a"/><stop offset=".78" stopColor="#ffebba"/><stop offset="1" stopColor="#99743d"/>
        </linearGradient>
      </defs>
    </svg>
    <div className="moods-head">
      <div><div className="moods-kicker">LAYN &nbsp; / &nbsp; Dubai</div>
        <h2 id="moods-heading">Six moods. <span>One abaya edit.</span></h2></div>
      <p>Draw the curtains to discover <br/>your abaya for the occasion.</p>
    </div>
    <div className="portals" ref={row} onPointerLeave={()=>setActive(pinned)}
      onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setActive(-1);setPinned(-1)}}}>
      {edits.map(([slot,title,line],i)=>{
        const look=looks[slot],open=active===i
        const style={'--drape':'url('+look.cloth+')','--shade':look.sample,'--order':i,
          '--place':([.5,50,99.5][i%3])+'% '+(i<3?'.5%':'99.5%')} as CSSProperties
        return <div key={slot} className="portal" style={style} data-open={open}
          onPointerMove={e=>{if(e.pointerType==='mouse'&&active!==i)setActive(i)}}>
          <button type="button" className="portal-trigger" aria-expanded={open} aria-controls={'edit-'+i}
            onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setActive(i)}}
            onClick={()=>{const next=pinned===i?-1:i;setPinned(next);setActive(next)}}>
            <span className="arch-window" aria-hidden="true">
              <span className="arch-view">
                <span className="courtyard"/>
                <img className="muse" alt="" src={look.preview} srcSet={look.preview+' 512w, '+look.model+' 1024w'} sizes="(orientation:portrait) 40vw, min(57svh, 38vw)" decoding="async" fetchPriority="low"/>
                <span className="arch-shadow"/>
                <span className="drape left-panel"/><span className="drape right-panel"/>
              </span>
              <svg className="arch-frame" viewBox="0 0 200 500" preserveAspectRatio="none">
                <path d={arch} stroke="#8e6f3e" strokeWidth="6"/>
                <path d={arch} stroke="url(#brass)" strokeWidth="5"/>
                <path d={arch} stroke="#fff1c8" strokeWidth=".9"/>
              </svg>
            </span>
            <span className="edit-name">{title}</span>
          </button>
          <div className="edit-details" id={'edit-'+i} inert={!open}>
            <span>{line}</span>
            <button type="button" disabled={!ready} aria-label={'View '+look.name+' Abaya in '+look.colour}
              onClick={()=>viewLook(slot)}>View {look.name} <span aria-hidden="true">↗</span></button>
          </div>
        </div>
      })}
    </div>
  </div>
}
