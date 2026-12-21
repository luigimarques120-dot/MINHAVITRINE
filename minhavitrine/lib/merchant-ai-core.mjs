// Pure interpretation and preview helpers; never execute model-generated code or SQL.
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const types=['add','remove','restore','price','stock','adjust_price'];
// Direct commands deliberately recognize a bounded grammar. Unknown/mixed requests
// are not partially executed; the optional model can interpret them instead.
const moneyPattern=String.raw`(?:R\$\s*)?(\d{1,3}(?:\.\d{3})+,\d{2}|\d+(?:[,.]\d{1,2})?)`;
const priceTail=new RegExp(String.raw`^(.+?)(?:\s+(?:por|para|a|=|[-–—:])\s*|\s*[-–—:=]\s*|\s+)${moneyPattern}$`,'i');
const numberBR=s=>Number(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s);
function target(raw){
 let name=raw.trim().replace(/^(?:(?:o|a|os|as|do|da|dos|das|de)\s+)+/i,'').replace(/^(?:perfumes?|produtos?)\s+(?:da\s+marca\s+|da\s+|de\s+)?/i,'').trim();
 let volume=null,all_volumes=false;
 if(/\s+(?:em\s+)?todos\s+os\s+volumes$/i.test(name)){all_volumes=true;name=name.replace(/\s+(?:em\s+)?todos\s+os\s+volumes$/i,'');}
 const vol=name.match(/\s+(\d+(?:[.,]\d+)?)\s*ml$/i);
 if(vol){volume=numberBR(vol[1]);name=name.slice(0,vol.index).trim();}
 return {scope:'product',name,volume,all_volumes};
}
function scopeTarget(raw){
 const n=normalize(raw);
 if(/^(?:todos|todas)(?: os| as)?(?: meus| minhas)?(?: produtos| perfumes| precos| fragrancias)?$/.test(n))return {scope:'all',name:'',volume:null,all_volumes:true};
 const brand=raw.match(/^(?:todos\s+os\s+)?(?:perfumes|produtos)\s+(?:da\s+marca\s+|da\s+|de\s+)(.+)$/i)||raw.match(/^(?:a\s+)?marca\s+(.+)$/i);
 if(brand)return {scope:'brand',name:brand[1].trim(),volume:null,all_volumes:true};
 if(/^(?:todos\s+os\s+)?(?:perfumes\s+)?(?:arabes|internacionais|importados)$/.test(n))return {scope:'category',name:/arabes$/.test(n)?'arabes':'importados',volume:null,all_volumes:true};
 return target(raw);
}
function directLine(line){
 let m;
 const norm=normalize(line);
 // Reject requests for destructive or administrative actions, relative stock and ambiguous discounts.
 if(/\b(excluir|exclua|apagar|apague|deletar|delete|senha|sql|outras lojas|biblioteca global)\b/.test(norm))return null;
 m=line.match(/^(aumente|aumentar|reduza|reduzir|diminua|diminui[r]?|reajuste|reajustar)\s+(.+?)\s+(?:em\s+)?([+-]?\d+(?:[,.]\d+)?)\s*%$/i);
 if(m){let v=numberBR(m[3]);if(/^(reduz|diminu)/i.test(m[1]))v=-Math.abs(v);else if(/^aument/i.test(m[1]))v=Math.abs(v);return {type:'adjust_price',...scopeTarget(m[2]),value:v};}
 m=line.match(/^(?:oculte|ocultar|retire|retirar|remova|remover|desative|desativar|esconda)\s+(?:os\s+)?pre[cç]os?\s+(?:de\s+|do\s+|da\s+)?(.+)$/i);
 if(m)return {type:'price',...scopeTarget(m[1]),price_mode:'none'};
 m=line.match(/^(?:desative|desativar|remova|remover)\s+(?:o\s+)?(?:controle\s+de\s+)?estoque\s+(?:do|da|de)\s+(.+)$/i);
 if(m)return {type:'stock',...scopeTarget(m[1]),value:null};
 m=line.match(/^(?:oculte|ocultar|retire|retirar|remova|remover|desative|desativar|esconda|restaure|restaurar|reative|reativar|ative|ativar)\s+(.+)$/i);
 if(m){if(/\d[,.]\d{2}|R\$|%|\bunidades?\b/i.test(m[1]))return null;return {type:/^(restaur|reativ|ativ)/i.test(line)?'restore':'remove',...scopeTarget(m[1])};}
 m=line.match(/^(?:coloque|coloca|defina|definir|ajuste)\s+(\d+)\s+unidades?\s+(?:do|da|de)\s+(.+)$/i);
 if(m)return {type:'stock',...scopeTarget(m[2]),value:Number(m[1])};
 m=line.match(/^(?:defina|definir|altere|alterar|ajuste|coloque)\s+(?:o\s+)?estoque\s+(?:do|da|de)\s+(.+?)\s+(?:para|em)\s+(\d+)(?:\s+unidades?)?$/i);
 if(m)return {type:'stock',...scopeTarget(m[1]),value:Number(m[2])};
 const explicitPrice=line.match(/^(?:altere|alterar|mude|mudar|atualize|atualizar|defina|definir|ajuste|ajustar)\s+(?:(?:o\s+)?pre[cç]o\s+(?:do|da|de)\s+)?(.+)$/i);
 const add=line.match(/^(?:quero|coloque|coloca|adicione|adicionar|inclua|incluir|insira|inserir)\s+(.+)$/i);
 const text=(explicitPrice||add)?.[1]||line;
 m=text.match(priceTail);
 if(m&&(/[,.]/.test(m[2])||explicitPrice||/[=:–—]|\s-\s|R\$|\s(?:por|para)\s/i.test(text))){const t=scopeTarget(m[1]);if(!t.name&&t.scope==='product'||/\b(estoque|unidades|precos|para|por|remova|retire|aumente|reduza)\b/.test(normalize(t.name)))return null;
  // Plain price lists include/reactivate products, while explicit price edits never do.
  const type=explicitPrice||t.scope==='all'||(!add&&t.scope!=='product')?'price':'add';return {type,...t,price_mode:'custom',value:numberBR(m[2])};}
 if(add&&!/\b(estoque|unidades?|precos?|para|por|todos os precos)\b/.test(normalize(text))&&!/\d[,.]\d{2}|R\$|%/.test(text))return {type:'add',...scopeTarget(text),price_mode:'keep'};
 return null;
}
export function simpleCommands(text){
 if(typeof text!=='string')return null;
 const lines=text.trim().split(/[;\n]+|(?<=\d[,.]\d{2}),\s+(?=[^\d])/).map(x=>x.trim()).filter(Boolean);
 if(!lines.length)return null;
 const ops=lines.map(directLine);return ops.every(Boolean)?ops:null;
}
export function validateOperations(input){
 if(!Array.isArray(input)||!input.length||input.length>100)throw Error('Use de 1 a 100 comandos por prévia.');
 return input.map(o=>{
  if(!o||!types.includes(o.type)||!['product','brand','category','all'].includes(o.scope))throw Error('Comando não suportado.');
  if(o.scope!=='all'&&(typeof o.name!=='string'||!o.name.trim()||o.name.length>160))throw Error('Informe o nome do perfume ou marca.');
  if(o.scope==='category'&&!['arabes','importados'].includes(o.name))throw Error('Categoria inválida.');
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
const canonicalBrand=s=>normalize(s).replace(/\s+perfumes?$/,'');
const meta=/\b(?:eau de parfum|eau de toilette|eau de cologne|extrait de parfum|edp|edt|edc|perfumes?|produtos?|arabes?|masculinos?|femininos?|unissex|original|pour homme|pour femme)\b/g;
const cleanName=s=>normalize(s).replace(meta,' ').replace(/\b\d+\s*ml\b/g,' ').replace(/\s+/g,' ').trim().replace(/\b(\d+)\s+(pm|am)\b/g,'$1$2');
function bareName(p){const b=canonicalBrand(p.brand);const n=cleanName(p.name);return (b?` ${n} `.replaceAll(` ${b} `,' '):n).trim().replace(/\s+/g,' ');}
function requestedName(name,p){let n=cleanName(name),b=canonicalBrand(p.brand);if(b)n=` ${n} `.replaceAll(` ${b} `,' ').trim();return n.replace(/\btradicional\b/g,' ').replace(/\s+/g,' ').trim();}
function matches(products,o){
 if(o.scope==='all')return products;
 if(o.scope==='brand')return products.filter(p=>canonicalBrand(p.brand)===canonicalBrand(o.name));
 if(o.scope==='category')return products.filter(p=>p.category_ids?.some(c=>c.startsWith(o.name+'-')));
 const name=normalize(o.name);if(!name)return [];
 let eligible=products.filter(p=>o.volume==null||p.variants.some(v=>Number(v.volume_ml)===o.volume));
 const concentration=name.match(/\b(eau de parfum|eau de toilette|eau de cologne|extrait de parfum|edp|edt|edc)\b/);
 const conc=s=>normalize(s).replace(/eau de parfum/g,'edp').replace(/eau de toilette/g,'edt').replace(/eau de cologne/g,'edc');
 if(concentration)eligible=eligible.filter(p=>conc(p.concentration)===conc(concentration[0])||` ${conc(p.name)} `.includes(` ${conc(concentration[0])} `));
 // Gender terms are preserved as disambiguators when explicitly typed.
 const gender=name.match(/\b(masculino|feminino|unissex|pour homme|pour femme)\b/);
 if(gender){const g=gender[0]==='pour homme'?'masculino':gender[0]==='pour femme'?'feminino':gender[0];eligible=eligible.filter(p=>normalize(p.gender)===g||` ${normalize(p.name)} `.includes(` ${gender[0]} `));}
 const exact=eligible.filter(p=>normalize(p.name)===name);if(exact.length)return exact;
 const canonical=eligible.filter(p=>{const n=requestedName(o.name,p);return n&&bareName(p)===n;});if(canonical.length)return canonical;
 // Never substitute a flanker when "tradicional" was requested. Partial names
 // are suggestions only; a single partial match is not authorization to modify it.
 return [];
}
function suggestions(products,o){
 const name=cleanName(o.name).replace(/\btradicional\b/g,'').trim();if(!name||o.scope!=='product')return [];
 function distance(a,b){let d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let e=[i];for(let j=1;j<=b.length;j++)e[j]=Math.min(e[j-1]+1,d[j]+1,d[j-1]+(a[i-1]===b[j-1]?0:1));d=e;}return d[b.length];}
 return products.filter(p=>o.volume==null||p.variants.some(v=>Number(v.volume_ml)===o.volume)).map(p=>{const b=bareName(p),n=requestedName(o.name,p);return {p,score:` ${b} `.includes(` ${n} `)?0:distance(b,n),n};}).filter(x=>x.n&&x.score<=Math.max(1,Math.min(2,Math.floor(x.n.length/4)))).sort((a,b)=>a.score-b.score).slice(0,5).map(x=>x.p.name);
}
export function buildPreview(raw,products,listings){
 products=products.filter(p=>p.active!==false);
 const ops=validateOperations(raw), initial=new Map(listings.map(l=>[l.variant_id,state(l)])), changes=new Map(), issues=[];
 const current=id=>changes.has(id)?changes.get(id).after:initial.get(id)||null;
 for(const o of ops){
  let ps=matches(products,o);
  if(o.type!=='add')ps=ps.filter(p=>p.variants.some(v=>current(v.id)));
  if(!ps.length){const hints=suggestions(o.type==='add'?products:products.filter(p=>p.variants.some(v=>current(v.id))),o);issues.push(`${o.name||'Todos os produtos'}: não encontrado na ${o.type==='add'?'biblioteca':'sua vitrine'}.${hints.length?' Sugestões: '+hints.join(', ')+'. Copie o nome correto.':''}`);continue;}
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
