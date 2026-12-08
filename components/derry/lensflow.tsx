'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent} from 'react';
import data from './lensflow-data.json';
import styles from './lensflow.module.css';

type Activity={date:string;title:string;count:number};
const monthNames=['Juli','Agustus','September','Oktober','November','Desember'];
const fmt=(date:string)=>new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));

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
  return <section className={styles.carousel} aria-label="Dokumentasi LensFlow">
    <div className={styles.sectionHead}><div><p className={styles.kicker}>Media gallery</p><h4>Moments captured.</h4></div><div className={styles.controls}><button type="button" aria-label="Thumbnail sebelumnya" disabled={edges.start} onClick={()=>move(-1)}>←</button><button type="button" aria-label="Thumbnail berikutnya" disabled={edges.end} onClick={()=>move(1)}>→</button></div></div>
    <div className={styles.track} ref={track} onScroll={sync} tabIndex={0} onKeyDown={key} aria-label="Geser thumbnail atau gunakan panah kiri dan kanan">
      {slides.map((s,i)=><article className={`${styles.slide} ${s.kind==='Website'?styles.overviewSlide:''}`} key={s.src}><button type="button" className={`${styles.thumbnail} ${i===0&&s.kind==='Website'?styles.overview:''}`} onClick={()=>onImage(s.src,s.title)} aria-label={`Perbesar ${s.title}`}><img src={s.src} alt={s.title} loading={i===0?'eager':'lazy'} onError={()=>setFailed(old=>old.includes(s.src)?old:[...old,s.src])}/></button><div className={styles.slideCaption}><span>{s.kind}{s.date?' / '+fmt(s.date):''}</span><strong>{s.title}</strong><p>{s.detail}</p></div></article>)}
    </div><p className={styles.hint} aria-live="polite">{active+1} / {slides.length} · Geser atau gunakan tombol panah</p>
  </section>;
}
function ActivityArchive(){
  const [mode,setMode]=useState<'albums'|'videos'>('albums');
  const [month,setMonth]=useState('all');
  const records:Activity[]=mode==='albums'?data.albums:data.videos;
  const selected=records.filter(r=>month==='all'||r.date.startsWith(month));
  const count=selected.reduce((sum,r)=>sum+r.count,0);
  return <section className={styles.archive} aria-label="Arsip kegiatan kelas">
    <div className={styles.sectionHead}><div><p className={styles.kicker}>Class activities</p><h4>Activity archive.</h4></div><label className={styles.filter}>Bulan<select value={month} onChange={e=>setMonth(e.target.value)}><option value="all">Semua bulan</option>{data.months.map((m,i)=><option key={m.month} value={m.month}>{monthNames[i]} 2026</option>)}</select></label></div>
    <div className={styles.tabs} role="group" aria-label="Jenis dokumentasi"><button type="button" aria-pressed={mode==='albums'} onClick={()=>setMode('albums')}>Album foto <span>{data.totals.albums}</span></button><button type="button" aria-pressed={mode==='videos'} onClick={()=>setMode('videos')}>Video kelas <span>{data.totals.videos}</span></button></div>
    <p className={styles.hint}>{count} {mode==='albums'?'album foto':'kontribusi video'} · {month==='all'?'Juli–8 Desember 2026':monthNames[Number(month.slice(5))-7]+' 2026'}. {mode==='videos'?'Caption yang sama pada tanggal yang sama dikelompokkan.':'Judul mengikuti katalog LensFlow.'}</p>
    {data.months.slice().reverse().filter(m=>month==='all'||m.month===month).map(m=>{const items=selected.filter(r=>r.date.startsWith(m.month)).sort((a,b)=>b.date.localeCompare(a.date));const total=items.reduce((s,r)=>s+r.count,0);if(!items.length)return null;return <details className={styles.month} key={mode+'-'+month+'-'+m.month} open={month!=='all'||m.month==='2026-12'}><summary>{monthNames[Number(m.month.slice(5))-7]} 2026 <span>{total} {mode==='albums'?'album':'video'}</span></summary><ul>{items.map(r=><li key={r.date+'-'+r.title}><time dateTime={r.date}>{fmt(r.date)}</time><span>{r.title}</span>{r.count>1&&<small>{r.count} video</small>}</li>)}</ul></details>;})}
    {!selected.length&&<p className={styles.hint}>Tidak ada data pada bulan ini.</p>}
  </section>;
}
export function LensFlow({onImage}:{onImage:(src:string,alt:string)=>void}){
  const t=data.totals;
  const maxRequests=Math.max(1,...data.months.map(m=>m.nonVideo+m.videoRequests));
  return <div className={styles.root}>
    <div className={styles.intro} data-scroll-reveal="rise"><p className={styles.kicker}>Digital project / Semester 1 2026–2027</p><h3>MWS LensFlow<br/>Media Hub<span>.</span></h3><p>Hub dokumentasi sekolah yang membantu guru mengajukan booking fotografer, mengatur jadwal dokumentasi, dan menemukan foto serta video kegiatan kelas dalam satu tempat.</p><p className={styles.period}>Periode data: 1 Juli–8 Desember 2026</p></div>
    <div className={styles.stats} data-scroll-reveal="rise">{[{value:t.filtered,label:'Request dokumentasi',note:'Setelah penyaringan data uji'},{value:t.nonVideo,label:'Request non-video',note:'Perkiraan booking foto / dokumentasi'},{value:t.albums,label:'Album foto',note:'Katalog kegiatan'},{value:t.videos,label:'Kontribusi video guru',note:'File video tercatat'}].map(s=><div key={s.label}><strong>{s.value}</strong><span>{s.label}</span><small>{s.note}</small></div>)}</div>
    <p className={styles.method}>118 ID request unik; lima DEMO/TEST dan satu judul tidak jelas ("d") dikeluarkan. Dari 112 request tersisa, 4 secara eksplisit menyebut video/recording, 108 lainnya tidak (17 eksplisit menyebut foto). Karena tidak ada kolom jenis booking, 108 bukan jumlah booking foto yang terverifikasi. Status non-video: {t.approved} disetujui (termasuk Setuju/OK), {t.pending} pending, {t.rejected} ditolak. Album dihitung berdasarkan tautan unik; kontribusi video berdasarkan tautan unik. Jumlah request bukan jumlah sesi selesai.</p>
    <section className={styles.trend} aria-label="Request dokumentasi per bulan"><div className={styles.sectionHead}><div><p className={styles.kicker}>Semester activity</p><h4>Booking requests.</h4></div><span className={styles.legend}>Non-video / video eksplisit</span></div><div className={styles.bars}>{data.months.map((m,i)=><div key={m.month} className={styles.barRow}><span>{monthNames[i]}</span><div className={styles.barTrack} aria-label={`${m.nonVideo} non-video, ${m.videoRequests} video`}><i style={{width:`${m.nonVideo/maxRequests*100}%`}}/><b style={{width:`${m.videoRequests/maxRequests*100}%`}}/></div><strong>{m.nonVideo+m.videoRequests}</strong></div>)}</div><p className={styles.hint}>Berdasarkan tanggal request; Desember sampai 8 Desember.</p></section>
    <MediaCarousel onImage={onImage}/>
    <ActivityArchive/>
    <details className={styles.month}><summary>Request video / recording eksplisit <span>{t.videoRequests} request</span></summary><ul>{data.videoRequests.map(r=><li key={r.date+'-'+r.title}><time dateTime={r.date}>{fmt(r.date)}</time><span>{r.title}</span></li>)}</ul></details>
    <p className={styles.source}>Sumber: MWS LensFlow.xlsx · Request_Dokumentasi, Album_Foto, Kontribusi_Guru. Thumbnail: screenshot LensFlow dan cuplikan video kegiatan dari tautan kontribusi guru.</p>
  </div>;
}
