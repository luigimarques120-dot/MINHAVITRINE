// Filename suggestions are editable; only unambiguous catalog matches are automatic.
export const fileStem = name => String(name||'').replace(/\.[^.]+$/, '').trim();
export const textKey = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const brandAliases = {'ysl':['Yves Saint Laurent'],'yves saint laurent':['YSL'],'pacorabanne':['Rabanne'],'rabanne':['Paco Rabanne'],'dolce gabbana':['Dolce & Gabbana','Dolce e Gabbana'],'victorias secret':["Victoria's Secret"]};
export function suggestBrand(filename,brands=[]){
 const stem=fileStem(filename).replace(/(^logo[-_ ]+|[-_ ]+logo$)/gi,'');
 const key=textKey(stem); const exact=brands.filter(b=>textKey(b)===key);
 if(exact.length===1)return {name:exact[0],matched:true};
 const aliases=Object.entries(brandAliases).filter(([k])=>textKey(k)===key).flatMap(([,v])=>v.map(textKey));
 const candidates=brands.filter(b=>aliases.includes(textKey(b)));
 if(!exact.length&&candidates.length===1)return {name:candidates[0],matched:true};
 return {name:stem.replace(/[-_]+/g,' ').trim(),matched:false};
}
export function bannerName(filename){const stem=fileStem(filename).replace(/\s*\(\d+\)$/,'').replace(/[-_ ]+\d{3,4}[x×]\d{3,4}$/i,'');const mobile=/[-_ ]mobile$/i.test(stem);return {name:stem.replace(/[-_ ](?:desktop|pc|mobile)$/i,'').replace(/[-_]+/g,' ').trim(),mobile};}
export function validFile(file){return !!file&&file.size>0&&file.size<=3*1024*1024&&/\.(jpe?g|png|webp)$/i.test(file.name);}
export function existingAsset(assets,kind,title,target){return assets.find(a=>a.active!==false&&a.kind===kind&&textKey(kind==='brand'?a.target:a.title)===textKey(kind==='brand'?target:title));}

// Pair by the complete normalized filename (including its sequence number), not by position.
export function pairHeroFiles(entries,{requireMobile=false}={}){
 const groups=new Map(),issues=[];let ignored=0;
 for(const entry of entries){const f=entry.file||entry,path=String(entry.path||f.webkitRelativePath||f.name).replace(/\\/g,'/');
  if(!validFile(f)){ignored++;continue;}
  const parts=path.split('/').slice(0,-1).map(textKey),parsed=bannerName(f.name);
  const folderMobile=parts.some(p=>['mobile','celular'].includes(p)),folderPC=parts.some(p=>['pc','desktop'].includes(p));
  const suffix= fileStem(f.name).replace(/\s*\(\d+\)$/,'').replace(/[-_ ]+\d{3,4}[x×]\d{3,4}$/i,'').match(/[-_ ](mobile|pc|desktop)$/i)?.[1]?.toLowerCase();
  if((folderPC&&folderMobile)||(folderPC&&suffix==='mobile')||(folderMobile&&suffix&&suffix!=='mobile')){issues.push(`${path}: pasta e versão incompatíveis.`);continue;}
  const side=folderMobile||parsed.mobile?'mobile':'pc';const key=textKey(parsed.name);
  if(!key){issues.push(`${path}: nome inválido.`);continue;}
  const group=groups.get(key)||{key,title:parsed.name.slice(0,100),pc:[],mobile:[]};group[side].push(f);groups.set(key,group);
 }
 const pairs=[];for(const g of groups.values()){
  if(g.pc.length!==1||g.mobile.length>1||(requireMobile&&g.mobile.length!==1)){issues.push(`${g.title}: ${g.pc.length} PC / ${g.mobile.length} mobile — ${g.pc.length>1||g.mobile.length>1?'versões duplicadas':'par incompleto'}.`);continue;}
  pairs.push({key:g.key,title:g.title.charAt(0).toUpperCase()+g.title.slice(1),file:g.pc[0],mobile:g.mobile[0]||null});
 }
 pairs.sort((a,b)=>a.title.localeCompare(b.title,'pt-BR',{numeric:true}));return {pairs,issues,ignored};
}
