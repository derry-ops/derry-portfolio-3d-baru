'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect, useMemo, useState} from 'react';
import styles from './about-me.module.css';
import logos from './profile-logos.json';

const skills = [
  {id:'capcut',name:'CapCut',short:'CC',category:'Video editing',detail:'Editing video pendek, reels, dan konten digital yang cepat dan engaging.'},
  {id:'lightroom',name:'Adobe Lightroom',short:'Lr',category:'Photo editing',detail:'Color grading, tone adjustment, dan pengolahan visual foto agar lebih kuat secara mood.'},
  {id:'photoshop',name:'Adobe Photoshop',short:'Ps',category:'Visual design',detail:'Retouching, compositing, manipulasi gambar, dan desain visual untuk kebutuhan kreatif.'},
  {id:'premiere',name:'Adobe Premiere Pro',short:'Pr',category:'Video editing',detail:'Penyusunan story, cutting, transisi, audio, dan finishing video secara profesional.'},
  {id:'filmora',name:'Filmora',short:'Fm',category:'Video editing',detail:'Editing cepat untuk produksi konten yang efisien dan mudah dieksekusi.'},
  {id:'github',name:'GitHub',short:'GH',category:'Digital workflow',detail:'Version control, backup project, dan publikasi source website dengan workflow yang lebih rapi.'},
  {id:'flstudio',name:'FruityLoops / FL Studio',short:'FL',category:'Audio production',detail:'Produksi beat, aransemen musik, dan eksplorasi audio untuk kebutuhan kreatif.'},
  {id:'cubase',name:'Cubase',short:'Cu',category:'Audio production',detail:'Recording, arranging, dan editing audio untuk hasil yang lebih presisi.'},
] as const;

const facts = [
  {id:'years',value:7,label:'Years of learning'},
  {id:'projects',value:100,label:'Projects built'},
  {id:'certifications',value:10,label:'Professional certifications'},
  {id:'hours',value:1000,label:'Hours of training'},
] as const;

type Skill = typeof skills[number];

type Fact = typeof facts[number];

function CountUp({value}:{value:number}){
  const [display,setDisplay]=useState(0);
  useEffect(()=>{
    if(typeof window==='undefined') return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setDisplay(value);return;}
    let raf=0; const start=performance.now();
    const tick=(now:number)=>{
      const t=Math.min(1,(now-start)/1100);
      setDisplay(Math.round(value*(1-Math.pow(1-t,3))));
      if(t<1) raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(raf);
  },[value]);
  return <><span aria-hidden="true">{display}+</span><span className="sr-only">{value}+</span></>;
}

function SoftwareLogo({item}:{item:Skill}){
  const [failed,setFailed]=useState(false);
  return <span className={`${styles.softwareLogo} ${styles[item.id]}`}>
    {!failed ? <img src={logos[item.id]} alt="" loading="lazy" onError={()=>setFailed(true)}/> : <span aria-hidden="true">{item.short}</span>}
  </span>;
}

function SkillChip({item,active,onClick}:{item:Skill;active:boolean;onClick:()=>void}){
  return (
    <button type="button" onClick={onClick} className={`${styles.skillChip} ${active?styles.skillChipActive:''}`} aria-pressed={active}>
      <img src="/images/latveria-emblem.webp" alt="" aria-hidden="true" className={styles.skillEmblem}/>
      <span>{item.name}</span>
    </button>
  );
}

export function AboutMe(){
  const [selectedId,setSelectedId]=useState<string>(skills[0].id);
  const [revealed,setRevealed]=useState(false);
  const selectedSkill = useMemo(()=>skills.find(skill=>skill.id===selectedId) ?? skills[0],[selectedId]);

  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.intro}>
        <div>
          <p className="eyebrow"><span className="signal-dot"/> ABOUT ME</p>
          <h2 id="about-heading">Creative profile<span>.</span></h2>
        </div>
        <div className={styles.bio}>
          <h3>Derry Parmanto</h3>
          <p className={styles.role}>Creative professional</p>
          <p>Saya seorang pekerja kreatif yang menekuni desain visual, editing foto dan video, produksi audio, serta pengembangan konten digital. Saya senang mengolah ide menjadi karya yang komunikatif, menarik, dan mudah dinikmati.</p>
        </div>
      </div>

      <div className={styles.profile}>
        <div className={styles.toolbar}>
          <div>
            <h3>Skills & visual reveal</h3>
            <p>Skills selalu terbuka. Klik portrait untuk reveal wajah atau kembali ke tampilan Doom.</p>
          </div>
          <button type="button" className={styles.revealButton} onClick={()=>setRevealed(v=>!v)} aria-pressed={revealed}>
            {revealed ? 'Tutup topeng' : 'Click to reveal'}
          </button>
        </div>

        <div className={styles.stage}>
          <div className={styles.skillsColumn}>
            {skills.slice(0,4).map(skill=><SkillChip key={skill.id} item={skill} active={skill.id===selectedId} onClick={()=>setSelectedId(skill.id)}/>) }
          </div>

          <div className={styles.portraitColumn}>
            <button type="button" className={styles.portraitFrame} onClick={()=>setRevealed(v=>!v)} aria-label={revealed?'Tutup reveal wajah':'Click to reveal wajah Derry'}>
              <img className={styles.coverPortrait} src="/images/doom-main-cover.jpg" width={1536} height={864} alt="Ilustrasi Doctor Doom sebagai main picture" loading="eager"/>
              <img className={`${styles.realPortrait} ${revealed?styles.realPortraitVisible:''}`} src="/images/derry-portrait-original.jpg" width={640} height={640} alt="Foto Derry Parmanto" loading="eager"/>
              <span className={styles.portraitShade} aria-hidden="true"/>
              <span className={styles.revealBadge}>{revealed?'Face revealed':'Click to reveal'}</span>
            </button>
            <div className={styles.portraitNote}>Main picture dimulai dari Doom artwork, lalu wajah asli muncul saat diklik.</div>
          </div>

          <div className={styles.skillsColumn}>
            {skills.slice(4).map(skill=><SkillChip key={skill.id} item={skill} active={skill.id===selectedId} onClick={()=>setSelectedId(skill.id)}/>) }
          </div>
        </div>

        <div className={styles.detail} aria-live="polite" aria-atomic="true">
          <SoftwareLogo item={selectedSkill}/>
          <div>
            <span className={styles.detailKicker}>{selectedSkill.category}</span>
            <h4>{selectedSkill.name}</h4>
            <p>{selectedSkill.detail}</p>
          </div>
        </div>

        <div className={styles.numbersBoard}>
          <div className={styles.numbersHead}>
            <p className="eyebrow"><span className="signal-dot"/> QUICK FACTS</p>
            <h3>By the numbers</h3>
          </div>
          <div className={styles.numbersGrid}>
            {facts.map(item=><article key={item.id} className={styles.numberCard}><strong><CountUp value={item.value}/></strong><span>{item.label}</span></article>)}
          </div>
        </div>
      </div>
    </section>
  );
}
