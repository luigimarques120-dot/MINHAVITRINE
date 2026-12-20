'use client';
import {useId} from 'react';

// Keep the original alpha; turn light interior pixels into negative space.
// Two render layers use the same source, so there is no image swap or resize.
export default function HeaderLogo({src,alt='',overlay=false,preserve=true,preview=false}){
  const id='kf-logo-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const whiteStyle=preserve?{filter:`url("#${id}") drop-shadow(0 0 0.6px rgba(39,16,65,.55))`}:{filter:"brightness(0) invert(1)"};
  return <>
    {overlay&&preserve&&<svg width="0" height="0" className="kf27-filter-def" aria-hidden="true" focusable="false"><defs><filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.4252 -1.4304 -0.1444 0 1.6" result="whiteMask"/><feComposite in="whiteMask" in2="SourceAlpha" operator="in"/></filter></defs></svg>}
    {preview?<img className="kf27-logo-white" style={whiteStyle} src={src} alt={alt}/>:<span className="kf25-logo-stack"><img className="storelogo kf25-logo-normal" src={src} alt={alt}/>{overlay&&<img className="storelogo kf27-logo-white" style={whiteStyle} src={src} alt="" aria-hidden="true"/>}</span>}
  </>;
}
