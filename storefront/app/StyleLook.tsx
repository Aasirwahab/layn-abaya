import {useEffect,useRef,useState,type CSSProperties} from 'react'
import './style-look.css'

type Look={slot:number;colour:string;name:string;model:string;preview:string}
export type BagItem={slot:number;label:string;price:number;tile?:number}
const price=(n:number)=>'AED '+n.toLocaleString('en-US')
export function PieceImage({tile,model}:{tile?:number;model:string}){
  if(tile===undefined)return <img src={model} alt=""/>
  return <span className="piece-photo" style={{backgroundPosition:(tile%4)*100/3+'% '+Math.floor(tile/4)*20+'%'}}/>
}
function pieces(look:Look){
  const {slot,colour,name}=look
  const silver=slot===3||slot===7
  const shoe=[0,1,1,2,3,0,1,3][slot]
  const items:BagItem[]=[
    {slot,label:name+' Abaya',price:850},
    {slot,label:colour+' Sheila',price:145,tile:slot},
    {slot,label:silver?'Crystal Star Pin':'Pearl Bloom Pin',price:95,tile:silver?19:18},
    {slot,label:silver?'Silver Petal Cuff':'Gold Petal Cuff',price:195,tile:silver?17:16},
    {slot,label:colour+' Clutch',price:310,tile:8+slot},
    {slot,label:['Black','Gold','Silver','Ivory'][shoe]+' Slingbacks',price:355,tile:20+shoe}
  ]
  return items
}

// Neighbours follow a curved path in depth. Interpolate continuously, including
// the gap between the last and first model. Only the invisible back row wraps.
const stops=[
  [0,1,0,1],[25,.75,-.024,1],[37,.63,-.047,.77],[45,.54,-.077,.44],[49,.48,-.09,0]
]
const wrap=(v:number,n:number)=>((v%n)+n)%n
const distance=(v:number,n:number)=>wrap(v+n/2,n)-n/2
// Positions on the original full-length cutouts, measured from the top.
// Keep the top of the portrait fixed when inspecting the abaya. At 1.55x
// the centre origin would otherwise move the head above the lineup.
const abayaZoom=1.55
const focusPoints=[[.42,.5/abayaZoom,abayaZoom],[.42,.155,2.65],[.46,.161,3.7],[.27,.493,4.1],[.232,.548,3.1],[.42,.919,4.55]]

// Trace the lower edge of each sleeve in portrait coordinates. The grip
// starts underneath the embroidery, even on the scalloped cuffs.
const sleeves=[
  'M229 724 Q276 712 293 727 L316 760',
  'M229 719 Q253 742 279 711 L316 752',
  'M229 716 Q254 744 279 711 L316 753',
  'M229 741 Q283 724 301 739 L316 758',
  'M229 731 Q247 742 279 720 L316 751',
  'M229 732 Q267 718 296 727 L316 758',
  'M229 721 Q257 742 279 713 L316 754',
  'M229 721 Q255 740 279 716 L316 751'
]

// The eight cutouts share a 1024 × 1536 pose. Keep the accessories in that
// coordinate system so the model, her hand and each piece zoom as one.
function WornPieces({model,items}:{model:string;items:BagItem[]}){
  const slot=items[0].slot
  const gripSheet=slot<4?'/grip-1.webp':'/grip-2.webp'
  const silver=items[2].tile===19
  const metal=silver?'#eeeafa':'#f5cf80'
  const leather=['#1b1819','#c4975a','#b7b4b0','#e3d2aa'][items[5].tile!-20]
  function tile(i:number){
    const n=items[i].tile!
    return <image href="/styling.webp" width="1024" height="1536" x={-256*(n%4)} y={-256*Math.floor(n/4)}/>
  }
  return <svg className="worn" viewBox="0 0 1024 1536" aria-hidden="true">
    <defs>
      <clipPath id="below-sleeve">
        <path d={sleeves[slot]+' H355 V970 H68 V762 H229 Z'}/>
      </clipPath>
      <clipPath id="resting-hand">
        <path d="M241 716 H284 Q316 751 315 815 L304 853 H239 Z"/>
      </clipPath>
      <filter id="metal-cutout" filterUnits="userSpaceOnUse" x="0" y="0" width="256" height="256" colorInterpolationFilters="sRGB">
        <feColorMatrix values={'1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  '+(silver?'-8 0 0 0 7.84':'0 0 -8 0 7.84')}/>
      </filter>
      <linearGradient id="shoe-satin">
        <stop stopColor="#150d09" stopOpacity=".87"/><stop offset=".24" stopColor="#1b1006" stopOpacity=".17"/>
        <stop offset=".48" stopColor="#fffdf5" stopOpacity=".08"/><stop offset=".74" stopColor="#190f0b" stopOpacity=".15"/><stop offset="1" stopColor="#160d0c" stopOpacity=".87"/>
      </linearGradient>
      <path id="shoe-front" d="M400 1489 Q429 1496 456 1489 Q461 1494 461 1504 Q449 1515 430 1521 Q412 1517 398 1506Z"/>
      <clipPath id="shoe-mask"><use href="#shoe-front"/></clipPath>
      <path id="scarf-thread" d="M323 247 Q380 269 464 241"/>
    </defs>
    <g fill="none" stroke={metal} opacity=".92">
      <use href="#scarf-thread" strokeWidth="2"/>
      <use href="#scarf-thread" y="-5" strokeWidth="4" strokeDasharray="2 4"/>
    </g>
    <g className="worn-gem">
      <svg x="435" y="201" width="59" height="59" viewBox="0 0 256 256">
        <g filter="url(#metal-cutout)">{tile(2)}</g>
      </svg>
      {!silver&&<circle cx="465" cy="232" r="4.3" fill="#fff7da"/>}
    </g>
    <g clipPath="url(#below-sleeve)">
      {/* Continue the adjacent silk behind the new pose. */}
      <g clipPath="url(#resting-hand)">
        <image href={model} transform="translate(-465 0) scale(2.2 1)" width="1024" height="1536"/>
      </g>
      <g transform="rotate(-6 267 742)" className="worn-bag">
        <svg x="84" y={slot===3?703:694} width="264" height="264" viewBox="0 0 264 264" overflow="hidden">
          <image href={gripSheet} width="528" height="528" x={-264*(slot%2)} y={-264*(Math.floor(slot/2)%2)}/>
        </svg>
      </g>
    </g>
    {/* Only the toe of the slingback is visible below the hem. */}
    <g clipPath="url(#shoe-mask)">
      <use href="#shoe-front" fill={leather}/>
      <svg x="397" y="1489" width="66" height="33" viewBox="56 155 74 39" preserveAspectRatio="none">
        {tile(5)}
      </svg>
      <use href="#shoe-front" fill="url(#shoe-satin)"/>
    </g>
  </svg>
}

export function StyleLook({looks,selected,add,saved,save,intro}:{
  looks:Look[];selected:number;add:(items:BagItem[])=>void;saved:number[];save:(slot:number)=>void;intro:boolean
}){
  const stage=useRef<HTMLDivElement>(null)
  const frame=useRef(0),timer=useRef(0)
  const turn=useRef(selected),destination=useRef(selected)
  const drag=useRef<{start:number;origin:number;size:number}|null>(null)
  const [index,setIndex]=useState(selected)
  const [detail,setDetail]=useState(-1)
  const [moving,setMoving]=useState(false)
  const count=looks.length,look=looks[index],items=pieces(look)
  const total=items.reduce((s,i)=>s+i.price,0)
  const [x,y,z]=focusPoints[detail]||[.42,.5,1]

  function paint(value:number){
    turn.current=value
    const nodes=stage.current?.children
    if(!nodes)return
    for(let i=0;i<count;i++){
      const offset=distance(i-value,count),d=Math.abs(offset)
      const base=Math.min(3,Math.floor(d)),t=d-base
      const mix=(k:number)=>stops[base][k]*(1-t)+stops[base+1][k]*t
      const node=nodes[i] as HTMLElement
      node.style.transform='translate3d('+Math.sign(offset)*mix(0)+'%,'+mix(2)*100+'%,0) scale('+mix(1)+')'
      node.style.opacity=String(mix(3))
      node.style.zIndex=String(100-Math.round(d*20))
      const photo=node.querySelector<HTMLImageElement>('.walk-photo > img')
      if(photo)photo.style.filter=d<=1?'none':'blur('+Math.min(3,(d-1)*2.58).toFixed(2)+'px)'
    }
  }
  useEffect(()=>{
    cancelAnimationFrame(frame.current)
    setMoving(false);setDetail(-1);setIndex(selected)
    destination.current=selected
    paint(selected)
    return ()=>{cancelAnimationFrame(frame.current);clearTimeout(timer.current)}
  },[selected])
  function go(next:number){
    clearTimeout(timer.current)
    cancelAnimationFrame(frame.current)
    setDetail(-1)
    const start=turn.current,end=start+distance(next-start,count)
    destination.current=next
    const duration=Math.min(740,340+Math.abs(end-start)*145)
    const begin=performance.now()
    setMoving(true)
    function draw(now:number){
      const t=Math.min(1,Math.max(0,(now-begin)/duration))
      paint(start+(end-start)*(t*t*(3-2*t)))
      if(t<1)frame.current=requestAnimationFrame(draw)
      else{
        const arrived=wrap(next,count)
        turn.current=destination.current=arrived
        setIndex(arrived);setMoving(false)
      }
    }
    frame.current=requestAnimationFrame(draw)
  }
  function inspect(i:number){
    clearTimeout(timer.current)
    if(!moving)setDetail(i)
  }
  function release(){
    clearTimeout(timer.current)
    timer.current=window.setTimeout(()=>setDetail(-1),135)
  }
  const step=(dir:number)=>go(destination.current+dir)
  return <div id="style-the-look" className="styling" role="region" aria-labelledby="style-heading" tabIndex={-1}
    inert={intro} data-detail={detail>=0} data-turning={moving} data-style={look.slot}
    onKeyDown={e=>{
      if(e.key==='Escape')inspect(-1)
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
    }}>
    <div className="runway">
      <div className="style-heading">
        <div className="moods-kicker">The styling room</div>
        <h2 id="style-heading">Style the <span>Look.</span></h2>
        <p>Hold a piece to see the detail.</p>
      </div>
      <div className="lineup" ref={stage} aria-hidden="true"
        onPointerDown={e=>{
          if(!e.isPrimary||e.button!==0)return
          cancelAnimationFrame(frame.current)
          drag.current={start:e.clientX,origin:turn.current,size:e.currentTarget.clientWidth}
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={e=>{
          const d=drag.current
          if(!d||!e.isPrimary)return
          const delta=d.start-e.clientX
          if(Math.abs(delta)>6){setMoving(true);setDetail(-1);paint(d.origin+delta/(d.size*.32))}
        }}
        onPointerUp={e=>{
          const d=drag.current
          if(!d||!e.isPrimary)return
          drag.current=null
          if(Math.abs(d.start-e.clientX)>6)go(Math.round(d.origin+(d.start-e.clientX)/(d.size*.32)))
          else{
            const pos=(e.clientX-e.currentTarget.getBoundingClientRect().left)/d.size-.5
            const steps=Math.abs(pos)>.41?3:Math.abs(pos)>.31?2:1
            if(Math.abs(pos)>.14)step(Math.sign(pos)*steps)
            else go(destination.current)
          }
        }}
        onPointerCancel={()=>{if(drag.current){drag.current=null;go(Math.round(turn.current))}}}>
        {looks.map(l=><div key={l.slot} className="walker" data-lead={index===l.slot}>
          <div className="walk-inner">
            <div className="walk-photo" style={{'--zoom':z,'--dx':(0.42-x)*100*z+'%','--dy':(.5-y)*100*z+'%'} as CSSProperties}>
                <img src={index===l.slot?l.model:l.preview} alt="" draggable={false} decoding="async" fetchPriority="low"/>
              {index===l.slot&&<WornPieces items={items} model={l.model}/>}
            </div>
          </div>
        </div>)}
      </div>
      <div className="look-nav">
        <button onClick={()=>step(-1)} aria-label="Previous look">‹</button>
        <div aria-live="polite">{look.name} Abaya<small>{look.colour} · {index+1} / {count}</small></div>
        <button onClick={()=>step(1)} aria-label="Next look">›</button>
      </div>
    </div>
    <div className="wardrobe">
      <div className="pieces" key={index}>
        {items.map((piece,i)=><div key={i} className="piece" data-chosen={i===detail} style={{'--i':i} as CSSProperties}>
          <button className="inspect" aria-label={'Inspect '+piece.label} disabled={moving}
            onPointerMove={e=>{if(e.pointerType==='mouse')inspect(i)}}
            onPointerLeave={e=>{if(e.pointerType==='mouse')release()}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);inspect(i)}}
            onPointerUp={e=>{if(e.pointerType!=='mouse'){
              clearTimeout(timer.current)
              timer.current=window.setTimeout(()=>setDetail(-1),1200)
            }}} onPointerCancel={release}
            onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))inspect(i)}} onBlur={release}
            onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')inspect(i)}}
            onKeyUp={e=>{if(e.key==='Enter'||e.key===' ')release()}}>
            <span className="piece-art"><PieceImage tile={piece.tile} model={look.model}/></span>
            <span className="piece-name">{piece.label}<small>{price(piece.price)}</small></span>
          </button>
          <button className="piece-add" disabled={moving} aria-label={'Add '+piece.label} onClick={()=>{inspect(-1);add([piece])}}>+</button>
        </div>)}
      </div>
      <div className="set-actions">
        <div>{price(total)}<small>6 pieces · Sample prices</small></div>
        <button className="whole-look" disabled={moving} onClick={()=>{inspect(-1);add(items)}}>Add full look <span>＋</span></button>
        <button className="keep-look" aria-label={'Save '+look.name+' Abaya'} aria-pressed={saved.includes(index)} onClick={()=>save(index)}>{saved.includes(index)?'♥':'♡'}</button>
      </div>
    </div>
  </div>
}
