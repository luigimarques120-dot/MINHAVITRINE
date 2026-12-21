// A fixed black theme, with rotation only when multiple messages are available.
export const DEFAULT_ANNOUNCEMENT = 'Descubra sua próxima fragrância';
export const DEFAULT_MESSAGES = Object.freeze([DEFAULT_ANNOUNCEMENT,'Fragrâncias para todos os momentos','Encontre o perfume ideal para presentear']);
export const ANNOUNCEMENT_INTERVAL = 4000;
export function announcementText(settings = {}) {
  const messages = Array.isArray(settings?.announcements) ? settings.announcements : [DEFAULT_ANNOUNCEMENT];
  return messages.find(text => typeof text === 'string' && text.trim()) || '';
}
export function announcementMessages(settings = {}) {
  if (settings?.announcement_visible === false) return [];
  const raw = Array.isArray(settings?.announcements) ? settings.announcements : [DEFAULT_ANNOUNCEMENT];
  const messages = [...new Set(raw.filter(t=>typeof t==='string').map(t=>t.trim()).filter(Boolean))].slice(0,6);
  return messages.length===1 && messages[0]===DEFAULT_ANNOUNCEMENT ? [...DEFAULT_MESSAGES] : messages;
}
export function visibleAnnouncement(settings = {}) {return announcementMessages(settings)[0] || '';}
export const ANNOUNCEMENT_BAR_STYLE = Object.freeze({background:'#000000',color:'#ffffff',width:'100%',maxWidth:'none',minHeight:'var(--kf-ann-min, 44px)',boxSizing:'border-box',padding:'10px 16px',margin:0,display:'grid',placeItems:'center',textAlign:'center',fontSize:'var(--kf-ann-font, 13px)',fontWeight:500,fontFamily:'var(--kf-font-heading, Montserrat, Arial, sans-serif)',lineHeight:'1.4',letterSpacing:'normal',border:0,borderBottom:'1px solid #ffffff26',borderRadius:0,overflowWrap:'anywhere'});
