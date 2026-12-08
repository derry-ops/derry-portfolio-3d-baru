'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent} from 'react';
import data from './lensflow-data.json';
import styles from './lensflow.module.css';

type Activity={date:string;title:string;count:number};
const monthNames=['July','August','September','October','November','December'];
const fmt=(date:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));

function MediaCarousel({onImage}:{onImage:(src:string,alt:string)=>void}){
  const track=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState({start:true,end:false});
  const [active,setActive]=useState(0);
  const [failed,setFailed]=useState<string[]>([]);
  const slides=data.slides.filter(s=>!failed.includes(s.src));
  const sync=()=>{
    const el=track.current;if(!el)return;
    const max=Math.max(0,el.scrollWidth-el.clientWidth);
    setEdges({start:el.scrollLeft<2,end:el.scrollLeft>=max-2});
    const children=Array.from(el.children) as HTMLElement[];
    if(children.length){const left=el.getBoundingClientRect().left;let index=0;let distance=Infinity;
      children.forEach((child,i)=>{const d=Math.abs(child.getBoundingClientRect().left-left);if(d<distance){distance=d;index=i;}});setActive(index);}
  };
  useEffect(()=>{sync();const el=track.current;if(!el)return;const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(sync);observer?.observe(el);return()=>observer?.disconnect();},[slides.length]);
  const move=(direction:number)=>{const el=track.current;if(!el)return;const children=Array.from(el.children) as HTMLElement[];const target=children[Math.max(0,Math.min(children.length-1,active+direction))];if(!target)return;el.scrollTo({left:target.offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  const key=(event:KeyboardEvent<HTMLDivElement>)=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}};
  if(!slides.length)return null;
  return <section className={styles.carousel} aria-label="LensFlow media gallery">
    <div className={styles.sectionHead}><div><p className={styles.kicker}>Media gallery</p><h4>Moments captured.</h4></div><div className={styles.controls}><button type="button" aria-label="Previous thumbnail" disabled={edges.start} onClick={()=>move(-1)}>←</button><button type="button" aria-label="Next thumbnail" disabled={edges.end} onClick={()=>move(1)}>→</button></div></div>
    <div className={styles.track} ref={track} onScroll={sync} tabIndex={0} onKeyDown={key} aria-label="Swipe through thumbnails or use the left and right arrow keys">
      {slides.map((s,i)=><article className={`${styles.slide} ${s.kind==='Website'?styles.overviewSlide:''}`} key={s.src}><button type="button" className={`${styles.thumbnail} ${i===0&&s.kind==='Website'?styles.overview:''}`} onClick={()=>onImage(s.src,s.title)} aria-label={`Enlarge ${s.title}`}><img src={s.src} alt={s.title} loading={i===0?'eager':'lazy'} onError={()=>setFailed(old=>old.includes(s.src)?old:[...old,s.src])}/></button><div className={styles.slideCaption}><span>{s.kind}{s.date?' / '+fmt(s.date):''}</span><strong>{s.title}</strong><p>{s.detail}</p></div></article>)}
    </div><p className={styles.hint} aria-live="polite">{active+1} / {slides.length} · Swipe or use the arrow keys</p>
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
    <div className={styles.intro} data-scroll-reveal="rise"><p className={styles.kicker}>Digital project / Semester 1 2026–2027</p><h3>MWS LensFlow<br/>Media Hub<span>.</span></h3><p>Teachers use this school media hub to request a photographer, schedule coverage, and find photos and videos of class activities in one place.</p><p className={styles.period}>Reporting period · 1 July–8 December 2026</p></div>
    <div className={styles.stats} data-scroll-reveal="rise">{[{value:t.filtered,label:'Documentation Requests',note:'After filtering out test and unclear entries'},{value:t.nonVideo,label:'Non-Video Requests',note:'Estimated photo or general coverage requests'},{value:t.albums,label:'Photo Albums',note:'Class activity catalog'},{value:t.videos,label:'Teacher Video Submissions',note:'Video files on record'}].map(s=><div key={s.label}><strong>{s.value}</strong><span>{s.label}</span><small>{s.note}</small></div>)}</div>
    <p className={styles.method}>Of 118 unique request IDs, the analysis excluded five DEMO/TEST entries and one unclear title (“d”). Of the 112 remaining requests, 4 explicitly mention video or recording. The other 108 did not mention either, and 17 of those explicitly requested photos. The workbook has no booking type field, so the 108 is an estimate for photo or general coverage requests. Of the non-video requests, {t.approved} were approved (including entries marked “Setuju” or “OK”), {t.pending} were pending, and {t.rejected} were declined. Album and video totals count unique links. Request totals measure submissions regardless of whether a session took place.</p>
    <section className={styles.trend} aria-label="Monthly documentation requests"><div className={styles.sectionHead}><div><p className={styles.kicker}>Semester activity</p><h4>Booking requests.</h4></div><span className={styles.legend}>Non-video / explicit video requests</span></div><div className={styles.bars}>{data.months.map((m,i)=><div key={m.month} className={styles.barRow}><span>{monthNames[i]}</span><div className={styles.barTrack} aria-label={`${m.nonVideo} non-video, ${m.videoRequests} video`}><i style={{width:`${m.nonVideo/maxRequests*100}%`}}/><b style={{width:`${m.videoRequests/maxRequests*100}%`}}/></div><strong>{m.nonVideo+m.videoRequests}</strong></div>)}</div><p className={styles.hint}>Grouped by request date. December figures run through 8 December.</p></section>
    <MediaCarousel onImage={onImage}/>
    <ActivityArchive/>
    <details className={styles.month}><summary>Explicit Video or Recording Requests <span>{t.videoRequests} requests</span></summary><ul>{data.videoRequests.map(r=><li key={r.date+'-'+r.title}><time dateTime={r.date}>{fmt(r.date)}</time><span>{r.title}</span></li>)}</ul></details>
    <p className={styles.source}>Data from MWS LensFlow.xlsx (Request_Dokumentasi, Album_Foto, and Kontribusi_Guru). Thumbnails show the LensFlow website and stills from videos submitted by teachers.</p>
  </div>;
}
