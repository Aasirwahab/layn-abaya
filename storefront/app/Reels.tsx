import {useEffect,useRef,useState,type PointerEvent as Touch} from 'react'
import type {BagItem} from './StyleLook'
import './reels.css'

const films=[
  ['Sahara','Ember pleats','Al Marmoom',960],
  ['Maha','Cobalt curve','Design District',790],
  ['Lulwa','Crystal fringe','Downtown Dubai',1250],
  ['Bahr','Seafoam pearls','Jumeirah',940],
  ['Ward','Orchid silk','Al Fahidi',890]
] as const
export const reels=films.map(([name,colour,location,price],i)=>({
  slot:24+i,name,colour,location,price,model:'/reels/'+i+'.webp',film:'/reels/'+i+'.mp4'
}))
type Props={intro:boolean;add:(items:BagItem[])=>void;save:(id:number)=>void;saved:number[];request:{slot:number}|null}
const count=reels.length
const wrap=(i:number)=>(i%count+count)%count

function Player({initial,close,save,saved,add}:Pick<Props,'save'|'saved'|'add'>&{initial:number;close:()=>void}){
  const modal=useRef<HTMLDialogElement>(null)
  const video=useRef<HTMLVideoElement>(null)
  const meter=useRef<HTMLDivElement>(null)
  const [index,setIndex]=useState(initial)
  const [silent,mute]=useState(false)
  const [paused,pause]=useState(false)
  const [held,hold]=useState(false)
  const [failed,fail]=useState(false)
  const start=useRef<{x:number;y:number;at:number;id:number}|null>(null)
  const item=reels[index],kept=saved.includes(item.slot)
  function step(by:number){
    pause(false);hold(false);fail(false)
    start.current=null
    setIndex(i=>wrap(i+by))
  }
  useEffect(()=>{
    modal.current!.showModal()
  },[])
  useEffect(()=>{
    const clip=video.current!
    if(paused||held){clip.pause();return}
    let cancelled=false
    clip.play().catch(async error=>{
      if(cancelled||error.name==='AbortError')return
      if(!clip.muted){
        clip.muted=true;mute(true)
        try{await clip.play();return}catch{}
      }
      if(!cancelled)pause(true)
    })
    return ()=>{cancelled=true}
  },[paused,held,index])
  function release(e:Touch){
    const p=start.current
    if(!p||e.pointerId!==p.id)return
    start.current=null;hold(false)
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    if(dy>65&&dy>Math.abs(dx)){close();return}
    if(Math.abs(dx)>42){step(dx<0?1:-1);return}
    if(e.timeStamp-p.at<280){
      const rect=e.currentTarget.getBoundingClientRect()
      const x=(p.x-rect.left)/rect.width
      if(x<.33||x>.67)step(x<.33?-1:1)
      else pause(v=>!v)
    }
  }
  return <dialog className="film-modal" ref={modal} aria-label="LAYN film player" onCancel={close}
    onClick={e=>{if(e.target===modal.current)close()}}
    onKeyDown={e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
      if(e.key===' '&&e.target===modal.current){e.preventDefault();pause(v=>!v)}
    }}>
    <div className="film-wash" style={{backgroundImage:'url('+item.model+')'}}/>
    {[-1,1].map(d=>{
      const adjacent=reels[wrap(index+d)]
      return <button key={d} className="film-neighbour" aria-label={d<0?'Previous film':'Next film'} onClick={()=>step(d)}>
        <img src={adjacent.model} alt=""/><span>{adjacent.name}</span>
      </button>
    })}
    <div className="film-window">
      <video key={index} poster={item.model} ref={video} playsInline muted={silent}
        onEnded={()=>step(1)} onError={()=>fail(true)}
        onTimeUpdate={e=>{
          const v=e.currentTarget
          if(meter.current)meter.current.style.transform='scaleX('+v.currentTime/(v.duration||9)+')'
        }}>
        <source src={item.film} type="video/mp4"/>
        <source src={item.film.replace('.mp4','.webm')} type="video/webm"/>
      </video>
      <div className="film-touch" onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        start.current={x:e.clientX,y:e.clientY,at:e.timeStamp,id:e.pointerId}
        e.currentTarget.setPointerCapture(e.pointerId);hold(true)
      }} onPointerUp={release} onLostPointerCapture={()=>{start.current=null;hold(false)}} onContextMenu={e=>e.preventDefault()}/>
      <div className="film-top">
        <div className="film-meter">{reels.map((r,i)=><span key={r.slot}><i ref={index===i?meter:null} style={{transform:'scaleX('+(i<index?1:0)+')'}}/></span>)}</div>
        <span>LAYN　/　0{index+1}</span>
        <button aria-label={silent?'Unmute':'Mute'} onClick={()=>mute(v=>!v)}>{silent?'Sound off':'Sound on'}</button>
        <button aria-label={paused?'Play film':'Pause film'} onClick={()=>pause(v=>!v)}>{paused?'▶':'Ⅱ'}</button>
        <button aria-label="Close film" onClick={close}>×</button>
      </div>
      <div className="film-product">
        <div>{item.location}　 /　{item.colour}</div>
        <h3 aria-live="polite">{item.name} Abaya</h3>
        <div className="film-shop">
          <span>AED {item.price.toLocaleString('en-US')}</span>
          <button onClick={()=>{close();add([{slot:item.slot,label:item.name+' Abaya',price:item.price}])}}>Add to bag　＋</button>
          <button aria-label={'Save '+item.name} aria-pressed={kept} onClick={()=>save(item.slot)}>{kept?'♥':'♡'}</button>
        </div>
        <div className="film-help">{failed?'Video unavailable · Tap either side to skip':'Tap sides to skip · Hold to pause · Swipe down to close'}</div>
      </div>
    </div>
  </dialog>
}

function Preview({i,near,playing}:{i:number;near:boolean;playing:boolean}){
  const ref=useRef<HTMLVideoElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const item=reels[i]
  useEffect(()=>{
    const v=ref.current,c=canvas.current
    if(!v||!c||typeof HTMLVideoElement.prototype.requestVideoFrameCallback!=='function')return
    const ctx=c.getContext('2d',{alpha:false})
    if(!ctx)return
    // Keep the decoder visible to Safari and the poster visible until the first draw.
    v.style.opacity='0'
    let frame:number|null=null
    const start=()=>{
      if(frame===null&&!v.paused)frame=v.requestVideoFrameCallback(draw)
    }
    const stop=()=>{
      if(frame!==null)v.cancelVideoFrameCallback(frame)
      frame=null
    }
    const draw=()=>{
      frame=null
      if(v.paused)return
      if(v.videoWidth&&v.videoHeight){
        if(c.width!==v.videoWidth)c.width=v.videoWidth
        if(c.height!==v.videoHeight)c.height=v.videoHeight
        ctx.drawImage(v,0,0)
        if(c.style.visibility!=='visible')c.style.visibility='visible'
      }
      start()
    }
    v.addEventListener('play',start)
    v.addEventListener('pause',stop)
    start()
    return ()=>{
      stop()
      v.removeEventListener('play',start)
      v.removeEventListener('pause',stop)
    }
  },[near])
  useEffect(()=>{
    const v=ref.current
    if(!v)return
    if(playing&&near)v.play().catch(()=>{})
    else v.pause()
  },[playing,near])
  return <>
    <img loading="lazy" src={item.model} alt="" draggable={false}/>
    {near&&<video ref={ref} poster={item.model} muted loop playsInline preload="none">
      <source src={item.film} type="video/mp4"/>
      <source src={item.film.replace('.mp4','.webm')} type="video/webm"/>
    </video>}
    {near&&<canvas ref={canvas} aria-hidden="true" style={{visibility:'hidden'}}/>}
    <span className="reel-meta"><span>Reel 0{i+1}</span><span>0:09</span></span>
    <span className="reel-play">▶</span>
    <span className="reel-caption"><span>{item.location}</span>{item.name}<small>{item.colour}</small></span>
  </>
}

export function Reels({intro,request,...actions}:Props){
  const track=useRef<HTMLDivElement>(null)
  const redraw=useRef(()=>{})
  const pos=useRef(2),goal=useRef<number|null>(null)
  const drag=useRef<{id:number;x:number;pos:number;card:number}|null>(null)
  const [center,setCenter]=useState(2)
  const [watch,setWatch]=useState<number|null>(null)
  const [visible,show]=useState(false)
  const [nearby,setNearby]=useState(false)
  const [stopped,stop]=useState(false)
  const [inTab,setInTab]=useState(true)
  const playing=visible&&!intro&&!stopped&&watch===null&&inTab
  function move(d:number){
    goal.current=Math.round(goal.current??pos.current)+d
    redraw.current()
  }
  useEffect(()=>{
    if(request){
      const i=reels.findIndex(p=>p.slot===request.slot)
      if(i>=0){pos.current=i;goal.current=null;setCenter(i);setWatch(i)}
    }
  },[request])
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>show(entry.intersectionRatio>=.18),{threshold:.18})
    observer.observe(track.current!)
    // Mount previews ahead of playback.
    const approach=new IntersectionObserver(([entry])=>setNearby(entry.isIntersecting),{rootMargin:'75% 0px'})
    approach.observe(track.current!)
    const change=()=>setInTab(!document.hidden)
    document.addEventListener('visibilitychange',change)
    return ()=>{
      approach.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange',change)
    }
  },[])
  useEffect(()=>{
    const row=track.current!
    const cards=Array.from(row.querySelectorAll('button'))
    function layout(position:number,w:number){
      cards.forEach((card,i)=>{
        const raw=i-position
        const d=raw-count*Math.round(raw/count)
        const a=Math.abs(d)
        const x=Math.sign(d)*w*(1.055*a-.043*a*a)
        card.style.transform='translate3d('+x+'px,'+a*w*.054+'px,0) perspective('+(w*4)+'px) rotateY('+(-d*10)+'deg) scale('+(1-a*.068)+')'
        card.style.opacity=String(Math.max(0,Math.min(1,(2.5-a)*4)))
        card.style.zIndex=String(10-Math.round(3*a))
      })
    }
    if(!visible||!inTab||watch!==null){
      // ResizeObserver also delivers the initial size without advancing the strip.
      const resize=new ResizeObserver(()=>layout(pos.current,cards[0].offsetWidth))
      resize.observe(cards[0])
      return ()=>resize.disconnect()
    }
    let w=0,last=performance.now(),frame=0,previous=NaN,active=-1
    function wake(){
      if(!frame)frame=requestAnimationFrame(paint)
    }
    redraw.current=wake
    const resize=new ResizeObserver(()=>{w=cards[0].offsetWidth;previous=NaN;wake()})
    resize.observe(cards[0])
    function paint(now:number){
      frame=0
      const dt=Math.min(.06,(now-last)/1000)
      last=now
      if(!drag.current){
        if(goal.current!==null){
          pos.current+=(goal.current-pos.current)*(1-Math.exp(-dt*9))
          if(Math.abs(goal.current-pos.current)<.003){pos.current=goal.current;goal.current=null}
        }else if(playing)pos.current+=dt*.16
      }
      if(previous!==pos.current&&w){
        previous=pos.current
        const next=wrap(Math.round(previous))
        if(next!==active){active=next;setCenter(next)}
        layout(previous,w)
      }
      if(playing||goal.current!==null)wake()
    }
    wake()
    return ()=>{redraw.current=()=>{};cancelAnimationFrame(frame);resize.disconnect()}
  },[visible,inTab,playing,watch])
  return <div className="reel-room" id="reels" role="region" aria-label="Abaya reels" tabIndex={-1} inert={intro}
    onKeyDown={e=>{
      if(watch===null&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    }}>
    <div className="reel-heading">
      <div><div className="reel-label">LAYN Reels</div><h2>Dubai, <span>in motion.</span></h2></div>
      <div><p>Five abayas, from desert light to the city after dark.<br/>Tap the centre reel to watch and shop.</p>
      <div className="reel-arrows">
        <button aria-label="Previous reel" onClick={()=>move(-1)}>←</button>
        <button aria-label={stopped?'Play previews':'Pause previews'} onClick={()=>{if(!stopped)move(0);stop(v=>!v)}}>{stopped?'▶':'Ⅱ'}</button>
        <button aria-label="Next reel" onClick={()=>move(1)}>→</button>
      </div></div>
    </div>
    <div className="reel-strip" ref={track} onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return
      const card=(e.target as HTMLElement).closest('button')
      drag.current={id:e.pointerId,x:e.clientX,pos:pos.current,card:card?Number(card.dataset.index):-1}
      goal.current=null
      e.currentTarget.setPointerCapture(e.pointerId)
    }} onPointerMove={e=>{
      const p=drag.current
      if(p?.id===e.pointerId){
        pos.current=p.pos+(p.x-e.clientX)/track.current!.children[0].clientWidth
        redraw.current()
      }
    }} onPointerUp={e=>{
      const p=drag.current
      if(!p||p.id!==e.pointerId)return
      drag.current=null
      if(Math.abs(p.x-e.clientX)<7&&p.card>=0){
        if(p.card===center)setWatch(center)
        else goal.current=p.card+count*Math.round((pos.current-p.card)/count)
      }else move(0)
    }} onLostPointerCapture={()=>{if(drag.current){drag.current=null;move(0)}}}>
      {reels.map((r,i)=><button key={r.slot} data-index={i} data-current={center===i}
        aria-label={'Watch '+r.name} onClick={e=>{if(e.detail===0)setWatch(i)}}>
        <Preview i={i} near={(nearby||visible)&&[0,1,count-1].includes(wrap(i-center))} playing={playing}/>
      </button>)}
    </div>
    {watch!==null&&<Player initial={watch} close={()=>setWatch(null)} {...actions}/>}
  </div>
}
