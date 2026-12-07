'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {fadeInUpSmall,VIEWPORT_ONCE} from '@/animations/scroll-animations';
import {portfolio,worlds,type Chapter} from './data';
import {SceneLayer} from './scene-layer';
import {AboutMe} from './about-me';
import aboutStyles from './about-me.module.css';
import {AudioControl} from './audio';
import {ContentBlock,External} from './content';
import {Collapse,collapseBackdrop,playCollapseSound,stopCollapseSound} from './collapse';

// Keep the emblem in place; only its white halo reflects visited progress.
function VisitEmblem({visited}:{visited:boolean}){
  return <img src="/images/latveria-emblem.webp" alt={visited?'Sudah dikunjungi':'Belum dikunjungi'} width={22} height={22} style={{display:'inline-block',width:'clamp(17px, 2vw, 22px)',height:'clamp(17px, 2vw, 22px)',objectFit:'cover',borderRadius:'50%',verticalAlign:'middle',flexShrink:0,opacity:visited?1:.74,filter:visited?'drop-shadow(0 0 3px rgba(255,255,255,.95)) drop-shadow(0 0 6px rgba(255,255,255,.55))':'none',transition:'filter .25s ease, opacity .25s ease'}}/>;
}
const goldTitle: CSSProperties = {
  backgroundImage:'linear-gradient(100deg, #e8b44c 5%, #f3e6c4 48%, #d6a44b 95%)',
  backgroundClip:'text',WebkitBackgroundClip:'text',color:'transparent',
};

function ChapterView({index,chapter,onImage,visited,mark}:{index:number;chapter:Chapter;onImage:(src:string,alt:string)=>void;visited:boolean;mark:()=>void}){
  const w=worlds[index];const [active,setActive]=useState(0);const reduced=useReducedMotion();
  return <section id={w.id} className={`chapter chapter-${index}`} style={{'--accent':w.accent} as CSSProperties} aria-labelledby={`${w.id}-heading`}>
    <motion.div className="chapter-heading" initial={reduced?false:'hidden'} whileInView="visible" viewport={VIEWPORT_ONCE} variants={fadeInUpSmall}>
      <div className="chapter-label"><span className="index-line"/>{w.tag} <span className="visited-mark"><VisitEmblem visited={visited}/></span></div>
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
    headings.forEach(h=>io.observe(h));const hero=document.getElementById('home');const about=document.getElementById('about-heading');const aboutIO=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting&&!skipMark.current)setCurrent('about')},{rootMargin:'-10% 0px -40% 0px',threshold:0});if(about)aboutIO.observe(about);const homeIO=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting)setCurrent('home')},{threshold:.45});if(hero)homeIO.observe(hero);
    return()=>{io.disconnect();homeIO.disconnect();aboutIO.disconnect()};
  },[]);
  useEffect(()=>{if(image){lightboxClose.current?.focus();}const e=(ev:KeyboardEvent)=>{if(ev.key==='Escape'){setImage(null);lastFocused.current?.focus()}};if(image)window.addEventListener('keydown',e);return()=>window.removeEventListener('keydown',e)},[image]);
  useEffect(()=>{if(!showCollapse&&!image)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[showCollapse,image]);
  const go=(id:string,index?:number)=>{if(index!==undefined)mark(index);setCurrent(id);document.getElementById(id)?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});try{history.replaceState(null,'',`#${id}`)}catch{/* iframe may restrict */}};
  const reset=()=>{stopCollapseSound();skipMark.current=true;setShowCollapse(false);setVisited([]);setCurrent('home');window.scrollTo({top:0,behavior:'instant'});try{history.replaceState(null,'','#home')}catch{}window.setTimeout(()=>{skipMark.current=false},200)};
  const openImage=(src:string,alt:string)=>{lastFocused.current=document.activeElement as HTMLElement;setImage({src,alt})};
  const closeCollapse=()=>{stopCollapseSound();setShowCollapse(false);window.setTimeout(()=>collapseTrigger.current?.focus(),30)};
  const pct=visited.length*25;
  return <><SceneLayer suspended={showCollapse}/><div className="star-field" aria-hidden="true"/><header className="site-header" inert={showCollapse||image?true:undefined}><a href="#home" className="brand" onClick={e=>{e.preventDefault();go('home')}}><span className="brand-monogram">D.</span><span style={{color:'#e8b44c'}}>Derry Parmanto<small>Millennia World School</small></span></a>
    <nav className={`main-nav ${aboutStyles.nav}`} aria-label="Navigasi utama"><a className={current==='home'?'current':''} aria-current={current==='home'?'location':undefined} href="#home" onClick={e=>{e.preventDefault();go('home')}}>Home</a><a className={current==='about'?'current':''} aria-current={current==='about'?'location':undefined} href="#about" onClick={e=>{e.preventDefault();go('about')}}>About Me</a>{worlds.map((w,i)=><a key={w.id} href={`#${w.id}`} className={current===w.id?'current':''} aria-current={current===w.id?'location':undefined} onClick={e=>{e.preventDefault();go(w.id,i)}}>{portfolio.chapters[i].n}</a>)}</nav>
    <div className="progress-mini" role="progressbar" aria-label="Realitas dikunjungi" aria-valuenow={visited.length} aria-valuemin={0} aria-valuemax={4}><span>{visited.length}/4 <small>realities</small></span><div><i style={{width:`${pct}%`}}/></div></div>
  </header>
  <main id="site-content" inert={showCollapse||image?true:undefined}>
    <section className="hero" id="home" aria-label="Halaman utama">
      <div className="hero-content"><motion.div initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
        <p className="eyebrow"><span className="signal-dot"/> PORTOFOLIO / SEMESTER 1</p><h1 style={goldTitle}>Derry<br/>Parmanto<span style={{color:'inherit'}}>.</span></h1>
        <p className="hero-lead">Four realities.<br className="desktop-break"/> One story.</p><p className="hero-description">Sosial media, desain, pembelajaran, dan dokumentasi perjalanan di Millennia World School.</p>
        <div className="hero-actions"><button className="primary-button" onClick={()=>go('social',0)}>Jelajahi portofolio <span aria-hidden="true">↗</span></button><a href="#scope" className="outline-button" onClick={e=>{e.preventDefault();go('scope',1)}}>Lihat scope</a></div>
      </motion.div></div><div className="hero-caption" aria-hidden="true"><i/> THE MULTIVERSAL ARCHIVE <span>VOL. 01</span></div>
      <div className="hero-bottom"><div className="realm-nav" aria-label="Empat realitas">{worlds.map((w,i)=><button key={w.id} onClick={()=>go(w.id,i)} style={{'--accent':w.accent} as CSSProperties}><span className="realm-number">0{i+1}</span><span>{portfolio.chapters[i].n}</span><b style={{lineHeight:0}}><VisitEmblem visited={visited.includes(i)}/></b></button>)}</div><div className="scroll-hint">SCROLL <span>↓</span></div></div>
    </section>
    <AboutMe/>
    <div className="chapters">{portfolio.chapters.map((c,i)=><ChapterView key={c.n} chapter={c} index={i} onImage={openImage} visited={visited.includes(i)} mark={()=>mark(i)}/>)}</div>
    <section className="finale" id="ending" style={collapseBackdrop}><p className="eyebrow">THE FINAL INCURSION</p><h2>Multiversal<br/>Collapse<span>.</span></h2><p>Jelajahi keempat realitas untuk membuka ending portofolio.</p><div className="finale-progress" aria-label={`${visited.length} dari 4 realitas`}><div className="finale-progress-text"><span>{visited.length} dari 4 realitas</span><strong>{pct}%</strong></div><div className="finale-track"><i style={{width:`${pct}%`}}/></div></div>
      <button ref={collapseTrigger} className="primary-button" disabled={visited.length!==4} onClick={()=>{if(visited.length!==4||showCollapse)return;playCollapseSound();setShowCollapse(true)}}>{visited.length===4?'Mulai Multiversal Collapse ↗':'Multiversal Collapse · terkunci'}</button>
      {visited.length!==4&&<div className="missing-worlds">{worlds.map((w,i)=>!visited.includes(i)&&<button key={w.id} onClick={()=>go(w.id,i)}>{portfolio.chapters[i].n} ↗</button>)}</div>}
    </section>
    <footer className="site-footer"><div><strong>Derry Parmanto</strong><p>Millennia World School · Semester 1</p></div><div className="footer-links">{portfolio.links.map(p=><External pair={p} key={p[0]}/>)}</div></footer>
  </main><div inert={showCollapse||image?true:undefined}><AudioControl/></div>
  <audio id="collapse-effect" src="/audio/snap-effect.mp3" preload="auto" playsInline aria-hidden="true"/>
  {showCollapse&&<Collapse onReset={reset} onClose={closeCollapse}/>}
  {image&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={()=>{setImage(null);lastFocused.current?.focus()}}><button ref={lightboxClose} className="close-dialog" aria-label="Tutup gambar" onClick={()=>{setImage(null);lastFocused.current?.focus()}}>×</button><img onClick={e=>e.stopPropagation()} src={image.src} alt={image.alt} referrerPolicy="no-referrer"/></div>}
  </>;
}
