'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {brandCollections} from './brand-carousel-model.mjs';
const cardKey=c=>`${c.name}\u0000${c.image}`;
const tabs=[{id:'international',label:'Internacionais'},{id:'arabic',label:'Árabes'}];
function Arrow({previous=false}){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={previous?'m15 6-6 6 6 6':'m9 6 6 6 6-6 6'}/></svg>}
export default function BrandCarousel({title='Compre por marcas',brands=[],images=[],products=[],onSelect}){
 const id=useId(),track=useRef(null);
 const [selected,S]=useState(null),[expanded,E]=useState(false),[failed,B]=useState(()=>new Set()),[edges,D]=useState({before:false,after:false});
 const groups=useMemo(()=>brandCollections(brands,images,products),[brands,images,products]);
 const available=Object.fromEntries(tabs.map(t=>[t.id,groups[t.id].filter(c=>!failed.has(cardKey(c)))]));
 const hasCards=tabs.some(t=>available[t.id].length);
 const active=selected||tabs.find(t=>available[t.id].length)?.id||'international';
 const displayed=available[active],signature=displayed.map(cardKey).join('\u0001');
 function updateEdges(){const el=track.current;if(!el)return;const next={before:el.scrollLeft>2,after:el.scrollLeft+el.clientWidth<el.scrollWidth-2};D(old=>old.before===next.before&&old.after===next.after?old:next);}
 useEffect(()=>{const el=track.current;if(!el)return;updateEdges();const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(updateEdges):null;ro?.observe(el);window.addEventListener('resize',updateEdges);return()=>{ro?.disconnect();window.removeEventListener('resize',updateEdges)}},[active,expanded,signature,hasCards]);
 function selectTab(value){S(value);E(false);}
 function toggle(){E(v=>!v);}
 function move(delta){const el=track.current;if(!el||expanded)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;el.scrollBy({left:delta*Math.max(1,el.clientWidth*.85),behavior:reduced?'instant':'smooth'});}
 function fail(c){B(old=>new Set([...old,cardKey(c)]));}
 if(!hasCards)return null;
 return <section className="store-section kf-brand-section" aria-labelledby={`${id}-title`}>
 <div className="kf-brand-heading"><h2 id={`${id}-title`} className="section-title">{title}</h2><div className="kf-brand-toolbar">{displayed.length>2&&<button type="button" className="kf-brand-all" aria-expanded={expanded} aria-controls={`${id}-track`} onClick={toggle}>{expanded?'Voltar':'Ver todas'} <span aria-hidden="true">›</span></button>}</div></div>
 <div className="kf-brand-tabs" role="group" aria-label="Tipo de perfumaria">{tabs.map(t=><button type="button" key={t.id} aria-pressed={active===t.id} aria-controls={`${id}-track`} onClick={()=>selectTab(t.id)}>{t.label}</button>)}</div>
 <div className="kf-brand-window">
 <div ref={track} id={`${id}-track`} role="group" aria-label={`Marcas ${active==='arabic'?'árabes':'internacionais'}`} tabIndex={displayed.length&&!expanded?0:undefined} className={`kf-brand-track${expanded?' is-expanded':''}`} key={`${active}-${expanded}`} onScroll={updateEdges}>
 {displayed.map(c=><button type="button" className="kf-brand-card" key={cardKey(c)} onClick={()=>onSelect(c.name)} aria-label={`Ver perfumes de ${c.name}`} title={c.name}><img src={c.image} alt={c.name} decoding="async" draggable={false} onError={()=>fail(c)}/></button>)}
 {!displayed.length&&<p className="kf-brand-empty">Nenhuma logo cadastrada nesta categoria.</p>}
 </div>
 {!expanded&&(edges.before||edges.after)&&<div className="kf-brand-arrows"><button type="button" aria-label="Marcas anteriores" aria-controls={`${id}-track`} disabled={!edges.before} onClick={()=>move(-1)}><Arrow previous/></button><button type="button" aria-label="Próximas marcas" aria-controls={`${id}-track`} disabled={!edges.after} onClick={()=>move(1)}><Arrow/></button></div>}
 </div></section>;
}
