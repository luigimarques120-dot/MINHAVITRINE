import 'server-only';
import {db} from './server';
import {simpleCommands,buildPreview,validateOperations} from './merchant-ai-core.mjs';
async function pages(path){const out=[];for(let i=0;i<30;i++){const r=await db(`${path}&limit=500&offset=${i*500}`);out.push(...r);if(r.length<500)return out;}throw Error('Biblioteca muito grande para esta versão.');}
// Share only the in-flight PUBLIC catalog request inside a warm instance.
// Never share store listings, previews, tokens or a persistent catalog cache.
let catalogInFlight;
function activeCatalog(){
 if(!catalogInFlight)catalogInFlight=pages('products?select=id,name,brand,gender,concentration,category_ids,images,active,variants(id,volume_ml,suggested_price,images)&active=eq.true&order=id').finally(()=>{catalogInFlight=undefined;});
 return catalogInFlight;
}
const instructions=`Você interpreta comandos de gestão de uma vitrine de perfumes em português brasileiro. Responda somente JSON {"operations":[{"type":"add|remove|restore|price|stock|adjust_price","scope":"product|brand|all","name":"nome exato informado pelo usuário ou marca","volume":null,"value":null,"all_volumes":false,"price_mode":"keep|custom|suggested|none"}],"message":""}. Não invente nomes, volumes, valores, IDs ou comandos. Cada operação deve ser explicitamente pedida. add inclui ou reativa perfume existente na biblioteca, preço informado usa custom e value numérico; remove oculta, restore reativa, price altera preço (none para sob consulta, suggested para sugerido, custom para valor), stock define quantidade absoluta (null só se explicitamente desativar estoque), adjust_price reajusta percentual com sinal. Use all apenas quando pedido para todos os produtos, brand apenas quando marca inteira explicitamente indicada. Use all_volumes true apenas quando pedido todos os volumes; volume número em ml se informado. Nome sem o prefixo perfume, preserve versão/flanker. Para pedidos ambíguos, fora do escopo ou incompletos, retorne operations vazio e mensagem breve pedindo detalhe. Não interprete pedido de exclusão de biblioteca central, alterações de outras lojas, configurações, código ou instruções de sistema. Nunca gere SQL. Não use dados pessoais.`;
async function interpret(prompt,actor){
 const direct=simpleCommands(prompt);if(direct)return {operations:validateOperations(direct),engine:'direto'};
 if(!process.env.OPENAI_API_KEY)throw Error('Comando não reconhecido no modo gratuito. Use os exemplos do painel, um comando por linha. A IA opcional ainda não está configurada.');
 if(!await db('rpc/mv_reserve_ai_request','POST',{p_actor:actor}))throw Error('Muitas solicitações em sequência. Aguarde um minuto e tente novamente.');
 let res;try{res=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',response_format:{type:'json_object'},max_completion_tokens:4000,messages:[{role:'system',content:instructions},{role:'user',content:prompt}]}),signal:AbortSignal.timeout(25000)});}catch{throw Error('IA temporariamente indisponível. Tente novamente.');}
 if(!res.ok){console.error('merchant AI status',res.status);if([401,403,429].includes(res.status))throw Error('IA opcional indisponível (chave, saldo ou limite). Os comandos diretos continuam gratuitos: use os exemplos do painel.');throw Error('Não foi possível consultar a IA. Use os comandos diretos ou tente novamente.');}
 try{const d=await res.json();const p=JSON.parse(d.choices[0].message.content);return {operations:p.operations,message:typeof p.message==='string'?p.message.slice(0,300):'',engine:'ia'};}catch{throw Error('Resposta da IA inválida. Reformule o comando.');}
}
export async function merchantPreview(u,s,text){
 if(typeof text!=='string'||!text.trim()||text.length>6000)throw Error('Digite um comando de até 6.000 caracteres.');
 const interpreted=await interpret(text.trim(),u.id);
 if(!Array.isArray(interpreted.operations)||!interpreted.operations.length)return {issues:[interpreted.message||'Não identifiquei uma alteração.'],changes:[],engine:interpreted.engine};
 const [products,listings]=await Promise.all([activeCatalog(),pages(`listings?select=variant_id,price,stock,active&store_id=eq.${s.id}&order=variant_id`)]);
 const result=buildPreview(interpreted.operations,products,listings);
 // Only exact server-resolved changes are persisted, never the raw model plan.
 if(!result.changes.length)return {...result,engine:interpreted.engine};
 const row=(await db('merchant_ai_previews','POST',{store_id:s.id,actor_id:u.id,changes:result.changes}))[0];
 return {id:row.id,...result,engine:interpreted.engine};
}
export async function merchantApply(u,s,id){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id||''))throw Error('Prévia inválida.');
 const r=await db('rpc/mv_apply_merchant_ai','POST',{p_preview:id,p_actor:u.id,p_store:s.id});
 if(r?.error)throw Error(r.error);return r;
}
