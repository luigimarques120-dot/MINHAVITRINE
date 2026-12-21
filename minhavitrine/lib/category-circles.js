'use client';
import {useState,useMemo,useRef,useEffect} from 'react';
import {categoryCircleItems} from './category-circles.mjs';
import {attachCategoryAutoscroll} from './category-autoscroll.mjs';
function CategoryArt({image}){
 const [failed,F]=useState(false);
 return <span className="kf-category-art" aria-hidden="true"><span className="kf-category-disc"/>{image&&!failed?<img src={image} alt="" loading="lazy" decoding="async" onError={()=>F(true)}/>:<svg viewBox="0 0 100 100" fill="none" className="kf-category-fallback"><rect x="37" y="12" width="26" height="18" rx="3" fill="#222"/><path d="M42 30h16v9H42z" fill="#b59a68"/><rect x="25" y="38" width="50" height="50" rx="10" fill="#faf7f3" stroke="#222" strokeWidth="2"/><rect x="34" y="52" width="32" height="19" rx="2" fill="#fff" stroke="#b59a68"/><path d="M40 59h20m-16 6h12" stroke="#777" strokeWidth="1.5"/></svg>}</span>;
}
export default function CategoryCircles({title='Compre por categorias',categories,products,onSelect}){
 const items=useMemo(()=>categoryCircleItems(categories,products),[categories,products]);
 const rail=useRef(null);
 useEffect(()=>attachCategoryAutoscroll(rail.current),[items.length]);
 if(!items.length)return null;
 return <section className="store-section kf-category-section" aria-label={title}>
  <h2 className="section-title">{title}</h2>
  <div ref={rail} id="kf-category-rail" className="kf-category-scroll" tabIndex={0} aria-label="Todas as categorias disponíveis">
   <div className="kf-category-track">{items.map(c=><button type="button" key={c.id} className="kf-category-item" onClick={()=>onSelect(c.id)}><CategoryArt key={c.image} image={c.image}/><span className="kf-category-name">{c.label}</span></button>)}</div>
  </div>
 </section>;
}
