import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canOverlayHeader,cartQuantity,bagTotal,headerIsSolid} from '../lib/storefront-v12.mjs';
test('transparent header only above first visible banner on home',()=>{
 const b=[{image:'photo.webp'}];const s=[{id:'categories',visible:false},{id:'banners'},{id:'products'}];
 assert.equal(canOverlayHeader(s,b,false),true);assert.equal(canOverlayHeader(s,b,true),false);assert.equal(canOverlayHeader(s,[],false),false);assert.equal(canOverlayHeader([{id:'categories'},...s],b,false),false);
});
test('bag quantity cannot exceed stock or go below zero',()=>{assert.equal(cartQuantity(2,1,2),2);assert.equal(cartQuantity(1,-1,5),0);assert.equal(cartQuantity(2,-2,null),0);assert.equal(cartQuantity(2,1,null),3);assert.equal(cartQuantity(0,1,0),0);});
test('subtotal preserves price on request',()=>{assert.equal(bagTotal([{variant_id:'a',price:12},{variant_id:'b',price:20}],{a:2,b:1}),44);assert.equal(bagTotal([{variant_id:'a',price:null}],{a:1}),null);});

test('header uses stable scroll thresholds in both directions',()=>{
 assert.equal(headerIsSolid(false,0),false);assert.equal(headerIsSolid(false,35),false);
 assert.equal(headerIsSolid(false,36),true);assert.equal(headerIsSolid(true,25),true);
 assert.equal(headerIsSolid(true,13),true);assert.equal(headerIsSolid(true,12),false);
 assert.equal(headerIsSolid(true,-5),false);
});

test('header overlay can be disabled explicitly',()=>{assert.equal(canOverlayHeader([{id:'banners',visible:true}],[{image:'a'}],false,false),false);assert.equal(canOverlayHeader([{id:'banners',visible:true}],[{image:'a'}],false,true),true);});
