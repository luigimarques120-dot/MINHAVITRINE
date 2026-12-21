'use client';
import {setupSteps,setupProgress,nextSetup,setupPath} from './merchant-routes.mjs';
import AppIcon from './app-icon';
export default function MerchantSetup({store,route,go,complete,busy,hasDraft=false}){
 const progress=setupProgress(store.settings?.onboarding),count=Object.keys(progress.states).length,total=setupSteps.length;
 const index=setupSteps.findIndex(s=>s.id===route.step),step=setupSteps[index];
 const next=nextSetup(progress);
 return <section className="kf246-setup kf254-setup panel">
  <div className="kf246-setup-heading"><div><small>{step?`ETAPA ${index+1} DE ${total}`:'CONFIGURAÇÃO OPCIONAL'}</small><h2>{step?step.title:progress.finished?'Sua configuração':'Vamos montar sua loja?'}</h2></div><b>{count}/{total}</b></div>
  <progress max={total} value={count} aria-label="Etapas realizadas"/>
  {!step?<><p>Seu catálogo em poucos passos. Você pode configurar depois.</p><div className="kf246-checklist">{setupSteps.map(s=><button type="button" key={s.id} onClick={()=>go(setupPath(s.id))}><span className={'kf246-step-number '+(progress.states[s.id]==='done'?'done':'')}>{progress.states[s.id]==='done'?'✓':<AppIcon name={s.icon}/>}</span><span><strong>{s.title}</strong><small>{progress.states[s.id]==='skipped'?'Para revisar depois':progress.states[s.id]==='done'?'Concluída':s.description}</small></span><AppIcon name="chevron"/></button>)}</div>{next&&<button className="primary" onClick={()=>go(setupPath(next))}>{count?'Continuar configuração':'Começar configuração'}</button>}<button className="kf246-exit" onClick={()=>go('/painel')}>{progress.finished?'Voltar ao painel':'Configurar depois'}</button></>:<><p className="kf246-guide-hint">{step.id==='catalogo'?'Adicione os perfumes com preços sugeridos. Em Meus produtos, você pode alterar os preços ou ocultar itens.': 'Salve as alterações antes de continuar.'}</p><div className="kf246-guide-actions"><button disabled={busy} onClick={()=>go(setupPath())}>Etapas</button><button disabled={busy||hasDraft} onClick={()=>complete(step.id,'skipped')}>Depois</button><button className="primary" disabled={busy||hasDraft} onClick={()=>complete(step.id,'done')}>{index===total-1?'Finalizar':'Continuar'}</button></div><button className="kf246-exit" onClick={()=>go('/painel')}>Ir para o painel</button></>}
 </section>
}
