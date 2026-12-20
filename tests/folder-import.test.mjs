import test from 'node:test';import assert from 'node:assert/strict';import {validateFolder} from '../lib/folder-import-core.mjs';
const meta={name:'Lattafa Asad Eau de Parfum Masculino 100ml',brand:'Lattafa',gender:'Masculino',category_ids:['arabes-masculinos'],variants:[{volume_ml:100,suggested_price:99}],files:['capa.webp','foto-02.webp']};const files=new Map([['capa.webp',{size:100}],['foto-02.webp',{size:100}]]);
test('folder valid, no imported price',()=>{const x=validateFolder(meta,files);assert.equal(x.product.variants[0].suggested_price,null);assert.equal(x.images.length,2);});
test('missing image',()=>assert.throws(()=>validateFolder(meta,new Map())));
test('invalid category',()=>assert.throws(()=>validateFolder({...meta,category_ids:['other']},files)));
test('missing cover',()=>assert.throws(()=>validateFolder({...meta,files:['foto-02.webp']},files)));
