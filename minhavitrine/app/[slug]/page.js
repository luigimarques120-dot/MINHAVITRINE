import {cache} from 'react';
import {readAllPages,mergeProductDetails} from '../../lib/paged-rows.mjs';
import {attachFragrances} from '../../lib/fragrance-server';
import {landingConfig} from '../../lib/landing-server';
import {demoVisualSettings,platformLogo} from '../../lib/landing-config.mjs';
import {demoRows,demoSettings,productId} from '../../lib/product-page.mjs';
import {publicVisualAssets} from '../../lib/visual-library-server';
import {applyMerchantVisualLibrary} from '../../lib/merchant-library-policy.mjs';
import {applyVisualLibrary} from '../../lib/visual-library.mjs';
import {available,normalizeSettings} from '../../lib/vitrine-config.mjs';
import {whatsappReady} from '../../lib/whatsapp';
import {db,q} from '../../lib/server';
import Storefront from '../../lib/storefront';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
const publicStore=cache(async slug=>(await db(`stores?slug=eq.${q(slug)}&select=id,name,slug,active,settings,plan,expires_at`))[0]);
const visualForRequest=cache(publicVisualAssets);
const demoProducts=async(selectedId)=>readAllPages((offset,limit)=>db(`products?active=eq.true&select=id,name,brand,gender,${selectedId?'description,':''}images,active,category_ids,concentration,variants(id,volume_ml,images)&order=id&limit=${limit}&offset=${offset}${selectedId?'&id=eq.'+q(selectedId):''}`),{size:250});
const asDemoRows=products=>products.flatMap(({variants,...p})=>(variants||[]).map(v=>({variant_id:v.id,price:null,stock:null,variants:{...v,products:p}})));
const storeRows=(id,selectedId)=>readAllPages((offset,limit)=>db(`listings?store_id=eq.${q(id)}&active=eq.true&select=variant_id,price,stock,variants!inner(volume_ml,images,products!inner(id,name,brand,gender,${selectedId?'description,':''}images,active,category_ids,concentration))&variants.products.active=eq.true&order=variant_id&limit=${limit}&offset=${offset}${selectedId?'&variants.products.id=eq.'+q(selectedId):''}`));

export async function generateMetadata({params}){const {slug}=await params;try{const store=slug==='demo'?{name:'Katalogo Fácil | Demonstração',settings:{}}:await publicStore(slug);if(!store||(slug!=='demo'&&!available(store)))return {};const s=applyVisualLibrary(normalizeSettings(store.settings),await visualForRequest());return {title:store.name,description:'Descubra sua próxima fragrância',...(s.favicon?{icons:{icon:s.favicon}}:{}),...(s.share?{openGraph:{title:store.name,description:'Descubra sua próxima fragrância',images:[s.share]}}:{})};}catch{return {};}}

export default async function Page({params,productSegment,searchParams}){const {slug}=await params;const initialCatalog=await searchParams||{};const preferredVolume=productSegment?initialCatalog.volume:null;const selectedId=productSegment?productId(productSegment):null;if(selectedId&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(selectedId))notFound();const assets=await visualForRequest();if(slug==='demo'){const config=await landingConfig();let rows=[],demoUnavailable=false;try{rows=asDemoRows(await demoProducts(null));if(selectedId)rows=mergeProductDetails(rows,await attachFragrances(asDemoRows(await demoProducts(selectedId))));}catch(e){demoUnavailable=true;console.warn('[MV_DEMO] Biblioteca indisponível:',e?.message||'erro');}if(selectedId&&!rows.some(r=>String(r.variants.products.id)===selectedId))notFound();return <Storefront initialCatalog={initialCatalog} store={{name:'Katalogo Fácil',slug:'demo',settings:{...demoVisualSettings(config,applyVisualLibrary(normalizeSettings(demoSettings),assets)),footer_logo:platformLogo(config)}}} rows={demoRows(rows)} productId={selectedId} preferredVolume={preferredVolume} demo demoUnavailable={demoUnavailable}/>;}let s;try{s=await publicStore(slug);}catch{return <main className="empty">Configure o Supabase para acessar esta loja.</main>;}if(!s)notFound();if(!available(s))return <main className="empty">Esta vitrine está temporariamente indisponível.</main>;let rows;try{rows=await storeRows(s.id,null);if(selectedId)rows=mergeProductDetails(rows,await attachFragrances(await storeRows(s.id,selectedId)));}catch(e){console.warn('[MV_VITRINE] Catálogo indisponível',e?.message||'erro');return <main className="empty"><h1>Não foi possível carregar o catálogo</h1><p>Tente novamente em instantes.</p><a href={'/'+encodeURIComponent(slug)}>Voltar à vitrine</a></main>;}if(selectedId&&!rows.some(r=>String(r.variants.products.id)===selectedId))notFound();return <Storefront initialCatalog={initialCatalog} productId={selectedId} preferredVolume={preferredVolume} store={{...s,settings:applyMerchantVisualLibrary(normalizeSettings(s.settings),assets),automatic:s.plan==='profissional'&&whatsappReady()}} rows={rows}/>;}
