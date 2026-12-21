export const setupSteps=[
 {id:'identidade',title:'Sua logo e cores',description:'Deixe a loja com sua identidade.',tab:'settings',editor:'identity',icon:'settings'},
 {id:'catalogo',title:'Produtos e preços',description:'Escolha os perfumes e ajuste os valores.',tab:'library',icon:'listings'},
 {id:'atendimento',title:'WhatsApp e Instagram',description:'Receba pedidos e divulgue sua loja.',tab:'settings',editor:'contacts',icon:'orders'}
];
export const editorPages={identity:'identidade',banners:'banners',contacts:'atendimento',announcements:'anuncios',sections:'secoes',categories:'categorias',featured:'destaques',brands:'marcas',benefits:'beneficios'};
const paths={merchant_home:'',library:'catalogo',listings:'produtos',orders:'pedidos',merchant_ai:'assistente',account:'senha'};
export function merchantPath(tab,editor='hub'){
 if(tab==='settings')return '/painel/visual'+(editorPages[editor]?'/'+editorPages[editor]:'');
 if(tab==='prices')return '/painel/precos';
 if(tab==='setup')return '/painel/configuracao';
 return '/painel'+(paths[tab]?'/'+paths[tab]:'');
}
export function setupPath(step){return '/painel/configuracao'+(setupSteps.some(s=>s.id===step)||step==='precos'?'/'+step:'');}
export function merchantRoute(pathname){const p=String(pathname||'').replace(/\/+$/,'').split('/').filter(Boolean);const [root,area,detail,...rest]=p;const home={tab:'merchant_home',editor:'hub',guide:false};if(root!=='painel'||rest.length)return home;
 if(area==='configuracao'){
  // Preserve links from the old six-step guide. Banners are optional; prices share the product step.
  if(detail==='banners')return {...home,tab:'settings',editor:'banners'};
  if(detail==='revisao')return home;
  if(detail==='precos')return {...home,tab:'listings',guide:true,step:'catalogo'};
  const step=setupSteps.find(s=>s.id===detail);return step?{...home,tab:step.tab,editor:step.editor||'hub',guide:true,step:step.id}:{...home,tab:'setup',guide:true};
 }
 if(area==='visual')return {...home,tab:'settings',editor:Object.keys(editorPages).find(k=>editorPages[k]===detail)||'hub'};
 if(detail)return home;if(area==='precos')return {...home,tab:'listings',prices:true};return {...home,tab:Object.keys(paths).find(k=>paths[k]===area)||'merchant_home'};
}
const valid=v=>v==='done'||v==='skipped';
export function setupProgress(value){
 const input=value&&typeof value==='object'?value:{},old=input.states||{},states={};
 for(const id of ['identidade','atendimento'])if(valid(old[id]))states[id]=old[id];
 if(input.version===2){if(valid(old.catalogo))states.catalogo=old.catalogo;}
 else if(valid(old.catalogo)&&valid(old.precos))states.catalogo=old.catalogo==='done'&&old.precos==='done'?'done':'skipped';
 // Old completed guides stay completed even when optional steps were skipped.
 if(input.version!==2&&input.finished===true&&['identidade','banners','catalogo','precos','atendimento','revisao'].every(id=>valid(old[id])))return {version:2,states,finished:true};
 return {version:2,states,finished:setupSteps.every(s=>valid(states[s.id]))};
}
export function nextSetup(value){const p=setupProgress(value);return setupSteps.find(s=>!p.states[s.id])?.id||null;}
export function advanceSetup(value,id,status){if(!setupSteps.some(s=>s.id===id)||!valid(status))throw Error('Etapa inválida');const p=setupProgress(value);p.states[id]=status;p.finished=setupSteps.every(s=>valid(p.states[s.id]));return p;}
export function shouldStartSetup(store){return !!store?.settings?.onboarding&&!setupProgress(store.settings.onboarding).finished;}
