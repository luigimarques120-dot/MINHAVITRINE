export const CATEGORY_INTERVAL_MS=3000;
// Actual measured positions, not a fixed pixel increment; handles responsive cards.
export function nextCategoryOffset(current,positions,max){
 if(max<=1||!positions.length)return 0;
 if(current>=max-2)return 0;
 return Math.min(max,positions.find(p=>p>current+2)??max);
}
export function attachCategoryAutoscroll(rail){
 if(!rail)return ()=>{};
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let timer,inside=false,held=false,visible=true,autoUntil=0;
 const stop=()=>window.clearTimeout(timer);
 const schedule=()=>{stop();timer=window.setTimeout(tick,CATEGORY_INTERVAL_MS)};
 function tick(){
  if(!motion.matches&&!document.hidden&&visible&&!inside&&!held&&!rail.contains(document.activeElement)&&getComputedStyle(rail).getPropertyValue('--kf-category-auto').trim()==='1'){
   const cards=[...rail.querySelectorAll('.kf-category-item')];
   const max=rail.scrollWidth-rail.clientWidth;
   if(cards.length>2&&max>1){
    const first=cards[0].offsetLeft;
    const next=nextCategoryOffset(rail.scrollLeft,cards.map(card=>card.offsetLeft-first),max);
    autoUntil=performance.now()+1200;
    // Return to the first category only after reaching the end of the rail.
    rail.scrollTo({left:next,behavior:next===0?'instant':'smooth'});
   }
  }
  schedule();
 }
 const reset=()=>{autoUntil=0;schedule()};
 const down=()=>{held=true;reset()};
 const up=()=>{if(held){held=false;reset()}};
 const enter=e=>{if(e.pointerType==='mouse'){inside=true;reset()}};
 const leave=e=>{if(e.pointerType==='mouse'){inside=false;reset()}};
 const scrolled=()=>{if(performance.now()>autoUntil)schedule()};
 const events=[['pointerdown',down],['pointerenter',enter],['pointerleave',leave],['wheel',reset],['keydown',reset],['focusin',reset],['focusout',reset],['scroll',scrolled]];
 events.forEach(([name,fn])=>rail.addEventListener(name,fn,{passive:true}));
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 document.addEventListener('visibilitychange',reset);motion.addEventListener('change',reset);
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;reset()},{threshold:0.1}):null;
 observer?.observe(rail);schedule();
 return ()=>{stop();observer?.disconnect();events.forEach(([name,fn])=>rail.removeEventListener(name,fn));window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('visibilitychange',reset);motion.removeEventListener('change',reset)};
}
