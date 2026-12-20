import 'server-only';
import {db} from './server';
import {DEFAULT_LANDING,validateLanding} from './landing-config.mjs';
export async function landingConfig(strict=false){try{const rows=await db('kf_landing_settings?id=eq.1&select=config');return validateLanding(rows[0]?.config||{});}catch(e){if(strict)throw Error('Não foi possível carregar a página comercial. Confira a migração V21 e a conexão Supabase.');return {...DEFAULT_LANDING};}}
export async function saveLanding(input){const config=validateLanding(input);await db('kf_landing_settings?on_conflict=id','POST',{id:1,config},'resolution=merge-duplicates,return=minimal');return config;}
export async function landingProducts(){try{const rows=await db('products?active=eq.true&select=name,brand,images,variants(images)&order=name.asc&limit=24');return rows.filter(p=>p.name).map(p=>({name:p.name,brand:p.brand,image:[...(p.images||[]),...(p.variants||[]).flatMap(v=>v.images||[])].find(x=>typeof x==='string'&&/^https:\/\//i.test(x))})).filter(p=>p.image).slice(0,4);}catch{return [];}}
