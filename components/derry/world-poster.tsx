'use client';
import {useProgress} from '@react-three/drei';

// The scene shell already owns the Doom wallpaper. No SVG or alternate art.
export function WorldPoster(){return null;}

export function MaskLoading(){
  // The Three.js loading manager reports completed items, not download bytes.
  // A single STL may have no intermediate value, so use an indeterminate bar.
  const {active,progress,total}=useProgress();
  const known=active&&total>0&&Number.isFinite(progress)&&progress>0&&progress<100;
  return <div className="doom-mask-loading" aria-hidden="true">
    <style>{`
      .doom-mask-loading{position:fixed;left:72%;top:49%;transform:translate(-50%,-50%);width:min(180px,32vw);display:grid;gap:9px;text-align:center;pointer-events:none;color:#e3e9e4;z-index:1;font-size:10px;font-weight:400;letter-spacing:.035em;text-shadow:0 1px 6px #000}
      .doom-mask-loading-track{height:3px;border-radius:9px;overflow:hidden;background:rgba(236,242,238,.24);box-shadow:0 1px 5px #0004}
      .doom-mask-loading-fill{display:block;height:100%;border-radius:9px;background:#d9e7df;transition:width .2s linear}
      .doom-mask-loading-fill.indeterminate{width:34%;animation:doomMaskLoading 1.25s ease-in-out infinite}
      @keyframes doomMaskLoading{0%{transform:translateX(-110%)}100%{transform:translateX(305%)}}
      @media(max-width:853px){.doom-mask-loading{left:50%;top:69%;width:min(150px,50vw)}}
      @media(prefers-reduced-motion:reduce){.doom-mask-loading-fill.indeterminate{animation:none;transform:translateX(100%)}}
    `}</style>
    <span>Loading 3D mask</span>
    <div className="doom-mask-loading-track">
      <i className={`doom-mask-loading-fill${known?'':' indeterminate'}`} style={known?{width:`${Math.min(100,Math.max(0,progress))}%`}:undefined}/>
    </div>
  </div>;
}
