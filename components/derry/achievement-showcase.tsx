'use client';
/* eslint-disable @next/next/no-img-element */
import {useRef,useState,type CSSProperties} from 'react';
import type {Block,Pair} from './data';

type ImageAction = (src:string,alt:string)=>void;

// Manual navigation keeps the award certificate on screen until the visitor explores.
export function AchievementFlow({items,title,onImage}:{items:Pair[];title:string;onImage:ImageAction}){
  const [index,setIndex]=useState(0);
  const touch=useRef<{x:number;y:number}|null>(null);
  const swiped=useRef(false);
  const total=items.length;
  if(!total)return null;
  const move=(delta:number)=>setIndex(i=>(i+delta+total)%total);
  const open=()=>onImage(items[index][1],items[index][0]);
  return <div className="achievement-flow" role="region" aria-roledescription="carousel" aria-label={title}
    onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}>
    <div className="achievement-stage" onTouchStart={e=>{swiped.current=false;const t=e.touches[0];touch.current={x:t.clientX,y:t.clientY}}}
      onTouchCancel={()=>{touch.current=null;swiped.current=false}}
      onTouchEnd={e=>{if(!touch.current)return;const t=e.changedTouches[0];const dx=t.clientX-touch.current.x;const dy=t.clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){swiped.current=true;move(dx<0?1:-1)}}}>
      {items.map(([label,src],i)=>{
        let offset=i-index;if(offset>total/2)offset-=total;if(offset< -total/2)offset+=total;
        const active=offset===0;
        const visible=Math.abs(offset)<=1;
        return <button key={src} type="button" className={`achievement-slide${active?' is-current':''}`} style={{'--slide-offset':offset,'--slide-distance':Math.abs(offset)} as CSSProperties}
          aria-label={active?`Enlarge ${label}`:`Select ${label}`} aria-hidden={!visible} tabIndex={active?0:-1}
          onClick={()=>{if(swiped.current){swiped.current=false;return}if(active)open();else setIndex(i)}}>
          <img src={src} alt={label} draggable={false} loading="lazy"/>
          {active&&<span className="achievement-expand" aria-hidden="true">↗</span>}
        </button>;
      })}
    </div>
    <p className="achievement-caption" aria-live="polite" aria-atomic="true">{items[index][0]}</p>
    <div className="achievement-controls">
      <button type="button" aria-label={`Previous ${title} item`} onClick={()=>move(-1)}>←</button>
      <span className="achievement-count">{String(index+1).padStart(2,'0')} <span>/</span> {String(total).padStart(2,'0')}</span>
      <button type="button" aria-label={`Next ${title} item`} onClick={()=>move(1)}>→</button>
    </div>
    <div className="achievement-thumbs" aria-label={`Choose ${title} item`}>
      {items.map(([label,src],i)=><button type="button" key={src} aria-label={`Select ${label}`} aria-pressed={i===index} onClick={()=>setIndex(i)}><img src={src} alt="" loading="lazy"/></button>)}
    </div>
    <p className="achievement-hint">Swipe or use the arrows · Select the center image to enlarge</p>
  </div>;
}

export function AchievementShowcase({award,onImage}:{award:NonNullable<Block['featuredAward']>;onImage:ImageAction}){
  return <section className="achievement-showcase" aria-label={award.title}>
    <div className="achievement-orbit" aria-hidden="true"/>
    <div className="achievement-intro">
      <div className="achievement-kicker"><span aria-hidden="true">✦</span> FEATURED ACHIEVEMENT <span className="achievement-year">2025 / 2026</span></div>
      <div className="achievement-heading-row"><div><h4>{award.title}</h4><p className="achievement-distinction">{award.distinction}</p></div>
        <svg className="achievement-medal" viewBox="0 0 100 112" fill="none" aria-hidden="true"><defs><linearGradient id="mea-gold" x1="0" y1="0" x2="100" y2="112" gradientUnits="userSpaceOnUse"><stop stopColor="#fff1b6"/><stop offset=".48" stopColor="#d3a44e"/><stop offset="1" stopColor="#85521d"/></linearGradient></defs><path d="M32 62 18 107l22-10 11 12 4-37m13-10 14 45-22-10-11 12-4-37" fill="url(#mea-gold)" stroke="#e3b960"/><circle cx="50" cy="43" r="36" fill="#221d12" stroke="url(#mea-gold)" strokeWidth="7"/><circle cx="50" cy="43" r="28" stroke="#f0cb76" strokeDasharray="2 4"/><path d="m50 23 6 13 15 2-11 11 3 15-13-7-13 7 3-15-11-11 15-2Z" fill="url(#mea-gold)"/></svg>
      </div>
      <p className="achievement-description">Recognized for my dedication, creativity, contributions, and professional growth at Millennia World School.</p>
      <div className="achievement-reward"><span className="achievement-japan" aria-hidden="true"><i/></span><div><small>AWARD REWARD</small><strong>{award.reward}</strong><p>A memorable milestone made possible by this recognition.</p></div><span className="achievement-reward-star" aria-hidden="true">✧</span></div>
      <p className="achievement-period">{award.period} · Millennia World School</p>
    </div>
    <AchievementFlow items={award.media} title="Millennia Excellence Award" onImage={onImage}/>
  </section>;
}
