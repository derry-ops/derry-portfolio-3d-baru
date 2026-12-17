'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState} from 'react';
import WorldStory from './world-story';
import styles from './about-me.module.css';
import logos from './profile-logos.json';

const skills = [
  {id:'capcut',name:'CapCut',short:'CC',category:'Video editing',detail:'Video editing and digital content creation.'},
  {id:'lightroom',name:'Adobe Lightroom',short:'Lr',category:'Photo editing',detail:'Color, lighting, and tonal adjustments for photos.'},
  {id:'photoshop',name:'Adobe Photoshop',short:'Ps',category:'Visual design',detail:'Visual design and photo retouching.'},
  {id:'premiere',name:'Adobe Premiere Pro',short:'Pr',category:'Video editing',detail:'Video editing and visual storytelling.'},
  {id:'filmora',name:'Filmora',short:'Fm',category:'Video editing',detail:'Video production and editing.'},
  {id:'github',name:'GitHub',short:'GH',category:'Digital workflow',detail:'Source code management, version control, and website publishing.'},
  {id:'flstudio',name:'FL Studio / FruityLoops',short:'FL',category:'Audio production',detail:'Music production, beat making, and audio processing.'},
  {id:'cubase',name:'Cubase',short:'Cu',category:'Audio production',detail:'Audio recording, arranging, and editing.'},
] as const;
const facts = [
  {id:'years',value:7,label:'Years of learning'},
  {id:'projects',value:100,label:'Projects built'},
  {id:'certifications',value:10,label:'Professional certifications'},
  {id:'hours',value:1000,label:'Hours of training'},
] as const;
type Skill = typeof skills[number];

// Start the counters only when their own section enters the viewport.
function CountUp({value,run,delay}:{value:number;run:boolean;delay:number}) {
  const [shown,setShown]=useState(value);
  useEffect(()=>{
    if(!run || window.matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(value);return;}
    let frame=0;const start=performance.now()+delay;setShown(0);
    const update=(now:number)=>{const t=Math.min(1,Math.max(0,(now-start)/1450));setShown(Math.round(value*(1-Math.pow(1-t,3))));if(t<1)frame=requestAnimationFrame(update);};
    frame=requestAnimationFrame(update);return()=>cancelAnimationFrame(frame);
  },[value,run,delay]);
  return <><span aria-hidden="true">{shown.toLocaleString('en-US')}+</span><span className="sr-only">{value.toLocaleString('en-US')}+</span></>;
}

function SoftwareLogo({item}:{item:Skill}) {
  const [failed,setFailed]=useState(false);
  return <span className={`${styles.softwareLogo} ${styles[item.id]}`}>
    {!failed?<img src={logos[item.id]} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<span aria-hidden="true">{item.short}</span>}
  </span>;
}

// Play the reveal voice only from a trusted click. Never restart paused music.
let finishReveal: (() => void) | undefined;
export function stopRevealSound(){finishReveal?.()}
function playRevealSound(effect: HTMLAudioElement){
  stopRevealSound();
  const music=document.querySelector<HTMLAudioElement>('audio[src="/audio/backsound.mp3"]');
  const previousVolume=music?.volume ?? .45;
  const duckedVolume=Math.min(previousVolume,.10);
  let timeout:number|undefined;
  const finish=()=>{
    if(finishReveal!==finish)return;
    finishReveal=undefined;
    if(timeout!==undefined)window.clearTimeout(timeout);
    effect.removeEventListener('ended',finish);
    effect.removeEventListener('error',finish);
    document.removeEventListener('visibilitychange',onVisibility);
    effect.pause();
    try{effect.currentTime=0}catch{}
    if(music){try{if(music.volume===duckedVolume)music.volume=previousVolume}catch{}}
  };
  const onVisibility=()=>{if(document.hidden)finish()};
  finishReveal=finish;
  if(music){try{music.volume=duckedVolume}catch{}}
  effect.addEventListener('ended',finish,{once:true});
  effect.addEventListener('error',finish,{once:true});
  document.addEventListener('visibilitychange',onVisibility);
  // Safety cleanup even if the browser fails to dispatch ended/error.
  timeout=window.setTimeout(finish,Math.max(12000,(Number.isFinite(effect.duration)?effect.duration+2:12)*1000));
  try{
    effect.currentTime=0;
    effect.loop=false;
    effect.volume=1;
    void effect.play().catch(finish);
  }catch{finish()}
}

export function AboutMe(){
  // The two supplied portraits share one fixed, feathered frame.
  const [masked,setMasked]=useState(true);
  const [revealCycle,setRevealCycle]=useState(0);
  const effectRef=useRef<HTMLAudioElement>(null);
  useEffect(()=>()=>stopRevealSound(),[]);
  const togglePortrait=()=>{
    if(masked){
      // Start sound in the click handler, not in an effect (browser autoplay policy).
      if(effectRef.current)playRevealSound(effectRef.current);
      setRevealCycle(n=>n+1);
      setMasked(false);
    }else{
      stopRevealSound();
      setMasked(true);
    }
  };
  const [selected,setSelected]=useState<Skill['id']>('capcut');
  const [runNumbers,setRunNumbers]=useState(false);
  const numberRef=useRef<HTMLDivElement>(null);
  const stageRef=useRef<HTMLDivElement>(null);
  const [orbitVisible,setOrbitVisible]=useState(false);
  useEffect(()=>{
    const stage=stageRef.current;if(!stage)return;
    if(!('IntersectionObserver' in window)){setOrbitVisible(true);return;}
    const observer=new IntersectionObserver(([entry])=>setOrbitVisible(Boolean(entry?.isIntersecting)),{threshold:.08});
    observer.observe(stage);return()=>observer.disconnect();
  },[]);
  const [autoPaused,setAutoPaused]=useState(false);
  const [manualCycle,setManualCycle]=useState(0);
  const [pageVisible,setPageVisible]=useState(true);
  useEffect(()=>{
    const sync=()=>setPageVisible(!document.hidden);
    sync();document.addEventListener('visibilitychange',sync);
    return()=>document.removeEventListener('visibilitychange',sync);
  },[]);
  useEffect(()=>{
    if(!orbitVisible || !pageVisible || autoPaused)return;
    const timer=window.setTimeout(()=>{
      setSelected(skills[(skills.findIndex(item=>item.id===selected)+1)%skills.length].id);
    },4000);
    return()=>window.clearTimeout(timer);
  },[orbitVisible,pageVisible,autoPaused,selected,manualCycle]);
  useEffect(()=>{
    const el=numberRef.current;if(!el)return;
    if(!('IntersectionObserver' in window)){setRunNumbers(true);return;}
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setRunNumbers(true);observer.disconnect();}},{threshold:.18});
    observer.observe(el);return()=>observer.disconnect();
  },[]);
  return <section id="about" className={styles.section} aria-labelledby="about-heading">
    <div className={styles.intro}>
      <div data-scroll-reveal="rise"><p className="eyebrow">ABOUT ME</p><h2 id="about-heading">Behind the mask<span>.</span></h2></div>
      <div className={styles.bio} data-scroll-reveal="rise" data-scroll-delay="90"><h3>Derry Parmanto</h3><p className={styles.role}>Datawise &amp; Design</p><p>I am a creative professional with a focus on visual design, photography, video editing, audio production, and digital content development. I enjoy transforming ideas into engaging, meaningful, and visually compelling experiences.</p></div>
    </div>
    <div className={styles.profile}>
      <div className={styles.toolbar} data-scroll-reveal="rise"><div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:12}}><h3>Skills</h3><WorldStory/></div><div className={styles.skillPlayback}><p>Explore each tool as it comes to life.</p><button type="button" className={styles.playbackButton} aria-pressed={autoPaused} onClick={()=>setAutoPaused(v=>!v)}>{autoPaused?'Resume autoplay':'Pause autoplay'}</button></div></div>
      <div className={styles.stage} ref={stageRef} data-orbit-visible={orbitVisible?'true':'false'}>
        <div className={styles.orbitLine} aria-hidden="true"/>
        <div className={styles.portraitColumn} data-scroll-reveal="fade" data-scroll-delay="60">
          <button type="button" className={styles.portraitFrame} onClick={togglePortrait} aria-label={masked?'Reveal Derry’s face':'Put the Doom mask back on'} aria-pressed={!masked}>
            <span className={styles.portraitArt} aria-hidden="true">
              <img className={styles.portrait} src="/images/doom-profile-revealed-v32.webp" width={2048} height={2048} alt="" loading="eager" decoding="async" draggable={false}/>
              <img className={`${styles.portrait} ${styles.maskedPortrait} ${!masked?styles.maskHidden:''}`} src="/images/doom-profile-masked-v32.webp" width={2048} height={2048} alt="" loading="eager" decoding="async" draggable={false}/>
              {!masked&&<span key={revealCycle} className={styles.revealGlow}/>}
            </span>
            {!masked&&<span key={`halo-${revealCycle}`} className={styles.revealHalo} aria-hidden="true"/>}
            <span className={styles.revealLabel}>{masked?'Reveal portrait':'Restore mask'} <span aria-hidden="true">↗</span></span>
          </button>
          <p className={styles.portraitCredit}>AI-assisted portrait</p>
          <audio ref={effectRef} src="/audio/doom-reveal-v32.mp3" preload="auto" playsInline aria-hidden="true"/>
        </div>
        <div className={styles.orbitSkills} aria-label="Software skills">
          {skills.map((item,i)=>{
            const active=selected===item.id;
            return <button type="button" key={item.id} data-scroll-reveal="fade" data-scroll-delay={(i%4)*45} className={`${styles.skillNode} ${styles['position'+i]} ${active?styles.active:''}`} aria-pressed={active} aria-controls={`skill-detail-${item.id}`} onClick={()=>{setSelected(item.id);setManualCycle(n=>n+1);}}>
              <span className={styles.skillIconMotion}><SoftwareLogo item={item}/></span>
              <span className={styles.skillCopy}>
                <span className={styles.skillName}>{item.name}</span>
                <span id={`skill-detail-${item.id}`} className={styles.skillDescription} hidden={!active}>
                  <span className={styles.skillCategory}>{item.category}</span>
                  <span className={styles.skillDetail}>{item.detail}</span>
                </span>
              </span>
            </button>;
          })}
        </div>
      </div>
      <div className={styles.numbersBoard} ref={numberRef}>
        <div className={styles.numbersHead} data-scroll-reveal="rise"><p className="eyebrow">EXPERIENCE</p><h3>By the numbers<span>.</span></h3></div>
        <div className={styles.numbersGrid}>{facts.map((item,i)=><article className={styles.numberItem} data-scroll-reveal="rise" data-scroll-delay={i*60} key={item.id}><span className={styles.numberIndex}>0{i+1}</span><strong><CountUp value={item.value} run={runNumbers} delay={i*120}/></strong><span className={styles.numberLabel}>{item.label}</span><i className={`${styles.numberLine} ${runNumbers?styles.numberLineOn:''}`} style={{transitionDelay:`${i*120}ms`}} aria-hidden="true"/></article>)}</div>
      </div>
    </div>
  </section>;
}
