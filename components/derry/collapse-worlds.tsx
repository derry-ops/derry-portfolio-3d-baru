'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {useRef} from 'react';
import {Group,MathUtils} from 'three';
import {DoomMaskMesh} from './doom-mask';
import {worlds} from './data';
const poses=[[-2.2,1.3,.1],[2.2,1.2,-.15],[-1.95,-1.25,-.2],[2.0,-1.25,.1]];
function Realities(){
  const groups=useRef<(Group|null)[]>([]);const elapsed=useRef(0);
  useFrame((_,dt)=>{elapsed.current+=Math.min(dt,.05);const p=MathUtils.smoothstep(elapsed.current,0,3.1);groups.current.forEach((g,i)=>{if(!g)return;const v=poses[i];g.position.set(v[0]*(1-p),v[1]*(1-p),v[2]*(1-p));g.rotation.y+=dt*.55;g.rotation.x=.16+0.22*Math.sin(elapsed.current+i);g.rotation.z=.03*Math.cos(elapsed.current*1.1+i);g.scale.setScalar(1-.70*p);});});
  return <><ambientLight intensity={1.1}/><directionalLight position={[-3,4,5]} intensity={3.1} color="#eaf6ee"/><pointLight position={[0,2.2,4.5]} intensity={20} distance={11} color="#ffeeac"/><pointLight position={[-2.4,0,2.5]} intensity={12} distance={13} color="#2ed780"/>{worlds.map((w,i)=><group key={w.id} ref={g=>{groups.current[i]=g}} position={[poses[i][0],poses[i][1],poses[i][2]]}>
    <mesh rotation={[Math.PI/2.15,.25,i*.35]}><torusGeometry args={[1.1,.013,8,90]}/><meshBasicMaterial color={w.accent} transparent opacity={.65}/></mesh>
    <DoomMaskMesh targetSize={1.65} accent={w.accent} glowOpacity={0.12}/>
  </group>)}</>;
}
export default function CollapseWorlds(){return <Canvas camera={{position:[0,0,8],fov:48}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}><Realities/></Canvas>;}
