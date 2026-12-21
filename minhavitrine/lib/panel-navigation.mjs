export function panelGroups(admin){return admin?[
 {id:'overview',label:'Início',items:[['overview','Visão geral']]},
 {id:'stores',label:'Minhas lojas',items:[['stores','Lojas e assinaturas']]},
 {id:'catalog_list',label:'Catálogo de perfumes',items:[['catalog_list','Perfumes cadastrados'],['catalog_admin','Cadastrar perfume'],['import_admin','Importar produtos']]},
 {id:'visual_admin',label:'Biblioteca visual',items:[['visual_admin','Banners e imagens'],['landing_admin','Página comercial'],['demo_admin','Loja de demonstração']]},
 {id:'orders',label:'Pedidos',items:[['orders','Central de pedidos']]},
 {id:'merchant_ai',label:'Assistente de IA',items:[['merchant_ai','Assistente da loja'],['ai','IA administrativa']]},
 {id:'settings',label:'Configurar loja',items:[['settings','Editor visual'],['library','Adicionar perfumes'],['listings','Produtos publicados']]}
]:[
 {id:'merchant_home',label:'Início',items:[['merchant_home','Visão geral']]},
 {id:'listings',label:'Produtos e Preços',items:[['listings','Produtos publicados'],['library','Adicionar perfumes']]},
 {id:'settings',label:'Minha loja',items:[['settings','Editor visual']]},
 {id:'orders',label:'Pedidos',items:[['orders','Meus pedidos']]},
 {id:'merchant_ai',label:'Assistente de IA',items:[['merchant_ai','Assistente de IA']]},
 {id:'account',label:'Mudar Senha',items:[['account','Mudar Senha']]}
]}
export const currentGroup=(groups,tab)=>groups.find(g=>g.items.some(([id])=>id===tab));
export const visualNames={hero:'Banners principais',category:'Categorias',promo:'Banners secundários',brand:'Logos de marcas',logo:'Logos de lojas',favicon:'Favicon',share:'Compartilhamento',placeholder:'Produto sem foto'};
export const visualIcons={hero:'visual_admin',category:'overview',promo:'visual_admin',brand:'library',logo:'stores',favicon:'settings',share:'external',placeholder:'catalog_list'};
export const csvFields=['id','name','brand','gender','concentration','description','category_ids'];
export function catalogCsv(rows){const cell=v=>{let t=Array.isArray(v)?JSON.stringify(v):String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'};return '\ufeff'+[csvFields.join(','),...rows.map(r=>csvFields.map(k=>cell(r[k])).join(','))].join('\r\n');}
