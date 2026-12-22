'use client';
import AnnouncementBar from './announcement-bar';
import {DEFAULT_ANNOUNCEMENT} from './announcement-simple.mjs';
export default function AnnouncementEditor({draft,update}) {
 const enabled=draft.announcement_visible!==false;
 const messages=(Array.isArray(draft.announcements)?draft.announcements:[DEFAULT_ANNOUNCEMENT]).slice(0,6);
 const change=(i,value)=>update('announcements',messages.map((text,index)=>index===i?value:text));
 return <div className="kf243-ann-editor" style={{display:'grid',gap:12}}>
  <h3>Barra de anúncios</h3>
  <label className="check"><input type="checkbox" checked={enabled} onChange={e=>update('announcement_visible',e.target.checked)}/> Mostrar barra na loja</label>
  {messages.map((text,i)=><div className="kf22-ann-row" key={i}><label>Mensagem {i+1}<input maxLength={140} value={text||''} placeholder={DEFAULT_ANNOUNCEMENT} disabled={!enabled} onChange={e=>change(i,e.target.value)}/></label><button type="button" disabled={!enabled} onClick={()=>update('announcements',messages.filter((_,index)=>index!==i))}>Remover</button></div>)}
  {messages.length<6&&<button type="button" disabled={!enabled} onClick={()=>update('announcements',[...messages,''])}>Adicionar mensagem</button>}
  {enabled&&<div><small>Prévia</small><AnnouncementBar settings={draft} previewOnly/></div>}
 </div>;
}
