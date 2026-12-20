import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VISUAL_TYPES} from '../lib/visual-library.mjs';
import {bannerName} from '../lib/visual-bulk.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('new recommended hero sizes are consistent in admin, merchant and library',()=>{
 assert.equal(VISUAL_TYPES.find(x=>x[0]==='hero')[2],'1920 × 800 desktop / 1080 × 1350 mobile');
 for(const file of ['lib/landing-admin.js','lib/visual-editor.js','lib/visual-library-panel.js']){const s=read(file);assert.match(s,/1920 × 800/);assert.match(s,/1080 × 1350/);assert.doesNotMatch(s,/1920 × 700|1080 × 810/)}
 assert.equal(VISUAL_TYPES.find(x=>x[0]==='promo')[2],'1080 × 540');
});
test('responsive hero frame contains art and preserves desktop-only mobile fallback',()=>{
 const css=read('app/style.css').split('/* V21.11')[1];assert.match(css,/aspect-ratio:12\/5/);assert.match(css,/@container\(max-width:700px\)/);assert.match(css,/aspect-ratio:4\/5/);assert.match(css,/object-fit:contain;object-position:center bottom/);assert.match(css,/desktop-only-banner/);assert.match(css,/var\(--header-height,110px\)/);assert.match(css,/:not\(\.hero-v11-fallback\)/);
});
test('bulk import pairs new resolution filenames as well as old ones',()=>{
 for(const [pc,mob] of [['banner-perfumes-pc-1920x800.webp','banner-perfumes-mobile-1080x1350.webp'],['banner-perfumes-pc-1920x700(1).webp','banner-perfumes-mobile-1080x810(1).webp']]){assert.deepEqual(bannerName(pc),{name:'banner perfumes',mobile:false});assert.deepEqual(bannerName(mob),{name:'banner perfumes',mobile:true})}
});
