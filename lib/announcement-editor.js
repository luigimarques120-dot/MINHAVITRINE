'use client';
import {announcementText, ANNOUNCEMENT_BAR_STYLE, DEFAULT_ANNOUNCEMENT} from './announcement-simple.mjs';
export default function AnnouncementEditor({draft,update}) {
  const enabled = draft.announcement_visible !== false;
  const message = announcementText(draft);
  return <div className="kf243-ann-editor" style={{display:'grid',gap:12}}>
    <h3>Barra de anúncios</h3>
    <label className="check"><input type="checkbox" checked={enabled} onChange={e=>update('announcement_visible',e.target.checked)}/> Mostrar barra na loja</label>
    <label>Texto da barra<input maxLength={140} value={message} placeholder={DEFAULT_ANNOUNCEMENT} disabled={!enabled} onChange={e=>update('announcements',[e.target.value])}/></label>
    {enabled&&message.trim()&&<div><small>Prévia</small><div className="kf243-ann-sample" style={ANNOUNCEMENT_BAR_STYLE}>{message}</div></div>}
  </div>;
}
