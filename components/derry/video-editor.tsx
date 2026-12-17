'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useId,useRef,useState,type CSSProperties} from 'react';
import styles from './video-editor.module.css';

const collection = 'https://drive.google.com/drive/folders/10tjLrxXpO0E4LncuMs19XdMS0NYtLCsy?usp=drive_link';

type Video = {
  id: string;
  title: string;
  category: string;
  color: string;
  cover: string;
  portrait?: boolean;
};

// Curated from the supplied Drive folder; no video bytes are stored in GitHub.
const reels: Video[] = [
  {id:'1jWO_mhD-RTk9GkhVuRvImKFaSwFe9iHL',title:'Ecosystem',category:'Social media',color:'#385f46',cover:'/media/video-editor/ecosystem.webp',portrait:true},
  {id:'1SENjDgmDL5ypiyKNyyRYYvM0ZxqG3C-O',title:'Jualan Day',category:'Social media',color:'#913b43',cover:'/media/video-editor/jualan-day.webp',portrait:true},
  {id:'1s42R6znkpUcIP_cHF2phsjPs30zS3Voq',title:'Camping Kindy',category:'Social media',color:'#395b69',cover:'/media/video-editor/camping-kindy.webp',portrait:true},
];
const stories: Video[] = [
  {id:'1hWfGQCY1XuoaXQ-mS5juLdC0w-fAsl5j',title:'Field Trip Kindy',category:'Social media',color:'#385f46',cover:'/media/video-editor/field-trip-kindy.webp',portrait:true},
  {id:'1DBGG2zJU7ZLHUYyjzBcAMlrUeZnhzfJ0',title:'Kick-off Week',category:'Video story',color:'#873737',cover:'/media/video-editor/kickoff.webp',portrait:true},
  {id:'1MHYCtYA07Wve3PV-Y2Kb9duT3FtmW9zn',title:'Coming Soon',category:'Teaser',color:'#395b69',cover:'/media/video-editor/coming-soon.webp',portrait:true},
];
const featured = reels[0];
const driveView = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

function PlayIcon(){
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.3a1 1 0 0 0-1.5.87v11.66a1 1 0 0 0 1.5.87l10.1-5.83a1 1 0 0 0 0-1.74z"/></svg>;
}
function FilmIcon(){
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/></svg>;
}
function Arrow({left=false}:{left?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={left?'m15 5-7 7 7 7':'m9 5 7 7-7 7'}/></svg>;
}
function Artwork({video,hero=false}:{video:Video;hero?:boolean}){
  const [failed,setFailed]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const src=video.cover;
  return <div className={`${styles.artwork} ${hero?styles.heroArtwork:''}`} data-portrait={video.portrait?'true':undefined} style={{'--art-color':video.color} as CSSProperties} aria-hidden="true">
    {!loaded&&<div className={styles.artFallback}><FilmIcon/><span>{video.title}</span></div>}
    {!failed&&<img src={src} alt="" loading="eager" decoding="async" referrerPolicy="no-referrer" onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);setLoaded(false)}} draggable={false}/>}
  </div>;
}

function Shelf({title,items,portrait=false,onPlay}:{title:string;items:Video[];portrait?:boolean;onPlay:(video:Video,trigger:HTMLButtonElement)=>void}){
  const rail=useRef<HTMLDivElement>(null);
  const label=useId();
  const [edges,setEdges]=useState({start:true,end:true});
  useEffect(()=>{
    const el=rail.current;if(!el)return;
    const sync=()=>{const next={start:el.scrollLeft<=2,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-2};setEdges(old=>old.start===next.start&&old.end===next.end?old:next)};
    sync();el.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(sync):null;observer?.observe(el);
    return()=>{el.removeEventListener('scroll',sync);window.removeEventListener('resize',sync);observer?.disconnect()};
  },[]);
  const move=(direction:number)=>{
    const el=rail.current;if(!el)return;
    el.scrollBy({left:direction*el.clientWidth*.82,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  return <section className={styles.shelf} aria-labelledby={label}>
    <div className={styles.shelfHeader}>
      <h4 id={label}>{title}</h4>
      <div className={styles.shelfControls} aria-label={`${title} navigation`}>
        <button type="button" aria-label={`Previous ${title}`} disabled={edges.start} onClick={()=>move(-1)}><Arrow left/></button>
        <button type="button" aria-label={`Next ${title}`} disabled={edges.end} onClick={()=>move(1)}><Arrow/></button>
      </div>
    </div>
    <div ref={rail} className={`${styles.rail} ${portrait?styles.portraitRail:''}`}>
      {items.map(video=><button className={styles.card} type="button" key={video.id} aria-label={`Play ${video.title}`} onClick={e=>onPlay(video,e.currentTarget)}>
        <div className={styles.cardVisual}><Artwork video={video}/><span className={styles.cardShade}/><span className={styles.cardPlay}><PlayIcon/></span></div>
        <span className={styles.cardTitle}>{video.title}</span><span className={styles.cardCategory}>{video.category}</span>
      </button>)}
    </div>
  </section>;
}

export function VideoEditor(){
  const [selected,setSelected]=useState<Video|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLButtonElement|null>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const playerTitle=useId();
  const playing=Boolean(selected);
  const play=(video:Video,button:HTMLButtonElement)=>{
    const el=dialog.current;if(!el||el.open)return;
    trigger.current=button;
    setSelected(video);
    el.showModal();
    closeButton.current?.focus();
  };
  // The portfolio has a looping soundtrack. Silence it only during the preview,
  // restoring it on close if it was playing (leave user-muted audio muted).
  useEffect(()=>{
    if(!playing)return;
    const bg=document.querySelector<HTMLAudioElement>('audio[src="/audio/backsound.mp3"]');
    let resume=Boolean(bg&&!bg.paused);
    const silence=()=>{if(bg&&!bg.paused){resume=true;bg.pause()}};
    bg?.addEventListener('play',silence);silence();
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{
      document.body.style.overflow=oldOverflow;
      bg?.removeEventListener('play',silence);
      if(resume&&bg?.isConnected)void bg.play().catch(()=>{});
    };
  },[playing]);
  return <div className={styles.catalog}>
    <header className={styles.heading}><h3>Video Editor</h3><a href={collection} target="_blank" rel="noopener noreferrer" className={styles.topLink}>View all <span aria-hidden="true">↗</span></a></header>
    <section className={styles.hero} aria-label="Featured video">
      <Artwork video={featured} hero/>
      <div className={styles.heroShade}/>
      <div className={styles.heroContent}>
        <span className={styles.eyebrow}><i/> Featured project</span>
        <h4>{featured.title}</h4>
        <span className={styles.heroMeta}>Thematic trip <span aria-hidden="true">•</span> Social media</span>
        <p>Mangrove forest, captured in a visual story.</p>
        <div className={styles.heroActions}>
          <button type="button" className={styles.primary} onClick={e=>play(featured,e.currentTarget)}><PlayIcon/> Watch video</button>
          <a href={driveView(featured.id)} target="_blank" rel="noopener noreferrer" className={styles.secondary} aria-label="Open Ecosystem in Google Drive">Drive <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div className={styles.heroNumber}>{String(reels.length+stories.length).padStart(2,'0')} <span>PROJECTS</span></div>
    </section>
    <Shelf title="Reels & social media" items={reels} portrait onPlay={play}/>
    <Shelf title="Events & stories" items={stories} portrait onPlay={play}/>
    <a className={styles.library} href={collection} target="_blank" rel="noopener noreferrer">
      <span className={styles.libraryIcon}><FilmIcon/></span>
      <span className={styles.libraryText}><strong>Explore the full collection</strong><small>More video projects on Google Drive</small></span><span className={styles.libraryArrow} aria-hidden="true">↗</span>
    </a>
    <dialog ref={dialog} className={styles.player} aria-labelledby={playerTitle} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onClose={()=>{setSelected(null);trigger.current?.focus({preventScroll:true});trigger.current=null}}>
      <div className={styles.playerHeader}>
        <div><span className={styles.eyebrow}>Video preview</span><h4 id={playerTitle}>{selected?.title??'Video preview'}</h4></div>
        <button ref={closeButton} type="button" className={styles.close} aria-label="Close video preview" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      {selected&&<><div className={styles.frame}><iframe key={selected.id} src={drivePreview(selected.id)} title={`${selected.title} – Google Drive video player`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="no-referrer"/></div>
        <div className={styles.playerFooter}><p>Press play in the Drive player. If the preview is unavailable, open the original video.</p><a className={styles.secondary} href={driveView(selected.id)} target="_blank" rel="noopener noreferrer">Open in Google Drive <span aria-hidden="true">↗</span></a></div></>}
    </dialog>
  </div>;
}
