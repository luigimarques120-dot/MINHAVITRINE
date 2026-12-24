import {commercialLine} from './premium-catalog.mjs';
// Pure display-only formatter. Never writes to the catalogue or invents scent data.
const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—'};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const headings='descrição da fragrância|descrição do produto|informações do produto|sobre a fragrância|família olfativa|tipo|detalhes|notas olfativas|notas de topo|notas de saída|notas de coração|notas de fundo|notas de base|pirâmide olfativa|características(?: do produto)?|especificações(?: do produto)?|conselho de aplicação|modo de aplicação|modo de uso|como usar|ingredientes principais|benefícios|marca|concentração|gênero|volume|aplicação';
const headingRe=new RegExp(`(${headings})\\s*:`, 'gi');
const cleanText=raw=>String(raw??'').replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi,'').replace(/<\s*br\s*\/?\s*>|<\/(?:p|div|li|h[1-6]|section|ul|ol)\s*>/gi,'\n').replace(/<[^>]*>/g,' ').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(all,k)=>{if(k[0]==='#'){const n=k[1]?.toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):all;}return entities[k.toLowerCase()]??all;}).replace(/\r/g,'').replace(/[•▪●]+/g,'\n').replace(/([.!?])(?=[A-ZÀ-ÖØ-Þ])/g,'$1\n').replace(/(\d\s*[mM][lL])(?=[A-ZÀ-ÖØ-Þ])/g,'$1 ').replace(headingRe,'\n$1:').split(/\n+/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
const titleCase=s=>String(s??'').replace(/^\p{L}/u,x=>x.toLocaleUpperCase('pt-BR'));
const noteList=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()).join(', '):'';
const generic=new Set('perfume perfumes fragrancia fragrance body mist splash spray corporal perfumado perfumada feminino feminina masculino masculina unissex eau de du parfum toilette cologne edp edt edc ml original tradicional'.split(' '));
function isRepeatedTitle(line,product,volume){
 const words=norm(line.replace(/(\d)\s*ml\b/gi,'$1 ml')).split(' ').filter(Boolean),name=new Set(norm(product?.name).split(' ').filter(Boolean)),brand=new Set(norm(product?.brand).split(' ').filter(Boolean));
 const identity=[...name].filter(w=>!generic.has(w)&&!brand.has(w)&&!/^\d+$/.test(w));
 if(!identity.length||!identity.every(w=>words.includes(w))||words.length>45)return false;
 const numbers=words.filter(w=>/^\d+$/.test(w));
 if(numbers.some(w=>!name.has(w)&&Number(w)!==Number(volume)))return false;
 return words.every(w=>name.has(w)||brand.has(w)||generic.has(w)||(/^\d+$/.test(w)&&Number(w)===Number(volume)));
}
function splitParagraphs(text){
 if(text.length<=450)return [text];
 const sentences=text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g);
 if(!sentences||sentences.join('').replace(/\s/g,'')!==text.replace(/\s/g,''))return [text];
 const out=[];let chunk='';for(const s of sentences){if(chunk&&chunk.length+s.length>360){out.push(chunk.trim());chunk='';}chunk+=s;}if(chunk.trim())out.push(chunk.trim());return out;
}
const factOrder=['Marca','Família olfativa','Concentração','Gênero','Volume','Aplicação'];
const valueOk=x=>x!=null&&String(x).trim()&&!/^(?:não identificado|indefinido|desconhecido|null|n\/a|não informado)$/i.test(String(x).trim());
export function fragranceLayout({product={},fragrance=null,visuals=[],volume=null}={}){
 const f=fragrance||{},raw=f.description||product.description||'';
 const copy=[],sections=[],facts=[],pyramid=[];let section=null,pending=null;
 const fact=(label,value)=>{if(valueOk(value)&&!facts.some(x=>x.label===label))facts.push({label,value:String(value).trim()});};
 const note=(label,value)=>{if(valueOk(value)&&!pyramid.some(x=>x.label===label))pyramid.push({label,value:String(value).trim()});};
 note('Topo',noteList(f.top));note('Coração',noteList(f.heart));note('Fundo',noteList(f.base));
 fact('Marca',product.brand);fact('Família olfativa',f.family);fact('Concentração',product.concentration);fact('Gênero',product.gender);fact('Volume',Number(volume)>0?`${volume} ml`:null);
 const seen=new Set();
 function pushCopy(value){if(!valueOk(value))return;for(const p of splitParagraphs(value)){const k=norm(p);if(k&&!seen.has(k)){seen.add(k);copy.push(p);}}}
 function pushSection(label,value){if(!valueOk(value))return;let item=sections.find(x=>x.label===label);if(!item){item={label,paragraphs:[]};sections.push(item);}for(const p of splitParagraphs(value))if(!item.paragraphs.some(x=>norm(x)===norm(p)))item.paragraphs.push(p);}
 for(let line of cleanText(raw)){
  // Separate a title repeated directly before the explicit description heading.
  if(isRepeatedTitle(line,product,volume)||commercialLine(line))continue;
  const heading=line.match(/^([^:]{1,45}):\s*(.*)$/u);let key=heading?norm(heading[1]):'',value=heading?heading[2].trim():line;
  if(pending&&!heading){pending(line);pending=null;continue;}
  pending=null;
  if(key==='descricao da fragrancia'||key==='descricao do produto'||key==='sobre a fragrancia'||key==='informacoes do produto'){section=null;pushCopy(value);continue;}
  if(['notas de topo','notas de saida','notas de coracao','notas de fundo','notas de base'].includes(key)){
   const label=['notas de topo','notas de saida'].includes(key)?'Topo':key==='notas de coracao'?'Coração':'Fundo';if(value)note(label,value);else pending=v=>note(label,v);section=null;continue;
  }
  if(key==='familia olfativa'||key==='tipo'){const olfactory=/\b(?:floral|gourmand|oriental|ambarad[oa]|amadeirad[oa]|aromatic[oa]|citric[oa]|chipre|fougere|frutad[oa]|aquatic[oa])\b/.test(norm(value));const label=key==='familia olfativa'||olfactory?'Família olfativa':'Tipo';if(value)fact(label,value);else pending=v=>fact(label,v);section=null;continue;}
  if(['marca','concentracao','genero','volume','aplicacao'].includes(key)){const label=titleCase(heading[1]);if(value)fact(label,value);else pending=v=>fact(label,v);section=null;continue;}
  if(/^volume\s+(?:de\s+)?\d+\s*ml\.?$/i.test(line)){fact('Volume',line.match(/\d+\s*ml/i)[0].replace(/\s*ml/i,' ml'));section=null;continue;}
  if(/^frasco\s+spray\.?$/i.test(line)){fact('Aplicação','Spray');section=null;continue;}
  if(key==='detalhes'||key==='notas olfativas'||key==='piramide olfativa'){section='Notas da fragrância';pushSection(section,value);continue;}
  if(key&&new RegExp(`^(?:${headings})$`,'i').test(heading[1])){section=titleCase(heading[1]);pushSection(section,value);continue;}
  if(section)pushSection(section,line);else pushCopy(line);
 }
 const notes=[],used=new Map();for(const item of (Array.isArray(f.visual)?f.visual:visuals)||[]){const label=titleCase(String(item?.label||'').trim()),image=/^https:\/\//i.test(String(item?.image||''))?String(item.image):'';const k=norm(label);if(!k)continue;if(used.has(k)){if(image&&!notes[used.get(k)].image)notes[used.get(k)].image=image;continue;}if(notes.length>=6)continue;used.set(k,notes.length);notes.push({label,image});}
 facts.sort((a,b)=>(factOrder.includes(a.label)?factOrder.indexOf(a.label):99)-(factOrder.includes(b.label)?factOrder.indexOf(b.label):99));
 pyramid.sort((a,b)=>['Topo','Coração','Fundo'].indexOf(a.label)-['Topo','Coração','Fundo'].indexOf(b.label));
 return {copy,sections,facts,pyramid,notes};
}
