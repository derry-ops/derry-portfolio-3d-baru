'use client';
import {useEffect,useRef,useState} from 'react';
export function AudioControl(){
  const audio=useRef<HTMLAudioElement>(null), intentional=useRef(false), started=useRef(false);
  const [playing,setPlaying]=useState(false); const [error,setError]=useState(false);
  function play(){const el=audio.current;if(!el||intentional.current||!el.paused)return;el.play().then(()=>{setError(false);}).catch(()=>{/* browser may require a gesture */});}
  useEffect(()=>{
    const el=audio.current;if(!el)return;/* The soundtrack file is already attenuated by 12 dB for mobile browsers. */
    el.volume=.80;el.loop=true;
    const kick=(event:Event)=>{if(event.target instanceof Element&&event.target.closest('.audio-toggle'))return;if(el.paused&&!intentional.current&&!started.current)play();};
    play(); window.addEventListener('pointerdown',kick);window.addEventListener('click',kick);window.addEventListener('touchend',kick,{passive:true});window.addEventListener('keydown',kick);
    return ()=>{window.removeEventListener('pointerdown',kick);window.removeEventListener('click',kick);window.removeEventListener('touchend',kick);window.removeEventListener('keydown',kick);};
  },[]);
  return <><audio ref={audio} src="/audio/backsound.mp3" preload="auto" autoPlay loop playsInline onPlaying={()=>{started.current=true;setPlaying(true);setError(false)}} onPause={()=>setPlaying(false)} onEnded={()=>{if(!intentional.current&&audio.current){audio.current.currentTime=0;play()}}} onError={()=>setError(true)}/>
    <button className="audio-toggle" type="button" title={error?'Audio unavailable':playing?'Pause music':'Play music'} aria-label={playing?'Pause music':'Play music'} aria-pressed={playing} onClick={()=>{const el=audio.current;if(!el)return;if(!el.paused){intentional.current=true;el.pause()}else{intentional.current=false;play()}}}>
      <span className={playing?'equalizer playing':'equalizer'}><i/><i/><i/></span><span>{error?'Audio error':playing?'Sound on':'Sound off'}</span>
    </button></>;
}
