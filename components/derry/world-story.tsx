"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import s from "./world-story.module.css";

const stories = [
  ["home", "Off the clock", "Our family of four.", "I’m Derry. I’m married, and together we’re raising two kids.", "Alderaan holding his mother’s hand", "#ff663d", "#6411eb"],
  ["kids", "The new arrival", "Meet Sky.", "Our newborn goes by Sky. And Alderaan just became a big brother.", "Alderaan smiling beside baby Sky", "#ff9fda", "#ed3824"],
  ["pool", "Dad mode", "Making waves.", "A little splash time with Alderaan.", "Derry and Alderaan in the pool", "#54edff", "#2342eb"],
  ["padel", "On court", "One more rally?", "When I put the camera down, I pick up a padel racket.", "Derry playing padel", "#d4ff38", "#007a58"],
  ["crew", "Work friends", "My crew.", "These are the people I get to work with. I’m glad we got a photo together!", "Derry and two colleagues at an event", "#ffce39", "#ec3959"],
  ["director", "A special thank you", "The best director.", "That’s my director in the middle. I couldn’t ask for a better person to lead us.", "Derry and a colleague with their director in the middle", "#69ffbd", "#8244ed"],
  ["camera", "Behind the lens", "My other view.", "Photography is how I hold on to moments like these.", "Derry taking photographs at an event", "#b49aff", "#5421e3"],
];

export default function WorldStory() {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [photo, chapter, title, copy, alt, bg, ink] = stories[index];
  const last = index === stories.length - 1;

  function open() {
    setIndex(0);
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function move(step: number) {
    setIndex(i => Math.max(0, Math.min(stories.length - 1, i + step)));
  }

  return <>
    <button type="button" className={s.launch} aria-haspopup="dialog" onClick={open}>
      <span aria-hidden="true">✳︎</span> Click to explore my world ↗
    </button>
    <dialog ref={dialog} className={s.viewer} aria-label="Derry’s world"
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onKeyDown={e => {
        e.stopPropagation();
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      onTouchStart={e => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
        touch.current = null;
      }}>
      <div className={s.card} style={{backgroundColor:bg}}>
        <div className={s.track} key={index} aria-hidden="true">
          {stories.map(([id], i) => <i key={id} style={{background:i <= index && (i !== index || last) ? "black" : undefined}}>
            {i === index && !last && <b style={{animationPlayState:paused?"paused":"running"}}
              onAnimationEnd={() => move(1)}/>}
          </i>)}
        </div>
        <header>
          <strong>DERRY / MY WORLD</strong>
          {!last && <button type="button" aria-label={paused?"Play":"Pause"} onClick={()=>setPaused(!paused)}>{paused?"▶︎":"Ⅱ"}</button>}
          <button type="button" aria-label="Close story" onClick={()=>dialog.current?.close()}>×</button>
        </header>
        <article key={photo} aria-live="polite" style={{animationPlayState:paused?"paused":"running"}}>
          <div className={s.rays} style={{color:ink}} aria-hidden="true"/>
          <figure data-photo={photo} style={{transform:index%2?"rotate(4deg)":"rotate(-4deg)"}}>
            <img src={`/world/${photo}.webp`} alt={alt}/>
            <span style={{animationPlayState:paused?"paused":"running"}} aria-hidden="true">✳︎</span>
          </figure>
          <div className={s.caption}>
            <small>0{index+1} / {chapter}</small>
            <h3>{title}</h3>
            <p>{copy}</p>
            {last && <a href="https://www.instagram.com/derry.deraan/" target="_blank" rel="noopener noreferrer">@derry.deraan ↗</a>}
          </div>
        </article>
        <footer>
          <button type="button" disabled={!index} aria-label="Previous story" onClick={()=>move(-1)}>←</button>
          <strong>0{index+1} / {String(stories.length).padStart(2,"0")}</strong>
          <button type="button" aria-label={last?"Replay":"Next story"} onClick={()=>last?open():move(1)}>{last?"↻":"→"}</button>
        </footer>
      </div>
    </dialog>
  </>;
}
