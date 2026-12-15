'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useMemo,useRef,useState} from 'react';
import type {CSSProperties, KeyboardEvent, TouchEvent} from 'react';
import data from './lensflow-data.json';
import styles from './lensflow.module.css';

type Activity={date:string;title:string;count:number};
const monthNames=['July','August','September','October','November','December'];
const websiteUrl='https://www.mwslensflow.online';
const fmt=(date:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const reduceMotion=()=>typeof window!=='undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function relativeOffset(index:number,active:number,total:number){
  let offset=index-active;
  if(offset>total/2) offset-=total;
  if(offset<-total/2) offset+=total;
  return offset;
}

function MediaCoverflow({onImage}:{onImage:(src:string,alt:string)=>void}){
  const [failed,setFailed]=useState<string[]>([]);
  const slides=data.slides.filter(s=>!failed.includes(s.src));
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const touchStart=useRef<number|null>(null);
  const total=slides.length;
  useEffect(()=>{
    if(active>Math.max(0,total-1)) setActive(0);
  },[active,total]);
  useEffect(()=>{
    if(total<2 || paused || reduceMotion()) return;
    const timer=window.setInterval(()=>setActive(i=>(i+1)%total),5200);
    return ()=>window.clearInterval(timer);
  },[paused,total]);
  const activeSlide=slides[active];
  const progress=useMemo(()=>`${((active+1)/Math.max(1,total))*100}%`,[active,total]);
  const move=(direction:number)=>setActive(i=>(i+direction+total)%total);
  const key=(event:KeyboardEvent<HTMLDivElement>)=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      setPaused(true);
      move(event.key==='ArrowLeft'?-1:1);
    }
  };
  const onTouchStart=(event:TouchEvent<HTMLDivElement>)=>{touchStart.current=event.touches[0]?.clientX??null;};
  const onTouchEnd=(event:TouchEvent<HTMLDivElement>)=>{
    const start=touchStart.current;
    const end=event.changedTouches[0]?.clientX;
    touchStart.current=null;
    if(start==null||end==null) return;
    const delta=end-start;
    if(Math.abs(delta)<36) return;
    setPaused(true);
    move(delta>0?-1:1);
  };
  if(!slides.length || !activeSlide) return null;
  const websiteActive=activeSlide.kind==='Website';
  return <section className={styles.carousel} aria-label="LensFlow media gallery">
    <div className={styles.sectionHead}>
      <div>
        <p className={styles.kicker}>Media gallery</p>
        <h4>Moments captured.</h4>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous slide" onClick={()=>{setPaused(true);move(-1);}}>←</button>
        <button type="button" aria-label="Next slide" onClick={()=>{setPaused(true);move(1);}}>→</button>
      </div>
    </div>

    <div
      className={styles.coverflowShell}
      tabIndex={0}
      onKeyDown={key}
      onMouseEnter={()=>setPaused(true)}
      onMouseLeave={()=>setPaused(false)}
      onFocusCapture={()=>setPaused(true)}
      onBlurCapture={()=>setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="3D coverflow gallery. Swipe or use the arrow keys."
    >
      <div className={styles.coverflowStage}>
        {slides.map((slide,index)=>{
          const offset=relativeOffset(index,active,total);
          const abs=Math.abs(offset);
          const hidden=abs>3;
          const cardStyle={
            ['--offset' as string]: String(offset),
            ['--abs' as string]: String(abs),
            zIndex:String(40-abs),
            opacity:hidden?'0':'1'
          } as CSSProperties;
          return <article key={slide.src} className={`${styles.coverflowCard}${index===active?` ${styles.isActive}`:''}${hidden?` ${styles.isHidden}`:''}`} style={cardStyle} aria-hidden={index!==active}>
            <button
              type="button"
              className={`${styles.coverflowButton}${slide.kind==='Website'?` ${styles.websiteCard}`:''}`}
              onClick={()=>index===active?onImage(slide.src,slide.title):setActive(index)}
              aria-label={index===active?`Open ${slide.title}`:`Focus ${slide.title}`}
            >
              <img src={slide.src} alt={slide.title} loading={index===0?'eager':'lazy'} onError={()=>setFailed(old=>old.includes(slide.src)?old:[...old,slide.src])}/>
            </button>
          </article>;
        })}
      </div>

      <div className={styles.coverflowMeta}>
        <div className={styles.coverflowLabelRow}>
          <span>{activeSlide.kind}{activeSlide.date?` / ${fmt(activeSlide.date)}`:''}</span>
          <span>{active+1} / {total}</span>
        </div>
        <h5>{activeSlide.title}</h5>
        <p>{activeSlide.detail}</p>
        <div className={styles.metaActions}>
          <button type="button" className={styles.metaButton} onClick={()=>onImage(activeSlide.src,activeSlide.title)}>View image</button>
          <a className={styles.metaLink} href={websiteUrl} target="_blank" rel="noopener noreferrer">Visit website ↗</a>
          {websiteActive&&<a className={styles.metaLink} href={websiteUrl} target="_blank" rel="noopener noreferrer">www.mwslensflow.online ↗</a>}
        </div>
        <div className={styles.progressRail} aria-hidden="true"><i style={{width:progress}}/></div>
        <p className={styles.hint}>Swipe or use the arrow keys for the 3D coverflow.</p>
      </div>
    </div>
  </section>;
}

function ActivityArchive(){
  const [mode,setMode]=useState<'albums'|'videos'>('albums');
  const [month,setMonth]=useState('all');
  const records:Activity[]=mode==='albums'?data.albums:data.videos;
  const selected=records.filter(r=>month==='all'||r.date.startsWith(month));
  const count=selected.reduce((sum,r)=>sum+r.count,0);
  return <section className={styles.archive} aria-label="Class activity archive">
    <div className={styles.sectionHead}><div><p className={styles.kicker}>Class activities</p><h4>Activity archive.</h4></div><label className={styles.filter}>Month<select value={month} onChange={e=>setMonth(e.target.value)}><option value="all">All months</option>{data.months.map((m,i)=><option key={m.month} value={m.month}>{monthNames[i]} 2026</option>)}</select></label></div>
    <div className={styles.tabs} role="group" aria-label="Media type"><button type="button" aria-pressed={mode==='albums'} onClick={()=>setMode('albums')}>Photo Albums <span>{data.totals.albums}</span></button><button type="button" aria-pressed={mode==='videos'} onClick={()=>setMode('videos')}>Class Videos <span>{data.totals.videos}</span></button></div>
    <p className={styles.hint}>{count} {mode==='albums'?(count===1?'photo album':'photo albums'):(count===1?'video submission':'video submissions')} · {month==='all'?'1 July–8 December 2026':monthNames[Number(month.slice(5))-7]+' 2026'}. {mode==='videos'?'Entries with the same caption and date are grouped.':'Album titles are based on the LensFlow catalog.'}</p>
    {data.months.slice().reverse().filter(m=>month==='all'||m.month===month).map(m=>{const items=selected.filter(r=>r.date.startsWith(m.month)).sort((a,b)=>b.date.localeCompare(a.date));const total=items.reduce((s,r)=>s+r.count,0);if(!items.length)return null;return <details className={styles.month} key={mode+'-'+month+'-'+m.month} open={month!=='all'||m.month==='2026-12'}><summary>{monthNames[Number(m.month.slice(5))-7]} 2026 <span>{total} {mode==='albums'?(total===1?'album':'albums'):(total===1?'video':'videos')}</span></summary><ul>{items.map(r=><li key={r.date+'-'+r.title}><time dateTime={r.date}>{fmt(r.date)}</time><span>{r.title}</span>{r.count>1&&<small>{r.count} videos</small>}</li>)}</ul></details>;})}
    {!selected.length&&<p className={styles.hint}>No entries this month.</p>}
  </section>;
}

export function LensFlow({onImage}:{onImage:(src:string,alt:string)=>void}){
  const t=data.totals;
  const maxRequests=Math.max(1,...data.months.map(m=>m.nonVideo+m.videoRequests));
  return <div className={styles.root}>
    <div className={styles.intro} data-scroll-reveal="rise">
      <p className={styles.kicker}>Digital project / Semester 1 2026–2027</p>
      <h3>MWS LensFlow<br/>Media Hub<span>.</span></h3>
      <p>Teachers use this school media hub to request a photographer, schedule coverage, and find photos and videos of class activities in one place.</p>
      <div className={styles.introLinks}>
        <a href={websiteUrl} target="_blank" rel="noopener noreferrer">Visit website ↗</a>
        <a href={websiteUrl} target="_blank" rel="noopener noreferrer">www.mwslensflow.online ↗</a>
      </div>
      <p className={styles.period}>Reporting period · 1 July–8 December 2026</p>
    </div>
    <div className={styles.stats} data-scroll-reveal="rise">{[{value:t.filtered,label:'Documentation Requests',note:'After filtering out test and unclear entries'},{value:t.nonVideo,label:'Non-Video Requests',note:'Estimated photo or general coverage requests'},{value:t.albums,label:'Photo Albums',note:'Class activity catalog'},{value:t.videos,label:'Teacher Video Submissions',note:'Video files on record'}].map(s=><div key={s.label}><strong>{s.value}</strong><span>{s.label}</span><small>{s.note}</small></div>)}</div>
    <p className={styles.method}>Of 118 unique request IDs, the analysis excluded five DEMO/TEST entries and one unclear title (“d”). Of the 112 remaining requests, 4 explicitly mention video or recording. The other 108 did not mention either, and 17 of those explicitly requested photos. The workbook has no booking type field, so the 108 is an estimate for photo or general coverage requests. Of the non-video requests, {t.approved} were approved (including entries marked “Setuju” or “OK”), {t.pending} were pending, and {t.rejected} were declined. Album and video totals count unique links. Request totals measure submissions regardless of whether a session took place.</p>
    <section className={styles.trend} aria-label="Monthly documentation requests"><div className={styles.sectionHead}><div><p className={styles.kicker}>Semester activity</p><h4>Booking requests.</h4></div><span className={styles.legend}>Non-video / explicit video requests</span></div><div className={styles.bars}>{data.months.map((m,i)=><div key={m.month} className={styles.barRow}><span>{monthNames[i]}</span><div className={styles.barTrack} aria-label={`${m.nonVideo} non-video, ${m.videoRequests} video`}><i style={{width:`${m.nonVideo/maxRequests*100}%`}}/><b style={{width:`${m.videoRequests/maxRequests*100}%`}}/></div><strong>{m.nonVideo+m.videoRequests}</strong></div>)}</div><p className={styles.hint}>Grouped by request date. December figures run through 8 December.</p></section>
    <MediaCoverflow onImage={onImage}/>
    <ActivityArchive/>
    <details className={styles.month}><summary>Explicit Video or Recording Requests <span>{t.videoRequests} requests</span></summary><ul>{data.videoRequests.map(r=><li key={r.date+'-'+r.title}><time dateTime={r.date}>{fmt(r.date)}</time><span>{r.title}</span></li>)}</ul></details>
    <p className={styles.source}>Data from MWS LensFlow.xlsx (Request_Dokumentasi, Album_Foto, and Kontribusi_Guru). Thumbnails show the LensFlow website and stills from videos submitted by teachers. Website: <a href={websiteUrl} target="_blank" rel="noopener noreferrer">www.mwslensflow.online</a>.</p>
  </div>;
}
