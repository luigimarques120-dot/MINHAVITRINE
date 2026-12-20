import {available} from '../../../../lib/vitrine-config.mjs';
import {db,auth,q} from '../../../../lib/server';
import {orderPdf} from '../../../../lib/order-pdf.mjs';
import {shortId} from '../../../../lib/order-utils.mjs';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req){try{const u=await auth(req.headers.get('authorization')?.replace(/^Bearer /,''));const id=new URL(req.url).searchParams.get('id');if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id||''))return new Response('Pedido inválido',{status:400});const o=(await db(`orders?id=eq.${q(id)}&select=*`))[0];if(!o)return new Response('Não encontrado',{status:404});const s=(await db(`stores?id=eq.${q(o.store_id)}&select=id,name,owner_id,active,plan,expires_at`))[0];if(!s||(!u.admin&&s.owner_id!==u.id)||!available(s)||s.plan!=='profissional')return new Response('Acesso negado',{status:403});return new Response(orderPdf(o,s),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="pedido-${shortId(o.id)}.pdf"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}catch{return new Response('Não foi possível acessar o documento. Verifique sua sessão.',{status:403});}}
