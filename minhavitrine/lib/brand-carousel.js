'use client';
import {useEffect,useId,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {brandCards,brandScrollState,brandLoopPosition,brandLoopDelta} from './brand-carousel-model.mjs';
function BrandCard({name,image,onSelect,copy=false}){
 const [failed,F]=useState(false);
 return <button type="button" className="kf-brand-card" data-copy={copy?'true':'false'} tabIndex={copy?-1:undefined} aria-hidden={copy?true:undefined} onMouseDown={copy?e=>e.preventDefault():undefined} onClick={()=>onSelect(name)} aria-label={`Ver perfumes de ${name}`} title={name}>
 {image&&!failed?<img src={image} alt={copy?'':name} loading="lazy" decoding="async" draggable={false} onError={()=>F(true)}/>:<span>{name}</span>}
 </button>;
}
function Arrow({previous=false}){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={previous?'m15 6-6 6 6 6':'m9 6 6 6-6 6'}/></svg>}
function MotionIcon({paused}){return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paused?<path d="m9 5 12 7-12 7z"/>:<path d="M9 5v14M15 5v14"/>}</svg>}
export default function BrandCarousel({title='Compre por marcas',brands=[],images=[],onSelect}){
 const id=useId(),rail=useRef(null),hover=useRef(false),held=useRef(false),until=useRef(0),cycle=useRef(0);
 const [expanded,E]=useState(false),[overflow,O]=useState(false),[reduced,R]=useState(true),[paused,P]=useState(false),[edges,S]=useState({prev:false,next:false});
 const cards=useMemo(()=>brandCards(brands,images||[]),[brands,images]);
 const signature=cards.map(c=>c.name).join('\u0000'),loop=overflow&&!expanded&&!reduced;
 function measure(){const el=rail.current;if(!el)return;const items=el.querySelectorAll('[data-copy="false"]');if(!items.length)return;const gap=parseFloat(getComputedStyle(el).columnGap)||0;const first=items[0].getBoundingClientRect(),last=items[items.length-1].getBoundingClientRect();const width=last.right-first.left;cycle.current=width+gap;if(!expanded)O(width>el.clientWidth+2);const next=brandScrollState(el.scrollLeft,el.clientWidth,el.scrollWidth);S(old=>old.prev===next.prev&&old.next===next.next?old:next);}
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>R(media.matches);change();media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[]);
 useLayoutEffect(()=>{const el=rail.current;if(!el)return;measure();if(loop)el.scrollLeft=cycle.current;else el.scrollLeft=0;const resize=()=>{const previous=cycle.current;measure();if(loop&&previous!==cycle.current&&cycle.current>0)el.scrollLeft=brandLoopPosition(el.scrollLeft,cycle.current);};const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(el);if(!observer)window.addEventListener('resize',resize);return()=>{observer?.disconnect();if(!observer)window.removeEventListener('resize',resize)}},[signature,expanded,loop]);
 function defer(ms=2400){until.current=performance.now()+ms;}
 useEffect(()=>{if(!loop||paused)return;const el=rail.current;if(!el)return;let visible=true,last=0,remainder=0,frame=0;const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;}):null;observer?.observe(el);const release=()=>{held.current=false;defer();};window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);window.addEventListener('blur',release);
 function tick(now){const dt=last?now-last:0;last=now;const active=visible&&!document.hidden&&!hover.current&&!held.current&&!el.contains(document.activeElement)&&now>=until.current&&cycle.current>0;
 if(active){const c=cycle.current;if(el.scrollLeft<c*.5||el.scrollLeft>=c*2)el.scrollLeft=brandLoopPosition(el.scrollLeft,c);const step=brandLoopDelta(dt,remainder);remainder=step.remainder;if(step.pixels)el.scrollLeft+=step.pixels;}else remainder=0;frame=requestAnimationFrame(tick);}
 frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);window.removeEventListener('blur',release);held.current=false;};},[loop,paused,signature]);
 function move(direction){const el=rail.current;if(!el)return;const first=el.firstElementChild;if(!first)return;defer();const step=first.getBoundingClientRect().width+(parseFloat(getComputedStyle(el).columnGap)||0);if(loop)el.scrollLeft=brandLoopPosition(el.scrollLeft,cycle.current);el.scrollBy({left:direction*step*Math.max(1,Math.floor((el.clientWidth+1)/step)),behavior:reduced?'instant':'smooth'});}
 function toggle(){E(v=>!v);defer();}
 function keydown(e){if(e.target!==rail.current)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}
 const renderCards=(group,copy)=>cards.map(c=><BrandCard key={group+'\u0000'+c.name+'\u0000'+c.image} {...c} copy={copy} onSelect={onSelect}/>);
 if(!cards.length)return null;
 return <section className="store-section kf-brand-section" aria-labelledby={`${id}-title`}>
 <div className="kf-brand-heading"><h2 id={`${id}-title`} className="section-title">{title}</h2>
 <div className="kf-brand-toolbar">
 {(expanded||overflow)&&<button type="button" className="kf-brand-all" aria-expanded={expanded} aria-controls={id} onClick={toggle}>{expanded?'Voltar ao carrossel':'Ver todas as marcas'} <span aria-hidden="true">›</span></button>}
 {loop&&<button type="button" className="kf-brand-motion" aria-label={paused?'Retomar rolagem automática':'Pausar rolagem automática'} aria-pressed={paused} onClick={()=>P(v=>!v)}><MotionIcon paused={paused}/></button>}
 </div></div>
 <div className={`kf-brand-window${!expanded&&overflow?' has-overflow':''}`} onMouseEnter={()=>{if(window.matchMedia('(hover: hover)').matches)hover.current=true}} onMouseLeave={()=>{hover.current=false;defer(500)}}>
 <div id={id} ref={rail} className={`kf-brand-track${expanded?' is-expanded':''}`} tabIndex={expanded?undefined:0} role="group" aria-label={expanded?'Todas as marcas':'Carrossel de marcas. Deslize para explorar.'} onScroll={loop?undefined:measure} onPointerDown={()=>{held.current=true;defer()}} onPointerUp={()=>{held.current=false;defer()}} onPointerCancel={()=>{held.current=false;defer()}} onWheel={()=>defer()} onKeyDown={keydown} onBlur={()=>defer(500)}>
 {loop&&renderCards('before',true)}{renderCards('main',false)}{loop&&renderCards('after',true)}
 </div>
 {!expanded&&overflow&&<div className="kf-brand-arrows"><button type="button" aria-label="Marcas anteriores" aria-controls={id} disabled={!loop&&!edges.prev} onClick={()=>move(-1)}><Arrow previous/></button><button type="button" aria-label="Próximas marcas" aria-controls={id} disabled={!loop&&!edges.next} onClick={()=>move(1)}><Arrow/></button></div>}
 </div>
 </section>;
}
