// Pure interpretation and preview helpers; never execute model-generated code or SQL.
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const types=['add','remove','restore','price','stock','adjust_price'];
export function simpleCommands(text){
 const lines=text.trim().split(/[;\n]+|(?<=\d[,.]\d{2}),\s+(?=[^\d])/).map(x=>x.trim()).filter(Boolean);
 const ops=[];
 for(const line of lines){
  // A pasted list of perfume names and prices works without a model call.
  const m=line.match(/^(?:perfume\s+)?(.+?)\s+(?:R\$\s*)?(\d+(?:\.\d{3})*,\d{2}|\d+\.\d{2})$/i);
  if(!m||/\d[,.]\d{2}/.test(m[1])||/\b(altere|alterar|mude|remova|remover|exclua|excluir|aumente|reduza|estoque|adicione|incluir|coloque|retire|desative|ative|restaure|preço|preco|todos|todas|para)\b/i.test(m[1]))return null;
  const v=m[1].match(/^(.*?)\s+(\d+(?:[.,]\d+)?)\s*ml$/i);
  ops.push({type:'add',scope:'product',name:(v?v[1]:m[1]).trim(),volume:v?Number(v[2].replace(',','.')):null,value:Number(m[2].includes(',')?m[2].replace(/\./g,'').replace(',','.'):m[2]),all_volumes:false,price_mode:'custom'});
 }
 return ops.length?ops:null;
}
export function validateOperations(input){
 if(!Array.isArray(input)||!input.length||input.length>100)throw Error('Use de 1 a 100 comandos por prévia.');
 return input.map(o=>{
  if(!o||!types.includes(o.type)||!['product','brand','all'].includes(o.scope))throw Error('Comando não suportado.');
  if(o.scope!=='all'&&(typeof o.name!=='string'||!o.name.trim()||o.name.length>160))throw Error('Informe o nome do perfume ou marca.');
  if(o.type==='add'&&o.scope==='all')throw Error('Para incluir produtos, informe o perfume ou a marca.');
  const volume=o.volume==null?null:o.volume;
  if(volume!==null&&(typeof volume!=='number'||!Number.isFinite(volume)||volume<=0||volume>10000))throw Error('Volume inválido.');
  const value=o.value==null?null:o.value;
  const mode=o.price_mode||'keep';
  if(!['keep','custom','suggested','none'].includes(mode))throw Error('Modo de preço inválido.');
  if(value!==null&&(typeof value!=='number'||!Number.isFinite(value)))throw Error('Valor inválido.');
  if((o.type==='price'&&mode!=='none'&&mode!=='suggested')||(o.type==='add'&&mode==='custom')){if(value===null||value<0||value>999999)throw Error('Informe um preço válido.');}
  if(o.type==='stock'&&!Object.hasOwn(o,'value'))throw Error('Informe a quantidade.');
  if(o.type==='stock'&&value!==null&&(!Number.isSafeInteger(value)||value<0||value>1000000))throw Error('Estoque inválido.');
  if(o.type==='adjust_price'&&(value===null||value< -100||value>1000))throw Error('Percentual inválido.');
  return {type:o.type,scope:o.scope,name:String(o.name||'').trim(),volume,value,all_volumes:o.all_volumes===true,price_mode:mode};
 });
}
const state=x=>x?{price:x.price==null?null:Number(x.price),stock:x.stock==null?null:Number(x.stock),active:x.active===true}:null;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
function matches(products,o){
 if(o.scope==='all')return products;
 const name=normalize(o.name).replace(/^perfume /,'');
 if(!name)return [];
 if(o.scope==='brand')return products.filter(p=>normalize(p.brand)===name);
 const aliases=p=>{const n=normalize(p.name),b=normalize(p.brand);const bare=n.startsWith(b+' ')?n.slice(b.length+1):n;return [n,bare,`${b} ${bare}`,bare.replace(/\b(eau de parfum|eau de toilette|edp|edt|extrait de parfum)\b/g,'').trim()];};
 const exact=products.filter(p=>aliases(p).includes(name));
 if(exact.length)return exact;
 return products.filter(p=>aliases(p).some(a=>` ${a} `.includes(` ${name} `)));
}
export function buildPreview(raw,products,listings){
 const ops=validateOperations(raw), initial=new Map(listings.map(l=>[l.variant_id,state(l)])), changes=new Map(), issues=[];
 const current=id=>changes.has(id)?changes.get(id).after:initial.get(id)||null;
 for(const o of ops){
  let ps=matches(products,o);
  if(o.type!=='add')ps=ps.filter(p=>p.variants.some(v=>current(v.id)));
  if(!ps.length){issues.push(`${o.name||'Todos os produtos'}: não encontrado na ${o.type==='add'?'biblioteca':'sua vitrine'}.`);continue;}
  if(o.scope==='product'&&ps.length!==1){issues.push(`${o.name}: mais de um perfume encontrado (${ps.slice(0,6).map(p=>p.name).join(', ')}). Informe o nome completo.`);continue;}
  let targets=ps.flatMap(p=>p.variants.map(v=>({p,v}))).filter(({v})=>o.volume==null||Number(v.volume_ml)===o.volume);
  if(o.type!=='add')targets=targets.filter(({v})=>current(v.id)&&(o.type==='restore'?!current(v.id).active:current(v.id).active));
  if(!targets.length){issues.push(`${o.name||'Seleção'}: nenhum volume elegível.`);continue;}
  if(o.scope==='product'&&targets.length>1&&!o.all_volumes&&o.volume==null){issues.push(`${o.name}: informe o volume (${targets.map(({v})=>v.volume_ml+' ml').join(', ')}) ou diga todos os volumes.`);continue;}
  for(const {p,v} of targets){
   const old=current(v.id);let next=old?{...old}:{price:null,stock:null,active:true};
   if(o.type==='add'){next.active=true;if(o.price_mode==='custom')next.price=round(o.value);else if(o.price_mode==='none')next.price=null;else if(o.price_mode==='suggested'||!old)next.price=v.suggested_price==null?null:Number(v.suggested_price);}
   if(o.type==='remove')next.active=false;
   if(o.type==='restore')next.active=true;
   if(o.type==='stock')next.stock=o.value;
   if(o.type==='price')next.price=o.price_mode==='none'?null:o.price_mode==='suggested'?(v.suggested_price==null?null:Number(v.suggested_price)):round(o.value);
   if(o.type==='adjust_price'){if(next.price===null){issues.push(`${p.name} ${v.volume_ml} ml: sem preço para reajustar.`);continue;}next.price=round(next.price*(1+o.value/100));}
   if(next.price!==null&&(!Number.isFinite(next.price)||next.price<0||next.price>999999)){issues.push(`${p.name}: preço resultante fora do limite.`);continue;}
   const before=initial.get(v.id)||null;
   if(JSON.stringify(before)===JSON.stringify(next))changes.delete(v.id);else changes.set(v.id,{variant_id:v.id,name:p.name,brand:p.brand,volume:v.volume_ml,image:v.images?.[0]||p.images?.[0]||'',before,after:next});
   if(changes.size>500)throw Error('Até 500 volumes por prévia. Divida o comando em partes.');
  }
 }
 return {changes:[...changes.values()],issues:[...new Set(issues)].slice(0,100)};
}
