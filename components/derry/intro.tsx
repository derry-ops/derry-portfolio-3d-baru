'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import styles from './intro.module.css';
import type {Mode} from './tva-scene';
import {startBranches} from './timeline-branches';

// Opening: loading -> click to enter -> scroll-driven TVA scene with Miss Minutes voice-over -> title reveal.
const VO:Record<string,string>={detect:'/audio/vo-detect.mp3',impact:'/audio/vo-impact.mp3',lock:'/audio/vo-lock.mp3',reveal:'/audio/vo-reveal.mp3'};
const STAGES=[
  {at:0,id:'detect',kicker:'ARCHIVE 01 · UNIVERSE-616',title:'INCURSION DETECTED',note:'Something is crossing the boundary.'},
  {at:.3,id:'impact',kicker:'⚠ IMPACT',title:'THE ARCHIVE HAS BEEN BREACHED',note:'Four realities are now exposed.'},
  {at:.58,id:'lock',kicker:'SYSTEM',title:'LOCKDOWN PROTOCOL ENGAGED',note:'Authorised visitor detected: access granted.'},
  {at:.84,id:'reveal',kicker:'THE MULTIVERSAL ARCHIVE · VOL. 01',title:'DERRY PARMANTO',note:'Portfolio · Semester 1'},
];
const stageAt=(p:number)=>{let i=0;STAGES.forEach((s,k)=>{if(p>=s.at)i=k});return i};

export function Intro(){
  const [phase,setPhase]=useState<'loading'|'loadingExit'|'ready'|'playing'|'leaving'|'done'>('loading');
  const [pct,setPct]=useState(0);
  const [stage,setStage]=useState(0);
  const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),branches=useRef<HTMLCanvasElement>(null),actor=useRef<HTMLCanvasElement>(null),pctRef=useRef(0);
  const target=useRef(0),current=useRef(0),armed=useRef(false),loaded=useRef(0),amp=useRef(0);
  const scene=useRef<ReturnType<typeof import('./tva-scene').createTvaScene>|null>(null);
  const voices=useRef<Record<string,HTMLAudioElement>>({}),analyser=useRef<AnalyserNode|null>(null),gain=useRef<GainNode|null>(null),actx=useRef<AudioContext|null>(null);
  const TOTAL=9;
  const unlocked=useRef(0),unlockTimer=useRef(0);const [canAdvance,setCanAdvance]=useState(true);
  // highest scroll position allowed: the next stage only opens after the current voice-over has finished
  const cap=()=>unlocked.current>=STAGES.length?1:STAGES[unlocked.current].at;
  const pauseAll=()=>Object.values(voices.current).forEach(a=>a.pause());

  // 1) scene + assets + loading counter
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setPhase('done');return}
    let stop=false,raf=0;loaded.current=0;const start=performance.now();
    ['/images/latveria-emblem.webp','/images/doom-bg.webp','/images/avengers-japan.webp','/images/emerald-vortex.webp'].forEach(src=>{const im=new Image();im.onload=im.onerror=()=>{loaded.current++};im.src=src});
    Object.entries(VO).forEach(([id,src])=>{const a=new Audio(src);a.preload='auto';const done=()=>{loaded.current++};a.addEventListener('loadedmetadata',done,{once:true});a.addEventListener('error',done,{once:true});voices.current[id]=a});
    import('./tva-scene').then(({createTvaScene})=>{
      if(stop||!canvas.current)return;
      const sc=createTvaScene(canvas.current,{modelUrl:'/models/miss-minutes.glb',getAmp:()=>amp.current,actorCanvas:actor.current});
      scene.current=sc;sc.ready.then(()=>{loaded.current++});
    }).catch(()=>{loaded.current++});
    const tick=()=>{
      if(stop)return;const el=performance.now()-start;
      const v=Math.min(loaded.current/TOTAL,el/4800,1);
      pctRef.current=Math.round(v*100);setPct(pctRef.current);
      if(v>=1||el>12000){pctRef.current=100;setPct(100);setPhase(p=>p==='loading'?'loadingExit':p);return}
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return()=>{stop=true;cancelAnimationFrame(raf)};
  },[]);

  // black screen with green timeline branches while loading and waiting at "click to enter"
  const black=phase==='loading'||phase==='loadingExit'||phase==='ready';
  useEffect(()=>{
    if(phase!=='loadingExit')return;
    const t=window.setTimeout(()=>setPhase('ready'),900);
    return()=>window.clearTimeout(t);
  },[phase]);
  useEffect(()=>{
    if(!black||!branches.current)return;
    const stop=startBranches(branches.current,()=>pctRef.current/100);
    return()=>{window.setTimeout(stop,1200)};
  },[black]);

  // Subtle pointer parallax, only while the entry screen is waiting.
  useEffect(()=>{
    if(phase!=='ready')return;
    const el=root.current;if(!el)return;
    const reset=()=>{for(const k of ['--logo-x','--logo-y','--logo-rx','--logo-ry'])el.style.removeProperty(k)};
    const move=(e:PointerEvent)=>{
      if(e.pointerType!=='mouse')return;
      const x=Math.max(-1,Math.min(1,e.clientX/window.innerWidth*2-1));
      const y=Math.max(-1,Math.min(1,e.clientY/window.innerHeight*2-1));
      el.style.setProperty('--logo-x',`${x*12}px`);el.style.setProperty('--logo-y',`${y*8}px`);
      el.style.setProperty('--logo-rx',`${-y*4}deg`);el.style.setProperty('--logo-ry',`${x*5}deg`);
    };
    window.addEventListener('pointermove',move);document.documentElement.addEventListener('pointerleave',reset);window.addEventListener('blur',reset);
    return()=>{window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',reset);window.removeEventListener('blur',reset);reset()};
  },[phase]);

  // 2) lock page scroll while the intro is on screen; tear everything down when done
  useEffect(()=>{
    if(phase==='done'){scene.current?.dispose();scene.current=null;pauseAll();actx.current?.close().catch(()=>{});return}
    const old=document.body.style.overflow;document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=old};
  },[phase]);

  // audio: must be created from a click/key (browser autoplay rules)
  const arm=()=>{
    if(armed.current)return;armed.current=true;
    try{
      const AC=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
      const ctx=new AC();actx.current=ctx;void ctx.resume();
      const an=ctx.createAnalyser(),g=ctx.createGain();an.fftSize=256;an.connect(g);g.connect(ctx.destination);analyser.current=an;gain.current=g;
      Object.values(voices.current).forEach(a=>ctx.createMediaElementSource(a).connect(an));
    }catch{/* audio is optional */}
  };
  const speak=(id:string)=>{
    const k=STAGES.findIndex(x=>x.id===id),a=voices.current[id],g=gain.current,ctx=actx.current;
    pauseAll();window.clearTimeout(unlockTimer.current);
    if(unlocked.current>k){setCanAdvance(true);return} // already heard: do not replay or lock again
    const unlock=()=>{window.clearTimeout(unlockTimer.current);unlocked.current=Math.max(unlocked.current,k+1);setCanAdvance(true)};
    setCanAdvance(false);
    // Only an ended event releases a successfully playing voice line.
    // If audio is unavailable, allow a short reading interval instead.
    const fallback=()=>{window.clearTimeout(unlockTimer.current);unlockTimer.current=window.setTimeout(unlock,Math.max(2500,isFinite(a.duration)&&a.duration>0?a.duration*1000:4000))};
    if(!a){unlockTimer.current=window.setTimeout(unlock,4000);return}
    if(g&&ctx){g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setValueAtTime(1,ctx.currentTime)}
    a.onended=unlock;a.onerror=fallback;a.currentTime=0;
    a.play().catch(fallback);
  };

  // 3) virtual scroll: wheel, touch, keyboard
  const live=phase==='ready'||phase==='playing';
  useEffect(()=>{
    if(!live)return;
    const push=(d:number)=>{
      if(!armed.current){if(d<=0)return;arm();setPhase('playing');return;}
      // Discard input while the current line is speaking; never queue scroll.
      if(unlocked.current<=stageAt(current.current)||unlocked.current<=stageAt(target.current))return;
      target.current=Math.min(cap(),Math.max(0,target.current+d));
    };
    const wheel=(e:WheelEvent)=>{e.preventDefault();push(e.deltaY*.0006)};
    let ty=0;
    const ts=(e:TouchEvent)=>{ty=e.touches[0].clientY};
    const tm=(e:TouchEvent)=>{e.preventDefault();const y=e.touches[0].clientY;push((ty-y)/(window.innerHeight*2.2));ty=y};
    const key=(e:KeyboardEvent)=>{
      if(['ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();push(.09)}
      if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();push(-.09)}
    };
    window.addEventListener('wheel',wheel,{passive:false});
    window.addEventListener('touchstart',ts,{passive:true});
    window.addEventListener('touchmove',tm,{passive:false});
    window.addEventListener('keydown',key);
    let raf=0,exitTimer=0,leaving=false;const buf=new Uint8Array(128);
    let lastTime=0,lastProgress=-1,lastStage=-1;
    const loop=(now:number)=>{
      const frames=lastTime?Math.min(50,now-lastTime)*.06:1;
      lastTime=now;
      current.current+=(target.current-current.current)*(1-Math.pow(.92,frames));
      if(Math.abs(target.current-current.current)<.0005)current.current=target.current;
      if(lastProgress!==current.current){
        lastProgress=current.current;
        root.current?.style.setProperty('--p',lastProgress.toFixed(4));
        scene.current?.setProgress(lastProgress);
      }
      const an=analyser.current;
      if(an){an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;s+=v*v}amp.current=Math.min(1,Math.sqrt(s/buf.length)*5)}
      const nextStage=stageAt(current.current);
      if(nextStage!==lastStage){lastStage=nextStage;setStage(nextStage)}
      if(current.current>=.995&&unlocked.current>=STAGES.length&&!leaving){leaving=true;exitTimer=window.setTimeout(()=>setPhase('leaving'),250)}
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
    return()=>{
      cancelAnimationFrame(raf);window.clearTimeout(exitTimer);
      window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',ts);
      window.removeEventListener('touchmove',tm);window.removeEventListener('keydown',key);
    };
  },[live]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(()=>{ // each stage: switch screens + play its voice line
    const id=STAGES[stage].id;scene.current?.setMode(id as Mode);
    if(phase==='playing')speak(id);
  },[stage,phase==='playing']); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(()=>{
    if(phase!=='leaving')return;
    pauseAll();window.clearTimeout(unlockTimer.current);
    Object.values(voices.current).forEach(a=>{a.onended=null;a.onerror=null});
    const t=window.setTimeout(()=>{setPhase('done');window.scrollTo({top:0,behavior:'instant'})},window.matchMedia('(prefers-reduced-motion: reduce)').matches?50:1450);
    return()=>window.clearTimeout(t);
  },[phase]);

  if(phase==='done')return null;
  const s=STAGES[stage],playing=phase==='playing'||phase==='leaving';
  return <div ref={root} className={`${styles.intro} ${phase==='leaving'?styles.leaving:''}`} data-stage={s.id} data-phase={phase} data-black={black?'1':'0'} role="dialog" aria-label="Opening sequence">
    <canvas ref={canvas} className={styles.canvas} aria-hidden="true"/><canvas ref={branches} className={styles.branches} aria-hidden="true"/><div className={styles.shade} aria-hidden="true"/><div className={styles.scan} aria-hidden="true"/><div className={styles.flash} key={`f-${s.id}`} aria-hidden="true"/>{playing&&s.id==='impact'&&<div className={styles.impactWave} aria-hidden="true"/>}
    <canvas ref={actor} className={styles.actor} aria-hidden="true"/>
    <button type="button" className={styles.skip} onClick={()=>setPhase('leaving')}>Skip intro ↠</button>
    <div className={`${styles.center} ${styles.loadingCenter} ${!black?styles.entryLeaving:''}`} aria-hidden={!black}>
      <div className={styles.logoMotion}><img className={styles.loadingLogo} src="/images/avengers-japan.webp" alt="Avengers: Doomsday — Japanese logo" width={496} height={144} fetchPriority="high"/></div>
      <div className={styles.entrySlot}>
        <div className={`${styles.loadingDetails} ${phase!=='loading'?styles.loadingExit:''}`} aria-hidden={phase!=='loading'}>
          <p className={styles.kicker}>MULTIVERSAL LOAD</p>
          <p className={styles.counter}>{String(pct).padStart(3,'0')}<span>%</span></p>
          <div className={styles.track}><i style={{width:`${pct}%`}}/></div>
        </div>
        {(phase==='ready'||playing)&&<button type="button" className={styles.entryPrompt} disabled={!black} onClick={()=>{arm();setPhase('playing')}}>
          <span>CLICK TO ENTER THE PORTFOLIO</span><small>then scroll · sound on</small>
        </button>}
      </div>
    </div>
    {playing&&s.id!=='lock'&&<div className={`${styles.center} ${styles.top}`} key={s.id}>
      <p className={styles.kicker}>{s.kicker}</p>
      <h2 className={s.id==='reveal'?styles.reveal:styles.headline}>{s.title}</h2>
      <p className={styles.note}>{s.note}</p>
    </div>}
    <div className={styles.portal} aria-hidden="true"><div className={styles.vortexTravel}><div className={styles.portalCore}/><div className={styles.portalRing}/><div className={styles.portalRingInner}/></div></div>
    <div className={styles.bulkhead} aria-hidden="true">
      <div className={`${styles.door} ${styles.doorLeft}`}><span>DERRY</span></div>
      <div className={`${styles.door} ${styles.doorRight}`}><span>PORTOFOLIO</span></div>
      {s.id==='lock'&&<div className={styles.doorSparks}>{Array.from({length:32},(_,i)=><i key={i} style={{left:`${50+(i%3-1)*.15}%`,top:`${12+(i*17%76)}%`,'--dx':`${(i%2?1:-1)*(35+i*5)}px`,'--dy':`${(i*37%160)-80}px`,'--angle':`${(i*29%100)-50}deg`,animationDelay:`${1150+i%5*18}ms`} as CSSProperties}/>)}</div>}
      <div className={styles.doorStatus}><b>LOCKDOWN</b><small>ARCHIVE ACCESS AUTHORISED</small></div>
    </div>
    {phase==='playing'&&(s.id==='lock'||s.id==='reveal')&&<aside key={s.id} className={`${styles.dialogue} ${s.id==='reveal'?styles.dialogueLeft:styles.dialogueRight}`} aria-live="polite"><strong>Miss Minutes</strong><p>{s.id==='lock'?'Lockdown protocol engaged. Authorised visitor detected: access granted.':'The archive is ready. Welcome to the multiverse!'}</p></aside>}
    {phase==='playing'&&<div className={styles.hint} aria-hidden="true"><i/> {canAdvance?'SCROLL ↓':'MISS MINUTES IS SPEAKING…'}</div>}
  </div>;
}
