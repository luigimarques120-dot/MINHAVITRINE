'use client';
import {useEffect,useRef,useState,useMemo} from 'react';
import {catalogResults,catalogOptions,emptyFilters,activeFilters} from './catalog-results.mjs';
import {searchKey} from './storefront-view.mjs';
export default function CatalogFilterDrawer({items,cats,filters,sort,search,onApply,onClose}){
 const [draft,D]=useState(()=>({...filters})),[brandSearch,B]=useState('');
 const dialog=useRef(null),close=useRef(null),options=useMemo(()=>catalogOptions(items),[items]);
 const count=useMemo(()=>catalogResults(items,cats,draft,sort,search).length,[items,cats,draft,sort,search]);
 const invalidRange=draft.min!==''&&draft.max!==''&&Number(draft.min)>Number(draft.max);
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement;el.showModal();close.current?.focus();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{el.close();document.body.style.overflow=old;if(previous?.isConnected)previous.focus()}},[]);
 function change(key,value){D(old=>({...old,[key]:value}))}
 function choices(label,key,values,format=v=>v,extra=null){const current=draft[key];const list=values.map(String);if(current&&!list.includes(current))list.unshift(current);return <details className="mv192-filter-group" open={key==='brand'?true:undefined}><summary><span>{label}{current&&<small>1 selecionado</small>}</span><i aria-hidden="true"/></summary><div className="mv192-filter-options">{extra}<label className="mv192-choice"><input type="radio" name={'mv192-'+key} checked={!current} onChange={()=>change(key,'')}/><span>Todos</span></label>{list.map(v=><label className="mv192-choice" key={v}><input type="radio" name={'mv192-'+key} checked={current===v} onChange={()=>change(key,v)}/><span>{format(v)}</span></label>)}{!list.length&&<p>Nenhuma opção disponível</p>}</div></details>}
 const brands=options.brands.filter(v=>!brandSearch.trim()||searchKey(v).includes(searchKey(brandSearch)));
 return <dialog ref={dialog} className="mv192-filter-dialog" aria-labelledby="mv192-filter-title" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}}>
  <header className="mv192-filter-top"><div><h2 id="mv192-filter-title">Filtros</h2><p>Encontre sua fragrância ideal</p></div><button type="button" ref={close} onClick={onClose} aria-label="Fechar filtros">×</button></header>
  <div className="mv192-filter-body">
   {activeFilters(draft)>0&&<div className="mv192-selected"><span>{activeFilters(draft)} filtros selecionados</span><button type="button" onClick={()=>{D(emptyFilters());B('')}}>Limpar todos</button></div>}
   {choices('Marca','brand',brands,v=>v,<label className="mv192-brand-search"><span className="mv191-sr">Buscar marca</span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" placeholder="Buscar marca" value={brandSearch} onChange={e=>B(e.target.value)}/></label>)}
   {choices('Gênero','gender',options.genders)}
   {choices('Categoria','category',cats.filter(c=>c.visible!==false).map(c=>c.id),id=>cats.find(c=>c.id===id)?.name||id)}
   {choices('Concentração','concentration',options.concentrations)}
   {choices('Volume','volume',options.volumes,v=>`${v} ml`)}
   <details className="mv192-filter-group"><summary><span>Faixa de preço{(draft.min!==''||draft.max!=='')&&<small>Selecionada</small>}</span><i aria-hidden="true"/></summary><div className="mv192-filter-options"><div className="mv192-range"><label>De (R$)<input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={draft.min} onChange={e=>change('min',e.target.value)}/></label><label>Até (R$)<input type="number" min="0" step="0.01" inputMode="decimal" placeholder="Sem limite" value={draft.max} onChange={e=>change('max',e.target.value)}/></label></div>{invalidRange&&<p role="alert">O preço máximo deve ser maior ou igual ao mínimo.</p>}</div></details>
  </div>
  <footer className="mv192-filter-bottom"><button type="button" onClick={()=>{D(emptyFilters());B('')}}>Limpar filtros</button><button type="button" disabled={invalidRange} onClick={()=>onApply(draft)}>Ver {count} {count===1?'produto':'produtos'}</button></footer>
 </dialog>
}
