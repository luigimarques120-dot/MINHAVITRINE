'use client';
import {useMemo,useState} from 'react';
import {catalogResults,emptyFilters,activeFilters} from './catalog-results.mjs';
import CatalogFilterDrawer from './catalog-filter-drawer';
import {homeCardTitle} from './home-card.mjs';
import {publicName,gallery} from './storefront-view.mjs';
import {productPath} from './product-page.mjs';
const bag=<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><rect x="4.5" y="7" width="15" height="15" rx="1.8"/><path d="M9 10V5a3 3 0 0 1 6 0v5"/></svg>;
const filterIcon=<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/><path strokeWidth="2.8" d="M8 4v4M16 10v4M10 16v4"/></svg>;
export default function CatalogResults({items,cats,title,search,slug,placeholder,preview,add,reset,price,view,onViewChange}){
 const {filters:f,sort,page}=view;const [open,O]=useState(false);
 const results=useMemo(()=>catalogResults(items,cats,f,sort,search),[items,cats,f,sort,search]);
 const count=activeFilters(f);
 function clear(){onViewChange({filters:emptyFilters(),page:1})}
 return <section className="store-section results mv191-results">
  <div className="mv191-heading"><button type="button" onClick={reset} className="mv191-back">‹ Início</button><h2>{title}</h2>{search.trim()&&<p>Resultados para “{search.trim()}”</p>}</div>
  <div className="mv191-toolbar"><label className="mv191-order"><span className="mv191-sr">Ordenar produtos</span><select value={sort} onChange={e=>onViewChange({sort:e.target.value,page:1})}><option value="default">Relevância</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="az">Nome A–Z</option><option value="za">Nome Z–A</option></select></label><button type="button" className="mv191-filter-toggle" aria-expanded={open} aria-haspopup="dialog" onClick={()=>O(!open)}>{filterIcon} Filtros {count>0&&<span className="mv191-filter-count">{count}</span>}</button></div>
  {open&&<CatalogFilterDrawer items={items} cats={cats} filters={f} sort={sort} search={search} onClose={()=>O(false)} onApply={filters=>{onViewChange({filters,page:1});O(false)}}/>}
  <div className="mv191-count"><p role="status">{results.length} {results.length===1?'produto':'produtos'}</p>{count>0&&!open&&<button type="button" onClick={clear}>Limpar filtros ×</button>}</div>
  {results.length===0?<div className="mv191-empty"><strong>Nenhum perfume encontrado</strong><p>Tente outro termo ou ajuste os filtros.</p>{count>0&&<button type="button" onClick={clear}>Limpar filtros</button>}</div>:<div className="mv191-grid">{results.slice(0,page*24).map(({p,row,from,chooseVolume,soldOut})=>{const path=preview?undefined:productPath(slug,p),img=gallery(p,row)[0]||placeholder;return <article className="mv191-card" key={p.id}><a className="mv191-photo" href={path} aria-label={`Ver ${publicName(p.name)}`}>{img?<img src={img} alt={publicName(p.name)} loading="lazy" decoding="async"/>:<span>Imagem em breve</span>}</a><div className="mv191-copy"><small className="mv191-brand" title={p.brand}>{p.brand}</small><a className="mv191-name" title={publicName(p.name)} href={path}>{homeCardTitle(p)}</a><div className="mv191-price"><small>{soldOut?'Esgotado':from?'A partir de':row?.variants?.volume_ml?`${row.variants.volume_ml} ml`:'\u00a0'}</small><strong className={row?.price==null?'mv191-query':''}>{price(row?.price)}</strong></div>{soldOut||preview?<button className="mv191-buy" disabled>{bag}{soldOut?'ESGOTADO':'COMPRAR'}</button>:chooseVolume?<a className="mv191-buy" href={path} aria-label={`Escolher volume de ${publicName(p.name)}`}>{bag} COMPRAR</a>:<button type="button" className="mv191-buy" aria-label={`Comprar ${publicName(p.name)}`} onClick={()=>add(row)}>{bag} COMPRAR</button>}</div></article>})}</div>}
  {results.length>page*24&&<button type="button" className="load-more" onClick={()=>onViewChange({page:page+1},'replace')}>Carregar mais produtos</button>}
 </section>
}
