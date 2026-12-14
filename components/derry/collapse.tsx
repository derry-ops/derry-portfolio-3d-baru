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
function Fallback(){return <div className="collapse-fallback" aria-hidden="true">{worlds.map((w,i)=><div className={`collapse-orb orb-${i}`} key={w.id} style={{'--orb':w.accent,borderRadius:'50%',background:'radial-gradient(ellipse at 35% 35%,#87bb8b 0 12%,#286e55 13% 24%,#244c87 25% 65%,#081e36 90%)'} as CSSProperties}/>)}</div>}
export function Collapse({onReset,onClose}:{onReset:()=>void;onClose:()=>void}){
  const [impact,setImpact]=useState(false);const supported=useWebGL();const close=useRef<HTMLButtonElement>(null);const [reduced,setReduced]=useState(false);const resetRef=useRef(onReset);
  useEffect(()=>{resetRef.current=onReset},[onReset]);
  useEffect(()=>{const rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;setReduced(rm);const hit=window.setTimeout(()=>setImpact(true),rm?0:3100);const end=window.setTimeout(()=>resetRef.current(),rm?600:4800);close.current?.focus();return()=>{window.clearTimeout(hit);window.clearTimeout(end)}},[]);
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[onClose]);
  return <section className="collapse-dialog" style={collapseBackdrop} role="dialog" aria-modal="true" aria-labelledby="collapse-title">
    <button className="close-dialog" ref={close} onClick={onClose} aria-label="Close finale">×</button>
    <div className="collapse-inner"><p className="eyebrow">4 REALITIES / ONE STORY</p>
      <div className="collapse-stage" aria-hidden="true" style={{background:'transparent'}}>{supported&&!reduced?<SceneBoundary fallback={<Fallback/>}><CollapseWorlds/></SceneBoundary>:<Fallback/>}<div style={{position:'absolute',inset:0,pointerEvents:'none',background:'radial-gradient(circle,#fff2bd 0%,#79e6a5 8%,rgba(66,210,115,.28) 25%,transparent 65%)',opacity:impact ? .85 : 0,transition:reduced?'none':'opacity .7s ease'}}/></div>
      <h2 id="collapse-title">{impact?'Returning to the timeline…':'Multiversal Collapse'}</h2><p>Four realities. One timeline.</p><button className="outline-button" onClick={onReset}>Return to opening ↗</button>
    </div>
  </section>;
}
