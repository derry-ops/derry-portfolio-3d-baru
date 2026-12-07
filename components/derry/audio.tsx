'use client';
import {useEffect,useRef,useState} from 'react';
export function AudioControl(){
  const audio=useRef<HTMLAudioElement>(null), intentional=useRef(false), started=useRef(false);
  const [playing,setPlaying]=useState(false); const [error,setError]=useState(false);
  function play(){const el=audio.current;if(!el||intentional.current||!el.paused)return;el.play().then(()=>{started.current=true;setError(false);}).catch(()=>{/* browser may require a gesture */});}
  useEffect(()=>{
    const el=audio.current;if(!el)return;el.volume=.45;el.loop=true;
    const kick=(event:Event)=>{if(event.target instanceof Element&&event.target.closest('.audio-toggle'))return;if(!started.current&&!intentional.current)play();};
    play(); window.addEventListener('pointerdown',kick);window.addEventListener('keydown',kick);
    return ()=>{window.removeEventListener('pointerdown',kick);window.removeEventListener('keydown',kick);};
  },[]);
  return <><audio ref={audio} src="/audio/backsound.mp3" preload="metadata" loop playsInline onPlay={()=>{setPlaying(true);started.current=true;setError(false)}} onPause={()=>setPlaying(false)} onEnded={()=>{if(!intentional.current&&audio.current){audio.current.currentTime=0;play()}}} onError={()=>setError(true)}/>
    <button className="audio-toggle" type="button" title={error?'Audio tidak tersedia':playing?'Jeda musik':'Putar musik'} aria-label={playing?'Jeda musik':'Putar musik'} aria-pressed={playing} onClick={()=>{const el=audio.current;if(!el)return;if(!el.paused){intentional.current=true;el.pause()}else{intentional.current=false;play()}}}>
      <span className={playing?'equalizer playing':'equalizer'}><i/><i/><i/></span><span>{error?'Audio error':playing?'Sound on':'Sound off'}</span>
    </button></>;
}
