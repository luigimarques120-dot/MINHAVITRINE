'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {orderedBrandCards} from './brand-carousel-model.mjs';
const cardKey=c=>`${c.name}\u0000${c.image}`;
function Arrow({previous=false}){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={previous?'m15 6-6 6 6 6':'m9 6 6 6 6-6 6'}/></svg>}
export default function BrandCarousel({title='Compre por marcas',brands=[],images=[],products=[],onSelect}){
 const id=useId(),track=useRef(null);
 const [expanded,E]=useState(false),[failed,B]=useState(()=>new Set()),[edges,D]=useState({before:false,after:false});
 const cards=useMemo(()=>orderedBrandCards(brands,images,products),[brands,images,products]);
 const displayed=cards.filter(c=>!failed.has(cardKey(c)));
 const hasCards=displayed.length>0,signature=displayed.map(cardKey).join('\u0001');
 function updateEdges(){const el=track.current;if(!el)return;const next={before:el.scrollLeft>2,after:el.scrollLeft+el.clientWidth<el.scrollWidth-2};D(old=>old.before===next.before&&old.after===next.after?old:next);}
 useEffect(()=>{const el=track.current;if(!el)return;updateEdges();const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(updateEdges):null;ro?.observe(el);window.addEventListener('resize',updateEdges);return()=>{ro?.disconnect();window.removeEventListener('resize',updateEdges)}},[expanded,signature,hasCards]);
 function toggle(){E(v=>!v);}
 function move(delta){const el=track.current;if(!el||expanded)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;el.scrollBy({left:delta*Math.max(1,el.clientWidth*.85),behavior:reduced?'instant':'smooth'});}
 function fail(c){B(old=>new Set([...old,cardKey(c)]));}
 if(!hasCards)return null;
 return <section className="store-section kf-brand-section" aria-labelledby={`${id}-title`}>
 <div className="kf-brand-heading"><h2 id={`${id}-title`} className="section-title">{title}</h2><div className="kf-brand-toolbar">{displayed.length>2&&<button type="button" className="kf-brand-all" aria-expanded={expanded} aria-controls={`${id}-track`} onClick={toggle}>{expanded?'Voltar':'Ver todas'} <span aria-hidden="true">›</span></button>}</div></div>
 <div className="kf-brand-window">
 <div ref={track} id={`${id}-track`} role="group" aria-label="Marcas internacionais e árabes" tabIndex={displayed.length&&!expanded?0:undefined} className={`kf-brand-track${expanded?' is-expanded':''}`} key={String(expanded)} onScroll={updateEdges}>
 {displayed.map(c=><button type="button" className="kf-brand-card" key={cardKey(c)} onClick={()=>onSelect(c.name)} aria-label={`Ver perfumes de ${c.name}`} title={c.name}><img src={c.image} alt={c.name} decoding="async" draggable={false} onError={()=>fail(c)}/></button>)}
 </div>
 {!expanded&&(edges.before||edges.after)&&<div className="kf-brand-arrows"><button type="button" aria-label="Marcas anteriores" aria-controls={`${id}-track`} disabled={!edges.before} onClick={()=>move(-1)}><Arrow previous/></button><button type="button" aria-label="Próximas marcas" aria-controls={`${id}-track`} disabled={!edges.after} onClick={()=>move(1)}><Arrow/></button></div>}
 </div></section>;
}
