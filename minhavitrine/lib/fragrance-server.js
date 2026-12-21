import 'server-only';
import {db} from './server';
import {publicFragrance,createNoteMatcher} from './fragrance-model.mjs';
export async function noteImages(){const out=[];for(let offset=0;;){const rows=await db(`mv_note_images?select=note_key,label,image&order=note_key&limit=500&offset=${offset}`);out.push(...rows);if(!rows.length)break;offset+=rows.length;}return out;}
export async function attachFragrances(rows){
 const ids=[...new Set(rows.map(r=>r.variants?.products?.id).filter(Boolean))];if(!ids.length)return rows;
 let images=[];try{images=await noteImages();}catch{console.warn('[MV_FRAGRANCE] Biblioteca de imagens indisponível.');}
 const matcher=createNoteMatcher(images),profiles=new Map();
 try{for(let i=0;i<ids.length;i+=80){const result=await db(`mv_fragrance_profiles?select=product_id,profile&published=eq.true&product_id=in.(${ids.slice(i,i+80).join(',')})`);for(const p of result)profiles.set(p.product_id,publicFragrance(p.profile,images,matcher));}}catch{console.warn('[MV_FRAGRANCE] Fichas indisponíveis; mantendo descrição original.');}
 const products=new Map();return rows.map(r=>{const p=r.variants?.products;if(!p?.id)return r;if(!products.has(p.id)){const f=profiles.get(p.id);products.set(p.id,f?{...p,fragrance:f}:{...p,fragrance_visual:matcher.visuals([],p.description)});}return {...r,variants:{...r.variants,products:products.get(p.id)}};});
}
