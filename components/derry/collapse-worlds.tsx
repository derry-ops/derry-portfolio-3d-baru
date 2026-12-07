'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {useRef} from 'react';
import {Group,MathUtils} from 'three';
import {worlds} from './data';
const poses=[[-2,1.3,.1],[2,1.2,-.15],[-1.8,-1.25,-.2],[1.85,-1.25,.1]];
function Realities(){
  const groups=useRef<(Group|null)[]>([]);const elapsed=useRef(0);
  useFrame((_,dt)=>{elapsed.current+=Math.min(dt,.05);const p=MathUtils.smoothstep(elapsed.current,0,3.1);groups.current.forEach((g,i)=>{if(!g)return;const v=poses[i];g.position.set(v[0]*(1-p),v[1]*(1-p),v[2]*(1-p));g.rotation.y+=dt*.45;g.rotation.x=.3*Math.sin(elapsed.current+i);g.scale.setScalar(1-.70*p);});});
  return <><ambientLight intensity={.9}/><directionalLight position={[-3,4,5]} intensity={3}/>{worlds.map((w,i)=><group key={w.id} ref={g=>{groups.current[i]=g}} position={[poses[i][0],poses[i][1],poses[i][2]]}>
    <mesh><icosahedronGeometry args={[.68,3]}/><meshStandardMaterial color={w.accent} roughness={.48} metalness={.35} flatShading/></mesh>
    <mesh rotation={[Math.PI/2.4,.3,i*.35]}><torusGeometry args={[.94,.012,8,90]}/><meshBasicMaterial color={w.accent} transparent opacity={.8}/></mesh>
    <mesh><icosahedronGeometry args={[.705,1]}/><meshBasicMaterial color="#111827" wireframe transparent opacity={.35}/></mesh>
  </group>)}</>;
}
export default function CollapseWorlds(){return <Canvas camera={{position:[0,0,8],fov:48}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}><Realities/></Canvas>;}
