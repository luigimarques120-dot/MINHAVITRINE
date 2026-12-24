'use client';
import FragranceSection from './fragrance-section';
import {useEffect,useRef,useState} from 'react';
import {imageWidth} from './image-delivery.mjs';
import {gallery,publicName} from './storefront-view.mjs';

function Icon({name,size=22}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='home'?<><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></>:name==='bag'?<><rect x="4.5" y="7" width="15" height="15" rx="1.8"/><path d="M9 10V5a3 3 0 0 1 6 0v5"/></>:name==='share'?<><path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9"/></>:name==='zoom'?<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/></>:name==='left'?<path d="m15 18-6-6 6-6"/>:name==='right'?<path d="m9 18 6-6-6-6"/>:<path d="m6 6 12 12M18 6 6 18"/>}</svg>}
export default function ProductDetailPage({p,r,pick,add,demo,preview,home,onPreviewHome,onBrand,onCatalog,price,related}){
 const [photo,P]=useState(0),[zoom,Z]=useState(false),[shareStatus,SS]=useState('');
 const dialog=useRef(null),touch=useRef(null),zoomButton=useRef(null),buyRef=useRef(null);const [buyPassed,BP]=useState(false);
 useEffect(()=>{if(preview||!buyRef.current||typeof IntersectionObserver==='undefined')return;const el=buyRef.current;const observer=new IntersectionObserver(([entry])=>BP(!entry.isIntersecting&&entry.boundingClientRect.bottom<0));observer.observe(el);return()=>observer.disconnect()},[preview]);
 const pics=gallery(p,r),name=publicName(p.name),current=pics.length?photo%pics.length:0;
 const multiple=pics.length>1;
 function move(delta){if(multiple)P(i=>(i+delta+pics.length)%pics.length);Z(false)}
 function selectPhoto(i){P(i);Z(false)}
 function openZoom(){Z(false);dialog.current?.showModal()}
 function closeZoom(){dialog.current?.close();Z(false);zoomButton.current?.focus()}
 async function share(){try{const url=window.location.href;if(navigator.share){await navigator.share({title:name,url});SS('')}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);SS('Link copiado.')}else SS('Copie o endereço da página no navegador.')}catch(e){if(e?.name!=='AbortError')SS('Não foi possível compartilhar. Copie o endereço da página.')}}
 return <article className="mv18-product mv185-product kf-pdp">
  <nav className="mv18-breadcrumb" aria-label="Localização"><a href={onPreviewHome?"#":home} onClick={onPreviewHome?e=>{e.preventDefault();onPreviewHome()}:undefined}> <Icon name="home" size={16}/><span className="kf-pdp-sr">Início</span></a><span aria-hidden="true">/</span><a href={`${home}?catalogo=1`} onClick={onCatalog?e=>{e.preventDefault();onCatalog()}:undefined}>Perfumes</a><span aria-hidden="true">/</span><span aria-current="page">{p.brand||name}</span></nav>
  <div className="mv18-product-grid">
   <div className="mv18-gallery">
    {multiple&&<div className="mv18-thumbs" aria-label="Fotos do perfume">{pics.map((url,i)=><button key={url} type="button" aria-label={`Foto ${i+1}`} aria-pressed={i===current} onClick={()=>selectPhoto(i)}><img src={imageWidth(url,200)} alt="" loading="lazy"/></button>)}</div>}
    <div className="mv185-gallery-stage" onTouchStart={e=>{if(e.touches.length===1)touch.current=[e.touches[0].clientX,e.touches[0].clientY];else touch.current=null}} onTouchCancel={()=>touch.current=null} onTouchEnd={e=>{const t=touch.current;touch.current=null;if(!t)return;const dx=e.changedTouches[0].clientX-t[0],dy=e.changedTouches[0].clientY-t[1];if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1)}}>
     <div className="mv18-main-photo">{pics.length?<img src={imageWidth(pics[current],1200)} alt={`${name} – foto ${current+1}`} fetchPriority="high" decoding="async"/>:<span>Imagem em breve</span>}</div>
     {multiple&&<><button type="button" className="mv185-photo-arrow prev" aria-label="Foto anterior" onClick={()=>move(-1)}><Icon name="left" size={18}/></button><button type="button" className="mv185-photo-arrow next" aria-label="Próxima foto" onClick={()=>move(1)}><Icon name="right" size={18}/></button><span className="mv185-photo-count" aria-live="polite">{current+1} / {pics.length}</span></>}
     {!!pics.length&&<button ref={zoomButton} type="button" className="mv185-zoom" aria-label="Ampliar imagem" onClick={openZoom}><Icon name="zoom" size={18}/></button>}
    </div>
    {p.brand&&<a className="kf-pdp-brand-link" href={`${home}?catalogo=1&marca=${encodeURIComponent(p.brand)}`} onClick={onBrand?e=>{e.preventDefault();onBrand(p.brand)}:undefined}>Ver tudo da marca <span>{p.brand}</span></a>}
   </div>
   <div className="mv18-buy">
    <div className="mv185-brandline"><small className="mv18-brand">{p.brand}</small><button type="button" className="mv185-share" onClick={share} disabled={preview} aria-label="Compartilhar produto"><Icon name="share" size={18}/></button></div>
    <h1>{name}</h1>
    <div className="mv185-pricing"><strong className="mv18-price">{price(r.price)}</strong><span className="mv185-price-volume">{r.variants.volume_ml} ml</span></div>
    {demo&&<small className="mv185-demo-note">Loja de demonstração · preços de exemplo</small>}
    <div className="mv18-volume"><div className="mv185-volume-label"><strong>Volume:</strong> <span>{r.variants.volume_ml} ml</span></div><div role="group" aria-label="Selecionar volume">{p.volumes.map(v=><button type="button" key={v.variant_id} aria-pressed={r.variant_id===v.variant_id} onClick={()=>{pick(p,v.variant_id);selectPhoto(0)}}>{v.variants.volume_ml} ml{v.stock===0&&<small>Esgotado</small>}</button>)}</div></div>
    {!demo&&r.stock!=null&&<small className="mv185-stock">{r.stock===0?'Esgotado':`${r.stock} disponíveis`}</small>}
    <button ref={buyRef} type="button" className="storebutton mv18-buy-button" disabled={preview||r.stock===0} onClick={()=>add(r)}>{r.stock===0?'Indisponível':'Adicionar à sacola'}</button>
    <div className="mv185-under-buy"><span>{preview?'Prévia · pedidos desativados':demo?'Experimente a sacola da demonstração':'Revise seus produtos na sacola'}</span><a href={onPreviewHome?"#":home} onClick={onPreviewHome?e=>{e.preventDefault();onPreviewHome()}:undefined}>Continuar comprando</a></div>
    {shareStatus&&<p role="status" className="mv185-share-status">{shareStatus}</p>}
   </div>
  </div>
  <section className="mv18-description">
   <details className="mv185-accordion" open><summary>Sobre a fragrância <span aria-hidden="true"/></summary><div className="mv185-accordion-body"><FragranceSection product={p} fragrance={p.fragrance} visuals={p.fragrance_visual} volume={r.variants.volume_ml}/></div></details>
  </section>
  {related}
  {!preview&&buyPassed&&<div className="kf22-sticky-buy"><div><small>{r.variants.volume_ml} ml</small><strong>{price(r.price)}</strong></div><button type="button" className="storebutton" disabled={r.stock===0} onClick={()=>add(r)}>{r.stock===0?'Indisponível':'Adicionar à sacola'}</button></div>}
  <dialog ref={dialog} className="mv185-photo-dialog" aria-label="Galeria ampliada" onClose={()=>Z(false)} onClick={e=>{if(e.target===e.currentTarget)closeZoom()}}>
   <div className="mv185-dialog-inner"><div className="mv185-dialog-toolbar"><span>{current+1} / {pics.length}</span><button type="button" aria-pressed={zoom} onClick={()=>Z(!zoom)}>{zoom?'Reduzir':'Ampliar'}</button><button type="button" aria-label="Fechar galeria" onClick={closeZoom}><Icon name="close"/></button></div><div className={'mv185-dialog-image '+(zoom?'is-zoomed':'')}>{pics.length>0&&<img src={pics[current]} alt={name}/>}</div>{multiple&&<div className="mv185-dialog-nav"><button type="button" onClick={()=>move(-1)} aria-label="Foto anterior"><Icon name="left"/></button><button type="button" onClick={()=>move(1)} aria-label="Próxima foto"><Icon name="right"/></button></div>}</div>
  </dialog>
 </article>
}
