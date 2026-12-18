'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {portfolio,worlds,type Chapter} from './data';
import {SceneLayer} from './scene-layer';
import {ScrollMotion} from './scroll-motion';
import {AboutMe,stopRevealSound} from './about-me';
import profileStyles from './about-me.module.css';
import {AudioControl} from './audio';
import {ContentBlock,External} from './content';
import {Collapse,collapseBackdrop,playCollapseSound,stopCollapseSound} from './collapse';
import WorldStory from './world-story';
import {Intro} from './intro';

// Keep the emblem in place; only its white halo reflects visited progress.
function VisitEmblem({visited}:{visited:boolean}){
  return <img src="/images/latveria-emblem.webp" alt={visited?'Visited':'Not yet visited'} width={22} height={22} style={{display:'inline-block',width:'clamp(17px, 2vw, 22px)',height:'clamp(17px, 2vw, 22px)',objectFit:'cover',borderRadius:'50%',verticalAlign:'middle',flexShrink:0,opacity:visited?1:.74,filter:visited?'drop-shadow(0 0 3px rgba(255,255,255,.95)) drop-shadow(0 0 6px rgba(255,255,255,.55))':'none',transition:'filter .25s ease, opacity .25s ease'}}/>;
}
function ChapterView({index,chapter,onImage,visited,mark}:{index:number;chapter:Chapter;onImage:(src:string,alt:string)=>void;visited:boolean;mark:()=>void}){
  const w=worlds[index];const [active,setActive]=useState(0);
  const sectionTrigger=useRef<HTMLButtonElement>(null);
  const sectionSheet=useRef<HTMLDialogElement>(null);
  const panelRef=useRef<HTMLDivElement>(null);
  const [navigationRun,setNavigationRun]=useState(0);
  const selectSection=(next:number)=>{setActive(next);setNavigationRun(run=>run+1);mark()};

  // Reset the page to the panel header after React commits the selected content.
  // Skip the initial render so mounting all chapters never moves the page.
  useLayoutEffect(()=>{
    if(navigationRun===0)return;
    const panel=panelRef.current;
    if(!panel)return;
    panel.scrollTop=0;
    const top=panel.getBoundingClientRect().top;
    const header=document.querySelector('.site-header')?.getBoundingClientRect().height??70;
    if(window.matchMedia('(max-width: 820px)').matches || top<header || top>window.innerHeight-120) window.scrollTo({top:Math.max(0,window.scrollY+top-header-16),behavior:'instant'});
  },[active,navigationRun]);

  useEffect(()=>{
    const mobile=window.matchMedia('(max-width: 820px)');
    const closeOnDesktop=()=>{if(!mobile.matches&&sectionSheet.current?.open)sectionSheet.current.close()};
    mobile.addEventListener('change',closeOnDesktop);
    return()=>mobile.removeEventListener('change',closeOnDesktop);
  },[]);

  const openSections=()=>{
    const sheet=sectionSheet.current;
    if(!sheet||sheet.open)return;
    sheet.showModal();
    sheet.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus();
  };

  return <section id={w.id} className={`chapter chapter-${index}`} style={{'--accent':w.accent} as CSSProperties} aria-labelledby={`${w.id}-heading`}>
    <div className="chapter-heading" data-scroll-reveal="rise">
      <div className="chapter-title-row">
        <h2 id={`${w.id}-heading`} className="gold-title" data-chapter={index}>{chapter.n}</h2>
        <VisitEmblem visited={visited}/>
      </div>
      <p>{w.subtitle}</p>
      <nav className="section-tabs" aria-label={`${chapter.n} sections`}>
        {chapter.blocks.map((b,k)=><button type="button" key={b.h} className={k===active?'active':''} aria-pressed={k===active} onClick={()=>selectSection(k)}>{b.h}</button>)}
      </nav>
      <button ref={sectionTrigger} type="button" className="section-trigger" aria-haspopup="dialog" aria-controls={`${w.id}-sections`} onClick={openSections}>
        <span><span className="section-trigger-label">Sections</span><strong>{chapter.blocks[active].h}</strong></span>
      </button>
    </div>
    <div ref={panelRef} className="chapter-panel"><div className="panel-kicker"><span>{chapter.n}</span><span>{String(active+1).padStart(2,'0')} / {String(chapter.blocks.length).padStart(2,'0')}</span></div>
      <div className="block-wrap" style={{animation:'none'}} key={`${w.id}-${active}`}><ContentBlock block={chapter.blocks[active]} onImage={onImage}/></div>
      {chapter.blocks.length>1&&<div className="block-nav"><button className="outline-button" disabled={active===0} onClick={()=>selectSection(Math.max(0,active-1))}>← Previous</button><button className="outline-button" disabled={active===chapter.blocks.length-1} onClick={()=>selectSection(Math.min(chapter.blocks.length-1,active+1))}>Next →</button></div>}
    </div>
    <dialog ref={sectionSheet} className="section-sheet" id={`${w.id}-sections`} aria-labelledby={`${w.id}-sections-title`} onClose={()=>sectionTrigger.current?.focus({preventScroll:true})}>
      <div className="section-sheet-header">
        <h3 id={`${w.id}-sections-title`}>{chapter.n} sections</h3>
        <button type="button" onClick={()=>sectionSheet.current?.close()}>Close</button>
      </div>
      <ul className="section-sheet-choices">
        {chapter.blocks.map((b,k)=><li key={b.h}><button type="button" aria-current={k===active?'true':undefined} onClick={()=>{selectSection(k);sectionSheet.current?.close()}}>{b.h}</button></li>)}
      </ul>
    </dialog>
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
    const about=document.getElementById('about-heading');
    const aboutIO=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&!skipMark.current)setCurrent('about')},{rootMargin:'-10% 0px -40% 0px',threshold:0});
    if(about)aboutIO.observe(about);
    return()=>{io.disconnect();homeIO.disconnect();aboutIO.disconnect()};
  },[]);
  useEffect(()=>{
    if(!image){
      lastFocused.current?.focus();
      lastFocused.current=null;
      return;
    }
    lightboxClose.current?.focus();
    const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')setImage(null)};
    window.addEventListener('keydown',closeOnEscape);
    return()=>window.removeEventListener('keydown',closeOnEscape);
  },[image]);
  useEffect(()=>{if(!showCollapse&&!image)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[showCollapse,image]);
  const go=(id:string,index?:number)=>{
    if(index!==undefined)mark(index);
    setCurrent(id);
    const target=document.getElementById(id);
    if(target){
      // Scroll only this page, not any surrounding preview iframe or host page.
      const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
      const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
      const top=Math.max(0,window.scrollY+target.getBoundingClientRect().top-padding-margin);
      window.scrollTo({top,behavior:reduced?'instant':'smooth'});
    }
    try{history.replaceState(null,'',`#${id}`)}catch{/* iframe may restrict */}
  };
  const reset=()=>{stopRevealSound();stopCollapseSound();skipMark.current=true;setShowCollapse(false);setVisited([]);setCurrent('home');setIntroRun(n=>n+1);window.scrollTo({top:0,behavior:'instant'});try{history.replaceState(null,'','#home')}catch{}window.setTimeout(()=>{skipMark.current=false},200)};
  const openImage=(src:string,alt:string)=>{lastFocused.current=document.activeElement as HTMLElement;setImage({src,alt})};
  const closeCollapse=()=>{stopCollapseSound();setShowCollapse(false);window.setTimeout(()=>collapseTrigger.current?.focus(),30)};
  const [introRun,setIntroRun]=useState(0);
  const pct=visited.length*25;
  return <><Intro key={introRun}/><ScrollMotion/><SceneLayer suspended={showCollapse} smoke={current==='home'}/><div className="star-field" aria-hidden="true"/>
  <header className={profileStyles.centerHeader} inert={showCollapse||image?true:undefined}>
    <nav className={profileStyles.centerNav} aria-label="Main navigation">
      <a href="#home" aria-current={current==='home'?'location':undefined} onClick={e=>{e.preventDefault();go('home')}}>Home</a>
      <a href="#about" aria-current={current==='about'?'location':undefined} onClick={e=>{e.preventDefault();go('about')}}>About Me</a>
      {worlds.map((w,i)=><a key={w.id} href={`#${w.id}`} aria-current={current===w.id?'location':undefined} onClick={e=>{e.preventDefault();go(w.id,i)}}>{portfolio.chapters[i].n}</a>)}
    </nav>
    <div className={profileStyles.centerProgress} role="progressbar" aria-label="Realities visited" aria-valuemin={0} aria-valuemax={4} aria-valuenow={visited.length}><i style={{width:`${pct}%`}}/></div>
  </header>
  <main id="site-content" inert={showCollapse||image?true:undefined}>
    <section className="hero" id="home" aria-label="Home">
      <div className="hero-content"><motion.div initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
        <p className="eyebrow"><span className="signal-dot"/> PORTFOLIO / SEMESTER 1</p><h1 className="gold-title">Derry<br/>Parmanto<span style={{color:'inherit'}}>.</span></h1>
        <p className="hero-lead">Four realities.<br className="desktop-break"/> One story.</p><p className="hero-description">My work in social media, design, professional learning, and event coverage at Millennia World School.</p>
        <div className="hero-actions">
          <WorldStory/>
          <a href="#highlights" className="outline-button" onClick={e=>{e.preventDefault();go('highlights',2)}}>View Highlights</a>
        </div>
      </motion.div></div><div className="hero-caption" aria-hidden="true"><i/> THE MULTIVERSAL ARCHIVE <span>VOL. 01</span></div>
      <div className="hero-bottom"><nav className="realm-nav" aria-label="Four realities">{worlds.map((w,i)=><button key={w.id} type="button" onClick={()=>go(w.id,i)} style={{'--accent':w.accent} as CSSProperties}><span>{portfolio.chapters[i].n}</span><VisitEmblem visited={visited.includes(i)}/></button>)}</nav><div className="scroll-hint">SCROLL <span>↓</span></div></div>
    </section>
    <AboutMe/>
    <div className="chapters">{portfolio.chapters.map((c,i)=><ChapterView key={c.n} chapter={c} index={i} onImage={openImage} visited={visited.includes(i)} mark={()=>mark(i)}/>)}</div>
    <section className="finale" id="ending" style={collapseBackdrop}><p className="eyebrow" data-scroll-reveal="rise">THE FINAL INCURSION</p><h2 data-scroll-reveal="rise" data-scroll-delay="60">Multiversal<br/>Collapse<span>.</span></h2><p data-scroll-reveal="rise" data-scroll-delay="110">Explore all four realities to unlock the portfolio finale.</p><div className="finale-progress" data-scroll-reveal="fade" data-scroll-delay="140" aria-label={`${visited.length} of 4 realities`}><div className="finale-progress-text"><span>{visited.length} of 4 realities</span><strong>{pct}%</strong></div><div className="finale-track"><i style={{width:`${pct}%`}}/></div></div>
      <button ref={collapseTrigger} data-scroll-reveal="rise" data-scroll-delay="180" className="primary-button" disabled={visited.length!==4} onClick={()=>{if(visited.length!==4||showCollapse)return;stopRevealSound();playCollapseSound();setShowCollapse(true)}}>{visited.length===4?'Start Multiversal Collapse ↗':'Multiversal Collapse · Locked'}</button>
      {visited.length!==4&&<div className="missing-worlds">{worlds.map((w,i)=>!visited.includes(i)&&<button key={w.id} onClick={()=>go(w.id,i)}>{portfolio.chapters[i].n} ↗</button>)}</div>}
    </section>
    <footer className="site-footer" data-scroll-reveal="fade"><div><strong>Derry Parmanto</strong><p>Millennia World School · Semester 1</p></div><div className="footer-links">{portfolio.links.map(p=><External pair={p} key={p[0]}/>)}</div></footer>
  </main><div inert={showCollapse||image?true:undefined}><AudioControl/></div>
  <audio id="collapse-effect" src="/audio/snap-effect.mp3" preload="auto" playsInline aria-hidden="true"/>
  {showCollapse&&<Collapse onReset={reset} onClose={closeCollapse}/>}
  {image&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={event=>{if(event.target===event.currentTarget)setImage(null)}}><button ref={lightboxClose} className="close-dialog" aria-label="Close image" onClick={()=>setImage(null)}>×</button><img src={image.src} alt={image.alt} referrerPolicy="no-referrer"/></div>}
  </>;
}
