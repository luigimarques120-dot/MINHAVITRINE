// Shared storefront presentation helpers. No database changes.
export function canOverlayHeader(sections,banners,showProducts,enabled=true){
  return enabled!==false && !showProducts && Boolean(banners?.length) && sections?.find(x=>x.visible!==false)?.id==='banners';
}
export function cartQuantity(current,delta,stock){
  const next=Math.max(0,Math.trunc(Number(current)||0)+Math.trunc(Number(delta)||0));
  return stock==null?Math.min(next,99):Math.min(next,99,Math.max(0,Math.trunc(Number(stock)||0)));
}
export function bagTotal(rows,cart){
  return rows.some(r=>r.price==null)?null:rows.reduce((a,r)=>a+Number(r.price)*cart[r.variant_id],0);
}

// Hysteresis prevents flicker from tiny scroll changes near the top.
export function headerIsSolid(previous,offset){
  const y=Math.max(0,Number(offset)||0);
  return previous?y>12:y>=36;
}
