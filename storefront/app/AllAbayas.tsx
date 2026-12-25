import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {BagItem} from './StyleLook'
import './all-abayas.css'

const designs=[
  ['Dalia','Onyx','Evening','Gold fan embroidery','#b78046','#302223',980],
  ['Rima','Sage','Floral','Layered organza petals','#91bfb2','#214b40',780],
  ['Lina','Rose','Pearls','Pearl butterfly sleeves','#d8ac98','#822f49',890],
  ['Inaya','Cobalt','Evening','Silver flower cuffs','#88acdf','#173565',960],
  ['Dana','Cocoa','Everyday','Contrast piping','#d6b389','#573426',720],
  ['Jana','Lilac','Pearls','Beaded bell sleeves','#bca4d7','#59396a',840],
  ['Reem','Garnet','Evening','Copper arabesques','#dd957b','#6c142d',1090],
  ['Mira','Sand','Everyday','Embroidered palms','#a7bbb0','#695039',690]
] as const
export const edit=designs.map(([name,colour,category,detail,bg,ink,price],i)=>({
  name,colour,category,detail,bg,ink,price,slot:i+8,model:'/edit-'+i+'.webp'
}))
const order=[1,0,2,3,7,6,5,4].map(i=>edit[i])
const all={category:'All',colour:'',sort:''}
type Product=typeof edit[number]
type Props={intro:boolean;save:(id:number)=>void;saved:number[];add:(items:BagItem[])=>void;request:{slot:number}|null}

export function AllAbayas({intro,save,saved,add,request}:Props){
  const [filters,setFilters]=useState(all)
  const [list,setList]=useState(order)
  const [active,setActive]=useState(1)
  const [leaving,setLeaving]=useState(false)
  const track=useRef<HTMLDivElement>(null)
  const timer=useRef<ReturnType<typeof setTimeout>>(undefined)
  const motion=useRef({pos:1,goal:1,step:0,frame:0})
  const drag=useRef<{id:number;x:number;start:number;last:number;at:number;v:number}|null>(null)
  const n=list.length

  function layout(){
    const m=motion.current
    const cards=track.current!.children
    if(!cards.length)return
    const angle=.158
    const radius=m.step/angle
    const current=Math.round(m.pos)
    setActive((current%n+n)%n)
    for(let i=0;i<n;i++){
      const card=cards[i] as HTMLElement
      const raw=i-m.pos
      const distance=n===2?raw:raw-n*Math.round(raw/n)
      const theta=distance*angle
      const edge=Math.abs(distance)
      const opacity=n<=1?1:Math.min(1,Math.max(0,(n/2-edge)*4))
      card.style.opacity=String(n===2?1:opacity)
      card.style.pointerEvents=opacity<.2&&n>2?'none':''
      card.style.transform='translateX(-50%) translate3d('+radius*Math.sin(theta)+'px,'+radius*(1-Math.cos(theta))+'px,0) rotate('+theta+'rad)'
    }
  }
  function settle(goal:number){
    if(n===2)goal=(goal%2+2)%2
    const m=motion.current
    cancelAnimationFrame(m.frame)
    const from=m.pos
    m.goal=goal
    const start=performance.now()
    const duration=380+Math.min(300,Math.abs(goal-from)*170)
    function tick(now:number){
      const t=Math.min(1,Math.max(0,(now-start)/duration))
      m.pos=from+(goal-from)*(1-(1-t)**3)
      layout()
      if(t<1)m.frame=requestAnimationFrame(tick)
    }
    m.frame=requestAnimationFrame(tick)
  }
  function change(next:typeof all,slot?:number){
    setFilters(next)
    setLeaving(true)
    clearTimeout(timer.current)
    timer.current=setTimeout(()=>{
      const results=order.filter(p=>(next.category==='All'||p.category===next.category)&&(!next.colour||p.colour===next.colour))
      if(next.sort)results.sort((a,b)=>next.sort==='low'?a.price-b.price:b.price-a.price)
      const start=slot===undefined?0:Math.max(0,results.findIndex(p=>p.slot===slot))
      cancelAnimationFrame(motion.current.frame)
      motion.current.pos=motion.current.goal=start
      setActive(start)
      setList(results)
      setLeaving(false)
    },260)
  }
  useEffect(()=>{
    if(request)change(all,request.slot)
  },[request])
  useEffect(()=>{
    const card=track.current!.children[0] as HTMLElement
    const measure=()=>{motion.current.step=card.offsetWidth*1.14;layout()}
    const resize=new ResizeObserver(measure)
    resize.observe(card)
    measure()
    return ()=>{resize.disconnect();cancelAnimationFrame(motion.current.frame);drag.current=null}
  },[list])
  useEffect(()=>()=>clearTimeout(timer.current),[])
  useEffect(()=>{
    const node=track.current!
    // Keep layout and keyboard navigation intact but avoid rasterizing the
    // whole curved row while the visitor is still above the runway.
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      node.removeAttribute('data-pending')
      observer.disconnect()
    },{rootMargin:'120% 0px'})
    node.setAttribute('data-pending','')
    observer.observe(node)
    return ()=>{observer.disconnect();node.removeAttribute('data-pending')}
  },[])
  const move=(d:number)=>{if(n>1&&!leaving)settle(motion.current.goal+d)}
  function buy(p:Product){add([{slot:p.slot,label:p.name+' Abaya',price:p.price}])}
  return <div id="all-abayas" className="arc" inert={intro} role="region" aria-label="All Abayas" tabIndex={-1}
    onKeyDown={e=>{
      if(e.target instanceof HTMLSelectElement)return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    }}>
    <div className="arc-heading">
      <div><div className="arc-kicker">All Abayas</div><h2>Find your <span>signature abaya.</span></h2></div>
      <div className="arc-arrows">
        <button aria-label="Previous abaya" disabled={n<2} onClick={()=>move(-1)}>←</button>
        <button aria-label="Next abaya" disabled={n<2} onClick={()=>move(1)}>→</button>
      </div>
    </div>
    <div className="arc-tools">
      <div className="arc-tabs">{['All','Everyday','Evening','Floral','Pearls'].map(category=>
        <button key={category} aria-pressed={category===filters.category&&!filters.colour}
          onClick={()=>change({...filters,category,colour:''})}>{category}</button>)}</div>
      <div className="arc-select">
        <select aria-label="Colour" value={filters.colour} onChange={e=>change({...filters,colour:e.target.value,category:'All'})}>
          <option value="">Colour</option>{order.map(p=><option key={p.slot}>{p.colour}</option>)}
        </select>
        <select aria-label="Price" value={filters.sort} onChange={e=>change({...filters,sort:e.target.value})}>
          <option value="">Price</option><option value="low">Low first</option><option value="high">High first</option>
        </select>
      </div>
    </div>
    <div className="arc-space"><div className="arc-track" ref={track} data-out={leaving}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0||n<2||leaving||(e.target as Element).closest('button'))return
        cancelAnimationFrame(motion.current.frame)
        drag.current={id:e.pointerId,x:e.clientX,last:e.clientX,start:motion.current.pos,at:e.timeStamp,v:0}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const d=drag.current
        if(!d||d.id!==e.pointerId)return
        d.v=.5*d.v+.5*(d.last-e.clientX)/Math.max(10,e.timeStamp-d.at)
        d.last=e.clientX;d.at=e.timeStamp
        const position=d.start+(d.x-e.clientX)/motion.current.step
        motion.current.pos=n===2?Math.max(-.12,Math.min(1.12,position)):position
        layout()
      }}
      onPointerUp={e=>{
        const d=drag.current
        if(!d||d.id!==e.pointerId)return
        drag.current=null
        const m=motion.current
        const fling=e.timeStamp-d.at<90?Math.min(1,Math.max(-1,d.v*140/m.step)):0
        const tap=(e.clientX-e.currentTarget.getBoundingClientRect().left-e.currentTarget.clientWidth/2)/m.step
        settle(Math.round(m.pos+(Math.abs(e.clientX-d.x)<5?tap:fling)))
      }}
      onLostPointerCapture={()=>{if(drag.current){drag.current=null;settle(Math.round(motion.current.pos))}}}>
      {list.map((p,i)=><div className="arc-card" key={p.slot} data-front={active===i}
        style={{'--dye':p.bg,'--hem':p.ink} as CSSProperties}>
        <div className="arc-face">
          <img draggable={false} loading="lazy" decoding="async" alt={p.colour+' abaya with '+p.detail.toLowerCase()} src={p.model}/>
          <button className="arc-save" aria-label={'Save '+p.name} aria-pressed={saved.includes(p.slot)}
            tabIndex={active===i?0:-1} onClick={()=>save(p.slot)}>{saved.includes(p.slot)?'♥':'♡'}</button>
          <div className="arc-foot"><div>{p.name} Abaya<small>AED {p.price.toLocaleString('en-US')}</small></div>
            <button aria-label={'Add '+p.name+' to bag'} tabIndex={active===i?0:-1} onClick={()=>buy(p)}>＋</button>
          </div>
        </div>
      </div>)}
    </div></div>
    <div className="arc-status" aria-live="polite">{active+1} / {n}　 ·　{list[active]?.colour}　 ·　Sample prices</div>
  </div>
}
