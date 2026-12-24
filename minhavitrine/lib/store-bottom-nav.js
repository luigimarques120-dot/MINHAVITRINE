'use client';
const paths={home:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',catalog:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',search:'M16 16l5 5M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13',bag:'M5 7h14v14H5zM9 10V5a3 3 0 0 1 6 0v5',contact:'M21 11a9 9 0 0 1-13 8L3 21l2-5a9 9 0 1 1 16-5zM8 11h8'};
function Icon({name}){return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>}
export default function StoreBottomNav({active,onHome,onCatalog,onSearch,onBag,bagCount,contact,preview}){
 const items=[['home','Início',onHome],['catalog','Catálogo',onCatalog],['search','Buscar',onSearch],['bag','Sacola',onBag]];
 return <nav className="kf26-bottom-nav" aria-label="Navegação rápida da loja">{items.map(([id,label,fn])=><button key={id} type="button" onClick={fn} aria-current={active===id?'page':undefined} disabled={preview&&id==='bag'}><span className="kf26-nav-icon"><Icon name={id}/>{id==='bag'&&bagCount>0&&<b aria-label={`${bagCount} itens`}>{bagCount>99?'99+':bagCount}</b>}</span><span>{label}</span></button>)}{contact&&(preview?<button type="button" disabled><Icon name="contact"/><span>Contato</span></button>:<a href={contact} target="_blank" rel="noreferrer"><Icon name="contact"/><span>Contato</span></a>)}</nav>;
}
