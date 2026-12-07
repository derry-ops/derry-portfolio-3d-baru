'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {useWebGL,SceneBoundary} from './scene-layer';
import {worlds} from './data';

// Keep the supplied Doom wallpaper visible behind the entire ending.
export const collapseBackdrop: CSSProperties = {
  background: "linear-gradient(180deg,rgba(5,11,9,.52) 0%,rgba(5,11,9,.30) 43%,rgba(5,11,9,.68) 100%),url('/images/doom-bg.webp') center center / cover no-repeat",
};

// Called directly by the start button, inside the browser's user gesture.
// The sound is independent of the looping music; never resume music on cleanup.
let endEffect: (()=>void)|undefined;
export function stopCollapseSound(){endEffect?.()}
export function playCollapseSound(){
  stopCollapseSound();
  const effect=document.getElementById('collapse-effect');
  if(!(effect instanceof HTMLAudioElement))return;
  const music=document.querySelector<HTMLAudioElement>('audio[src="/audio/backsound.mp3"]');
  const previousVolume=music?.volume ?? .45;
  let timeout:number|undefined;
  const finish=()=>{
    if(endEffect!==finish)return;
    endEffect=undefined;
    if(timeout!==undefined)window.clearTimeout(timeout);
    effect.removeEventListener('ended',finish);
    effect.removeEventListener('error',finish);
    effect.pause();
    try{effect.currentTime=0}catch{}
    if(music){try{music.volume=previousVolume}catch{}}
  };
  endEffect=finish;
  if(music){try{music.volume=Math.min(previousVolume,.10)}catch{}}
  effect.addEventListener('ended',finish,{once:true});
  effect.addEventListener('error',finish,{once:true});
  timeout=window.setTimeout(finish,5500);
  effect.loop=false;
  try{
    effect.currentTime=0;
    effect.volume=1;
    void effect.play().catch(finish);
  }catch{finish()}
}

const CollapseWorlds=dynamic(()=>import('./collapse-worlds'),{ssr:false,loading:()=> <Fallback/>});
function Fallback(){return <div className="collapse-fallback" aria-hidden="true">{worlds.map((w,i)=><div className={`collapse-orb orb-${i}`} key={w.id} style={{'--orb':w.accent} as CSSProperties}/>)}</div>}
export function Collapse({onReset,onClose}:{onReset:()=>void;onClose:()=>void}){
  const [done,setDone]=useState(false);const supported=useWebGL();const close=useRef<HTMLButtonElement>(null);const [reduced,setReduced]=useState(false);
  useEffect(()=>{const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;setReduced(reducedMotion);const id=window.setTimeout(()=>setDone(true),reducedMotion?0:4000);close.current?.focus();return()=>window.clearTimeout(id)},[]);
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[onClose]);
  return <section className="collapse-dialog" style={collapseBackdrop} role="dialog" aria-modal="true" aria-labelledby="collapse-title">
    <button className="close-dialog" ref={close} onClick={onClose} aria-label="Tutup ending">×</button>
    <div className="collapse-inner" style={{textShadow:'0 2px 12px rgba(0,0,0,.7)'}}><p className="eyebrow">4 REALITIES / ONE STORY</p>
      <div className="collapse-stage" aria-hidden="true" style={{background:'transparent'}}>{!done&&(supported&&!reduced?<SceneBoundary fallback={<Fallback/>}><CollapseWorlds/></SceneBoundary>:<Fallback/>)}{done&&<div className="after-collapse" style={{background:'radial-gradient(circle at 50% 50%,rgba(190,240,209,.85) 0px,rgba(118,207,161,.55) 4px,rgba(80,175,120,.14) 30px,transparent 75px)'}}/>}</div>
      <h2 id="collapse-title">{done?'Semester 1 selesai.':'Multiversal Collapse'}</h2>
      <p>{done?'Terima kasih sudah menjelajah portofolio Derry Parmanto.':'Empat realitas. Satu perjalanan.'}</p>
      {done?<button className="primary-button" onClick={onReset}>Mulai lagi ↗</button>:<button className="outline-button" onClick={()=>{stopCollapseSound();setDone(true)}}>Lewati animasi</button>}
    </div>
  </section>;
}
