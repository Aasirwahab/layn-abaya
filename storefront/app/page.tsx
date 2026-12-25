'use client'
import {memo,useDeferredValue,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {preload} from 'react-dom'
import {Brand} from './Brand'
import {Opening,stitchDuration} from './Opening'
import {Moods} from './Moods'
import {Gallery} from './Gallery'
import {AllAbayas,edit} from './AllAbayas'
import {Rail,railItems} from './Rail'
import {Reels,reels} from './Reels'
import {StyleLook,PieceImage,type BagItem} from './StyleLook'
import Fold,{seam,type SweepDriver} from './Fold'
import './opening.css'

const MoodsMemo=memo(Moods),StyleLookMemo=memo(StyleLook),GalleryMemo=memo(Gallery)
const AllAbayasMemo=memo(AllAbayas),RailMemo=memo(Rail),ReelsMemo=memo(Reels)
const AnnouncementMemo=memo(Announcement)

const looks=[
  ['Noor','Midnight Black','black','#151518','Fine champagne piping and diamond embroidery at the cuff.'],
  ['Layla','Emerald','emerald','#00644d','A soft drape, a sweeping hem and a fine line of gold at the cuff.'],
  ['Amira','Royal Plum','plum','#632144','Rose-gold leaves trace the cuffs and front of a deep plum abaya.'],
  ['Haya','Deep Navy','navy','#153566','Silver waves follow the edges of wide navy sleeves.'],
  ['Zahra','Mocha Brown','mocha','#775342','Palm fronds in warm gold follow the fall of each sleeve.'],
  ['Aaliyah','Burgundy','burgundy','#821831','A delicate floral lattice runs from the neckline to the hem.'],
  ['Safa','Champagne Gold','champagne','#d2a56a','Warm gold stitching follows the scalloped edge of each cuff.'],
  ['Maryam','Pearl Ivory','ivory','#eee3ce','Pearl details and fine silver trim catch the light on ivory.']
].map(([name,colour,key,sample,copy],slot)=>({name,colour,key,slot,sample,copy,
  gloss: ['plum','burgundy'].includes(key) ? .18 : ['champagne','ivory'].includes(key) ? .92 : .57,
  pale:key==='champagne'||key==='ivory',
  preview:'/portraits/'+name.toLowerCase()+'-'+key+'.webp',
  model:'/'+name.toLowerCase()+'-'+key+'.png',cloth:'/'+(key==='black'?'midnight-black':key)+'-backdrop.webp'}))
const catalogue=[...looks,...edit,...railItems,...reels]
const nav=['Collections','Style the look','Gallery','All Abayas','The rail','Reels','Evening','Fit guide']
const announcements=[
  ['Style the look','Pair your abaya with a matching sheila'],
  ['The rail','Explore all eight shades'],
  ['Fit guide','Find your sleeve and hem length'],
  ['Evening','Discover black, plum, burgundy and ivory']
]
function Announcement(){
  const strip=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      entry.target.toggleAttribute('data-visible',entry.intersectionRatio>0)
    },{threshold:.01})
    observer.observe(strip.current!)
    return ()=>observer.disconnect()
  },[])
  return <div ref={strip} className="ticker" role="region" aria-label="Collection highlights" tabIndex={0}>
    <div className="ticker-track">
      {[0,1].map(copy=><div key={copy} aria-hidden={copy===1} className="ticker-set">
        {announcements.map(([title,detail])=><span key={title}><strong>{title}</strong>{detail}</span>)}
      </div>)}
    </div>
  </div>
}
const icons={
  heart:'M12 21S2 14.5 2 8.3C2 2 9 1.5 12 6c3-4.5 10-4 10 2.3C22 14.5 12 21 12 21Z',
  bag:'M4 8H20L21 21H3ZM8 9V6a4 4 0 0 1 8 0V9',
  left:'M15 5L8 12l7 7',right:'M9 5l7 7-7 7',menu:'M2 6h20M2 12h20M2 18h20',upRight:'M5 19L19 5M6 5H19V18'
}
function Icon({name,filled=false}:{name:keyof typeof icons,filled?:boolean}){
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={filled?'currentColor':'none'}><path d={icons[name]}/></svg>
}
function foldEdge(progress:number){
  return Array.from({length:49},(_,i)=>100*seam(i/48,progress))
}
function edgePoints(edge:number[]){
  return edge.map((x,i)=>x.toFixed(3)+'% '+(100*i/48).toFixed(3)+'%').join(',')
}
function measureGarments(stage:HTMLDivElement){
  const sw=stage.clientWidth,sh=stage.clientHeight
  const garments=stage.querySelectorAll<HTMLElement>('.garment')
  const g=garments[0],w=g.offsetWidth,h=g.offsetHeight
  const x=g.offsetLeft-.42*w,y=g.offsetTop
  return (amount:number,back:boolean)=>{
    const phase=back?1-amount:amount
    const points=Array.from({length:49},(_,i)=>{
      const pct=-4+124*i/48
      const sx=seam((y+pct*h/100)/sh,phase)*sw
      return Math.max(-30,Math.min(130,100*(sx-x)/w)).toFixed(3)+'% '+pct.toFixed(3)+'%'
    }).join(',')
    const pose=hemPose(amount,back)
    garments.forEach(({style},i)=>{
      const side=i?'130%':'-30%'
      style.clipPath='polygon('+points+','+side+' 120%,'+side+' -4%)'
      style.setProperty('--skirt',pose['--skirt'])
      style.setProperty('--train',pose['--train'])
    })
  }
}
// The two free panels pivot along different folds running down to the feet.
// Delay the trailing side, then let both return to rest before the cut ends.
function hemPose(travel:number,back:boolean){
  const direction=back?1:-1
  function swing(delay:number,strength:number){
    const t=Math.max(0,(travel-delay)/(1-delay))
    const impulse=Math.sin(Math.PI*t)**2
    return direction*strength*impulse*Math.sin(1.42*Math.PI*t)+'deg'
  }
  return {'--skirt':swing(back ? .04 : .19,22),'--train':swing(back ? .15 : 0,28)}
}
export default function Preview(){
  for(const href of [looks[1].model,'/braid.png','/fold-normal.png'])preload(href,{as:'image',fetchPriority:'high'})
  const [intro,setIntro]=useState(true)
  const [uncovered,setUncovered]=useState(false)
  const uncover=useCallback(()=>setUncovered(true),[])
  const finish=useCallback(()=>setIntro(false),[])
  const [sourcesMounted,setSourcesMounted]=useState(false)
  const [ready,setReady]=useState(false)
  const [prepared,setPrepared]=useState(false)
  const [error,setError]=useState('')
  const [active,setActive]=useState(1)
  const selected=useDeferredValue(active)
  const [target,setTarget]=useState(1)
  const [p,setP]=useState(0)
  const [reverse,setReverse]=useState(false)
  const [panel,setPanel]=useState('')
  const [saved,setSaved]=useState<number[]>([])
  const [arcRequest,setArcRequest]=useState<{slot:number}|null>(null)
  const [railRequest,setRailRequest]=useState<{slot:number}|null>(null)
  const [filmRequest,setFilmRequest]=useState<{slot:number}|null>(null)
  const [bag,setBag]=useState<BagItem[]>([])
  const dialog=useRef<HTMLDialogElement>(null)
  const driver=useRef<SweepDriver>({paint:null,running:false,held:false,revealAt:0,heroReady:false,curtainMoving:false}).current
  const onPrepared=useCallback(()=>{driver.heroReady=true;setPrepared(true)},[driver])
  useLayoutEffect(()=>{
    if(!uncovered||!driver.revealAt)return
    // These animations outlive the curtain. Late frames join the same timeline.
    const animations:Animation[]=[]
    function play(selector:string,frames:Keyframe[],duration:number,offset:number){
      const node=document.querySelector(selector)
      if(!node)return
      const animation=node.animate(frames,{duration,fill:'backwards'})
      animation.startTime=driver.revealAt+offset
      animations.push(animation)
    }
    const fade=[{opacity:0,transform:'translateY(8px)',easing:'ease-out'},{opacity:1,transform:'none'}]
    play('aside .story',fade,350,-155)
    play('aside .product',fade,350,-115)
    play('.ticker',[{opacity:0},{opacity:1}],300,-145)
    // Stagger the tips of the threads on the HTML fallback as well.
    const fringe=(y:number)=>'polygon(0 0,100% 0,'+Array.from({length:121},(_,i)=>
      (100-i*100/120)+'% '+(y-18*Math.abs(Math.sin(i*42.7)))+'%').join(',')+')'
    if(!driver.paint)play('section .title',[{clipPath:fringe(0)},{clipPath:fringe(119)}],stitchDuration,0)
    return ()=>animations.forEach(a=>a.cancel())
  },[uncovered,driver])
  const frame=useRef(0)
  const request=useRef(0)
  const drag=useRef<{x:number,y:number,amount:number,index:number,width:number}|null>(null)
  const portraits=useRef<HTMLImageElement[]>([])
  const models=useRef<HTMLDivElement>(null)
  const clip=useRef<ReturnType<typeof measureGarments>|null>(null)
  const amount=useRef(0)
  const busy=target!==active
  const displayed=busy&&p<.5?active:target
  const look=looks[displayed]
  const left=reverse?target:active,right=reverse?active:target
  const progress=busy?(reverse?1-p:p):0
  useEffect(()=>{
    portraits.current=looks.map(l=>{const img=new Image();img.fetchPriority=l.key==='emerald'?'high':'low';img.src=l.model;return img})
    // Start shader compilation while the first portrait is still decoding.
    setSourcesMounted(true)
    return ()=>{request.current++;cancelAnimationFrame(frame.current)}
  },[])
  useEffect(()=>{
    if(!prepared)return
    if(driver.paint){setReady(true);return}
    const sources=Array.from(document.querySelectorAll<HTMLImageElement>('.source'))
    Promise.all([...sources,...portraits.current].map(i=>i.decode())).then(()=>setReady(true)).catch(()=>{
      setError('Could not load the collection. Reload to retry.')
    })
  },[prepared,driver])

  function paint(next:number,index:number,back:boolean){
    amount.current=next
    driver.paint?.(back?1-next:next,looks[back?index:active],looks[back?active:index],back)
    clip.current?.(next,back)
  }
  useLayoutEffect(()=>{
    const stage=models.current!
    if(!busy){
      const style=stage.querySelector<HTMLElement>('.garment')!.style
      style.removeProperty('clip-path')
      style.removeProperty('--skirt')
      style.removeProperty('--train')
      return
    }
    const resize=()=>{
      if(drag.current)drag.current.width=stage.clientWidth
      clip.current=measureGarments(stage)
      clip.current(amount.current,reverse)
    }
    // A drag can advance before React commits the second portrait.
    clip.current=measureGarments(stage)
    if(driver.paint)paint(amount.current,target,reverse)
    window.addEventListener('resize',resize)
    return ()=>{
      window.removeEventListener('resize',resize)
      clip.current=null
    }
  },[busy,active,target,reverse,driver])
  useLayoutEffect(()=>{
    if(busy&&!driver.paint){
      amount.current=p
      clip.current?.(p,reverse)
    }
  },[busy,p,reverse,target,driver])

  function select(index:number,back=false,from=0,cancel=false){
    if(!ready)return
    const id=++request.current
    cancelAnimationFrame(frame.current)
    setError('')
    setReverse(back)
    amount.current=from
    setP(from)
    setTarget(index)
    driver.running=driver.held=false
    if(index===active)return
    const settle=()=>{driver.running=false;if(cancel)setTarget(active);else setActive(index);setP(0)}
    driver.running=true
    const start=performance.now(),duration=Math.max(100,460*(cancel?from:1-from))
    let crossed=from>=.5
    if(driver.paint&&busy&&target===index&&reverse===back)paint(from,index,back)
    function tick(time:number){
      if(id!==request.current)return
      const t=Math.min(1,Math.max(0,time-start)/duration)
      if(t===1&&crossed!==cancel)return settle()
      // The reference reaches the centre about 230 ms into the sweep.
      const travel=t*t*(3-2*t)
      const next=t===1?(cancel ? .49 : .51):from+((cancel?0:1)-from)*travel
      if(driver.paint){
        // Only the product copy needs a React update at the crossing.
        if(crossed!==(next>=.5)){
          crossed=next>=.5
          setP(next)
        }
        paint(next,index,back)
      }else {crossed=next>=.5;setP(next)}
      frame.current=requestAnimationFrame(tick)
    }
    frame.current=requestAnimationFrame(tick)
  }
  const step=(delta:number)=>select((target+delta+looks.length)%looks.length,delta<0)
  function release(cancel=false){
    const d=drag.current
    drag.current=null
    if(d&&d.index!==active)select(d.index,d.index===(active+looks.length-1)%looks.length,d.amount,cancel||d.amount<.5)
  }
  const edge=foldEdge(progress)
  const boundary=edgePoints(edge)
  // Only the fabric and embroidered heading use adaptive resolution.
  const scenes=busy&&!driver.paint?[left,right]:[active]
  function open(name:string){
    if(name==='Shop all')name='All Abayas'
    if(name==='Collections'||name==='Style the look'||name==='Gallery'||name==='All Abayas'||name==='The rail'||name==='Reels'){
      dialog.current?.close()
      const collection=document.getElementById(name.toLowerCase().replaceAll(' ','-'))
      collection?.focus({preventScroll:true})
      collection?.scrollIntoView({behavior:'smooth'})
      return
    }
    setPanel(name);dialog.current?.showModal()
  }
  const latest=useRef({select,active,open})
  useLayoutEffect(()=>{latest.current={select,active,open}})
  const viewLook=useCallback((index:number)=>{
    latest.current.select(index,index<latest.current.active)
    document.querySelectorAll<HTMLButtonElement>('.swatches [aria-pressed]')[index]?.focus({preventScroll:true})
    window.scrollTo({top:0,behavior:'smooth'})
  },[])
  function choose(index:number){
    if(index>=looks.length+edit.length+railItems.length){setFilmRequest({slot:index});open('Reels');return}
    if(index>=looks.length+edit.length){setRailRequest({slot:index});open('The rail');return}
    if(index>=looks.length){setArcRequest({slot:index});open('All Abayas');return}
    dialog.current?.close();viewLook(index)
  }
  const add=useCallback((items:BagItem[])=>{
    setBag(previous=>[...previous,...items])
    latest.current.open('Bag')
  },[])
  const save=useCallback((slot:number)=>setSaved(ids=>ids.includes(slot)?ids.filter(i=>i!==slot):[...ids,slot]),[])
  const items=panel==='Saved'?saved:panel==='Evening'?[0,2,5,7]:looks.map((_,i)=>i)
  return <main className={intro?'loading':'revealed'} data-covered={intro&&!uncovered} data-look={looks[active].key} data-tone={look.key} data-paused={!!panel} aria-busy={busy}>
    <div className="hero-stage">
    {intro&&<Opening finish={finish} uncover={uncover} driver={driver}/>}
    <h1>The art of the flowing abaya.</h1>
    {looks.map(l=><img key={l.key} hidden className="source" alt="" src={l.cloth} fetchPriority={l.key==='emerald'?'high':'auto'}/>)}
    <section aria-label="Abaya collection" onPointerDown={e=>{
        if(!ready||busy||!e.isPrimary||e.button!==0)return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current={x:e.clientX,y:e.clientY,amount:0,index:active,width:0}
      }}
      onPointerMove={e=>{
        const d=drag.current
        if(!d||!e.isPrimary)return
        const dx=e.clientX-d.x
        const first=d.index===active
        if(first){
          if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-d.y))return
          const next=(active+(dx>0?-1:1)+looks.length)%looks.length
          if(!portraits.current[next].naturalWidth)return
          driver.running=driver.held=!!driver.paint
          d.width=e.currentTarget.clientWidth
          d.index=next
          setReverse(dx>0)
          setTarget(next)
        }
        const back=d.index===(active+looks.length-1)%looks.length
        const crossed=d.amount>=.5
        d.amount=Math.max(0,Math.min(1,(back?dx:-dx)/(.8*d.width)))
        if(!first&&driver.paint&&clip.current)paint(d.amount,d.index,back)
        else amount.current=d.amount
        if(first||!driver.paint||crossed!==(d.amount>=.5))setP(d.amount)
      }}
      onPointerCancel={()=>release(true)} onPointerUp={()=>release()}>
      {scenes.map((id,i)=><div key={looks[id].key} className={'scene '+looks[id].key} aria-hidden="true"
        style={{background:looks[id].sample,clipPath:i?'polygon('+boundary+',100% 100%,100% 0%)':undefined}}>
        <img className="cloth" alt="" src={looks[id].cloth}/>
        <div className="title"><span>The art <br/>of the</span> <span>flowing <br/>abaya.</span></div>
      </div>)}
      {sourcesMounted&&<Fold onPrepared={onPrepared} driver={driver} back={reverse} portraits={portraits.current} p={progress} left={looks[left]} right={looks[right]} paused={intro||!!panel}/>}
      <div ref={models} className="models" aria-hidden="true">
        {(busy?[left,right]:[active]).map(id=><div key={id}>
          <div className="garment">
            <img className="figure" alt="" fetchPriority="high" src={looks[id].model}/>
            {busy&&<>
              <img className="skirt" alt="" src={looks[id].model}/>
              <img className="train" alt="" src={looks[id].model}/>
            </>}
          </div>
        </div>)}
      </div>
      {busy&&p>0&&<svg className="ridge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[[2,.065,-.55],[.8,.08,-.27],[.25,.09,.12],[.07,.36,0]].map(([w,a,dx])=>
          <polyline key={w} points={edge.map((x,i)=>(x+dx)+','+100*i/48).join(' ')}
            stroke={dx<0?'black':'#fff3cb'} strokeWidth={w} opacity={a} fill="none"/>)}
      </svg>}
    </section>
    <AnnouncementMemo/>
    <header inert={intro}>
      <Brand/>
      <nav><button className="current" onClick={()=>window.scrollTo(0,0)}>Home</button>{nav.map(n=><button key={n} onClick={()=>open(n)}>{n}</button>)}</nav>
      <div className="tools"><button aria-label="Saved" onClick={()=>open('Saved')}><Icon name="heart" filled={saved.length>0}/></button>
        <button aria-label={'Bag, '+bag.length+' items'} onClick={()=>open('Bag')}><Icon name="bag"/>{bag.length||''}</button>
        <button className="pill shop" onClick={()=>open('Shop all')}>Shop all ↗</button></div>
      <button className="menu" aria-label="Menu" onClick={()=>open('Menu')}><Icon name="menu"/></button>
    </header>
    <aside inert={intro}>
      <div className="product">
        <div className="swatches" role="group" aria-label="Abaya colour">
          <button aria-label="Previous colour" onClick={()=>step(-1)}><Icon name="left"/></button>
          {looks.map((l,i)=><button key={l.key} disabled={!ready} title={l.colour} aria-label={l.colour} aria-pressed={target===i} onClick={()=>select(i,i<active)}>
            <span style={{backgroundColor:l.sample,backgroundImage:"url("+l.cloth+")"}}/></button>)}
          <button aria-label="Next colour" onClick={()=>step(1)}><Icon name="right"/></button>
        </div>
        <div aria-live="polite"><b>{look.name} Abaya</b><small>{error||look.colour+'　·　AED 850'}</small></div>
        <div className="actions"><button className="pill heart" disabled={busy} aria-label={'Save '+look.name} aria-pressed={saved.includes(displayed)} onClick={()=>save(target)}><Icon name="heart" filled={saved.includes(displayed)}/></button>
          <button className="pill add" aria-label="Add to bag" disabled={!ready||busy} onClick={()=>add([{slot:target,label:look.name+' Abaya',price:850}])}><span>Add to bag　</span>＋</button></div>
      </div>
      <div className="story"><p>{look.copy}</p><div className="actions">
        <button className="pill outline" onClick={()=>open('Style the look')}>Style the look　<Icon name="upRight"/></button>
        <button className="pill" onClick={()=>open('The rail')}>Browse the rail　<Icon name="upRight"/></button>
      </div></div>
    </aside>
    </div>
    <MoodsMemo looks={looks} viewLook={viewLook} ready={ready} intro={intro}/>
    <StyleLookMemo looks={looks} selected={selected} intro={intro} add={add} saved={saved} save={save}/>
    <GalleryMemo intro={intro}/>
    <AnnouncementMemo/>
    <AllAbayasMemo intro={intro} save={save} saved={saved} add={add} request={arcRequest}/>
    <AnnouncementMemo/>
    <RailMemo intro={intro} save={save} saved={saved} add={add} request={railRequest}/>
    <AnnouncementMemo/>
    <ReelsMemo intro={intro} save={save} saved={saved} add={add} request={filmRequest}/>
    <AnnouncementMemo/>
    <dialog ref={dialog} aria-label={panel} onClose={()=>setPanel('')} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <article><div className="row"><h2>{panel}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      {panel==='Menu'?nav.concat('Shop all').map(n=><button className="row" key={n} onClick={()=>open(n)}>{n} ↗</button>):
       panel==='Fit guide'?<p>Lay a well-fitting abaya flat. Measure from the high point of the shoulder beside the neckline to the hem. Check body size separately. Final garment measurements are pending.</p>:
       panel==='Bag'?<>
         {!bag.length&&<p>Your bag is empty.</p>}
         {bag.map((piece,i)=><div key={i} className="row">
           <div className="item"><PieceImage tile={piece.tile} model={catalogue[piece.slot].model}/><div>{piece.label}<small>AED {piece.price}</small></div></div>
           <button onClick={()=>setBag(bag.filter((_,k)=>k!==i))}>Remove</button>
         </div>)}
         <p>Subtotal AED {bag.reduce((sum,item)=>sum+item.price,0)}</p></>:
       <>{!items.length&&<p>Save an abaya using the heart beside Add to bag.</p>}
       {items.map(id=><div key={id} className="row"><button className="item" onClick={()=>choose(id)}><img src={catalogue[id].model} alt=""/>{catalogue[id].name} · {catalogue[id].colour}</button></div>)}</>}
      <small>Preview only · Sample prices · No orders or payments</small></article>
    </dialog>
  </main>
}


