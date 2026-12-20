import {publicName,defaultVariant} from './storefront-view.mjs';

// Shorten presentation only; catalog names and product URLs stay intact.
export function homeCardTitle(product){
  const original=publicName(product?.name);
  let title=original;
  const brand=String(product?.brand||'').trim();
  if(brand){
    const escaped=brand.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    title=title.replace(new RegExp('^'+escaped+'[\\s–—-]+(?!homme\\b|femme\\b)','i'),' ');
  }
  title=title.replace(/\b(?:masculino|feminino|unissex|unisex|original)\b/gi,' ')
    .replace(/\b\d+(?:[.,]\d+)?\s*ml\b/gi,' ')
    .replace(/\beau de parfum\b/gi,'EDP')
    .replace(/\beau de toilette\b/gi,'EDT')
    .replace(/\beau de cologne\b/gi,'EDC')
    .replace(/\s+/g,' ').replace(/^[\s–—-]+|[\s–—-]+$/g,'').trim();
  return title||original;
}
export function homeCardOffer(product){
  const volumes=product.volumes||[];
  const available=volumes.filter(v=>v.stock!==0);
  const candidates=available.length?available:volumes;
  const priced=candidates.filter(v=>v.price!=null&&v.price!==''&&Number.isFinite(Number(v.price))&&Number(v.price)>=0);
  // Don't present an invented minimum when some volumes require consultation.
  const allPriced=candidates.length>0&&priced.length===candidates.length;
  const row=allPriced?priced.reduce((a,b)=>Number(a.price)<=Number(b.price)?a:b):candidates.find(v=>v.price==null||v.price==='')||defaultVariant(product);
  return {row,from:volumes.length>1&&allPriced&&new Set(priced.map(v=>Number(v.price))).size>1,chooseVolume:volumes.length>1,soldOut:available.length===0};
}
