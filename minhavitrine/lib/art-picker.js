'use client';
import {useState} from 'react';
import {sameBrand,sortedAssets} from './visual-library.mjs';
export default function ArtPicker({assets=[],kind,target,onPick,label='Escolher da biblioteca',disabled=false}){
 const [open,O]=useState(false),[query,Q]=useState('');
 const list=sortedAssets(assets).filter(a=>a.kind===kind&&(!target||sameBrand(a.target,target)));
 const shown=list.filter(a=>String(a.title||'').toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')));
 return <div className="art-picker kf220-picker" data-kind={kind}><button type="button" disabled={disabled} aria-expanded={open&&!disabled} onClick={()=>O(!open)}>{open&&!disabled?'Fechar galeria':`${label} (${list.length})`}</button>{open&&!disabled&&<><label>Buscar na biblioteca<input value={query} onChange={e=>Q(e.target.value)} placeholder="Nome da arte"/></label><div className="visual-assets-grid">{shown.map(a=><button type="button" className="visual-asset" key={a.id} onClick={()=>{onPick(a);O(false);Q('')}}><img src={a.image} alt={a.title} loading="lazy"/><b>{a.title}</b>{kind==='hero'&&<small>PC {a.mobile?'+ mobile':'· mesma imagem no celular'}</small>}{kind==='hero'&&a.mobile&&<img className="kf220-mobile-art" src={a.mobile} alt={a.title+' — mobile'} loading="lazy"/>}<small className="kf220-use">Usar esta arte</small></button>)}</div>{!shown.length&&<small>{list.length?'Nenhuma arte corresponde à busca.':'Nenhuma arte disponível nesta galeria.'}</small>}</>}</div>;
}
