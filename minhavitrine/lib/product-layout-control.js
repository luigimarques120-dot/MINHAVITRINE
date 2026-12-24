'use client';
export default function ProductLayoutControl({value,onChange}){
 return <div className="kf-layout-control"><b>Como mostrar os produtos?</b><div className="kf-layout-options" role="group" aria-label="Apresentação dos produtos">{[['grid','Grade','Produtos lado a lado'],['carousel','Carrossel','Deslize para os lados']].map(([id,title,desc])=><button type="button" key={id} aria-pressed={value===id} onClick={()=>onChange(id)}><span className={'kf-layout-icon '+id} aria-hidden="true">{Array.from({length:id==='grid'?4:3},(_,i)=><i key={i}/>)}</span><b>{title}</b><small>{desc}</small></button>)}</div><small>A escolha muda somente as vitrines de produtos da página inicial.</small></div>;
}
