import {merchantAlias,normalizeUsername,MERCHANT_ALIAS_DOMAIN} from './merchant-login.mjs';
export const STORE_STATUSES={active:'Em dia',expiring:'Vence em breve',expired:'Vencida',blocked:'Bloqueada',lifetime:'Sem vencimento'};
export const storeSlug=name=>String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,61).replace(/-+$/,'');
export function storeStatus(s,now=Date.now()){
 if(!s.active)return 'blocked';
 if(!s.expires_at)return 'lifetime';
 const end=Date.parse(s.expires_at);
 if(!Number.isFinite(end)||end<=now)return 'expired';
 return end-now<=7*86400000?'expiring':'active';
}
export const dateBR=(now=Date.now())=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));return `${parts.year}-${parts.month}-${parts.day}`;};
export function endDate(date){if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Informe uma data válida');const dt=new Date(date+'T23:59:59-03:00');if(!Number.isFinite(+dt)||dateBR(+dt)!==date)throw Error('Informe uma data válida');return dt.toISOString();}
export function initialExpiry(term,date,now=Date.now()){
 if(term==='lifetime')return null;
 if(term==='custom'){const end=endDate(date);if(Date.parse(end)<=now)throw Error('O vencimento precisa ser futuro');return end;}
 if(!['1','7','30'].includes(term))throw Error('Escolha o prazo da loja');
 return new Date(now+Number(term)*86400000).toISOString();
}
export function validateNewStore(b,now=Date.now()){
 const name=String(b.name||'').trim(),slug=String(b.slug||'').trim(),username=normalizeUsername(b.username),email=b.username!==undefined?merchantAlias(username):String(b.email||'').trim().toLowerCase(),password=b.password,whatsapp=String(b.whatsapp||'').replace(/\D/g,'');
 if(!name||name.length>100||! /^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)||['admin','painel','api','demo','pedido'].includes(slug))throw Error('Informe um nome e um endereço válido (mínimo 2 caracteres).');
 if(b.username!==undefined&&!username)throw Error('Usuário inválido: use de 3 a 50 letras sem acento, números, hífen ou sublinhado.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||(b.username===undefined&&email.endsWith('@'+MERCHANT_ALIAS_DOMAIN)))throw Error('Informe um usuário válido ou e-mail de uma conta antiga.');
 if(typeof password!=='string'||password.length<8||password.length>128)throw Error('A senha precisa ter de 8 a 128 caracteres.');
 if(whatsapp&&!/^\d{10,15}$/.test(whatsapp))throw Error('Informe o WhatsApp com DDI e DDD.');
 if(!['essencial','profissional'].includes(b.plan))throw Error('Plano inválido');
 return {name,slug,email,password,whatsapp,plan:b.plan,expires_at:initialExpiry(b.term,b.date,now)};
}
export function urgencySort(a,b,now=Date.now()){
 const rank={expired:0,expiring:1,blocked:2,active:3,lifetime:4};return rank[storeStatus(a,now)]-rank[storeStatus(b,now)]||(Date.parse(a.expires_at)||Infinity)-(Date.parse(b.expires_at)||Infinity)||String(a.name).localeCompare(String(b.name),'pt-BR');
}
export function reminder(s,origin,now=Date.now()){
 const d=s.expires_at?new Date(s.expires_at).toLocaleDateString('pt-BR',{timeZone:'America/Fortaleza'}):'';
 return `Olá! Tudo bem? ${storeStatus(s,now)==='expired'?`A assinatura da loja ${s.name} venceu em ${d}.`:d?`A assinatura da loja ${s.name} vence em ${d}.`:`Sobre a assinatura da loja ${s.name}.`} Entre em contato para combinar a renovação. ${origin}/${s.slug}`;
}
