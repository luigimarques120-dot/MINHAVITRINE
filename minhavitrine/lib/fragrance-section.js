import {fragranceLayout} from './fragrance-layout.mjs';
import styles from './fragrance-section.module.css';

function NoteGallery({notes=[]}){
 const ready=notes.filter(n=>n.image).slice(0,6),missing=notes.filter(n=>!n.image);
 if(!notes.length)return null;
 return <section className={styles.block} aria-label="Notas olfativas"><h3>Notas olfativas</h3>{ready.length>0&&<div className={styles.grid}>{ready.map(n=><figure key={n.label}><img src={n.image} alt={n.label} loading="lazy" decoding="async" width="500" height="500"/><figcaption>{n.label}</figcaption></figure>)}</div>}{missing.length>0&&<p className={styles.additional}>{missing.map(n=>n.label).join(' · ')}</p>}</section>;
}
export function FragranceVisuals({visuals=[]}){const {notes}=fragranceLayout({visuals});return notes.length?<div className={styles.layout}><NoteGallery notes={notes}/></div>:null;}
export default function FragranceSection({fragrance,product={},visuals=[],volume}){
 const {copy,sections,facts,pyramid,notes}=fragranceLayout({product,fragrance,visuals,volume});
 const hasDescription=copy.length||sections.length;
 return <div className={styles.layout}>
  {copy.length>0&&<div className={styles.copy}>{copy.map((p,i)=><p key={i}>{p}</p>)}</div>}
  {!hasDescription&&!notes.length&&!pyramid.length&&<p className={styles.additional}>Descrição detalhada ainda não disponível.</p>}
  <NoteGallery notes={notes}/>
  {pyramid.length>0&&<details className={styles.block}><summary>Pirâmide olfativa</summary><dl className={styles.pyramid}>{pyramid.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>}
  {sections.map(({label,paragraphs})=><details className={styles.block} key={label}><summary>{label}</summary><div className={styles.copy}>{paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div></details>)}
  {facts.length>0&&<details className={styles.block}><summary>Características</summary><dl className={styles.facts}>{facts.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>}
 </div>;
}
