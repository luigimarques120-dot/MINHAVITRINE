'use client';
import {useState} from 'react';
import {imageWidth} from './image-delivery.mjs';
export default function CatalogImage({src,alt,sizes,placeholder}){
 const [attempt,setAttempt]=useState(0);
 const optimized=imageWidth(src,600), transformed=optimized!==src;
 const fallback=placeholder&&placeholder!==src?placeholder:null;
 const current=attempt===0?optimized:attempt===1&&transformed?src:fallback;
 const failed=attempt>=(transformed?3:2)||!current;
 if(failed)return <span className="kf-v27-photo-empty" role="img" aria-label={alt}>Imagem em breve</span>;
 return <img src={current} srcSet={attempt===0&&transformed?`${imageWidth(src,400)} 400w, ${optimized} 600w`:undefined} sizes={attempt===0&&transformed?sizes:undefined} alt={alt} loading="lazy" decoding="async" onError={()=>setAttempt(n=>n+1)}/>;
}
