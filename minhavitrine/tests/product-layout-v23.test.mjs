import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeSettings} from '../lib/vitrine-config.mjs';
import {demoVisualSettings,validateLanding} from '../lib/landing-config.mjs';
import {merchantSettingsPatch,centralMediaSettings} from '../lib/merchant-library-policy.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('existing merchants retain carousel; new choices persist independently and category layout is untouched',()=>{
 const base=normalizeSettings({});assert.equal(base.product_layout,'carousel');assert.equal(base.header_transparent,true);
 const patch=merchantSettingsPatch(base,{product_layout:'grid',header_transparent:false});
 const updated=centralMediaSettings({...base,...patch});assert.equal(updated.product_layout,'grid');assert.equal(updated.header_transparent,false);assert.deepEqual(updated.categories,base.categories);
 assert.equal(normalizeSettings({product_layout:'bad'}).product_layout,'carousel');
});
test('demo uses grid by default but admin can switch back independently',()=>{
 assert.equal(demoVisualSettings(validateLanding({})).product_layout,'grid');
 const config=validateLanding({demoProductLayout:'carousel',demoHeaderTransparent:false});
 assert.equal(demoVisualSettings(config).product_layout,'carousel');assert.equal(demoVisualSettings(config).header_transparent,false);
});
test('editor has both controls and passes draft to shared storefront preview and save',()=>{
 const editor=read('lib/visual-editor.js');assert.match(editor,/ProductLayoutControl value=\{draft.product_layout\}/);assert.match(editor,/role="switch" checked=\{draft.header_transparent\}/);assert.match(editor,/api\('settings',\{settings:draft\}\)/);assert.match(editor,/<PreviewScreen[^>]*settings=\{draft\}/);assert.match(read('lib/merchant-preview.js'),/<Storefront/);
});
test('home grid is capped and preserves tabs, existing category circles and full catalog',()=>{
 const s=read('lib/storefront.js');assert.match(s,/function homeGrid\(items\).*items.slice\(0,8\)/);assert.match(s,/action&&s.product_layout==='grid'/);assert.match(s,/s.product_layout==='grid'&&items.length/);assert.match(s,/case 'categories':return <CategoryCircles/);assert.match(s,/if\(showProducts\)return <CatalogResults/);assert.match(s,/canOverlayHeader\(s.sections,banners,showProducts\|\|!!product,s.header_transparent\)/);
 const css=read('app/premium-v22.css');assert.match(css,/repeat\(4,minmax\(0,1fr\)\)/);assert.match(css,/repeat\(2,minmax\(0,1fr\)\)/);assert.match(css,/nth-child\(n\+5\)\{display:none\}/);
});
