import {useEffect,useRef,useState} from 'react'
import {mountRail} from './rail-motion'
import type {BagItem} from './StyleLook'
import './rail.css'

const garments=[
  ['Qamar','Midnight sky','Evening',940,'Silver stars and crescent moons gather along the hem.'],
  ['Shams','Saffron','Embroidered',980,'Golden palms rise from the border to meet wide, embroidered cuffs.'],
  ['Zayna','Peacock teal','Embroidered',1050,'Twin bands of gold scrollwork frame the opening.'],
  ['Aseel','Powder blue','Floral',860,'Hydrangeas sweep from one shoulder to the cuffs.'],
  ['Hind','Parchment','Everyday',680,'Dark piping traces two patch pockets and a row of buttons.'],
  ['Jawaher','Raspberry','Evening',920,'A line of pearls follows the soft fall of the cape.'],
  ['Salma','Olive','Everyday',750,'Narrow pleats fall from a stand collar to the hem.'],
  ['Noura','Black lily','Floral',990,'Gold lilies bloom across black sleeves and a sweeping hem.']
] as const
export const railItems=garments.map(([name,colour,category,price,copy],i)=>({
  name,colour,category,price,copy,slot:16+i,model:'/rail-'+i+'-front.webp',back:'/rail-'+i+'-back.webp'
}))
type Piece=typeof railItems[number]
const categories=['All pieces','Everyday','Evening','Floral','Embroidered']
const groups=categories.map((c,i)=>railItems.filter(p=>!i||p.category===c))
type Props={intro:boolean;add:(items:BagItem[])=>void;save:(id:number)=>void;saved:number[];request:{slot:number}|null}

function Fitting({piece,close,save,saved,add,move}:{piece:Piece;close:()=>void;move:(d:number)=>void}&Pick<Props,'add'|'save'|'saved'>){
  const dialog=useRef<HTMLDialogElement>(null)
  const [back,setBack]=useState(false)
  const [length,setLength]=useState(0)
  useEffect(()=>{
    dialog.current!.showModal()
  },[])
  const kept=saved.includes(piece.slot)
  return <dialog ref={dialog} className="fitting" aria-label={piece.name+' Abaya'} onCancel={close}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <div className="fit-controls">
      <button aria-label="Previous garment" onClick={()=>move(-1)}>←</button>
      <button aria-label="Next garment" onClick={()=>move(1)}>→</button>
      <button onClick={close}>Close　×</button>
    </div>
    <button className="fit-turn" aria-label="Turn garment" onClick={()=>setBack(!back)} data-back={back}>
      <span><img src={piece.model} alt={piece.name+' front'}/><img src={piece.back} alt={piece.name+' back'}/></span>
    </button>
    <div className="fit-copy">
      <div>{piece.colour}</div><h2>{piece.name} Abaya</h2>
      <div className="fit-price">AED {piece.price.toLocaleString('en-US')}</div>
      <p>{piece.copy}</p>
      <div className="fit-switch">{['Front','Back'].map((side,i)=><button key={side} aria-pressed={back===!!i} onClick={()=>setBack(!!i)}>{side}</button>)}</div>
      <div className="fit-label">Length in inches</div>
      <div className="fit-sizes">{[50,52,54,56,58,60].map(s=><button key={s} aria-pressed={length===s} onClick={()=>setLength(s)}>{s}</button>)}</div>
      <div className="fit-actions"><button disabled={!length} onClick={()=>{
        close()
        add([{slot:piece.slot,price:piece.price,label:piece.name+' Abaya · '+length+'″'}])
      }}>{length?'Add to bag　＋':'Select a length'}</button>
      <button aria-label={'Save '+piece.name} aria-pressed={kept} onClick={()=>save(piece.slot)}>{kept?'♥':'♡'}</button></div>
      <div className="fit-note">Preview · Sample prices and lengths</div>
    </div>
  </dialog>
}

export function Rail({intro,request,...actions}:Props){
  const root=useRef<HTMLDivElement>(null)
  const driver=useRef<ReturnType<typeof mountRail>|null>(null)
  const [category,setCategory]=useState(0)
  const [selected,setSelected]=useState<number|null>(null)
  const pieces=groups[category]
  useEffect(()=>{
    if(intro)return
    const rail=mountRail(root.current!,setSelected)
    driver.current=rail
    return ()=>{rail.stop();driver.current=null}
  },[intro,pieces])
  useEffect(()=>{
    if(!request)return
    setCategory(0)
    setSelected(railItems.findIndex(p=>p.slot===request.slot))
  },[request])
  const item=selected===null?null:pieces[selected]
  return <div className="layn-rail" id="the-rail" inert={intro} role="region" aria-label="The rail" tabIndex={-1}
    onKeyDown={e=>{
      if(item)return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        driver.current?.step(e.key==='ArrowRight'?1:-1)
      }
    }}>
    <div className="rail-title"><div>The Rail</div><h2>Every fold, <span>on the rail.</span></h2>
      <p>Brush through the abayas or choose one to see both sides.</p>
    </div>
    <div className="rail-line" ref={root} key={category}>
      <canvas aria-hidden="true"/>
      {pieces.map(p=><button key={p.slot} aria-label={'View '+p.name+' Abaya'}>
        <img draggable={false} loading="lazy" src={p.model} alt=""/>
        <span>{p.name} Abaya<br/>AED {p.price.toLocaleString('en-US')}</span>
      </button>)}
    </div>
    <div className="rail-filter">
      <button aria-label="Previous hanger" onClick={()=>driver.current?.step(-1)}>←</button>
      <div>{categories.map((c,i)=><button key={c} aria-pressed={category===i} onClick={()=>setCategory(i)}>{c} <sup>{groups[i].length}</sup></button>)}</div>
      <button aria-label="Next hanger" onClick={()=>driver.current?.step(1)}>→</button>
    </div>
    {item&&<Fitting key={item.slot} piece={item} {...actions} close={()=>setSelected(null)}
      move={d=>setSelected(i=>((i??0)+d+pieces.length)%pieces.length)}/>}
  </div>
}
