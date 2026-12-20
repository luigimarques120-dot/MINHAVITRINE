import test from 'node:test';
import assert from 'node:assert/strict';
import {homeCardTitle,homeCardOffer} from '../lib/home-card.mjs';
const row=(price,volume=100,stock=null)=>({price,stock,variants:{volume_ml:volume}});
test('short display name keeps Miss Dior and concentration',()=>{
 const p={name:'Miss Dior Rose N’Roses Eau de Toilette Feminino',brand:'Dior'};
 assert.equal(homeCardTitle(p),'Miss Dior Rose N’Roses EDT');
 assert.equal(p.name,'Miss Dior Rose N’Roses Eau de Toilette Feminino');
 assert.equal(homeCardTitle({name:'Dior Homme Eau de Parfum Masculino 100 ml',brand:'Dior'}),'Dior Homme EDP');
 assert.equal(homeCardTitle({name:'Perfume Lattafa Yara Eau de Parfum Feminino 100 ml',brand:'Lattafa'}),'Yara EDP');
});
test('multiple volumes show actual lowest available price and route to selection',()=>{
 const a=row(259.9),b=row(149.9,50),c=row(99.9,30,0);
 assert.deepEqual(homeCardOffer({volumes:[a,b,c]}),{row:b,from:true,chooseVolume:true,soldOut:false});
});
test('unknown prices are not turned into false minimums',()=>{
 const a=row(259.9),b=row(null,50);
 assert.deepEqual(homeCardOffer({volumes:[a,b]}),{row:b,from:false,chooseVolume:true,soldOut:false});
});
test('single volume can be added directly and unavailable stock remains unavailable',()=>{
 const a=row(259.9);assert.equal(homeCardOffer({volumes:[a]}).chooseVolume,false);
 assert.equal(homeCardOffer({volumes:[row(99,100,0)]}).soldOut,true);
});
