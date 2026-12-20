import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('only the original is visible in solid header; only the white mask in transparent header',()=>{
 const css=read('app/style.css');
 for(const [state,layer,opacity] of [['solid','normal',1],['solid','white',0],['transparent','normal',0],['transparent','white',1]]){
  const name=layer==='normal'?'kf25-logo-normal':'kf27-logo-white';
  assert.match(css,new RegExp('\\.is-'+state+' \\.retail-logo \\.kf25-logo-stack \\.'+name+'\\{opacity:'+opacity+'[;} ]'));
 }
 assert.doesNotMatch(css,/\.is-transparent \.retail-logo \.kf25-logo-stack \.storelogo\{filter:brightness\(0\)/);
 assert.match(css,/\.kf27-filter-def\{position:absolute/);
});
test('demo admin and merchant admin use the same masked logo preview',()=>{
 for(const f of ['lib/landing-admin.js','lib/visual-editor.js']) assert.match(read(f),/<HeaderLogo [^>]+overlay[^>]+preview/);
 assert.match(read('lib/header-logo.js'),/filter:`url\("#\$\{id\}"\) drop-shadow/);
 assert.match(read('lib/storefront.js'),/overlayHeader&&!scrolled&&!menu\?'is-transparent':'is-solid'/);
});
