import {available,normalizeSettings} from '../../lib/vitrine-config.mjs';
import {whatsappReady} from '../../lib/whatsapp';
import {db,q} from '../../lib/server';
import Storefront from '../../lib/storefront';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Page({params}){const {slug}=await params;if(slug==='demo')return <Storefront store={{name:'Maison Perfumaria',slug:'demo',settings:normalizeSettings({})}} rows={[]} demo/>;let s;try{s=(await db(`stores?slug=eq.${q(slug)}&select=id,name,slug,active,settings,plan,expires_at`))[0];}catch{return <main className="empty">Configure o Supabase para acessar esta loja.</main>;}if(!s)notFound();if(!available(s))return <main className="empty">Esta vitrine está temporariamente indisponível.</main>;let rows=[];for(let i=0;i<20;i++){const r=await db(`listings?store_id=eq.${s.id}&active=eq.true&select=variant_id,price,stock,variants!inner(volume_ml,images,products!inner(id,name,brand,gender,description,images,active,category_ids,concentration))&variants.products.active=eq.true&order=variant_id&limit=500&offset=${i*500}`);rows.push(...r);if(r.length<500)break;}return <Storefront store={{...s,settings:normalizeSettings(s.settings),automatic:whatsappReady()}} rows={rows}/>;}
