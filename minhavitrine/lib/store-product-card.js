'use client';
import {imageWidth} from './image-delivery.mjs';
import {homeCardTitle,homeCardOffer} from './home-card.mjs';
import {publicName,gallery} from './storefront-view.mjs';
import {premiumCardInfo,premiumCover} from './premium-catalog.mjs';
import {productPath} from './product-page.mjs';
const bag=<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="4.5" y="7" width="15" height="15" rx="1.8"/><path strokeLinecap="round" d="M9 10V5a3 3 0 0 1 6 0v5"/></svg>;
export default function StoreProductCard({p,offer,slug,placeholder,preview,onPreviewProduct,add,price,grid=false}){
 const {row:r,from,chooseVolume,soldOut}=offer||homeCardOffer(p);
 if(!r)return null;
 const path=preview?undefined:productPath(slug,p),img=(grid?premiumCover(p,r):gallery(p,r)[0])||placeholder,name=publicName(p.name);
 const info=grid?premiumCardInfo(p):null;
 const previewLink=preview&&onPreviewProduct?{href:"#",onClick:e=>{e.preventDefault();onPreviewProduct(p.id)}}:{href:path};
 // Grid cards always open the product page, including single-volume offers.
 // The original rail keeps its quick-add behavior.
 if(grid)return <article className="shelfcard mv184-home-card kf-product-card kf24-grid-card">
  <a className="photo" aria-label={`Ver ${name}`} {...previewLink}>{img?<img src={imageWidth(img,600)} srcSet={imageWidth(img,400)!==img?`${imageWidth(img,400)} 400w, ${imageWidth(img,600)} 600w`:undefined} sizes="(max-width: 700px) 50vw, (max-width: 1000px) 33vw, 300px" alt={name} loading="lazy" decoding="async"/>:<span>Imagem em breve</span>}</a>
  <div className="mv184-card-copy kf24-grid-copy">
   <small className="card-brand" title={p.brand}>{p.brand}</small>
   <a className="card-name" title={name} {...previewLink}>{info.name}</a>
   <div className="kf26-card-meta">{info.concentration}{info.concentration&& !chooseVolume && r.variants?.volume_ml?' · ':''}{!chooseVolume&&r.variants?.volume_ml?`${r.variants.volume_ml} ml`:null}</div>
   <div className="kf24-grid-offer"><div className="mv184-card-price"><small>{soldOut?'Indisponível':from?'A partir de':chooseVolume?'Escolha o volume':''}</small><strong className={r.price==null?'mv184-price-query':undefined}>{price(r.price)}</strong></div></div>
   {soldOut?<button type="button" className="kf24-grid-buy" disabled>{bag}<span>Esgotado</span></button>:<a className="kf24-grid-buy" aria-label={`Comprar ${name} — ver detalhes`} {...previewLink}>{bag}<span>Comprar</span></a>}
  </div>
 </article>;
 return <article className="shelfcard mv184-home-card kf-product-card"><a className="photo" aria-label={`Ver ${name}`} {...previewLink}>{img?<img src={imageWidth(img,600)} srcSet={imageWidth(img,400)!==img?`${imageWidth(img,400)} 400w, ${imageWidth(img,600)} 600w`:undefined} sizes="(max-width: 700px) 400px, 600px" alt={name} loading="lazy" decoding="async"/>:<span>Imagem em breve</span>}</a><div className="mv184-card-copy"><small className="card-brand" title={p.brand}>{p.brand}</small><a className="card-name" title={name} {...previewLink}>{homeCardTitle(p)}</a><div className="mv184-card-bottom"><div className="mv184-card-price"><small>{soldOut?'Esgotado':from?'A partir de':r.variants?.volume_ml?`${r.variants.volume_ml} ml`:''}</small><strong className={r.price==null?'mv184-price-query':undefined}>{price(r.price)}</strong></div>{soldOut||preview?<button className="mv184-card-bag" type="button" disabled aria-label={soldOut?`${name} esgotado`:`Adicionar ${name} à sacola`}>{bag}</button>:chooseVolume?<a className="mv184-card-bag" href={path} aria-label={`Escolher volume de ${name}`} title="Escolher volume">{bag}</a>:<button className="mv184-card-bag" type="button" aria-label={`Adicionar ${name} à sacola`} onClick={()=>add(r)}>{bag}</button>}</div></div></article>;
}
