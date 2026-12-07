'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useState} from 'react';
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
type Fact = typeof facts[number];
type Entry = {kind:'skill';item:Skill}|{kind:'number';item:Fact};
const entries:Entry[] = [
  ...skills.slice(0,4).map(item=>({kind:'skill' as const,item})),
  ...facts.slice(0,2).map(item=>({kind:'number' as const,item})),
  ...skills.slice(4).map(item=>({kind:'skill' as const,item})),
  ...facts.slice(2).map(item=>({kind:'number' as const,item})),
];

function CountUp({value}:{value:number}) {
  const [shown,setShown]=useState(0);
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(value);return;}
    let frame=0;const start=performance.now();
    const update=(now:number)=>{const t=Math.min(1,(now-start)/950);setShown(Math.round(value*(1-Math.pow(1-t,3))));if(t<1)frame=requestAnimationFrame(update);};
    frame=requestAnimationFrame(update);return()=>cancelAnimationFrame(frame);
  },[value]);
  return <><span aria-hidden="true">{shown}+</span><span className="sr-only">{value}+</span></>;
}

function SoftwareLogo({item}:{item:Skill}) {
  const [failed,setFailed]=useState(false);
  return <span className={`${styles.softwareLogo} ${styles[item.id]}`}>
    {!failed?<img src={logos[item.id]} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<span aria-hidden="true">{item.short}</span>}
  </span>;
}
function Node({entry,opened,selected,onOpen}:{entry:Entry;opened:boolean;selected:boolean;onOpen:()=>void}) {
  const title=entry.kind==='skill'?entry.item.name:entry.item.label;
  return <button type="button" onClick={onOpen} aria-expanded={opened} aria-label={`${opened?'Lihat':'Buka'} ${title}`} className={`${styles.node} ${opened?styles.opened:''} ${selected?styles.selected:''}`}>
    <span className={styles.nodeIcon}>
      {opened&&entry.kind==='skill'?<SoftwareLogo item={entry.item}/>:<img className={styles.emblem} src="/images/latveria-emblem.webp" alt=""/>}
      {opened&&entry.kind==='skill'&&<img className={styles.miniEmblem} src="/images/latveria-emblem.webp" alt=""/>}
    </span>
    <span className={styles.nodeText}>
      <span className={styles.nodeTitle}>{title}</span>
      {opened&&entry.kind==='number'?<strong className={styles.counter}><CountUp value={entry.item.value}/></strong>:<span className={styles.nodeHint}>{opened?'Opened':entry.kind==='skill'?'Click to open skill':'Click to reveal number'}</span>}
    </span>
  </button>;
}

export function AboutMe(){
  const [opened,setOpened]=useState<string[]>([]);
  const [selected,setSelected]=useState<string|null>(null);
  const [showMask,setShowMask]=useState(true);
  const skillCount=skills.filter(s=>opened.includes(s.id)).length;
  const factCount=facts.filter(f=>opened.includes(f.id)).length;
  const maskReady=skillCount===skills.length;
  const masked=maskReady&&showMask;
  const choice=entries.find(e=>e.item.id===selected);
  const open=(id:string)=>{setOpened(old=>old.includes(id)?old:[...old,id]);setSelected(id);};
  const reset=()=>{setOpened([]);setSelected(null);setShowMask(true);};
  const rail=(nodes:Entry[],side:string)=><div className={`${styles.rail} ${side==='right'?styles.rightRail:styles.leftRail}`} aria-label={side==='right'?'Skill dan angka sebelah kanan':'Skill dan angka sebelah kiri'}>{nodes.map(entry=><Node key={entry.item.id} entry={entry} opened={opened.includes(entry.item.id)} selected={selected===entry.item.id} onOpen={()=>open(entry.item.id)}/>)}</div>;
  return <section id="about" className={styles.section} aria-labelledby="about-heading">
    <div className={styles.intro}>
      <div><p className="eyebrow"><span className="signal-dot"/> ABOUT ME</p><h2 id="about-heading">Behind the mask<span>.</span></h2></div>
      <div className={styles.bio}><h3>Derry Parmanto</h3><p className={styles.role}>Creative professional</p><p>Saya seorang pekerja kreatif yang menekuni desain visual, editing foto dan video, produksi audio, serta pengembangan konten digital. Saya senang mengolah ide menjadi karya yang komunikatif, menarik, dan mudah dinikmati.</p></div>
    </div>
    <div className={styles.profile}>
      <div className={styles.toolbar}>
        <div><h3>Skills &amp; by the numbers</h3><p>Klik emblem Latveria di sekitar foto untuk membuka profil.</p></div>
        <div className={styles.status}>
          <div className={styles.progressText}><span>Skills <strong>{skillCount}/8</strong></span><span>Numbers <strong>{factCount}/4</strong></span></div>
          <div className={styles.progress} role="progressbar" aria-label="Skill terbuka" aria-valuemin={0} aria-valuemax={8} aria-valuenow={skillCount}><i style={{width:`${skillCount/8*100}%`}}/></div>
        </div>
      </div>
      <div className={styles.stage}>
        {rail(entries.slice(0,6),'left')}
        <div className={styles.portraitColumn}>
          <div className={styles.portraitFrame}>
            <img className={styles.portrait} src="/images/derry-portrait-original.jpg" width={640} height={640} alt="Foto asli Derry Parmanto" loading="eager"/>
            <img className={`${styles.mask} ${masked?styles.maskOn:''}`} src="/images/derry-doom-mask-overlay.webp" alt="" aria-hidden="true"/>
            <span className={styles.portraitVignette} aria-hidden="true"/>
          </div>
          <div className={styles.portraitFooter}><span className={maskReady?styles.ready:styles.locked} role="status">{maskReady?'Doom mask unlocked':'Doom mask · buka 8 skill'}</span>{maskReady&&<button type="button" onClick={()=>setShowMask(s=>!s)} className={styles.textButton}>{showMask?'Lepas topeng':'Pakai topeng'}</button>}</div>
        </div>
        {rail(entries.slice(6),'right')}
      </div>
      <div className={styles.detail} aria-live="polite" aria-atomic="true">
        {choice?choice.kind==='skill'?<><SoftwareLogo key={choice.item.id} item={choice.item}/><div><span className={styles.detailKicker}>{choice.item.category}</span><h4>{choice.item.name}</h4><p>{choice.item.detail}</p></div></>:<><strong className={styles.detailNumber}><CountUp key={choice.item.id} value={choice.item.value}/></strong><div><span className={styles.detailKicker}>By the numbers</span><h4>{choice.item.label}</h4></div></>:<div><span className={styles.detailKicker}>LATVERIA DOSSIER</span><h4>Discover the creative behind the work.</h4><p>Pilih salah satu dari 12 emblem untuk memulai.</p></div>}
      </div>
      <div className={styles.bottom}><span>{opened.length}/12 item terbuka · tidak memengaruhi progress empat realitas.</span><button type="button" className={styles.textButton} disabled={opened.length===0} onClick={reset}>Reset profil ↺</button></div>
    </div>
  </section>;
}
