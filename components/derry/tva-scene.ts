import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';

// Procedural TVA-style wall of CRT monitors + a 3D Miss Minutes whose body reacts to the voice-over volume.
export type Mode='detect'|'impact'|'lock'|'reveal';
type Opts={modelUrl:string;getAmp:()=>number};
const W=192,H=144;

function rr(w:number,h:number,r:number){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function fitUV(g:THREE.ShapeGeometry,w:number,h:number){
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);uv.needsUpdate=true;
}
function wallTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;
  x.fillStyle='#4a1610';x.fillRect(0,0,128,128);
  for(let i=0;i<128;i+=4){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(i,0,2,128);x.fillRect(0,i,128,2);x.fillStyle='rgba(255,120,60,.06)';x.fillRect(i+2,0,1,128)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(40,20);t.colorSpace=THREE.SRGBColorSpace;return t;
}
type Screen={ctx:CanvasRenderingContext2D;tex:THREE.CanvasTexture;kind:number};
function makeScreen(kind:number):Screen{
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return {ctx:c.getContext('2d')!,tex,kind};
}
function noise(ctx:CanvasRenderingContext2D,lo:number,hi:number){
  const img=ctx.createImageData(W,H),d=img.data;
  for(let i=0;i<d.length;i+=4){const v=lo+Math.random()*(hi-lo);d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
  ctx.putImageData(img,0,0);
}
function paint(s:Screen,mode:Mode,t:number){
  const {ctx,kind}=s;const flick=Math.sin(t*18)>0;
  if(kind===1||kind===4){noise(ctx,40,190)}
  else if(kind===0){
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#9fb4ba');g.addColorStop(1,'#26343c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=.25;noise(ctx,0,255);ctx.globalAlpha=1;
    ctx.font='bold 74px Impact, Anton, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const j=Math.random()<.1?4:0;ctx.fillStyle='rgba(0,200,255,.45)';ctx.fillText('TVA',W/2-j,H/2+2);ctx.fillStyle='#f08a2c';ctx.fillText('TVA',W/2+j*.3,H/2);
  }else if(kind===2){
    ctx.fillStyle='#7a2a14';ctx.fillRect(0,0,W,H);
    for(let i=0;i<4;i++){ctx.fillStyle=`rgba(255,${150+i*25},70,.55)`;ctx.beginPath();ctx.arc(W/2+Math.sin(t*1.3+i*1.7)*70,H/2+Math.cos(t*1.1+i*2.1)*40,22+i*8,0,7);ctx.fill()}
    ctx.fillStyle='#120a08';ctx.fillRect(W*.35+Math.sin(t*2)*20,H*.35,40,H*.65);
  }else if(kind===3){
    ctx.fillStyle='#061018';ctx.fillRect(0,0,W,H);
    for(let i=0;i<9;i++){ctx.fillStyle=['#2fd2ff','#1b5fd6','#f08a2c','#e8f6ff'][(Math.random()*4)|0];ctx.globalAlpha=.8;ctx.fillRect(Math.random()*W*.5,i*16+Math.random()*6,20+Math.random()*W*.7,5+Math.random()*7)}ctx.globalAlpha=1;
  }else{
    ctx.fillStyle='#0b0706';ctx.fillRect(0,0,W,H);ctx.fillStyle='#f08a2c';ctx.font='11px monospace';ctx.textAlign='left';ctx.textBaseline='top';
    for(let i=0;i<9;i++)ctx.fillText(`${(Math.random()*9999)|0} ▸ TIMELINE ${(Math.random()*999)|0}`,8,6+i*15);
  }
  if(mode==='impact'){
    ctx.fillStyle=`rgba(255,40,30,${.35+.3*Math.sin(t*30)})`;ctx.fillRect(0,0,W,H);
    if(flick){ctx.fillStyle='#fff';ctx.font='bold 70px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('⚠',W/2,H/2)}
  }else if(mode==='lock'){
    ctx.fillStyle='rgba(255,140,40,.2)';ctx.fillRect(0,0,W,H);
    if(kind!==1&&kind!==4){ctx.fillStyle=flick?'#fff2d6':'#f08a2c';ctx.font='bold 22px Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('LOCKDOWN',W/2,H/2)}
  }
  ctx.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=3)ctx.fillRect(0,y,W,1);
  s.tex.needsUpdate=true;
}

export function createTvaScene(canvas:HTMLCanvasElement,opts:Opts){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x160605);scene.fog=new THREE.Fog(0x160605,20,46);
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);
  scene.add(new THREE.AmbientLight(0xffe6cc,1.1));
  const key=new THREE.DirectionalLight(0xffd9b0,2.2);key.position.set(3,8,10);scene.add(key);
  const glow=new THREE.PointLight(0xff7a2a,160,36,2);glow.position.set(0,1,6);scene.add(glow);

  const wall=new THREE.Mesh(new THREE.PlaneGeometry(90,50),new THREE.MeshStandardMaterial({map:wallTexture(),roughness:.9}));wall.position.z=-1.6;scene.add(wall);
  const bodyGeo=new THREE.ExtrudeGeometry(rr(1,.82,.2),{depth:.45,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3,curveSegments:10});
  const bezelGeo=new THREE.ShapeGeometry(rr(.82,.66,.16));
  const screenGeo=new THREE.ShapeGeometry(rr(.74,.58,.14));fitUV(screenGeo,.74,.58);
  const bodyMat=new THREE.MeshStandardMaterial({color:0x9a9184,roughness:.55,metalness:.1});
  const bezelMat=new THREE.MeshBasicMaterial({color:0x14100d});
  const screens=[0,1,2,3,4,5].map(makeScreen);
  const mats=screens.map(s=>new THREE.MeshBasicMaterial({map:s.tex,toneMapped:false}));
  const addTV=(x:number,y:number,sc:number,z:number,kind:number)=>{
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(sc);
    const b=new THREE.Mesh(bodyGeo,bodyMat),bz=new THREE.Mesh(bezelGeo,bezelMat),sr=new THREE.Mesh(screenGeo,mats[kind]);
    bz.position.z=.505;sr.position.z=.51;g.add(b,bz,sr);g.rotation.z=(Math.random()-.5)*.03;scene.add(g);
  };
  addTV(0,1.3,3.1,0,0);
  [[-4.3,2.6,-.3],[4.3,2.6,-.3],[-8,2.4,-.6],[8,2.4,-.6],[-11.5,2.2,-.9],[11.5,2.2,-.9]].forEach(([x,s,z],i)=>addTV(x,1.35,s,z,[2,3,5,1,0,2][i]));
  const rows:[number,number,number,number,number][]=[[-2.3,1.2,1.55,8,-.2],[-3.7,1,1.3,10,-.1],[-4.9,.85,1.1,12,0],[4.7,1.3,1.8,8,-.5]];
  rows.forEach(([y,s,gap,n,z])=>{for(let i=-n;i<=n;i++)addTV(i*gap,y,s,z,(Math.random()*6)|0)});

  let mm:THREE.Object3D|null=null,mmScale=1;const mmBaseY=-.55;
  const loader=new GLTFLoader();
  // data: URLs (used by the standalone preview) are decoded by hand because sandboxed pages may block fetch() of data:/blob: URLs
  const load=(url:string)=>url.startsWith('data:')?new Promise<GLTF>((res,rej)=>{
    const bin=atob(url.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const w=window as unknown as {createImageBitmap?:unknown},cib=w.createImageBitmap;w.createImageBitmap=undefined;
    try{loader.parse(u.buffer,'',res,rej)}finally{w.createImageBitmap=cib}
  }):loader.loadAsync(url);
  const ready=load(opts.modelUrl).then(gltf=>{
    const m=gltf.scene;m.traverse(o=>{o.frustumCulled=false});const box=new THREE.Box3().setFromObject(m),size=new THREE.Vector3(),c=new THREE.Vector3();box.getSize(size);box.getCenter(c);
    mmScale=2.1/(size.y||1);m.scale.setScalar(mmScale);m.position.set(-c.x*mmScale,0,-c.z*mmScale);
    const pivot=new THREE.Group();pivot.add(m);m.position.y=-c.y*mmScale;pivot.position.set(0,mmBaseY,3.4);scene.add(pivot);mm=pivot;
  }).catch(e=>{console.error('[tva-scene] Miss Minutes model failed to load',e)});

  let p=0,mode:Mode='detect',mx=0,my=0,last=0,raf=0,amp=0;
  const onMove=(e:PointerEvent)=>{mx=e.clientX/window.innerWidth*2-1;my=-(e.clientY/window.innerHeight*2-1)};
  const resize=()=>{const w=canvas.clientWidth||window.innerWidth,h=canvas.clientHeight||window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  window.addEventListener('pointermove',onMove);window.addEventListener('resize',resize);resize();
  const frame=(now:number)=>{
    const t=now/1000;
    if(t-last>.08){last=t;screens.forEach(s=>paint(s,mode,t))}
    const e=1-Math.pow(1-p,2);
    const sx=mode==='impact'?(Math.random()-.5)*.4:0,sy=mode==='impact'?(Math.random()-.5)*.28:0;
    camera.position.set(mx*.6+sx,.5-e*.5+my*.3+sy,15-e*6.2);camera.lookAt(0,.15,0);
    glow.color.set(mode==='impact'?0xff2a1a:0xff7a2a);glow.intensity=mode==='impact'?120+Math.sin(t*30)*70:160;
    amp+=(opts.getAmp()-amp)*.35;
    if(mm){mm.position.y=mmBaseY+Math.sin(t*1.6)*.09+amp*.05;mm.rotation.y=mx*.35+Math.sin(t*.7)*.08;mm.rotation.z=Math.sin(t*9)*amp*.12;mm.scale.set(1-amp*.04,1+amp*.09,1-amp*.04)}
    renderer.render(scene,camera);raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  return {
    ready,
    setProgress:(v:number)=>{p=v},
    setMode:(m:Mode)=>{mode=m},
    dispose:()=>{cancelAnimationFrame(raf);window.removeEventListener('pointermove',onMove);window.removeEventListener('resize',resize);
      screens.forEach(s=>s.tex.dispose());mats.forEach(m=>m.dispose());bodyGeo.dispose();bezelGeo.dispose();screenGeo.dispose();renderer.dispose()},
  };
}
