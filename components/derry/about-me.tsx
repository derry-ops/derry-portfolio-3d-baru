'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState} from 'react';
import styles from './about-me.module.css';
import logos from './profile-logos.json';

const skills = [
  {id:'capcut',name:'CapCut',short:'CC',category:'Video editing',detail:'Penyuntingan video dan konten digital.'},
  {id:'lightroom',name:'Adobe Lightroom',short:'Lr',category:'Photo editing',detail:'Pengolahan warna, cahaya, dan tone foto.'},
  {id:'photoshop',name:'Adobe Photoshop',short:'Ps',category:'Visual design',detail:'Retouching, manipulasi gambar, dan desain visual.'},
  {id:'premiere',name:'Adobe Premiere Pro',short:'Pr',category:'Video editing',detail:'Penyuntingan video dan penyusunan cerita visual.'},
  {id:'filmora',name:'Filmora',short:'Fm',category:'Video editing',detail:'Produksi dan penyuntingan video.'},
  {id:'github',name:'GitHub',short:'GH',category:'Digital workflow',detail:'Pengelolaan source code, versi proyek, dan publikasi website.'},
  {id:'flstudio',name:'FL Studio / FruityLoops',short:'FL',category:'Audio production',detail:'Produksi musik, beat, dan pengolahan audio.'},
  {id:'cubase',name:'Cubase',short:'Cu',category:'Audio production',detail:'Perekaman, aransemen, dan penyuntingan audio.'},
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

export function AboutMe(){
  // The supplied portrait is fixed; only the separately aligned mask layer changes.
  const [masked,setMasked]=useState(true);
  const [selected,setSelected]=useState<Skill['id']>('capcut');
  const [runNumbers,setRunNumbers]=useState(false);
  const numberRef=useRef<HTMLDivElement>(null);
  const choice=skills.find(s=>s.id===selected)??skills[0];
  useEffect(()=>{
    const el=numberRef.current;if(!el)return;
    if(!('IntersectionObserver' in window)){setRunNumbers(true);return;}
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setRunNumbers(true);observer.disconnect();}},{threshold:.18});
    observer.observe(el);return()=>observer.disconnect();
  },[]);
  return <section id="about" className={styles.section} aria-labelledby="about-heading">
    <div className={styles.intro}>
      <div><p className="eyebrow">ABOUT ME</p><h2 id="about-heading">Behind the mask<span>.</span></h2></div>
      <div className={styles.bio}><h3>Derry Parmanto</h3><p className={styles.role}>Creative professional</p><p>Saya seorang pekerja kreatif yang menekuni desain visual, editing foto dan video, produksi audio, serta pengembangan konten digital. Saya senang mengolah ide menjadi karya yang komunikatif, menarik, dan mudah dinikmati.</p></div>
    </div>
    <div className={styles.profile}>
      <div className={styles.toolbar}><h3>Skills</h3><p>Klik logo aplikasi untuk melihat detail.</p></div>
      <div className={styles.stage}>
        <div className={styles.orbitLine} aria-hidden="true"/>
        <div className={styles.portraitColumn}>
          <button type="button" className={styles.portraitFrame} onClick={()=>setMasked(v=>!v)} aria-label={masked?'Reveal wajah Derry':'Pakai topeng Doom'} aria-pressed={!masked}>
            <span className={styles.portraitArt} aria-hidden="true">
              <img className={styles.portrait} src="/images/doom-profile-v30.webp" width={2048} height={2048} alt="" loading="eager" decoding="async" draggable={false}/>
              <span className={`${styles.maskLining} ${!masked?styles.liningHidden:''}`}/>
              <img className={`${styles.maskOverlay} ${!masked?styles.maskHidden:''}`} src="/images/doom-mask-v30.webp" width={234} height={281} alt="" loading="eager" decoding="async" draggable={false}/>
            </span>
            <span className={styles.revealLabel}>{masked?'Click to reveal':'Click to mask'} <span aria-hidden="true">↗</span></span>
          </button>
          <p className={styles.portraitCredit}>AI-assisted portrait</p>
        </div>
        <div className={styles.orbitSkills} aria-label="Software skills">
          {skills.map((item,i)=><button type="button" key={item.id} className={`${styles.skillNode} ${styles['position'+i]} ${selected===item.id?styles.active:''}`} aria-pressed={selected===item.id} aria-controls="profile-skill-detail" onClick={()=>setSelected(item.id)}>
            <SoftwareLogo item={item}/><span className={styles.skillName}>{item.name}</span>
          </button>)}
        </div>
      </div>
      <div className={styles.detail} id="profile-skill-detail" aria-live="polite" aria-atomic="true"><SoftwareLogo key={choice.id} item={choice}/><div><span className={styles.detailKicker}>{choice.category}</span><h4>{choice.name}</h4><p>{choice.detail}</p></div></div>
      <div className={styles.numbersBoard} ref={numberRef}>
        <div className={styles.numbersHead}><p className="eyebrow">EXPERIENCE</p><h3>By the numbers<span>.</span></h3></div>
        <div className={styles.numbersGrid}>{facts.map((item,i)=><article className={styles.numberItem} key={item.id}><span className={styles.numberIndex}>0{i+1}</span><strong><CountUp value={item.value} run={runNumbers} delay={i*120}/></strong><span className={styles.numberLabel}>{item.label}</span><i className={`${styles.numberLine} ${runNumbers?styles.numberLineOn:''}`} style={{transitionDelay:`${i*120}ms`}} aria-hidden="true"/></article>)}</div>
      </div>
    </div>
  </section>;
}
