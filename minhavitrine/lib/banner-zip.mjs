// ZIP is opened locally in the browser; only individual validated images are sent to the upload API.
const MB=1024*1024;
const maxArchive=100*MB,maxImage=3*MB,maxExpanded=120*MB,maxEntries=500;
const mime=name=>/\.webp$/i.test(name)?'image/webp':/\.png$/i.test(name)?'image/png':/\.jpe?g$/i.test(name)?'image/jpeg':'';
const fail=message=>{throw Error(message)};
const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
async function expand(bytes,size,method){
 if(method===0){if(bytes.length!==size)fail('Tamanho inválido no ZIP.');return bytes;}
 if(method!==8)fail('Compactação não suportada. Use um ZIP comum (Deflate).');
 let reader;try{reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()}catch{fail('Este navegador não consegue abrir o ZIP. Use Chrome atualizado ou selecione a pasta extraída.');}
 const out=new Uint8Array(size);let offset=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;if(offset+value.length>size)fail('Tamanho descompactado inválido.');out.set(value,offset);offset+=value.length;}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 if(offset!==size)fail('Arquivo ZIP incompleto.');return out;
}
export async function readBannerZip(file){
 if(!file||file.size<22||file.size>maxArchive)fail('Selecione um ZIP de até 100 MB.');
 const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer);const u16=p=>v.getUint16(p,true),u32=p=>v.getUint32(p,true);
 let end=-1;for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--){if(u32(p)===0x06054b50&&p+22+u16(p+20)===bytes.length){end=p;break;}}
 if(end<0)fail('ZIP inválido ou incompleto.');
 const count=u16(end+10),centralSize=u32(end+12),central=u32(end+16);
 if(u16(end+4)||u16(end+6)||u16(end+8)!==count||count>maxEntries||central+centralSize!==end)fail('ZIP dividido, ZIP64 ou estrutura não suportada (máximo 500 entradas).');
 const decoder=new TextDecoder();const entries=[];let p=central,total=0,ignored=0;
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)fail('Diretório do ZIP inválido.');
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),size=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),disk=u16(p+34),offset=u32(p+42),next=p+46+n+extra+comment;
  if(next>end||disk)fail('Entrada do ZIP inválida.');
  const path=decoder.decode(bytes.subarray(p+46,p+46+n)).replace(/\\/g,'/');p=next;
  const parts=path.split('/'),name=parts.at(-1),type=mime(name);
  if(!name||!type||parts.some(s=>s==='__MACOSX'||s.startsWith('.'))){ignored++;continue;}
  if(path.startsWith('/')||parts.some(s=>s==='..'||s==='')||/^[a-z]:/i.test(path))fail('Caminho inválido no ZIP.');
  if(flags&1)fail('ZIP protegido por senha não é aceito.');
  if(!size||size>maxImage)fail(`Imagem inválida ou acima de 3 MB: ${name}`);
  total+=size;if(total>maxExpanded||entries.length>=300)fail('Lote excede 120 MB de imagens ou 300 arquivos. Divida em ZIPs menores.');
  if(offset+30>central||u32(offset)!==0x04034b50)fail('Cabeçalho local inválido.');
  const start=offset+30+u16(offset+26)+u16(offset+28);
  if(start+compressed>central||u16(offset+8)!==method||u16(offset+6)!==flags)fail('Dados do ZIP inválidos.');
  entries.push({path,name,type,size,method,crc,start,compressed});
 }
 if(p!==end)fail('Diretório do ZIP incompleto.');
 if(!entries.length)fail('Nenhuma imagem JPG, PNG ou WEBP encontrada no ZIP.');
 const files=[];for(const e of entries){const data=await expand(bytes.subarray(e.start,e.start+e.compressed),e.size,e.method);if(crc32(data)!==e.crc)fail(`Imagem corrompida no ZIP: ${e.name}`);files.push({path:e.path,file:new File([data],e.name,{type:e.type,lastModified:0})});}
 return {files,ignored};
}
