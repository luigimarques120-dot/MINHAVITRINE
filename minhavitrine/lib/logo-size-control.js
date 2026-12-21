'use client';
import {useId} from 'react';
export default function LogoSizeControl({value=100,onChange}){
 const id=useId();
 const size=Number.isFinite(Number(value))&&value!=null?Math.max(80,Math.min(150,Number(value))):100;
 return <div className="kf-logo-size-control"><div className="kf-logo-size-heading"><label htmlFor={id}>Tamanho da logo</label><output htmlFor={id}>{size}%</output></div><input id={id} type="range" min="80" max="150" step="5" value={size} onChange={e=>onChange(Number(e.target.value))}/><div className="kf-logo-size-actions"><small>Menor</small><button type="button" onClick={()=>onChange(100)} disabled={size===100}>Restaurar 100%</button><small>Maior</small></div><small>Ajusta a logo no cabeçalho da vitrine, sem distorção. Salve para publicar.</small></div>;
}
