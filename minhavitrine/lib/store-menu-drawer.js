'use client';
import {useEffect,useRef,useState} from 'react';
import {menuGroups} from './store-menu.mjs';
import styles from './store-menu-drawer.module.css';
function Chevron({back=false}){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back?'m15 5-7 7 7 7':'m9 5 7 7-7 7'}/></svg>}
export default function StoreMenuDrawer({storeName,settings,categories,brands,onClose,onHome,onSelect,onBag,preview=false}){
 const dialog=useRef(null),closeButton=useRef(null),backButton=useRef(null),list=useRef(null),previousGroup=useRef(null);
 const [groupId,setGroupId]=useState('');
 const groups=menuGroups(categories,brands);const group=groups.find(g=>g.id===groupId);
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement;const overflow=document.body.style.overflow;el.showModal();if(!preview)document.body.style.overflow='hidden';closeButton.current?.focus();return()=>{if(el.open)el.close();if(!preview)document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true});}},[preview]);
 useEffect(()=>{if(list.current)list.current.scrollTop=0;if(groupId)backButton.current?.focus();else if(previousGroup.current){Array.from(list.current?.querySelectorAll('[data-menu-group]')||[]).find(b=>b.dataset.menuGroup===previousGroup.current)?.focus();previousGroup.current=null;}},[groupId]);
 function choose(id){onSelect(id);onClose();}
 function openGroup(id){previousGroup.current=id;setGroupId(id);}
 const row=(label,action,key,extra={})=><button type="button" className={`kf-menu-row ${styles.row}`} key={key} onClick={action} {...extra}><span>{label}</span><Chevron/></button>;
 return <dialog ref={dialog} id="kf-store-menu" className={`kf-menu-dialog ${styles.drawer}`} data-kf-menu-version="21.32" aria-label="Menu da loja" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="kf-menu-shell" onClick={e=>e.stopPropagation()}>
   <div className={`kf-menu-head ${styles.head}`}><button type="button" className="kf-menu-logo" aria-label="Ir para o início" onClick={()=>{onHome();onClose()}}>{settings.logo?<img src={settings.logo} alt={storeName}/>:<strong>{storeName}</strong>}</button><button type="button" ref={closeButton} className="kf-menu-close" aria-label="Fechar menu" onClick={onClose}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
   <div className="kf-menu-content" ref={list}>
    {group?<nav className={`kf-menu-nav ${styles.nav}`} aria-label={group.label}><button ref={backButton} type="button" className={`kf-menu-back ${styles.back}`} onClick={()=>setGroupId('')}><Chevron back/> Voltar</button><h2 className={`kf-menu-heading ${styles.heading}`}>{group.label}</h2>{group.id.startsWith('collection:')&&row('Ver todos',()=>choose(group.id),'all')}{group.children.map(c=>row(c.label,()=>choose(c.id),c.id))}</nav>:<><nav className={`kf-menu-nav ${styles.nav}`} aria-label="Navegação principal">{row('Início',()=>{onHome();onClose()},'home')}{row('Ver todos os perfumes',()=>choose(''),'all')}{groups.map(g=>row(g.label,()=>g.children?openGroup(g.id):choose(g.id),g.id,g.children?{'aria-label':`Abrir ${g.label}`,'data-menu-group':g.id}:{}))}</nav><div className={`kf-menu-support ${styles.support}`}><h2>Atendimento</h2>{!preview&&row('Minha sacola',()=>{onClose();onBag()},'bag')}{settings.whatsapp&&<a className={`kf-menu-row ${styles.row}`} href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" onClick={onClose}><span>WhatsApp</span><Chevron/></a>}{settings.instagram&&<a className={`kf-menu-row ${styles.row}`} href={settings.instagram} target="_blank" rel="noreferrer" onClick={onClose}><span>Instagram</span><Chevron/></a>}{preview&&!settings.whatsapp&&!settings.instagram&&<p>Os contatos da loja aparecem aqui quando configurados.</p>}</div></>}
   </div>
  </div>
 </dialog>;
}
