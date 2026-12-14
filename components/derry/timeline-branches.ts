// Black screen with glowing green timeline branches (TVA "sacred timeline" look) that grow as loading progresses.
type B={x:number;y:number;a:number;len:number;max:number;d:number;w:number};

export function startBranches(canvas:HTMLCanvasElement,getProgress:()=>number){
  const ctx=canvas.getContext('2d')!;const dpr=Math.min(window.devicePixelRatio||1,1.5);
  let W=0,H=0,raf=0;
  const resize=()=>{W=canvas.clientWidth||window.innerWidth;H=canvas.clientHeight||window.innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H)};
  resize();window.addEventListener('resize',resize);
  const trunk:{x:number;y:number}[]=[];let hx=0,hy=H/2;const bs:B[]=[];
  const line=(x1:number,y1:number,x2:number,y2:number,w:number,a:number)=>{
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    const passes:[string,number][]=[[`rgba(30,200,100,${.1*a})`,w*5],[`rgba(80,255,150,${.35*a})`,w*2],[`rgba(215,255,230,${.9*a})`,w*.8]];
    for(const [c,lw] of passes){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  };
  const node=(x:number,y:number,r:number)=>{ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(190,255,215,.9)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='rgba(60,255,140,.18)';ctx.beginPath();ctx.arc(x,y,r*4,0,7);ctx.fill()};
  const spawn=(x:number,y:number,d:number,base:number)=>{
    if(bs.length>70)return;
    const dir=Math.random()<.5?-1:1;
    bs.push({x,y,a:base+dir*(.35+Math.random()*.8),len:0,max:(110+Math.random()*190)*(1-d*.22),d,w:Math.max(.6,1.5-d*.3)});
  };
  const frame=()=>{
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(0,0,0,.03)';ctx.fillRect(0,0,W,H);
    const p=getProgress(),tx=p*W;
    while(hx<tx){
      const nx=hx+3,ny=H/2+Math.sin(nx*.008)*H*.05+(Math.random()-.5)*1.2;
      line(hx,hy,nx,ny,1.8,1);hx=nx;hy=ny;trunk.push({x:hx,y:hy});
    }
    if(trunk.length>20&&Math.random()<.2){const t=trunk[(Math.random()*trunk.length)|0];spawn(t.x,t.y,0,0);node(t.x,t.y,2)}
    for(let i=bs.length-1;i>=0;i--){
      const b=bs[i];const nx=b.x+Math.cos(b.a)*4,ny=b.y+Math.sin(b.a)*4;
      line(b.x,b.y,nx,ny,b.w,1-b.len/b.max*.6);b.x=nx;b.y=ny;b.len+=4;b.a+=(Math.random()-.5)*.22;
      if(b.d<3&&Math.random()<.03){spawn(b.x,b.y,b.d+1,b.a);node(b.x,b.y,1.8)}
      if(b.len>=b.max||b.x<-20||b.x>W+20||b.y<-20||b.y>H+20){node(b.x,b.y,2.4);bs.splice(i,1)}
    }
    raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize)};
}
