import 'server-only';
import {db} from './server';
export async function visualAssets(admin=false){const rows=[];for(let i=0;i<10;i++){const r=await db(`mv_visual_assets?select=*&order=position.asc,id.asc&limit=500&offset=${i*500}${admin?'':'&active=eq.true'}`);rows.push(...r);if(r.length<500)break;}return rows;}
export async function publicVisualAssets(){try{return await visualAssets();}catch(e){console.warn('[MV_VISUAL] Biblioteca indisponível; mantendo imagens existentes.');return [];}}
