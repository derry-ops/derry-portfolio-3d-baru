'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {useWebGL,SceneBoundary} from './scene-layer';
import {worlds} from './data';
const CollapseWorlds=dynamic(()=>import('./collapse-worlds'),{ssr:false,loading:()=> <Fallback/>});
function Fallback(){return <div className="collapse-fallback" aria-hidden="true">{worlds.map((w,i)=><div className={`collapse-orb orb-${i}`} key={w.id} style={{'--orb':w.accent} as React.CSSProperties}/>)}</div>}
export function Collapse({onReset,onClose}:{onReset:()=>void;onClose:()=>void}){
  const [done,setDone]=useState(false);const supported=useWebGL();const close=useRef<HTMLButtonElement>(null);const [reduced,setReduced]=useState(false);
  useEffect(()=>{const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;setReduced(reducedMotion);const id=window.setTimeout(()=>setDone(true),reducedMotion?0:4000);close.current?.focus();return()=>window.clearTimeout(id)},[]);
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[onClose]);
  return <section className="collapse-dialog" role="dialog" aria-modal="true" aria-labelledby="collapse-title">
    <button className="close-dialog" ref={close} onClick={onClose} aria-label="Tutup ending">×</button>
    <div className="collapse-inner"><p className="eyebrow">4 REALITIES / ONE STORY</p>
      <div className="collapse-stage" aria-hidden="true">{!done&&(supported&&!reduced?<SceneBoundary fallback={<Fallback/>}><CollapseWorlds/></SceneBoundary>:<Fallback/>)}{done&&<div className="after-collapse"/>}</div>
      <h2 id="collapse-title">{done?'Semester 1 selesai.':'Multiversal Collapse'}</h2>
      <p>{done?'Terima kasih sudah menjelajah portofolio Derry Parmanto.':'Empat realitas. Satu perjalanan.'}</p>
      {done?<button className="primary-button" onClick={onReset}>Mulai lagi ↗</button>:<button className="outline-button" onClick={()=>setDone(true)}>Lewati animasi</button>}
    </div>
  </section>;
}
