'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {fadeInUpSmall,VIEWPORT_ONCE} from '@/animations/scroll-animations';
import {portfolio,worlds,type Chapter} from './data';
import {SceneLayer} from './scene-layer';
import {AudioControl} from './audio';
import {ContentBlock,External} from './content';
import {Collapse} from './collapse';

const FACTS=[
  {value:'7+',label:'Years of learning'},
  {value:'100+',label:'Projects build'},
  {value:'10+',label:'Professional certification'},
  {value:'1000+',label:'Hours of training'},
] as const;

const SKILLS=[
  'CapCut',
  'Adobe Lightroom',
  'Adobe Photoshop',
  'Adobe Premiere Pro',
  'Filmora',
  'GitHub',
  'FruityLoops',
  'Cubase',
] as const;

function ChapterView({index,chapter,onImage,visited,mark}:{index:number;chapter:Chapter;onImage:(src:string,alt:string)=>void;visited:boolean;mark:()=>void}){
  const w=worlds[index];const [active,setActive]=useState(0);const reduced=useReducedMotion();
  return <section id={w.id} className={`chapter chapter-${index}`} style={{'--accent':w.accent} as CSSProperties} aria-labelledby={`${w.id}-heading`}>
    <motion.div className="chapter-heading" initial={reduced?false:'hidden'} whileInView="visible" viewport={VIEWPORT_ONCE} variants={fadeInUpSmall}>
      <div className="chapter-label"><span className="index-line"/>{w.tag} {visited&&<span className="visited-mark" aria-label="Sudah dikunjungi">✓</span>}</div>
      <h2 id={`${w.id}-heading`} data-chapter={index}>{chapter.n}</h2><p>{w.subtitle}</p>
      <nav className="section-tabs" aria-label={`Bagian ${chapter.n}`}>
        {chapter.blocks.map((b,k)=><button type="button" key={b.h} className={k===active?'active':''} aria-pressed={k===active} onClick={()=>{setActive(k);mark()}}>{b.h}</button>)}
      </nav>
    </motion.div>
    <div className="chapter-panel"><div className="panel-kicker"><span>{chapter.n}</span><span>{String(active+1).padStart(2,'0')} / {String(chapter.blocks.length).padStart(2,'0')}</span></div>
      <div className="block-wrap" key={`${w.id}-${active}`}><ContentBlock block={chapter.blocks[active]} onImage={onImage}/></div>
      {chapter.blocks.length>1&&<div className="block-nav"><button className="outline-button" disabled={active===0} onClick={()=>setActive(a=>Math.max(0,a-1))}>← Sebelumnya</button><button className="outline-button" disabled={active===chapter.blocks.length-1} onClick={()=>{mark();setActive(a=>Math.min(chapter.blocks.length-1,a+1))}}>Berikutnya →</button></div>}
    </div>
  </section>;
}

export default function Portfolio(){
  const [visited,setVisited]=useState<number[]>([]),[current,setCurrent]=useState('home'),[showCollapse,setShowCollapse]=useState(false),[image,setImage]=useState<{src:string;alt:string}|null>(null);
  const reduced=useReducedMotion();const skipMark=useRef(false);const collapseTrigger=useRef<HTMLButtonElement>(null);const lightboxClose=useRef<HTMLButtonElement>(null);const lastFocused=useRef<HTMLElement|null>(null);
  const mark=(index:number)=>setVisited(old=>old.includes(index)?old:[...old,index]);
  useEffect(()=>{
    const headings=Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    if(!('IntersectionObserver' in window))return;
    const io=new IntersectionObserver(entries=>{if(skipMark.current)return;for(const e of entries){if(!e.isIntersecting)continue;const i=Number((e.target as HTMLElement).dataset.chapter);if(Number.isInteger(i)&&i>=0&&i<4){mark(i);setCurrent(worlds[i].id)}}},{rootMargin:'-10% 0px -40% 0px',threshold:0});
    headings.forEach(h=>io.observe(h));const hero=document.getElementById('home');const homeIO=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting)setCurrent('home')},{threshold:.45});if(hero)homeIO.observe(hero);
    return()=>{io.disconnect();homeIO.disconnect()};
  },[]);
  useEffect(()=>{if(image){lightboxClose.current?.focus();}const e=(ev:KeyboardEvent)=>{if(ev.key==='Escape'){setImage(null);lastFocused.current?.focus()}};if(image)window.addEventListener('keydown',e);return()=>window.removeEventListener('keydown',e)},[image]);
  useEffect(()=>{if(!showCollapse&&!image)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[showCollapse,image]);
  const go=(id:string,index?:number)=>{if(index!==undefined)mark(index);setCurrent(id);document.getElementById(id)?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});try{history.replaceState(null,'',`#${id}`)}catch{/* iframe may restrict */}};
  const reset=()=>{skipMark.current=true;setShowCollapse(false);setVisited([]);setCurrent('home');window.scrollTo({top:0,behavior:'instant'});try{history.replaceState(null,'','#home')}catch{}window.setTimeout(()=>{skipMark.current=false},200)};
  const openImage=(src:string,alt:string)=>{lastFocused.current=document.activeElement as HTMLElement;setImage({src,alt})};
  const closeCollapse=()=>{setShowCollapse(false);window.setTimeout(()=>collapseTrigger.current?.focus(),30)};
  const pct=visited.length*25;
  return <><SceneLayer suspended={showCollapse}/><div className="star-field" aria-hidden="true"/><header className="site-header" inert={showCollapse||image?true:undefined}><a href="#home" className="brand" onClick={e=>{e.preventDefault();go('home')}}><span className="brand-monogram">D.</span><span>Derry Parmanto<small>Millennia World School</small></span></a>
    <nav className="main-nav" aria-label="Navigasi utama"><a className={current==='home'?'current':''} aria-current={current==='home'?'location':undefined} href="#home" onClick={e=>{e.preventDefault();go('home')}}>Home</a>{worlds.map((w,i)=><a key={w.id} href={`#${w.id}`} className={current===w.id?'current':''} aria-current={current===w.id?'location':undefined} onClick={e=>{e.preventDefault();go(w.id,i)}}>{portfolio.chapters[i].n}</a>)}</nav>
    <div className="progress-mini" role="progressbar" aria-label="Realitas dikunjungi" aria-valuenow={visited.length} aria-valuemin={0} aria-valuemax={4}><span>{visited.length}/4 <small>realities</small></span><div><i style={{width:`${pct}%`}}/></div></div>
  </header>
  <main id="site-content" inert={showCollapse||image?true:undefined}>
    <section className="hero" id="home" aria-label="Halaman utama">
      <div className="hero-content"><motion.div initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
        <p className="eyebrow"><span className="signal-dot"/> PORTOFOLIO / SEMESTER 1</p><h1 className="hero-title-gold">Derry<br/>Parmanto<span>.</span></h1>
        <p className="hero-lead">Four realities.<br className="desktop-break"/> One story.</p><p className="hero-description">Sosial media, desain, pembelajaran, dan dokumentasi perjalanan di Millennia World School.</p>
        <div className="hero-actions"><button className="primary-button" onClick={()=>go('social',0)}>Jelajahi portofolio <span aria-hidden="true">↗</span></button><a href="#scope" className="outline-button" onClick={e=>{e.preventDefault();go('scope',1)}}>Lihat scope</a></div>
      </motion.div></div><div className="hero-caption" aria-hidden="true"><i/> THE MULTIVERSAL ARCHIVE <span>VOL. 01</span></div>
      <div className="hero-bottom"><div className="realm-nav" aria-label="Empat realitas">{worlds.map((w,i)=><button key={w.id} onClick={()=>go(w.id,i)} style={{'--accent':w.accent} as CSSProperties} className={visited.includes(i)?'visited':''}><span className="realm-number">0{i+1}</span><span>{portfolio.chapters[i].n}</span><img className="realm-emblem" src="/images/latveria-emblem.webp" alt="" aria-hidden="true"/></button>)}</div><div className="scroll-hint">SCROLL <span>↓</span></div></div>
    </section>

    <section className="about-spotlight" id="about">
      <div className="about-grid">
        <div className="about-copy">
          <p className="eyebrow"><span className="signal-dot"/> ABOUT ME / LATVERIA DOSSIER</p>
          <h2>Creative editor, digital storyteller, and visual explorer.</h2>
          <p className="about-text">Saya Derry Parmanto, seorang pelajar yang tertarik pada editing video, desain visual, pengelolaan konten, dan eksplorasi tools kreatif. Saya menikmati proses membangun proyek dari ide, mengolah visual yang mudah dipahami, sampai menyusun hasil akhir yang lebih kuat secara cerita dan presentasi.</p>
          <p className="about-text">Di semester ini, saya mengembangkan workflow yang menggabungkan kreativitas, eksplorasi software, dan pembelajaran mandiri. Fokus saya ada pada produksi konten, digital design, audio, serta pengembangan portofolio yang lebih interaktif dan mudah dinikmati.</p>
          <div className="skills-panel">
            <div className="skills-head"><span className="skills-kicker">Skill arsenal</span><h3>Tools I use</h3></div>
            <div className="skills-cloud">{SKILLS.map(skill=><span key={skill} className="skill-pill">{skill}</span>)}</div>
          </div>
        </div>
        <div className="portrait-zone">
          <div className="portrait-shell">
            <div className="portrait-aura" aria-hidden="true"/>
            <img className="doom-portrait" src="/images/derry-doom-portrait.png" alt="Derry Parmanto dengan topeng Doctor Doom"/>
            <div className="portrait-links" aria-label="Shortcut portfolio">
              {worlds.map((w,i)=><button key={w.id} type="button" className={`portrait-link portrait-link-${i} ${visited.includes(i)?'visited':''}`} onClick={()=>go(w.id,i)} aria-label={`Buka ${portfolio.chapters[i].n}`}><img src="/images/latveria-emblem.webp" alt="" aria-hidden="true"/><span>{portfolio.chapters[i].n}</span></button>)}
            </div>
          </div>
        </div>
      </div>
      <div className="numbers-board" aria-label="By the Numbers">
        <div className="numbers-intro"><p className="eyebrow"><span className="signal-dot"/> QUICK FACTS</p><h3>By The Numbers</h3></div>
        <div className="numbers-grid">{FACTS.map(item=><article key={item.label} className="number-card"><strong>{item.value}</strong><span>{item.label}</span></article>)}</div>
      </div>
    </section>

    <div className="chapters">{portfolio.chapters.map((c,i)=><ChapterView key={c.n} chapter={c} index={i} onImage={openImage} visited={visited.includes(i)} mark={()=>mark(i)}/>)}</div>
    <section className="finale" id="ending"><p className="eyebrow">THE FINAL INCURSION</p><h2>Multiversal<br/>Collapse<span>.</span></h2><p>Jelajahi keempat realitas untuk membuka ending portofolio.</p><div className="finale-progress" aria-label={`${visited.length} dari 4 realitas`}><div className="finale-progress-text"><span>{visited.length} dari 4 realitas</span><strong>{pct}%</strong></div><div className="finale-track"><i style={{width:`${pct}%`}}/></div></div>
      <button ref={collapseTrigger} className="primary-button" disabled={visited.length!==4} onClick={()=>setShowCollapse(true)}>{visited.length===4?'Mulai Multiversal Collapse ↗':'Multiversal Collapse · terkunci'}</button>
      {visited.length!==4&&<div className="missing-worlds">{worlds.map((w,i)=>!visited.includes(i)&&<button key={w.id} onClick={()=>go(w.id,i)}>{portfolio.chapters[i].n} ↗</button>)}</div>}
    </section>
    <footer className="site-footer"><div><strong>Derry Parmanto</strong><p>Millennia World School · Semester 1</p></div><div className="footer-links">{portfolio.links.map(p=><External pair={p} key={p[0]}/>)}</div></footer>
  </main><div inert={showCollapse||image?true:undefined}><AudioControl/></div>
  {showCollapse&&<Collapse onReset={reset} onClose={closeCollapse}/>}
  {image&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={()=>{setImage(null);lastFocused.current?.focus()}}><button ref={lightboxClose} className="close-dialog" aria-label="Tutup gambar" onClick={()=>{setImage(null);lastFocused.current?.focus()}}>×</button><img onClick={e=>e.stopPropagation()} src={image.src} alt={image.alt} referrerPolicy="no-referrer"/></div>}
  </>;
}
