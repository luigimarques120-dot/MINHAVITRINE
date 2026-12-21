import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {merchantPath,merchantRoute,setupPath,setupSteps} from '../lib/merchant-routes.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('home tools point to independent existing routes',()=>{for(const [tab,detail] of [['settings','identity'],['settings','banners'],['listings'],['prices'],['settings','categories'],['settings','brands'],['settings','announcements'],['settings','contacts']]){const p=merchantPath(tab,detail);assert.notEqual(p,'/painel');assert.match(read('app'+p+'/page.js'),/return null/);assert.notEqual(merchantRoute(p).tab,'merchant_home')}});
test('compact home preserves guide and status but removes duplicate preview actions',()=>{const d=read('lib/dashboard.js'),p=read('lib/merchant-preview.js');assert.match(d,/compactHome&&store&&available\(store\)&&!progress.finished/);assert.match(d,/route.guide&&store&&available\(store\)&&<MerchantPreview/);assert.match(d,/hidden=\{compactHome&&!!store\}/);assert.match(d,/navigator.clipboard.writeText\(url\)/);assert.match(p,/\{!compact&&<div className="kf243-preview-actions"/);assert.match(p,/dialog.current.showModal\(\)/);assert.match(p,/preview previewDevice=\{device\}/);for(const step of setupSteps)assert.equal(merchantRoute(setupPath(step.id)).guide,true)});
