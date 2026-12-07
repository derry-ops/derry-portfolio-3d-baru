// An original procedural illustration; no upstream artwork or model is redistributed.
export function WorldPoster({small=false}:{small?:boolean}){
  return <div className={`world-poster ${small?'poster-small':''}`} aria-hidden="true">
    <svg viewBox="0 0 680 680" fill="none">
      <defs>
        <radialGradient id="core" cx="33%" cy="26%" r="76%"><stop stopColor="#93b9a7"/><stop offset=".26" stopColor="#3a7368"/><stop offset=".64" stopColor="#1b343d"/><stop offset="1" stopColor="#070b14"/></radialGradient>
        <radialGradient id="halo"><stop stopColor="#73e5b4" stopOpacity=".23"/><stop offset="1" stopColor="#73e5b4" stopOpacity="0"/></radialGradient>
        <clipPath id="disc"><circle cx="340" cy="340" r="161"/></clipPath>
      </defs>
      <circle cx="340" cy="340" r="310" fill="url(#halo)"/>
      <g stroke="#98c8b8" strokeOpacity=".27"><ellipse cx="340" cy="340" rx="270" ry="105" transform="rotate(-26 340 340)"/><ellipse cx="340" cy="340" rx="270" ry="105" transform="rotate(41 340 340)"/><ellipse cx="340" cy="340" rx="226" ry="190" transform="rotate(65 340 340)"/></g>
      <circle cx="340" cy="340" r="161" fill="url(#core)" stroke="#87d9bb" strokeOpacity=".8"/>
      <g clipPath="url(#disc)" stroke="#a4d8ce" strokeOpacity=".24">
        {Array.from({length:19},(_,i)=><ellipse key={`m${i}`} cx="340" cy="340" rx={Math.max(3,Math.abs(Math.cos(i*Math.PI/18))*161)} ry="161" transform="rotate(-18 340 340)"/>)}
        {Array.from({length:13},(_,i)=><ellipse key={`p${i}`} cx="340" cy={190+i*25} rx="165" ry="18" transform="rotate(-18 340 340)"/>)}
        {Array.from({length:320},(_,i)=>{const x=176+((i*83.27)%328),y=178+((i*119.43)%324);return <circle key={i} cx={x} cy={y} r={i%7===0?2.2:.8} fill="#c8e1d1" stroke="none" opacity={.18+(i%5)*.09}/>})}
      </g>
      {([[131,219,'#c99dff'],[551,236,'#ff9393'],[505,492,'#f2d68a'],[162,483,'#7ee5b4']] as [number,number,string][]).map(([x,y,c],i)=><g key={i}><circle cx={x} cy={y} r="38" fill={c} opacity=".09"/><circle cx={x} cy={y} r="22" fill={c} opacity=".8"/><circle cx={Number(x)-7} cy={Number(y)-7} r="8" fill="#fff" opacity=".26"/></g>)}
      <path d="M107 75 173 140 160 155 224 204 M559 432 586 476 571 489 632 576 M211 548 187 582 208 607 175 649" stroke="#e6e7cf" strokeOpacity=".29" strokeWidth="1.5"/>
    </svg>
  </div>;
}
