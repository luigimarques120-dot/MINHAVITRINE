'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {brandCards,brandColumns,brandPages,brandPageIndex} from './brand-carousel-model.mjs';
const CHANGE_MS=5000;
const cardKey=c=>`${c.name}\u0000${c.image}`;
function Arrow({previous=false}){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={previous?'m15 6-6 6 6 6':'m9 6 6 6 6-6 6'}/></svg>}
export default function BrandCarousel({title='Compre por marcas',brands=[],images=[],onSelect}){
 const id=useId(),section=useRef(null),windowRef=useRef(null),touch=useRef(null),skipClick=useRef(false);
 const [columns,C]=useState(2),[page,P]=useState(0),[expanded,E]=useState(false),[reduced,R]=useState(true),[visible,V]=useState(false),[hover,H]=useState(false),[focused,F]=useState(false),[held,T]=useState(false),[failed,B]=useState(()=>new Set());
 const cards=useMemo(()=>brandCards(brands,images||[]).filter(c=>!failed.has(cardKey(c))),[brands,images,failed]);
 const signature=cards.map(cardKey).join('\u0001'),hasCards=cards.length>0;
 const pages=brandPages(cards,columns),count=pages.length,active=brandPageIndex(page,count);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>R(media.matches);change();media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[]);
 useEffect(()=>{const el=section.current;if(!el)return;const measure=()=>C(brandColumns(el.clientWidth));measure();const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;ro?.observe(el);if(!ro)window.addEventListener('resize',measure);const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>V(entries[0]?.isIntersecting??false)):null;io?.observe(el);if(!io)V(true);return()=>{ro?.disconnect();io?.disconnect();if(!ro)window.removeEventListener('resize',measure)}},[hasCards]);
 useEffect(()=>{P(0)},[columns,signature]);
 useEffect(()=>{if(expanded||reduced||!visible||hover||focused||held||count<2)return;const timer=setInterval(()=>{if(!document.hidden)P(i=>brandPageIndex(i+1,count));},CHANGE_MS);return()=>clearInterval(timer)},[active,count,expanded,reduced,visible,hover,focused,held,signature]);
 useEffect(()=>{if(expanded||count<2)return;for(const card of pages[brandPageIndex(active+1,count)]||[]){const img=new Image();img.src=card.image;}},[active,count,expanded,signature,columns]);
 function move(delta){P(i=>brandPageIndex(i+delta,count));}
 function toggle(){E(v=>!v);P(0);}
 function onPointerDown(e){skipClick.current=false;if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;touch.current={x:e.clientX,y:e.clientY};T(true);}
 function onPointerUp(e){const start=touch.current;touch.current=null;T(false);if(!start||expanded)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25){skipClick.current=true;move(dx<0?1:-1);}}
 function onKeyDown(e){if(expanded||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();move(e.key==='ArrowLeft'?-1:1);windowRef.current?.focus();}
 function fail(c){B(old=>{const next=new Set(old);next.add(cardKey(c));return next;});}
 if(!hasCards)return null;
 const displayed=expanded?cards:(pages[active]||[]);
 return <section ref={section} className="store-section kf-brand-section" aria-labelledby={`${id}-title`}>
 <div className="kf-brand-heading"><h2 id={`${id}-title`} className="section-title">{title}</h2><div className="kf-brand-toolbar">{(expanded||count>1)&&<button type="button" className="kf-brand-all" aria-expanded={expanded} aria-controls={id} onClick={toggle}>{expanded?'Voltar':'Ver todas as marcas'} <span aria-hidden="true">›</span></button>}</div></div>
 <div ref={windowRef} className="kf-brand-window" tabIndex={expanded?undefined:0} role="group" aria-label={expanded?'Marcas com logotipo':'Carrossel de marcas. Deslize para trocar.'} onMouseEnter={()=>{if(window.matchMedia('(hover: hover)').matches)H(true)}} onMouseLeave={()=>H(false)} onFocusCapture={()=>F(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))F(false)}} onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{touch.current=null;T(false)}} onClickCapture={e=>{if(skipClick.current){skipClick.current=false;e.preventDefault();e.stopPropagation()}}}>
 <div id={id} style={{'--brand-columns':columns}} className={`kf-brand-track${expanded?' is-expanded':''}`} key={expanded?'all':`${columns}-${active}`}>
 {displayed.map(c=><button type="button" className="kf-brand-card" key={cardKey(c)} onClick={()=>onSelect(c.name)} aria-label={`Ver perfumes de ${c.name}`} title={c.name}><img src={c.image} alt={c.name} decoding="async" draggable={false} onError={()=>fail(c)}/></button>)}
 </div>
 {!expanded&&count>1&&<div className="kf-brand-arrows"><button type="button" aria-label="Marcas anteriores" aria-controls={id} onClick={()=>move(-1)}><Arrow previous/></button><button type="button" aria-label="Próximas marcas" aria-controls={id} onClick={()=>move(1)}><Arrow/></button></div>}
 </div></section>;
}
