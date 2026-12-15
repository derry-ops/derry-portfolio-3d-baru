'use client';
import styles from './emerald-smoke.module.css';
import dynamic from 'next/dynamic';
import {Component, useEffect, useState, type ReactNode} from 'react';
import {MaskLoading,WorldPoster} from './world-poster';
const Globe=dynamic(()=>import('@/components/globe/themed-globe').then(x=>x.ThemedGlobe),{ssr:false,loading:()=> <MaskLoading/>});
type WebGLStatus='checking'|'supported'|'unavailable';
function useWebGLStatus(){
  const [status,setStatus]=useState<WebGLStatus>('checking');
  useEffect(()=>{
    const id=window.setTimeout(()=>{
      try{
        const c=document.createElement('canvas');
        const gl=c.getContext('webgl2');
        if(!gl){setStatus('unavailable');return;}
        setStatus('supported');
        try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
      }catch{setStatus('unavailable')}
    },200);
    return ()=>window.clearTimeout(id);
  },[]);
  return status;
}
// Keep the boolean API used by the V22 ending.
export function useWebGL(){return useWebGLStatus()==='supported';}
export class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export function SceneLayer({suspended=false,smoke=false}:{suspended?:boolean;smoke?:boolean}){
  const status=useWebGLStatus();
  return <div className="scene-shell" aria-hidden="true">
    {smoke&&!suspended&&<div className={`${styles.fog} ${styles.back}`}><i/><i/></div>}
    {suspended?null:status==='checking'?<MaskLoading/>:status==='supported'?<SceneBoundary fallback={<WorldPoster/>}><Globe className="world-canvas"/></SceneBoundary>:<WorldPoster/>}
    {smoke&&!suspended&&<div className={`${styles.fog} ${styles.front}`}><i/><i/></div>}
  </div>;
}
