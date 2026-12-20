import 'server-only';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
export async function uploadImage(file,folder){
 const key=process.env.IMAGEKIT_PRIVATE_KEY,endpoint=process.env.IMAGEKIT_URL_ENDPOINT;
 if(!key||!endpoint)throw Error('Configure IMAGEKIT_PRIVATE_KEY e IMAGEKIT_URL_ENDPOINT');
 if(!file||typeof file.arrayBuffer!=='function'||file.size<1||file.size>3*1024*1024)throw Error('Escolha uma imagem de até 3 MB');
 const input=Buffer.from(await file.arrayBuffer());let image;
 try{const src=sharp(input,{limitInputPixels:25000000,failOn:'error'});const meta=await src.metadata();if(!['jpeg','png','webp'].includes(meta.format))throw Error();image=await src.rotate().resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer();}catch{throw Error('Imagem inválida. Use JPG, PNG ou WEBP');}
 const form=new FormData();form.set('file',new Blob([image],{type:'image/webp'}),'imagem.webp');form.set('fileName',`${randomUUID()}.webp`);form.set('folder',folder);form.set('useUniqueFileName','false');
 const r=await fetch('https://upload.imagekit.io/api/v1/files/upload',{method:'POST',headers:{Authorization:`Basic ${Buffer.from(key+':').toString('base64')}`},body:form,signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('Falha no ImageKit. Confira as credenciais e o espaço disponível.');const j=await r.json();if(typeof j.filePath!=='string'||!j.filePath.startsWith('/'))throw Error('Resposta inválida do ImageKit');return {url:endpoint.replace(/\/$/,'')+j.filePath,fileId:j.fileId};
}
