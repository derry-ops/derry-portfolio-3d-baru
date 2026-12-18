'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useState,useRef,type CSSProperties} from 'react';
import type {AlbumCard, Block, Pair} from './data';
import {TrelloLog} from './trello-log';
import {LensFlow} from './lensflow';
import {VideoEditor} from './video-editor';
import {AchievementShowcase,AchievementFlow} from './achievement-showcase';
export function Counter({value}:{value:string}){
  const [display,setDisplay]=useState(value);
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const start=performance.now();let frame=0;
    const step=(t:number)=>{const p=Math.min(1,(t-start)/900);setDisplay(p===1?value:[...value].map((c,i)=>/\d/.test(c)&&p<(i+1)/value.length?String(Math.floor(Math.random()*10)):c).join(''));if(p<1)frame=requestAnimationFrame(step);};
    frame=requestAnimationFrame(step);return()=>cancelAnimationFrame(frame);
  },[value]);
  return <><span aria-hidden="true">{display}</span><span className="sr-only">{value}</span></>;
}
export function External({pair}:{pair:Pair}){
  return pair[1]?<a className="text-link" href={pair[1]} target="_blank" rel="noopener noreferrer">{pair[0]} <span aria-hidden="true">↗</span></a>:<span className="unavailable">{pair[0]} <small>· Link unavailable</small></span>;
}
function MediaPreview({items,kind}:{items:Pair[];kind:'video'|'folder'}){
  const [index,setIndex]=useState(0);const [open,setOpen]=useState(false);
  const item=items[index];if(!item)return null;
  const source=kind==='video'?`https://www.youtube.com/embed/${item[1]}`:`https://drive.google.com/embeddedfolderview?id=${item[1]}#grid`;
  const external=kind==='video'?`https://www.youtube.com/watch?v=${item[1]}`:`https://drive.google.com/drive/folders/${item[1]}`;
  return <div className="media-preview" data-scroll-reveal="rise"><div className="media-options" role="group" aria-label={kind==='video'?'Select a video':'Select a folder'}>
    {items.map((x,i)=><button type="button" key={x[1]} className={i===index?'selected':''} aria-pressed={i===index} onClick={()=>{setIndex(i);setOpen(false)}}>{x[0]}</button>)}
  </div><div className="preview-screen">
    {open?<iframe key={source} src={source} title={item[0]} loading="lazy" allowFullScreen allow="fullscreen; encrypted-media; picture-in-picture"/>:<div className="preview-intro"><div className="preview-icon" aria-hidden="true">{kind==='video'?'▶':'▱'}</div><h4>{item[0]}</h4><button className="outline-button" onClick={()=>setOpen(true)}>Open preview</button></div>}
  </div><a className="text-link" target="_blank" rel="noopener noreferrer" href={external}>Open in {kind==='video'?'YouTube':'Google Drive'} ↗</a></div>;
}
function RemoteEmbed({block}:{block:Block}){
  const [open,setOpen]=useState(false);const embed=block.embed;if(!embed)return null;
  if(embed.tiktok)return <p className="media-note">Use the link above to open the TikTok profile.</p>;
  if(!embed.src)return null;
  return <div className="social-preview" data-scroll-reveal="rise">
    {open?<><iframe src={embed.src} title={`${block.h} preview`} loading="lazy" allowFullScreen allow="encrypted-media; fullscreen" style={{maxWidth:embed.w??1000}}/><p className="media-note">If the preview does not load, use the official link above.</p></>:<button className="outline-button" onClick={()=>setOpen(true)}>Preview {block.h} <span aria-hidden="true">↗</span></button>}
  </div>;
}
function DriveThumbnail({id,label,contain,delay,onImage,card=false}:{
  card?:boolean;
  id:string;
  label:string;
  contain:boolean;
  delay:number;
  onImage:(src:string,alt:string)=>void;
}){
  const [unavailable,setUnavailable]=useState(false);
  const src=`https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}`;
  if(unavailable) return <a className="photo-placeholder" target="_blank" rel="noopener noreferrer" href={`https://drive.google.com/open?id=${encodeURIComponent(id)}`}>
    <span>{label}</span><small>{src.startsWith("/")?"Image unavailable":"Open in Google Drive ↗"}</small>
  </a>;
  return <button type="button" data-scroll-reveal="rise" data-scroll-delay={delay} className={card?"certificate-card":"photo"} onClick={()=>onImage(`${src}&sz=w1600`,label)}>
    <img src={`${src}&sz=w800`} alt={label} loading="lazy" referrerPolicy="no-referrer" style={contain?{objectFit:'contain'}:undefined} onError={()=>setUnavailable(true)}/>
    {card&&<><span>{label}</span><small>View Photo ↗</small></>}
  </button>;
}
function AlbumSlider({albums,onImage}:{albums:AlbumCard[];onImage:(src:string,alt:string)=>void}){
  const [index,setIndex]=useState(0);
  const total=albums.length;
  useEffect(()=>{
    if(total<2 || typeof window==='undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timer=window.setInterval(()=>setIndex(i=>(i+1)%total),6500);
    return ()=>window.clearInterval(timer);
  },[total]);
  if(!total) return null;
  const prev=()=>setIndex(i=>(i-1+total)%total);
  const next=()=>setIndex(i=>(i+1)%total);
  return <section className="album-slider" data-scroll-reveal="rise" aria-label="Gallery highlights slider">
    <div className="album-stage">
      <div className="album-track" style={{transform:`translateX(-${index*100}%)`}}>
        {albums.map((album,i)=><article className="album-slide" key={`${album.title}-${album.date??i}`} aria-hidden={i!==index}>
          <button type="button" className="album-hero" onClick={()=>onImage(album.cover,album.title)}>
            <img src={album.cover} alt={album.title} loading="lazy" referrerPolicy="no-referrer"/>
          </button>
          <div className="album-copy">
            <span className="album-kicker">Semester 1 • Gallery update</span>
            <h4>{album.title}</h4>
            {album.date&&<p className="album-date">{album.date}</p>}
            <p className="album-desc">Updated from the July–December 2026 Google Photos archive for a fresher and more relevant semester gallery.</p>
            <div className="album-actions">
              <button type="button" className="outline-button" onClick={()=>onImage(album.cover,album.title)}>View cover</button>
              <a className="text-link" href={album.link} target="_blank" rel="noopener noreferrer">Open album ↗</a>
            </div>
          </div>
        </article>)}
      </div>
      {total>1&&<>
        <button type="button" className="album-nav album-nav-prev" onClick={prev} aria-label="Previous album">‹</button>
        <button type="button" className="album-nav album-nav-next" onClick={next} aria-label="Next album">›</button>
      </>}
    </div>
    {total>1&&<div className="album-dots" role="tablist" aria-label="Select gallery highlight">
      {albums.map((album,i)=><button type="button" key={album.title} role="tab" aria-selected={i===index} className={i===index?'active':''} onClick={()=>setIndex(i)}><span className="sr-only">{album.title}</span></button>)}
    </div>}
    <div className="album-thumb-row">
      {albums.map((album,i)=><button type="button" key={`${album.title}-thumb`} className={`album-thumb${i===index?' active':''}`} onClick={()=>setIndex(i)}>
        <img src={album.cover} alt="" loading="lazy" referrerPolicy="no-referrer"/>
        <span>{album.title}</span>
        {album.date&&<small>{album.date}</small>}
      </button>)}
    </div>
  </section>;
}

function PassionPhotoCoverflow({photos,title,onImage,labels,poster=false,report=false}:{photos:string[];title:string;onImage:(src:string,alt:string)=>void;labels?:string[];poster?:boolean;report?:boolean}){
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const touchStart=useRef<number|null>(null);
  const [failed,setFailed]=useState<Record<string,boolean>>({});
  const swipe=useRef(false);
  const total=photos.length;
  useEffect(()=>{
    if(total<2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timer=window.setInterval(()=>setIndex(i=>(i+1)%total),report?5000:poster?3500:6500);
    return ()=>window.clearInterval(timer);
  },[total,paused,poster,report]);
  if(!total)return null;
  const move=(n:number)=>setIndex(i=>(i+n+total)%total);
  const getOffset=(i:number)=>{let offset=i-index;if(offset>total/2)offset-=total;if(offset< -total/2)offset+=total;return offset;};
  return <div className={`coverflow passion-coverflow${poster?" poster-coverflow":""}${report?" report-coverflow":""}`} aria-roledescription="carousel" aria-label={`${title} carousel`} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}}}>
    <div className="coverflow-stage" onTouchStart={e=>{swipe.current=false;touchStart.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{if(touchStart.current===null)return;const delta=e.changedTouches[0].clientX-touchStart.current;if(Math.abs(delta)>45){swipe.current=true;move(delta<0?1:-1);}touchStart.current=null}}>
      {photos.map((src,i)=>{const offset=getOffset(i);const visible=Math.abs(offset)<=(report?2:3);return <button key={src} type="button" className={`coverflow-card${offset===0?' is-active':''}`} style={{'--offset':offset,'--distance':Math.abs(offset),'--depth':total-Math.abs(offset)} as CSSProperties} tabIndex={visible?0:-1} aria-label={`${title} photo ${i+1}${offset===0?', currently selected':''}`} aria-hidden={!visible} onClick={()=>{if(swipe.current){swipe.current=false;return;}if(offset!==0){setIndex(i);return;}if(failed[src]){const id=new URL(src,window.location.origin).searchParams.get("id");if(id)window.open(`https://drive.google.com/open?id=${encodeURIComponent(id)}`,"_blank","noopener,noreferrer");return;}onImage(src,labels?.[i]??`${title} · Photo ${i+1}`)}}>{failed[src]?<span className="poster-fallback">{labels?.[i]}<small>{src.startsWith("/")?"Image unavailable":"Open in Google Drive ↗"}</small></span>:<img src={src} alt={labels?.[i]??""} draggable={false} loading={poster&&Math.abs(offset)<=2?"eager":"lazy"} referrerPolicy="no-referrer" onError={poster?()=>setFailed(old=>({...old,[src]:true})):undefined}/>}<span className="coverflow-card-shade"/></button>})}
    </div>
    {poster&&<p className="poster-caption">{labels?.[index]}</p>}
    <div className="coverflow-controls"><button type="button" aria-label={`Previous ${title} photo`} onClick={()=>move(-1)}>←</button><span className="coverflow-count">{String(index+1).padStart(2,'0')} <span>/</span> {String(total).padStart(2,'0')}</span><button type="button" aria-label={`Next ${title} photo`} onClick={()=>move(1)}>→</button></div>
    <div className="coverflow-progress" aria-label={`Choose ${title} photo`}>{photos.map((src,i)=><button key={`${src}-nav`} type="button" aria-label={`Select photo ${i+1}`} aria-current={i===index?'true':undefined} className={i===index?'is-active':''} onClick={()=>setIndex(i)}/>)}</div>
    <p className="coverflow-instruction">Swipe or use the arrows. Select the center image to enlarge.</p>
  </div>;
}
export function ContentBlock({block,onImage}:{block:Block;onImage:(src:string,alt:string)=>void}){
  if(block.lensflow) return <LensFlow onImage={onImage}/>;
  if(block.videoEditor) return <VideoEditor/>;
  const images=block.imgs??[];const posterGallery=block.h==='Story Time & Studio Hour'&&images.length>0;const placeholders=Math.max(0,(block.ph??0)-images.length);
  return <div className="content-block"><div className="block-head" data-scroll-reveal="rise" data-scroll-delay="70"><h3>{block.h}</h3>{block.p&&<p>{block.p}</p>}</div>
    {block.featuredAward&&<AchievementShowcase award={block.featuredAward} onImage={onImage}/>}
    {block.stats&&<div className="stat-grid">{block.stats.map(([value,label],i)=><div data-scroll-reveal="rise" data-scroll-delay={(i%3)*55} className="stat" key={label}><strong><Counter value={value}/></strong><span>{label}</span></div>)}</div>}
    {block.pdf&&<PassionPhotoCoverflow report poster title={block.h} photos={Array.from({length:13},(_,i)=>`/media/semester-1/page-${String(i+1).padStart(2,"0")}.webp`)} labels={Array.from({length:13},(_,i)=>`Report · Page ${i+1} of 13`)} onImage={onImage}/>}
    {block.items&&<ul className="work-log" data-scroll-reveal="fade">{block.items.map(([title,status])=><li key={title}><span>{title}</span><small>{status}</small></li>)}</ul>}
    {block.links&&<div className="link-list" data-scroll-reveal="fade">{block.links.map(pair=>
      block.h==='Canva Trainer'&&!pair[1]&&/^Grading Canva [1-4]\.0$/.test(pair[0])
        ? <span key={pair[0]} className="unavailable">{pair[0]}</span>
        : <External key={pair[0]} pair={pair}/>
    )}</div>}
    {block.trello&&<TrelloLog log={block.trello} onImage={onImage}/>}
    {block.embed&&<RemoteEmbed block={block}/>}
    {block.folders&&<MediaPreview key={block.h+'folders'} items={block.folders} kind="folder"/>}
    {block.videos&&<MediaPreview key={block.h+'videos'} items={block.videos.map((id,i)=>[`Video ${i+1}`,id])} kind="video"/>}
    {block.albums&&<AlbumSlider albums={block.albums} onImage={onImage}/>}
    {block.photoSections&&<div className="passion-sections">{block.photoSections.map(section=><section className="passion-subsection" key={section.title}><div className="passion-subhead"><h4>{section.title}</h4>{section.subtitle&&<p>{section.subtitle}</p>}</div><PassionPhotoCoverflow photos={section.photos} title={section.title} onImage={onImage}/></section>)}</div>}
    {block.featuredAward&&block.certificates&&<section className="achievement-training" aria-label="Certificates and training"><header><span>PROFESSIONAL GROWTH</span><h4>Certificates &amp; Training</h4><p>Explore the learning and milestones behind my professional journey.</p></header><AchievementFlow items={block.certificates} title="Certificates and training" onImage={onImage}/></section>}
    {!block.featuredAward&&block.certificates&&<section className="certificate-gallery" aria-label="Certificates"><h4>Certificates & Training</h4><div className="certificate-grid">{block.certificates.map(([label,src],i)=><button type="button" key={src} className="certificate-card" data-scroll-reveal="rise" data-scroll-delay={(i%2)*70} onClick={()=>onImage(src,label)}><img src={src} alt={label} loading="lazy"/><span>{label}</span><small>View certificate ↗</small></button>)}</div></section>}
    {block.badges&&<div className="badge-grid">{block.badges.map(([label,src],i)=><button key={label} data-scroll-reveal="rise" data-scroll-delay={(i%3)*55} className="badge-item" onClick={()=>onImage(src,label)}><img src={src} alt="" loading="lazy" referrerPolicy="no-referrer"/><span>{label}</span></button>)}</div>}
    {posterGallery&&<PassionPhotoCoverflow key={block.h} poster title="Studio Hour" photos={images.map(item=>`https://drive.google.com/thumbnail?id=${encodeURIComponent(typeof item==='string'?item:item[1])}&sz=w1600`)} labels={images.map((item,i)=>typeof item==='string'?`Poster ${i+1}`:item[0])} onImage={onImage}/>}
    {posterGallery&&<section className="passion-subsection"><div className="passion-subhead"><h4>Story Time</h4><p>Semester I · 2026</p></div><PassionPhotoCoverflow poster title="Story Time" photos={Array.from({length:14},(_,i)=>`/images/storytime/${String(i+1).padStart(2,'0')}.webp`)} labels={Array.from({length:14},(_,i)=>`Story Time · ${i+1}`)} onImage={onImage}/></section>}
    {!posterGallery&&(images.length>0||placeholders>0)&&<div className={block.certificates?"certificate-grid":"photo-grid"}>
      {images.map((item,i)=>{
        const [label,id]=typeof item==='string'?[`Image ${i+1}`,item]:item;
        return <DriveThumbnail key={id} id={id} label={label} contain={typeof item!=='string'} card={Boolean(block.certificates)} delay={(i%2)*70} onImage={onImage}/>;
      })}
      {Array.from({length:placeholders},(_,i)=><div className="photo-placeholder" data-scroll-reveal="rise" data-scroll-delay={(i%2)*70} key={i}><span>Image {images.length+i+1}</span><small>Image unavailable</small></div>)}
    </div>}
    {block.photos&&<div className="photo-grid">{block.photos.map((src,i)=><button key={src} data-scroll-reveal="rise" data-scroll-delay={(i%2)*70} className="photo" onClick={()=>onImage(src,`Photo ${i+1}`)}><img src={src} alt={`Activity photo ${i+1}`} loading="lazy" referrerPolicy="no-referrer"/></button>)}</div>}
    {block.more&&<div className="link-list" data-scroll-reveal="fade"><External pair={block.more}/></div>}
  </div>;
}
