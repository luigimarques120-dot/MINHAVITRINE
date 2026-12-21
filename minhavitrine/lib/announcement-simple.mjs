// Public announcement presentation is deliberately independent of store colors.
export const DEFAULT_ANNOUNCEMENT = 'Descubra sua próxima fragrância';
export const ANNOUNCEMENT_BAR_STYLE = Object.freeze({
  background: '#000000', color: '#ffffff', width: '100%', maxWidth: 'none',
  minHeight: 28, boxSizing: 'border-box', padding: '6px 14px', margin: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  textAlign: 'center', fontSize: 12, fontWeight: 600, lineHeight: '16px',
  letterSpacing: 'normal', border: 0, borderRadius: 0, overflowWrap: 'anywhere'
});
export function announcementText(settings = {}) {
  // Older stores may have several messages. Show the first nonempty message,
  // without changing stored settings. Missing settings get the default.
  const messages = Array.isArray(settings?.announcements) ? settings.announcements : [DEFAULT_ANNOUNCEMENT];
  return messages.find(text => typeof text === 'string' && text.trim()) || '';
}
export function visibleAnnouncement(settings = {}) {
  return settings?.announcement_visible === false ? '' : announcementText(settings).trim();
}
