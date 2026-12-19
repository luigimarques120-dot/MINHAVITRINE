"""Importação autorizada de catálogo VTEX. Python 3.10+; pip install requests.
Por padrão gera JSON para revisão, sem alterar o banco. Use --publish após revisar.
"""
import argparse, datetime, json, os, re, time
from html import unescape
from pathlib import Path
from urllib.parse import urljoin, urlparse
import requests
BASE='https://www.kassioperfumaria.com.br'
SESSION=requests.Session(); SESSION.headers['User-Agent']='MinhaVitrineCatalogImporter/0.1 (authorized catalog import)'
def get(url, **kw):
    r=SESSION.get(url, timeout=35, **kw); r.raise_for_status(); time.sleep(.7); return r

def clean(s): return re.sub(r'\s+',' ',unescape(re.sub(r'<[^>]*>',' ',str(s or '')))).strip()
def volume(s):
    m=re.search(r'(\d+(?:[.,]\d+)?)\s*ml\b',str(s),re.I)
    return float(m[1].replace(',','.')) if m else None

def parse(p):
    name=clean(p.get('productName')); brand=clean(p.get('brand')); pid=str(p.get('productId') or '')
    if not (name and brand and pid): return None
    text=' '.join([name,str(p.get('Gênero',''))]); gender='Unissex' if re.search('unissex|compartilh',text,re.I) else 'Feminino' if re.search('feminino',text,re.I) else 'Masculino' if re.search('masculino',text,re.I) else 'Não informado'
    concentration=next((v for v in ['Extrait de Parfum','Elixir de Parfum','Eau de Parfum','Eau de Toilette','Eau de Cologne','Body Splash','Parfum'] if v.lower() in name.lower()),None)
    variants={}; images=[]
    for item in p.get('items',[]):
        vols=item.get('Volume',[]); vols=vols if isinstance(vols,list) else [vols]; ml=volume(' '.join(map(str,vols))) or volume(item.get('name')) or volume(name)
        if not ml: continue
        ims=list(dict.fromkeys(x['imageUrl'] for x in item.get('images',[]) if x.get('imageUrl','').startswith('https://'))); images+=ims
        offers=[s.get('commertialOffer',{}) for s in item.get('sellers',[])]; prices=[o['Price'] for o in offers if o.get('IsAvailable') and isinstance(o.get('Price'),(int,float)) and o['Price']>0]
        price=min(prices) if prices else None
        if ml in variants: continue
        variants[ml]={'volume_ml':ml,'source_sku':str(item.get('itemId','')),'suggested_price':price,'price_checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'images':ims}
    if not variants: return None
    # Não inventa volume nem copia descrição promocional por padrão.
    title=re.sub(r'\s*\d+(?:[.,]\d+)?\s*ml\s*$','',name,flags=re.I).strip()
    link=urljoin(BASE,p.get('link') or ('/'+str(p.get('linkText',''))+'/p'))
    return {'source_key':'kassio:'+pid,'source_url':link,'name':title,'brand':brand,'gender':gender,'concentration':concentration,'description':f'{title}. Marca: {brand}.', 'images':list(dict.fromkeys(images)), 'variants':list(variants.values())}

def api_rows(query,start=0,limit=50):
    r=get(BASE+'/api/catalog_system/pub/products/search/'+query,params={'_from':start,'_to':start+limit-1})
    data=r.json()
    if not isinstance(data,list): raise ValueError('Resposta inesperada da API VTEX')
    return data

def collect_links(page):
    html=get(f'{BASE}/perfumes',params={'page':page}).text
    # Usa links públicos renderizados pelo servidor; não contorna bloqueios.
    from html.parser import HTMLParser
    class Links(HTMLParser):
        def __init__(self): super().__init__(); self.links=set()
        def handle_starttag(self,tag,attrs):
            if tag!='a': return
            href=dict(attrs).get('href',''); u=urlparse(urljoin(BASE,href));
            if u.netloc==urlparse(BASE).netloc and u.path.endswith('/p'): self.links.add(u.path)
    p=Links(); p.feed(html); return sorted(p.links)

def by_page(page):
    links=collect_links(page)
    if not links: raise RuntimeError('Nenhum link encontrado no HTML. Pode ser necessário export autorizado do fornecedor.')
    for path in links:
        slug=path.strip('/').rsplit('/',1)[0]
        # Consulta SKU/volume pelo endpoint público, se habilitado.
        try:
            r=get(BASE+'/api/catalog_system/pub/products/search/'+slug+'/p').json()
            for p in r if isinstance(r,list) else []: yield p
        except Exception as e: print('Falha',slug,e)

def publish(rows):
    url=os.environ['SUPABASE_URL'].rstrip('/'); key=os.environ['SUPABASE_SERVICE_ROLE_KEY']; headers={'apikey':key,'Authorization':'Bearer '+key,'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=representation'}
    def post(path,data):
        r=requests.post(url+'/rest/v1/'+path,headers=headers,json=data,timeout=30); r.raise_for_status(); return r.json()
    for row in rows:
        p={k:v for k,v in row.items() if k!='variants'}; p['updated_at']=datetime.datetime.now(datetime.timezone.utc).isoformat(); saved=post('products?on_conflict=source_key',p)[0]
        post('variants?on_conflict=product_id,volume_ml',[dict(v,product_id=saved['id']) for v in row['variants']]); print('Publicado:',p['name'])

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--pages',type=int,default=5); ap.add_argument('--start-page',type=int,default=1); ap.add_argument('--output',default='data/kassio.json'); ap.add_argument('--publish',action='store_true'); ap.add_argument('--from-json'); ap.add_argument('--authorized',action='store_true',help='Confirma autorização para reutilizar imagens e dados'); a=ap.parse_args()
    if not a.authorized: ap.error('Confirme autorização comercial da fonte com --authorized')
    if a.from_json: rows=json.loads(Path(a.from_json).read_text(encoding='utf-8'))
    else:
        found={}
        for page in range(a.start_page,a.start_page+a.pages):
            try: items=api_rows('perfumes', (page-1)*50)
            except Exception as e:
                print('API indisponível, tentando links da página:',e); items=by_page(page)
            try:
                for p in items:
                    row=parse(p)
                    if row: found[row['source_key']]=row
                print('Página',page,'—',len(found),'produtos únicos')
            except Exception as e: print('Interrompido:',e); break
        rows=list(found.values()); path=Path(a.output);path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');print('Arquivo:',path)
    if not rows: raise SystemExit('Nenhum produto importado. Confira a fonte ou use export autorizado.')
    if a.publish: publish(rows)
if __name__=='__main__': main()
