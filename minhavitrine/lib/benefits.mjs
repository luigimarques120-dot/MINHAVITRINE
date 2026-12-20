export const BENEFIT_ICONS=[['headset','Atendimento'],['bag','Sacola'],['gem','Diamante'],['package','Caixa'],['gift','Presente'],['message','Conversa'],['crown','Coroa'],['sparkles','Brilhos'],['shield','Escudo'],['truck','Entrega'],['card','Cartão'],['perfume','Perfume']];
export const BENEFIT_DEFAULTS=[
 ['support','headset','Atendimento exclusivo','Estamos aqui para você'],
 ['shopping','bag','Compra facilitada','Faça seu pedido em poucos cliques'],
 ['fragrance','gem','Fragrâncias selecionadas','Perfumes para todos os estilos'],
 ['variety','package','Variedade de perfumes','Encontre suas marcas favoritas'],
 ['gifts','gift','Presentes especiais','Surpreenda quem você ama'],
 ['whatsapp','message','Pedidos pelo WhatsApp','Simples, rápido e prático'],
 ['experience','crown','Experiência exclusiva','Perfumaria feita para você'],
 ['discover','sparkles','Descubra novas fragrâncias','Encontre sua próxima essência']
].map(([id,icon,title,subtitle])=>({id,icon,title,subtitle,visible:true}));
export const BENEFIT_OPTIONAL=[
 ['original','shield','Perfumes originais','Autenticidade em cada fragrância'],
 ['shipping','truck','Envio para todo o Brasil','Consulte as opções de entrega'],
 ['ready','package','Pronta entrega','Consulte nossa disponibilidade'],
 ['payment','card','Pagamento facilitado','Consulte as condições da loja']
].map(([id,icon,title,subtitle])=>({id,icon,title,subtitle,visible:true}));
export const freshBenefits=()=>BENEFIT_DEFAULTS.map(x=>({...x}));
export function validateBenefits(items){if(!Array.isArray(items)||items.length>12)throw Error('Até 12 benefícios');const ids=new Set();return items.map(x=>{if(!x||typeof x.id!=='string'||!(/^[a-z0-9-]{1,64}$/).test(x.id)||ids.has(x.id))throw Error('Benefício inválido ou duplicado');ids.add(x.id);if(!BENEFIT_ICONS.some(([id])=>id===x.icon))throw Error('Ícone inválido');if(typeof x.title!=='string'||!x.title.trim()||x.title.length>60||typeof x.subtitle!=='string'||x.subtitle.length>100)throw Error('Informe um título de até 60 caracteres e subtítulo de até 100');return {id:x.id,icon:x.icon,title:x.title.trim(),subtitle:x.subtitle.trim(),visible:x.visible!==false}})}
export function normalizeBenefits(items){if(!Array.isArray(items))return freshBenefits();if(items.length===3&&items.map(x=>x?.id).join(',')==='support,fragrance,volume')return freshBenefits();try{return validateBenefits(items)}catch{return freshBenefits()}}
export function visibleBenefits(items,{whatsapp='',demo=false}={}){return normalizeBenefits(items).filter(x=>x.visible!==false&&(x.id!=='whatsapp'||whatsapp||demo))}
export function benefitWindow(items,index,capacity){const n=items.length;if(!n)return [];return Array.from({length:Math.min(n,capacity)},(_,i)=>items[((index+i)%n+n)%n]);}

export const BENEFIT_INTERVAL=4000;
export function moveBenefit(position,n,delta){if(n<2||!delta)return position;const previous=((position.index%n)+n)%n;const index=((previous+delta)%n+n)%n;return index===previous?position:{index,previous,direction:delta<0?-1:1};}
