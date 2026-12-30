/* The ring: one flat band, folded as it goes round so that it has a single edge, with a light running along that edge for ever.
   It is a real 3D model. The slow sums (shade, shadow) are done once per corner, not once per pixel, so it stays smooth on small machines */
function Orb(cv){
const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'high-performance'});if(!g)throw Error('no webgl');
const W=.345,HH=.040,RD=.034,NA=220,H='#version 300 es\nprecision highp float;',
COM=`uniform float turn,head,pow_,lit,fade,S;uniform vec2 C,res;uniform mat3 M;uniform vec3 key;const float W=${W};
vec3 at(float a,vec2 q){float t=a*1.5+turn,c=cos(t),s=sin(t);float r=1.+c*q.x-s*q.y;return vec3(r*cos(a),r*sin(a),s*q.x+c*q.y);}
vec4 clip(vec3 v,float push){float w=.42+.075*(5.-v.z);return vec4((C*w+v.xy*S)/res*2.-w,(-v.z*.28-push)*w,w);}
float wire(float f){float u=mod(head-f,12.56637);return .10+exp(-u*.62)+exp(-(12.56637-u)*7.);}`,
VS=H+COM+`layout(location=0)in vec4 a;out vec3 vN,vP;out vec3 k;out vec2 e;
float map(vec3 p){float a=atan(p.y,p.x),t=a*1.5+turn,c=cos(t),s=sin(t);vec2 q=vec2(length(p.xy)-1.,p.z);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);vec2 d=abs(q)-vec2(W-${RD},${(HH-RD).toFixed(4)});return(length(max(d,0.))+min(max(d.x,d.y),0.)-${RD})*.66;}
void main(){vec2 q=a.yz;float th=a.w;vec3 p=at(a.x,q),n,ta=at(a.x+.004,q)-at(a.x-.004,q),ts=at(a.x,q+.004*vec2(-sin(th),cos(th)))-at(a.x,q-.004*vec2(-sin(th),cos(th)));n=normalize(cross(ts,ta));if(dot(n,at(a.x,q+.01*vec2(cos(th),sin(th)))-p)<0.)n=-n;
 float ao=1.;for(int i=1;i<5;i++){float h=float(i)*.085;ao-=max(0.,h-map(p+n*h)*1.35)*(1.25/float(i));}ao=clamp(ao,.12,1.);
 vec3 l=M*key;float sh=1.,s=.05;for(int i=0;i<10;i++){float d=map(p+n*.02+l*s);sh=min(sh,d*4.5/s);s+=clamp(d,.05,.24);if(s>1.9||sh<.02)break;}
 vec3 v=transpose(M)*p;vP=v;vN=transpose(M)*n;k=vec3(ao,clamp(sh,0.,1.),0.);e=vec2(a.x,q.x/W);gl_Position=clip(v,0.);}`,
FS=H+COM+`in vec3 vN,vP;in vec3 k;in vec2 e;out vec4 o;
/* black ice, then deep glacier colour, then white. Every colour on it comes from this one ramp */
vec3 ramp(float x,float g){x=max(0.,x);vec3 k=mix(vec3(6.4,2.15,1.62),vec3(5.0,1.70,2.0),g);vec3 c=pow(vec3(x),k)*mix(vec3(.86,.98,1.12),vec3(.86,1.06,.96),g)+vec3(.0010,.0030,.0040);return c/(1.+c*.14);}
float room(vec3 d){float k=dot(d,key),u=d.y*.5+.5,x=.07+.20*u*u;x+=.66*pow(max(0.,k*.5+.5),4.2);x+=.30*pow(max(0.,dot(d,normalize(vec3(.85,-.35,.35)))),3.);float w=dot(d,normalize(vec3(.35,.25,-.9)));return x+.30*pow(max(0.,w*.5+.5),5.);}
void main(){vec3 n=normalize(vN),rd=normalize(vec3(vP.xy/(.42+.075*(5.-vP.z))*.075,-1.));float ci=max(.12,-dot(rd,n));vec3 rf=reflect(rd,n);float sh=smoothstep(0.,1.,k.y),x=room(rf)*.74+room(n)*.30;x=mix(x*.42,x,mix(.35,1.,sh))*mix(.45,1.,k.x);
 float ed=abs(e.y),fi=wire(e.y>0.?e.x:e.x+6.28319)*pow_;x+=pow(smoothstep(.55,1.,ed),2.)*.20*mix(.4,1.,sh)+pow(1.-ci,4.)*.24;
 float gr=smoothstep(-.75,.75,rf.x*.55-rf.y*.45+n.y*.35);vec3 c=ramp(x,gr)*lit;c+=vec3(.03,.46,.60)*fi*exp(-(1.-min(1.,ed))*4.4)*.95;c+=vec3(.86,1.,.98)*fi*smoothstep(.955,.992,ed)*1.5;
 c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.010;o=vec4(c*fade,fade);}`,
/* the glow: soft round lights strung along the edge, close enough together to read as one */
VG=H+COM+`layout(location=0)in vec3 a;out vec3 q;void main(){float f=a.x,b=f>3.14159?f-6.28319:f;vec3 p=transpose(M)*at(b,vec2(f>3.14159?-W:W,0.));vec4 c=clip(p,0.);c.xy+=a.yz*.235*S*2./res;q=vec3(a.yz,wire(f));gl_Position=c;}`,
FG=H+COM+`in vec3 q;out vec4 o;void main(){float r=1.-min(1.,dot(q.xy,q.xy));o=vec4(vec3(.05,.60,.86)*r*r*r*q.z*pow_*fade*.115,0.);}`;
/* the sparks act out the steps. m 0: dust. 1: trades flow in. 2: the rules spend it, in three colours. 3: it locks into a chain of blocks */
const VK=H+COM+`layout(location=0)in float i;uniform float T,m,sp,ph,gap;out vec4 col;out float sq;
float I=0.,L=0.;float h(float n){return fract(sin(I*12.9898+n*78.233)*43758.5453);}
vec3 on(float a,float x){return transpose(M)*at(a,vec2(x,0.));}
const vec3 ICE=vec3(.62,.93,1.),BUY=vec3(.16,.72,1.),BURN=vec3(1.,.55,.20),PAY=vec3(.20,.95,.62);
void mode(int k,out vec3 p,out vec4 c,out float z){bool fl=k==1||k==2;I=fl?floor(i/11.):i;L=fl?mod(i,11.)/11.:0.;float tl=pow(1.-L,1.6);float a=(h(1.)*2.-1.)*3.14159,x=(h(2.)-.5)*1.7*W;
 if(k==0){float b=a+T*.05*(.5+h(3.)),r=1.22+.55*h(4.);p=transpose(M)*vec3(r*cos(b),r*sin(b),(h(5.)-.5)*.9);c=vec4(ICE,.34*(.5+.5*sin(T*(.6+h(6.))+h(7.)*6.))*step(h(8.),.26));z=.020+.014*h(9.);}
 else if(k==1){float t=fract(h(3.)+T*(.10+.09*h(4.)))-L*.050,t0=t;t=max(t,0.);float e=t*t*(1.6-.6*t);float b=a+.55+h(5.)*.5;vec3 s=vec3(cos(b),sin(b),(h(6.)-.5)*.6)*2.7,q=on(a,x);p=mix(s,q,e)+vec3(-sin(b),cos(b),0.)*sin(t*3.14159)*.55;c=vec4(mix(ICE,vec3(.9,1.,1.),e),smoothstep(0.,.25,t)*(1.-smoothstep(.95,1.,t))*(.45+.55*e));c.a*=tl*step(0.,t0);z=(.034+.020*e)*(.45+.55*tl);}
 else if(k==2){float g=floor(h(10.)*3.),t=fract(h(3.)+T*(.12+.08*h(4.)))-L*.085;float t0=t;t=max(t,0.);vec3 q=on(a,x),d=normalize(q+vec3(.001));float s=sin(t*3.14159);
  if(g<1.){p=q+d*s*.62+vec3(-d.y,d.x,0.)*sin(t*6.28318)*.30;c=vec4(BUY,smoothstep(0.,.12,t)*(1.-smoothstep(.9,1.,t)));}
  else if(g<2.){p=q+vec3(sin(T*1.3+h(5.)*9.)*.06*t,t*1.0,0.);c=vec4(BURN,smoothstep(0.,.08,t)*(1.-t));}
  else{p=q+d*t*1.45+vec3(0.,0.,t*.2);c=vec4(PAY,smoothstep(0.,.1,t)*(1.-smoothstep(.5,1.,t)));}c.a*=tl*step(0.,t0);z=(.058-.016*t)*(.45+.55*tl);}
 else{const float N=60.;float big=step(i,N-.5),b=(big>.5?i:h(1.)*N)/N*6.28319+T*.045,pu=exp(-mod(T*.55-b,6.28319)*1.1);p=transpose(M)*vec3(1.40*cos(b),1.40*sin(b),0.);float k9=h(11.);vec3 cc=k9<.30?BUY:k9<.42?BURN:k9<.60?PAY:ICE;c=big>.5?vec4(cc,.72+.9*pu):vec4(ICE,.10+.25*pu);z=big>.5?.086:.012;}}
void main(){float k=clamp(m,0.,3.),f=min(floor(k),2.),t=smoothstep(.22,.78,k-f),za,zb;vec3 p,q;vec4 c,d;mode(int(f),p,c,za);mode(int(f)+1,q,d,zb);
 float lag=clamp(t*1.5-fract(sin(i*91.17)*43758.5)*.5,0.,1.);lag=lag*lag*(3.-2.*lag);vec3 v=mix(p,q,lag);c=mix(c,d,lag);
 float w=gap<.5?1.:ph>.5?1.-smoothstep(1.35,1.75,-v.y):1.-smoothstep(1.20,1.38,v.x)*(1.-smoothstep(.55,.85,v.y));
 sq=i<60.?smoothstep(2.5,3.,f+t):0.;col=vec4(c.rgb,c.a*w*sp*fade);gl_Position=clip(v,0.);gl_PointSize=max(2.,mix(za,zb,lag)*S*(1.+v.z*.25));}`,
FK=H+`in vec4 col;in float sq;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q),a=pow(max(0.,1.-r),2.2)+smoothstep(.22,.05,r)*.7;vec2 d=abs(q)-.44;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.22,aa=fwidth(e);float b=smoothstep(aa,-aa,e)*(.16+.84*smoothstep(-.26,-.08,e))+exp(-max(e,0.)*9.)*.20*step(0.,e)*(1.-smoothstep(.7,1.,max(abs(q.x),abs(q.y))));o=vec4(col.rgb*col.a*mix(a,b,sq),0.);}`;
const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},pr=(v,f)=>{const P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,v));g.attachShader(P,mk(g.FRAGMENT_SHADER,f));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));const c={};return{P,u:n=>c[n]??=g.getUniformLocation(P,n)}},A=pr(VS,FS),G=pr(VG,FG),K=pr(VK,FK);
/* the outline of the band, cut across: a thin bar with round corners */
const cut=[],x0=W-RD,y0=HH-RD,face=(s)=>{for(let i=0;i<=8;i++)cut.push([(1-2*i/8)*x0*s,HH*s,s>0?Math.PI/2:-Math.PI/2])},arc=(cx,cy,a)=>{for(let i=1;i<3;i++){const t=a+i/3*Math.PI/2;cut.push([cx+Math.cos(t)*RD,cy+Math.sin(t)*RD,t])}};
face(1);arc(-x0,y0,Math.PI/2);cut.push([-W,y0,Math.PI],[-W,-y0,Math.PI]);arc(-x0,-y0,Math.PI);face(-1);arc(x0,-y0,-Math.PI/2);cut.push([W,-y0,0],[W,y0,0]);arc(x0,y0,0);
const NC=cut.length,vb=new Float32Array((NA+1)*NC*4),ib=new Uint16Array(NA*NC*6);let j=0;for(let i=0;i<=NA;i++){const a=-Math.PI+i/NA*2*Math.PI;for(const[x,y,t]of cut){vb[j++]=a;vb[j++]=x;vb[j++]=y;vb[j++]=t}}j=0;for(let i=0;i<NA;i++)for(let k=0;k<NC;k++){const a=i*NC+k,b=i*NC+(k+1)%NC,c=a+NC,d=b+NC;ib.set([a,b,c,b,d,c],j);j+=6}
const mesh=g.createVertexArray();g.bindVertexArray(mesh);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,vb,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ib,g.STATIC_DRAW);
const NG=200,gb=new Float32Array(NG*18);for(let i=0;i<NG;i++){const f=-Math.PI+(i+.5)/NG*4*Math.PI;gb.set([f,-1,-1,f,1,-1,f,1,1,f,-1,-1,f,1,1,f,-1,1],i*18)}const glow=g.createVertexArray();g.bindVertexArray(glow);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,gb,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);
const NK=innerWidth<900?900:1650,dust=g.createVertexArray();g.bindVertexArray(dust);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,Float32Array.from({length:NK},(_,i)=>i),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,1,g.FLOAT,false,0,0);
g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
return{q:1,ready:()=>true,
/* s: x, y, r in page pixels, tilt[2], turn, roll, key light, lit, fade, glow, head */
draw(s){const cw=cv.clientWidth,ch=cv.clientHeight,d=Math.min(2,devicePixelRatio||1,Math.sqrt(3.4e6/(cw*ch)))*this.q,w=Math.round(cw*d),h=Math.round(ch*d);if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(s.fade<=0)return;
 const[a,b]=s.tilt,z=s.roll,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cz=Math.cos(z),sz=Math.sin(z),X=[cz*cb,-sz*ca+cz*sb*sa,sz*sa+cz*sb*ca],Y=[sz*cb,cz*ca+sz*sb*sa,-cz*sa+sz*sb*ca],Z=[-sb,cb*sa,cb*ca],mm=[X[0],Y[0],Z[0],X[1],Y[1],Z[1],X[2],Y[2],Z[2]],l=Math.hypot(...s.key);
 for(const P of s.sp>.01?[G,A,K]:[G,A]){g.useProgram(P.P);g.uniformMatrix3fv(P.u('M'),false,mm);g.uniform3f(P.u('key'),s.key[0]/l,s.key[1]/l,s.key[2]/l);g.uniform2f(P.u('C'),s.x*d,h-s.y*d);g.uniform2f(P.u('res'),w,h);for(const[n,v]of[['S',s.r*d*.71],['turn',s.turn%(4*Math.PI)],['head',s.head%(4*Math.PI)],['pow_',s.glow],['lit',s.lit],['fade',s.fade]])g.uniform1f(P.u(n),v);
  if(P==A){g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);g.bindVertexArray(mesh);g.drawElements(g.TRIANGLES,ib.length,g.UNSIGNED_SHORT,0)}else if(P==K){for(const[n,v]of[['T',s.T],['m',s.m],['sp',s.sp],['ph',cw<901?1:0],['gap',s.gap]])g.uniform1f(P.u(n),v);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.enable(g.DEPTH_TEST);g.depthMask(false);g.bindVertexArray(dust);g.drawArrays(g.POINTS,0,NK);g.depthMask(true)}else{g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.disable(g.DEPTH_TEST);g.bindVertexArray(glow);g.drawArrays(g.TRIANGLES,0,NG*6)}}}}}
