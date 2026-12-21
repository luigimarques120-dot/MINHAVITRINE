'use client';
import {useEffect,useState} from 'react';
import {announcementMessages,ANNOUNCEMENT_BAR_STYLE,ANNOUNCEMENT_INTERVAL} from './announcement-simple.mjs';
import styles from './announcement-bar.module.css';
export default function AnnouncementBar({settings,previewOnly=false}) {
  const messages=announcementMessages(settings), signature=JSON.stringify(messages);
  const [step,setStep]=useState(0),[paused,setPaused]=useState(false),[hover,setHover]=useState(false),[reduced,setReduced]=useState(false);
  useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(media.matches);update();media.addEventListener?.('change',update);return()=>media.removeEventListener?.('change',update)},[]);
  useEffect(()=>{setStep(0)},[signature]);
  useEffect(()=>{if(messages.length<2||paused||hover||reduced)return;const timer=window.setInterval(()=>setStep(i=>i+1),ANNOUNCEMENT_INTERVAL);return()=>window.clearInterval(timer)},[signature,messages.length,paused,hover,reduced]);
  if(!messages.length)return null;
  const rotating=messages.length>1&&!reduced,active=rotating?step%messages.length:0,previous=rotating&&step>0?(active+messages.length-1)%messages.length:-1;
  const content=<span className={styles.track}>{messages.map((text,i)=><span key={text} className={`${styles.message} ${i===active?(step>0&&rotating?`${styles.active} ${styles.enter}`:styles.active):i===previous?styles.exit:''}`} aria-hidden={i!==active}>{text}</span>)}</span>;
  return <div className={`${styles.bar} ${previewOnly?styles.sample:styles.attached}`} style={ANNOUNCEMENT_BAR_STYLE} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}>{rotating?<button type="button" className={styles.toggle} onClick={()=>setPaused(p=>!p)} aria-pressed={paused} aria-label={`${messages[active]}. ${paused?'Retomar':'Pausar'} anúncios`}>{content}</button>:content}</div>;
}
