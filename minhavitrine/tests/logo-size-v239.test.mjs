import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeSettings} from '../lib/vitrine-config.mjs';
import {demoVisualSettings,validateLanding} from '../lib/landing-config.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('both storefronts persist independent logo sizes with unchanged defaults',()=>{
 assert.equal(normalizeSettings({}).logo_size,100);
 assert.equal(demoVisualSettings(validateLanding({})).logo_size,100);
 assert.equal(demoVisualSettings(validateLanding({demoLogoSize:150})).logo_size,150);
 assert.equal(normalizeSettings({logo_size:125}).logo_size,125);
 assert.equal(normalizeSettings({logo_size:200}).logo_size,150);
 assert.match(read('lib/server.js'),/o\.logo_size=n/);
 assert.match(read('lib/storefront.js'),/--logo-scale':s.logo_size\/100/);
});
test('both panels use the same visible range and preserve the setting in the live previews',()=>{
 assert.match(read('lib/landing-admin.js'),/<LogoSizeControl value=\{config.demoLogoSize\} onChange=\{v=>change\('demoLogoSize',v\)\}/);
 assert.match(read('lib/visual-editor.js'),/<LogoSizeControl value=\{draft.logo_size\} onChange=\{v=>update\('logo_size',v\)\}/);
 assert.match(read('lib/logo-size-control.js'),/min="80" max="150" step="5"/);
 assert.match(read('lib/logo-size-control.js'),/onChange\(100\)/);
 assert.match(read('app/style.css'),/max-width:min\(100%,calc\(225px \* var\(--logo-scale,1\)\)\)/);
});
