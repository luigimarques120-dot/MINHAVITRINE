export function imageWidth(value,width){
 if(!value)return value;
 try{const u=new URL(value);if(u.protocol!=='https:'||u.hostname!=='ik.imagekit.io'||u.search||u.pathname.includes('/tr:')||!Number.isInteger(width)||width<100||width>1600)return value;u.searchParams.set('tr',`w-${width},c-at_max`);return u.href;}catch{return value;}
}
