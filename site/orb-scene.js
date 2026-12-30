/* One piece of glass for the whole site. Every place it can sit is an empty box in the page; it glides to whichever box is nearest */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
let t0=0,SV={},turn=0,spin=0,held=null,was=0,last=null,kick=0,box=null,O=null,blank=false,stp=0;const pt=[0,0],par=[0,0];
/* where the glass sits is worked out from the scroll itself, so it never jumps: it only ever slides along one path */
function seat(){const H=innerHeight,Y=scrollY,K=[];for(const e of document.querySelectorAll('[data-orb]')){const q=e.getBoundingClientRect();if(!q.width)continue;const st=e.closest('#steps'),c=q.top+q.height/2;let a,b,y;if(st){const z=st.getBoundingClientRect();a=z.top+Y;b=z.bottom+Y-H;y=q.top-$('sk').getBoundingClientRect().top+q.height/2}else{a=b=clamp(c+Y-H/2,0,Math.max(0,document.documentElement.scrollHeight-H));y=c+Y-a}K.push({e,a,b,p:[q.left+q.width/2,y,q.width/2,1]})
  if(e.id=='g3')K.push({e,a:a-H*.62,b:a-H*.62,p:[q.left+q.width/2,H*1.02,q.width*.42,0]});
  if(st)K.push({e,a:b+H*.95,b:b+H*.95,p:[-q.width*.30,H*.30,q.width*.36,0]})}
 if(!K.length){O=null;box=null;return}K.sort((x,y)=>x.a-y.a);if(view=='home'&&K.length>3&&Y>K[2].a&&Y<K[3].a){O=[...K[2].p];box=K[2].e;return}let i=K.findIndex(k=>Y<k.a);let p;if(i==0){p=K[0].p;box=K[0].e}else if(i<0){p=[...K.at(-1).p];if(view=='home')p[1]-=Y-K.at(-1).b;box=K.at(-1).e}else{const u=K[i-1],v=K[i],t=sm(clamp((Y-u.b)/Math.max(1,v.a-u.b),0,1));p=u.p.map((x,k)=>lerp(x,v.p[k],t));box=t<.5?u.e:v.e}
 if(view!='home'){p=[K[0].p[0],K[0].p[1]+K[0].a-Y,K[0].p[2],1]}O=p}
function step(dt){const H=innerHeight,on=calm?1:sm(clamp(t0/2.6,0,1)),q=box?.id;
 /* the mouse and the scroll both push it round, and it glides to a stop */
 const v=calm?0:clamp((scrollY-was)/H/Math.max(dt,.008),-1.6,1.6);was=scrollY;if(!held){spin=clamp(spin+v*dt*1.0,-1.4,1.4);turn+=spin*dt;spin*=Math.exp(-dt*1.2)}if(!calm)turn+=dt*.13;kick*=Math.exp(-dt*1.3);
 const e=1-Math.exp(-dt*2.4),to=q=='g2'?[-.30-dl*.12,.42,-dl*.62]:q=='mc'?[-.18,.12,0]:[-.52,.40,.1];for(let i=0;i<3;i++)pose[i]+=(to[i]-pose[i])*e;
 const far=clamp((Math.abs(O[1]-H/2)-O[2]-H/2)/(H*.2)+.2,0,1);
 /* which part of the story the sparks are telling */
 const tm=q=='g2'?dl:q=='g3'?3:0,ts=q=='g2'||q=='g3'?1:.7;story+=Math.abs(tm-story)>1.6?tm-story:(tm-story)*(1-Math.exp(-dt*5));spk+=(ts-spk)*e;const rush=Math.max(0,1-Math.abs(story-1.1));
 SV={T,gap:q=='g2'?1:0,m:story,sp:spk*on,x:O[0],y:O[1],r:O[2],tilt:[pose[0]-par[1]*.20+Math.sin(T*.31)*.05+(1-on)*.5,pose[1]+par[0]*.26+Math.cos(T*.27)*.05],turn:turn+(1-on)*1.4,roll:pose[2]+T*.035,key:[-.30+par[0]*.75,.72+par[1]*.35,.62],lit:lerp(.12,1.22,on)*(1+Math.min(1,kick)*.22),fade:(1-far)*Math.min(1,t0*1.6+(calm?1:0))*O[3],head:T*1.15+turn*.4,glow:on*(.85+rush*.75+Math.min(1,kick)*.8)}}
let story=0,spk=.7,pose=[-.52,.40,.1];
/* how it works: four steps on the rim of the glass, turned by scrolling */
let dl=0;function dial(dt){const s=$('steps'),q=s.getBoundingClientRect(),n=4,p=clamp(-q.top/Math.max(1,q.height-innerHeight),0,1)*(n-1);dl+=(p-dl)*(calm?1:1-Math.exp(-dt*10));const i=Math.round(dl);if(i!=stp){stp=i;kick=1}
 const b=$('g2').getBoundingClientRect(),h=$('dl').getBoundingClientRect(),cx=b.left+b.width/2-h.left,cy=b.top+b.height/2-h.top,Rr=b.width/2,L=$('dl').children;for(let k=0;k<n;k++){const e=L[k],d=k-dl;e.classList.toggle('on',k==i);if(small()){e.style.transform='';continue}const a=d*.6,x=cx+Math.cos(a)*(Rr*1.2+30),y=cy+Math.sin(a)*(Rr*1.2+30);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.style.opacity=clamp(1.5-Math.abs(d)*1.9,0,1).toFixed(3)}}
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){pt[0]=e.clientX/innerWidth*2-1;pt[1]=1-e.clientY/innerHeight*2;
  if(!held&&!calm&&O){const x=(e.clientX-O[0])/O[2],y=(O[1]-e.clientY)/O[2],d=Math.hypot(x,y),w=clamp(1.7-d,0,1);if(last&&w){spin=clamp(spin+(x*(y-last[1])-y*(x-last[0]))/Math.max(.25,d)*1.2*w,-1.6,1.6)}last=[x,y]}}
 if(held){const a=ang(e),n=performance.now();let d=a-held.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;turn+=d;spin=lerp(spin,d/Math.max(.008,(n-held.t)/1e3),.3);held.a=a;held.t=n}});
/* take hold of the glass and turn it */
const ang=e=>Math.atan2(O[1]-e.clientY,e.clientX-O[0]);
document.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&O&&e.target.closest('[data-orb]')){held={a:ang(e),t:performance.now()};e.preventDefault()}});for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>held=null);
document.documentElement.addEventListener('pointerleave',()=>{last=null});
