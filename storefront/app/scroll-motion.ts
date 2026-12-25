// Let the browser move already painted frames during a scroll. Direct
// manipulation (swiping a look or a colour change) still takes priority.
export function onPageScroll(change:(scrolling:boolean)=>void){
  let moving=false
  let timer:number|undefined
  let frame=0
  function settled(){
    if(!moving)return
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    moving=false
    change(false)
  }
  function scroll(){
    if(!moving){moving=true;change(true)}
    clearTimeout(timer)
    // A long frame can outlast the timeout even during a continuous scroll.
    // Wait for two paint opportunities without another scroll before resuming.
    cancelAnimationFrame(frame)
    timer=window.setTimeout(()=>{
      frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(settled)})
    },110)
  }
  window.addEventListener('scroll',scroll,{passive:true})
  return ()=>{
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    window.removeEventListener('scroll',scroll)
  }
}
