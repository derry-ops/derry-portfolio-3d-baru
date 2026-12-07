'use client';
import dynamic from 'next/dynamic';
import {Component, useEffect, useState, type ReactNode} from 'react';
import {WorldPoster} from './world-poster';
const Globe=dynamic(()=>import('@/components/globe/themed-globe').then(x=>x.ThemedGlobe),{ssr:false,loading:()=> <WorldPoster/>});
export function useWebGL(){
  const [supported,setSupported]=useState(false);
  useEffect(()=>{
    const id=window.setTimeout(()=>{try{
      const c=document.createElement('canvas');
      const gl=c.getContext('webgl2')||c.getContext('webgl');
      if(gl){
        gl.getExtension?.('WEBGL_lose_context')?.loseContext?.();
        setSupported(true);
      }
    }catch{/* poster remains */}},200);
    return ()=>window.clearTimeout(id);
  },[]);
  return supported;
}
export class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export function SceneLayer({suspended=false}:{suspended?:boolean}){
  const supported=useWebGL();
  return <div className="scene-shell" aria-hidden="true">
    {supported&&!suspended?<SceneBoundary fallback={<WorldPoster/>}><Globe className="world-canvas"/></SceneBoundary>:<WorldPoster/>}
  </div>;
}
