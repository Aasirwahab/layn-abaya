import {hangSilk} from './OpeningSilk'
import {useLayoutEffect,useRef} from 'react'
import type {SweepDriver} from './Fold'

export const stitchDuration=550
export function Opening({finish,uncover,driver}:{finish:()=>void,uncover:()=>void,driver:SweepDriver}){
  const root=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el=root.current!
    const target=el.parentElement!.querySelector<HTMLElement>('header .brand')!
    const badge=target.querySelector<HTMLElement>('.stamp')!
    const fabric=el.querySelector<HTMLElement>('.veil')!
    const panel=el.querySelector<HTMLElement>('.paper')!
    // Continue the stitch timeline that began in server-rendered CSS.
    const stitch=panel.querySelector('path')?.getAnimations()[0]
    const timeline=Number(document.timeline.currentTime??performance.now())
    // Keep the opening in sync even if hydration ends after the first stitch.
    const origin=Math.max(Number(stitch?.startTime??timeline),timeline-1500)
    driver.revealAt=origin+3220
    target.style.zIndex='7'
    const animations:Animation[]=[]
    const play=(node:HTMLElement,frames:Keyframe[],duration:number,delay=0)=>{
      const animation=node.animate(frames,{duration,delay,fill:'both'})
      animation.pause()
      animation.currentTime=0
      animations.push(animation)
      return animation
    }
    const flight=()=>{
      const rect=target.getBoundingClientRect()
      const dx=innerWidth/2-rect.left-rect.width/2
      const dy=innerHeight/2-rect.top-rect.height/2
      const scale=Math.min(innerWidth*.68,innerWidth*.32+94,innerHeight*.56,510)/rect.width
      return [
        {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')',easing:'cubic-bezier(.55,.01,.19,1)'},
        {transform:'translate3d(0,0,0) scale(1)'}
      ]
    }
    const logo=play(badge,flight(),480,2090)
    badge.style.visibility='visible'
    const resize=()=>{(logo.effect as KeyframeEffect).setKeyframes(flight())}
    window.addEventListener('resize',resize)
    const observer=new ResizeObserver(resize)
    observer.observe(target)
    // The HTML hero can be unveiled even while WebGL is still warming up.
    const curtain=play(fabric,[
      {transform:'translate3d(0,-151svh,0)',easing:'cubic-bezier(.42,0,.34,.94)'},
      {transform:'translate3d(0,-28svh,0)',offset:.34,easing:'linear'},
      {transform:'translate3d(0,-17svh,0)',offset:.705,easing:'cubic-bezier(.44,.04,.36,1)'},
      {transform:'translate3d(0,108svh,0)'}
    ],1450,1780)
    let silkReady=false
    const disposeSilk=hangSilk(fabric,()=>{silkReady=true})
    const covered=play(panel,[{opacity:1},{opacity:0}],60,2370)
    // Let a slow first GPU upload finish behind the centred badge. Bound the
    // hold so a slow download cannot keep the storefront behind the curtain.
    let pending=0
    const launch=(now:number)=>{
      if(now<origin+1580||(!(driver.heroReady&&silkReady)&&now<timeline+3200)){
        pending=requestAnimationFrame(launch)
        return
      }
      const start=Math.max(origin,performance.now()-1650)
      driver.revealAt=start+3220
      driver.curtainMoving=true
      for(const animation of animations){
        animation.play()
        animation.startTime=start
      }
    }
    pending=requestAnimationFrame(launch)
    covered.onfinish=()=>{panel.style.visibility='hidden'}
    logo.onfinish=()=>{target.style.zIndex='auto';uncover()}
    curtain.onfinish=finish
    return ()=>{
      cancelAnimationFrame(pending)
      disposeSilk()
      observer.disconnect()
      window.removeEventListener('resize',resize)
      animations.forEach(a=>a.cancel())
      badge.style.removeProperty('visibility')
      target.style.removeProperty('z-index')
    }
  },[finish,uncover,driver])
  return <div className="opening" ref={root}>
    <div className="paper">
      <svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M-5 100 C120 0 210 180 360 85 S515 10 655 83 S830 160 1005 70"/>
      </svg>
    </div>
    <div className="veil" aria-hidden="true">
      <canvas className="curtain-silk"/>
      <div className="woven-field"><div className="gold-band"/><div className="gold-band"/></div>
      <svg className="selvedge" viewBox="0 0 1600 150" preserveAspectRatio="none">
        <path id="hem" d="M-50 100 Q310 14 800 16 T1650 100" fill="none" stroke="#f3c97c" strokeWidth="61"/>
        
        <path d="M-50 100 Q310 14 800 16 T1650 100" fill="none" stroke="#05271d" strokeWidth="56"/>
        <text fill="#ffdfa0" fontFamily="Georgia" fontSize="40" letterSpacing="4" dy="13">
          <textPath href="#hem" startOffset="50%" textAnchor="middle">{Array(7).fill('LAYN').join('　✦　')}</textPath>
        </text>
      </svg>
      <svg className="lower-hem" viewBox="0 0 1600 150" preserveAspectRatio="none">
        <path d="M-50 13 Q310 99 800 90 T1650 13" id="lower" fill="none" stroke="#e7b964" strokeWidth="64"/>
        <path d="M-50 13 Q310 99 800 90 T1650 13" fill="none" stroke="#05271d" strokeWidth="55"/>
        <text fill="#ffdfa0" fontFamily="Georgia" fontSize="40" letterSpacing="4" dy="13">
          <textPath href="#lower" startOffset="50%" textAnchor="middle">{Array(7).fill('LAYN').join('　✦　')}</textPath>
        </text>
      </svg>
    </div>
    <button className="skip" onClick={()=>{driver.revealAt=0;finish()}}>Skip intro ↗</button>
  </div>
}

