import {homeCardTitle} from './home-card.mjs';
import {gallery,searchKey} from './storefront-view.mjs';
const escapeRx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const kindRx=/\b(?:eau de parfum|eau de toilette|eau de cologne|edp|edt|edc)\s*$/i;
const kinds={edp:'Eau de Parfum',edt:'Eau de Toilette',edc:'Eau de Cologne','eau de parfum':'Eau de Parfum','eau de toilette':'Eau de Toilette','eau de cologne':'Eau de Cologne'};
export function premiumCardInfo(p){
 const brand=String(p?.brand||'').trim();
 let name=homeCardTitle(p).replace(/^\s*(?:perfume\s+)?(?:árabe|arabe|importado)\s+/i,'').trim();
 const match=name.match(kindRx);const concentration=kinds[searchKey(match?.[0]||p?.concentration)]||'';
 if(match)name=name.slice(0,match.index).trim();
 if(brand){const b=escapeRx(brand);name=name.replace(new RegExp('^'+b+'\\s+(?!homme\\b|femme\\b)','i'),'').replace(new RegExp('\\s+(?:de|da|do)\\s+'+b+'$','i'),'').trim();}
 return {name:name||homeCardTitle(p),concentration};
}
// Only prefer a clearly identified bottle-only file; opaque URLs remain in original order.
export function premiumCover(p,r){const pics=gallery(p,r);const bottle=pics.find(url=>{try{const path=decodeURIComponent(new URL(url,'https://local.invalid').pathname).split('/').pop();return /(?:^|[-_ ])(?:frasco[-_ ]?sozinho|bottle[-_ ]?only|sem[-_ ]?caixa)(?:[-_ .]|$)/i.test(path);}catch{return false;}});return bottle||pics[0];}
export const commercialLine=line=>/^(?:central de atendimento|horário de atendimento|fale conosco|sac\s*:|whatsapp\s*:|telefone\s*:|política de (?:troca|entrega|privacidade)|frete grátis (?:para|nas|acima)|(?:acesse|visite) (?:nosso site|nossa loja)|formas de pagamento)\b/i.test(String(line).trim())||/^(?:sac|whatsapp|telefone)\s*:/i.test(String(line).trim());
export function catalogAudit(rows){
 const groups=new Map(),issues=[];
 for(const p of rows||[]){const info=premiumCardInfo(p),key=[searchKey(p.brand),searchKey(info.name),searchKey(info.concentration||p.concentration)].join('|');if(p.brand&&info.name){if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 const desc=String(p.description||'');const signals=desc.split(/\n|<br\s*\/?\s*>|<\/p>/i).map(x=>x.replace(/<[^>]*>/g,'').trim()).filter(x=>commercialLine(x)||/\b(?:frete grátis|parcelamento|compre (?:na|em nossa)|horário de atendimento|www\.)/i.test(x));
 if(signals.length)issues.push({tipo:'Revisar descrição comercial',id:p.id,nome:p.name,marca:p.brand,detalhe:signals.slice(0,3).join(' | ').slice(0,400)});
 }
 for(const group of groups.values())if(new Set(group.map(p=>p.id)).size>1)for(const p of group)issues.push({tipo:'Possível duplicidade (conferir volume e versão)',id:p.id,nome:p.name,marca:p.brand,detalhe:group.filter(x=>x.id!==p.id).map(x=>`${x.id}: ${x.name}`).join(' | ')});
 return issues;
}
export function auditCsv(issues){const fields=['tipo','id','nome','marca','detalhe'];const cell=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return '\ufeff'+[fields.join(';'),...issues.map(r=>fields.map(k=>cell(r[k])).join(';'))].join('\r\n');}
