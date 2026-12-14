'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {useEffect,useMemo,useRef} from 'react';
import {CanvasTexture,Group,MathUtils,SRGBColorSpace} from 'three';
const poses=[[-2.4,1.35,0],[2.4,1.35,0],[-2.4,-1.35,0],[2.4,-1.35,0]];
function Realities(){
 const groups=useRef<(Group|null)[]>([]);const elapsed=useRef(0);
 const texture=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d')!;x.fillStyle='#164d83';x.fillRect(0,0,1024,512);const continents=[[[70,100],[155,65],[235,100],[260,155],[210,200],[185,245],[140,205],[110,160]],[[225,245],[300,255],[325,315],[280,410],[250,450],[235,355]],[[450,110],[530,85],[610,105],[680,75],[810,105],[895,160],[825,210],[740,200],[690,245],[610,190],[550,200],[510,155]],[[480,205],[570,205],[610,270],[565,365],[520,395],[475,310]],[[790,320],[860,300],[925,345],[900,390],[820,385]],[[0,475],[1024,475],[1024,512],[0,512]]];for(const points of continents){x.beginPath();points.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle='#668c53';x.fill();x.strokeStyle='#a2b17a';x.lineWidth=3;x.stroke()}const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t},[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame((_,dt)=>{elapsed.current+=Math.min(dt,.1);const p=MathUtils.smoothstep(elapsed.current,0,3.1);groups.current.forEach((g,i)=>{if(!g)return;const v=poses[i];g.position.set(v[0]*(1-p),v[1]*(1-p),0);g.rotation.y+=dt*(.45+i*.07);g.scale.setScalar(1-MathUtils.smoothstep(elapsed.current,3.1,3.8));})});
 return <><ambientLight intensity={1.3}/><directionalLight position={[-3,4,5]} intensity={2.5}/>{poses.map((v,i)=><group key={i} position={[v[0],v[1],v[2]]} ref={g=>{groups.current[i]=g}}><mesh><sphereGeometry args={[.92,48,32]}/><meshStandardMaterial map={texture} roughness={.78}/></mesh><mesh><sphereGeometry args={[.945,40,28]}/><meshBasicMaterial color="#75c7ff" transparent opacity={.09} depthWrite={false}/></mesh></group>)}</>;
}
export default function CollapseWorlds(){return <Canvas camera={{position:[0,0,9],fov:48}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}><Realities/></Canvas>}
