export const setupSteps=[
 {id:'identidade',title:'Identidade da loja',description:'Adicione sua logo e escolha as cores.',tab:'settings',editor:'identity'},
 {id:'banners',title:'Escolha seus banners',description:'Use a biblioteca de artes ou envie seus banners.',tab:'settings',editor:'banners'},
 {id:'catalogo',title:'Escolha seus produtos',description:'Adicione perfumes ao seu catálogo.',tab:'library'},
 {id:'precos',title:'Configure seus preços',description:'Revise os preços e a disponibilidade dos produtos.',tab:'listings'},
 {id:'atendimento',title:'Configure seu atendimento',description:'Informe seu WhatsApp e Instagram.',tab:'settings',editor:'contacts'},
 {id:'revisao',title:'Revise sua loja',description:'Confira a vitrine completa e compartilhe o endereço.',tab:'merchant_home'}
];
export const editorPages={identity:'identidade',banners:'banners',contacts:'atendimento',announcements:'anuncios',sections:'secoes',categories:'categorias',featured:'destaques',brands:'marcas',benefits:'beneficios'};
const paths={merchant_home:'',library:'catalogo',listings:'produtos',orders:'pedidos',merchant_ai:'assistente',account:'senha'};
export function merchantPath(tab,editor='hub'){
 if(tab==='settings')return '/painel/visual'+(editorPages[editor]?'/'+editorPages[editor]:'');
 if(tab==='prices')return '/painel/precos';
 if(tab==='setup')return '/painel/configuracao';
 return '/painel'+(paths[tab]?'/'+paths[tab]:'');
}
export function setupPath(step){return '/painel/configuracao'+(setupSteps.some(s=>s.id===step)?'/'+step:'');}
export function merchantRoute(pathname){const p=String(pathname||'').replace(/\/+$/,'').split('/').filter(Boolean);const [root,area,detail,...rest]=p;const home={tab:'merchant_home',editor:'hub',guide:false};if(root!=='painel'||rest.length)return home;
 if(area==='configuracao'){const step=setupSteps.find(s=>s.id===detail);return step?{...home,tab:step.tab,editor:step.editor||'hub',guide:true,step:step.id,prices:step.id==='precos'}:{...home,tab:'setup',guide:true};}
 if(area==='visual'){return {...home,tab:'settings',editor:Object.keys(editorPages).find(k=>editorPages[k]===detail)||'hub'};}
 if(detail)return home;if(area==='precos')return {...home,tab:'listings',prices:true};return {...home,tab:Object.keys(paths).find(k=>paths[k]===area)||'merchant_home'};
}
export function setupProgress(value){const input=value&&typeof value==='object'?value:{};const states={};for(const {id} of setupSteps)if(['done','skipped'].includes(input.states?.[id]))states[id]=input.states[id];return {version:1,states,finished:input.finished===true&&setupSteps.every(s=>states[s.id])};}
export function nextSetup(value){const p=setupProgress(value);return setupSteps.find(s=>!p.states[s.id])?.id||'revisao';}
export function advanceSetup(value,id,status){if(!setupSteps.some(s=>s.id===id)||!['done','skipped'].includes(status))throw Error('Etapa inválida');const p=setupProgress(value);p.states[id]=status;p.finished=setupSteps.every(s=>p.states[s.id]);return p;}
export function shouldStartSetup(store){return !!store?.settings?.onboarding&&!setupProgress(store.settings.onboarding).finished;}
