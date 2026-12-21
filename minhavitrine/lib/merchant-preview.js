'use client';
import {useEffect,useState} from 'react';
import Storefront from './storefront';
import {normalizeSettings} from './vitrine-config.mjs';
import {applyVisualLibrary} from './visual-library.mjs';
import AppIcon from './app-icon';
export function PreviewScreen({store,settings,rows,assets,device,setDevice,title='Prévia da loja',children}){
 return <section className="editor-preview kf243-preview"><div className="kf243-preview-top"><div><small>VITRINE COMPLETA</small><h3>{title}</h3></div><div className="kf243-segment" role="group" aria-label="Dispositivo da prévia">{[['mobile','Celular'],['desktop','PC']].map(([id,label])=><button key={id} type="button" aria-pressed={device===id} onClick={()=>setDevice(id)}>{label}</button>)}</div></div>{children}<div className={'kf243-device '+device}><div className="kf243-browserbar"><span/><span/><span/><small>/{store.slug}</small></div><div className={'preview-frame '+device}><Storefront key={store.id} store={{...store,settings:applyVisualLibrary(settings,assets),automatic:false}} rows={rows} preview previewDevice={device}/></div></div><small className="kf243-preview-note">Prévia navegável · pedidos desativados neste modo.</small></section>
}
export default function MerchantPreview({store,api,onEdit}){
 const [rows,R]=useState([]),[assets,A]=useState([]),[device,D]=useState('mobile'),[loading,L]=useState(true),[error,E]=useState('');
 useEffect(()=>{let live=true;L(true);E('');Promise.all([api('listings'),api('visual_library')]).then(([r,a])=>{if(live){R(r.filter(y=>y.active&&y.variants?.products?.active));A(a)}}).catch(e=>{if(live)E(e.message)}).finally(()=>{if(live)L(false)});return()=>{live=false}},[store.id]);
 if(loading)return <section className="panel" role="status">Carregando a prévia da sua loja…</section>;
 if(error)return <section className="panel" role="alert">Não foi possível carregar a prévia: {error} <a href={'/'+store.slug} target="_blank" rel="noreferrer">Abrir loja</a></section>;
 return <PreviewScreen store={store} settings={normalizeSettings(store.settings)} rows={rows} assets={assets} device={device} setDevice={D} title="Sua loja online"><div className="kf243-preview-actions"><button type="button" className="primary" onClick={()=>onEdit('identity')}><AppIcon name="settings"/> Personalizar</button><button type="button" onClick={()=>onEdit('banners')}><AppIcon name="visual_admin"/> Banners</button><button type="button" onClick={()=>onEdit('announcements')}>Anúncios</button><a href={'/'+store.slug} target="_blank" rel="noreferrer">Abrir loja ↗</a></div></PreviewScreen>
}
