import {usesDefaultBanners} from './visual-library.mjs';
export function shownBanners(draft,resolved){return (usesDefaultBanners(draft)?resolved.banners:draft.banners)||[];}
export function bannerFromAsset(a){return {image:a.image,mobile:a.mobile||'',title:String(a.title||'').slice(0,80)};}
export function appendBannerArts(current,assets){const result=[...current];for(const a of assets){if(result.length>=6)break;if(a.image&&!result.some(b=>b.image===a.image&&(b.mobile||'')===(a.mobile||'')))result.push(bannerFromAsset(a));}return result;}
export function reorderBanner(items,from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=items.length||to>=items.length||from===to)return items;const result=[...items];const [item]=result.splice(from,1);result.splice(to,0,item);return result;}
