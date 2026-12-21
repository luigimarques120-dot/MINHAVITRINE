import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {announcementText,visibleAnnouncement,ANNOUNCEMENT_BAR_STYLE,DEFAULT_ANNOUNCEMENT} from '../lib/announcement-simple.mjs';
import {normalizeSettings} from '../lib/vitrine-config.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('new stores and demo get the default enabled message',()=>{
 assert.equal(visibleAnnouncement(normalizeSettings({})),DEFAULT_ANNOUNCEMENT);
 assert.equal(visibleAnnouncement({whatsapp:'55'}),DEFAULT_ANNOUNCEMENT);
});
test('legacy store colors and rotation do not affect the universal style',()=>{
 const settings={announcements:['Minha oferta','Outra oferta'],announcement_style:{background:'#aa0000',text:'#000000',arrows:true,effect:'slide'}};
 assert.equal(visibleAnnouncement(normalizeSettings(settings)),'Minha oferta');
 assert.deepEqual(settings.announcements,['Minha oferta','Outra oferta']);
 assert.equal(ANNOUNCEMENT_BAR_STYLE.background,'#000000');
 assert.equal(ANNOUNCEMENT_BAR_STYLE.color,'#ffffff');
 assert.equal(ANNOUNCEMENT_BAR_STYLE.width,'100%');
 assert.equal(ANNOUNCEMENT_BAR_STYLE.minHeight,28);
});
test('existing hidden stores and empty messages stay hidden',()=>{
 assert.equal(visibleAnnouncement(normalizeSettings({announcement_visible:false})), '');
 for(const announcements of [[],[''],['  '],[null]]) assert.equal(visibleAnnouncement({announcements}), '');
 assert.equal(announcementText({announcements:['','Minha mensagem']}),'Minha mensagem');
});
test('editor and storefront share the fixed style without a carousel',()=>{
 const s=read('lib/storefront.js'), e=read('lib/announcement-editor.js');
 assert.match(s,/visibleAnnouncement\(s\)/);
 assert.match(s,/style=\{ANNOUNCEMENT_BAR_STYLE\}/);
 assert.doesNotMatch(s,/announceStyle|Anúncio anterior|Próximo anúncio/);
 assert.match(e,/style=\{ANNOUNCEMENT_BAR_STYLE\}/);
 assert.match(e,/update\('announcements',\[e.target.value\]\)/);
 assert.match(e,/update\('announcement_visible',e.target.checked\)/);
 assert.doesNotMatch(e,/type="color"|<select|<textarea/);
});
test('demo and customer pages share storefront',()=>{
 const s=read('app/[slug]/page.js'); assert.match(s,/slug==='demo'/); assert.match(s,/<Storefront/);
});
