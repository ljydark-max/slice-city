/* 미스트랄 레인 도색: 장갑판·뼈대·테·틈새 빛을 나누고, 몸통·머리·어깨·팔·다리마다 다른 색을 칠한다
   지도 rush-assets/lv_<로봇>.webp (굽는 법은 work/livery/bake.py): R 장갑판 경계까지의 거리(0.5가 경계), G 보조 장갑, B 그림선
   z 부위 색 [몸통, 머리, 어깨, 아래팔, 허벅지, 정강이, 발]  w 부위마다 무늬를 얼마나 넣을지  b 보조 장갑 색
   t 테  f 뼈대에 곱하는 색  g 아래쪽 빛  g2 위쪽 빛  r 가장자리 빛  k 어깨 무기 색  h 날개깃 색
   p [테 굵기, 틈새 빛 굵기, 장갑 금속감, 장갑 거칠기]  q [무늬, 무늬 세기, 그림 결을 살리는 정도, 틈새 빛 세기]  e 문양 색(없으면 문양 없음)
   무늬: 0 없음, 1 은하, 2 불씨, 3 돌격 줄무늬, 4 흐르는 빛 */
export const LIVERY={
 neon:{z:[0x0c1230,0x0c1230,0x2a0f52,0x0c1230,0x0c1230,0x2a0f52,0x0c1230],b:0x24346e,t:0x2b3a78,f:[.4,.44,.6],g:0x19e8ff,g2:0xff2bd6,r:0x2a5cff,k:0x5a78ff,h:0x3d2fae,kd:.7,p:[.0032,.006,.45,.2],q:[4,1,.25,2.2],w:[1,1,1,1,1,1,1]},
 black:{z:[0x121216,0x121216,0x2b0806,0x121216,0x121216,0x2b0806,0x121216],b:0x2b0806,t:0x3b3432,f:[.4,.38,.4],g:0xff5a14,g2:0xff2a06,r:0xff4a12,k:0x4a3a38,h:0x3a2624,kd:.5,p:[.003,.005,.4,.3],q:[2,1,.3,2.2],w:[1,1,1,1,1,1,1]},
 gold:{z:[0xc97a0c,0xc97a0c,0xc97a0c,0xcfc8ba,0xcfc8ba,0xc97a0c,0xc97a0c],b:0xcfc8ba,t:0xffd27a,f:[.3,.29,.32],g:0xffc64a,g2:0xffe9a8,r:0xffb52a,k:0xf2a422,h:0xffb62e,p:[.0036,.003,.94,.27],q:[0,0,.35,.3],w:[1,1,1,1,1,1,1],e:0x5a1408},
 strike:{z:[0xbfc6cf,0xbfc6cf,0x12357f,0xbfc6cf,0xbfc6cf,0x12357f,0xbfc6cf],b:0x12357f,t:0x3a4456,f:[.5,.53,.6],g:0x4fd2ff,g2:0x4fd2ff,r:0x6fb0ff,k:0xbfc6cf,h:0x3a66cf,p:[.002,.0024,.22,.32],q:[3,1,.4,.25],w:[1,1,1,1,1,1,1],e:0x10203f},
 galaxy:{z:[0x05050f,0x05050f,0x05050f,0x140a33,0x05050f,0x140a33,0x05050f],b:0x140a33,t:0xffcf7a,f:[.27,.27,.38],g:0x8f5bff,g2:0x4fd8ff,r:0x6a4cff,k:0x5b4a9a,h:0x3b2f78,p:[.003,.0023,.08,.14],q:[1,1,.08,1],w:[1,1,1,.35,1,.35,1],e:0xffd98a,kd:.45}};
const ZN={neck:1,Head:1,head_end:1,headfront:1}; for(const s of ['Left','Right']) Object.assign(ZN,{[s+'Shoulder']:2,[s+'Arm']:2,[s+'ForeArm']:3,[s+'Hand']:3,[s+'UpLeg']:4,[s+'Leg']:5,[s+'Foot']:6,[s+'ToeBase']:6});

export function initLivery({THREE,skinMat}){
 const T=()=>({value:null}), C=()=>({value:new THREE.Color()}), F4=()=>({value:new THREE.Vector4()}), F3=()=>({value:new THREE.Vector3()});
 const U={vM:T(),vS:T(),vD:T(),vB:C(),vC:C(),vE:C(),vF:F3(),vG:C(),vH:C(),vP:F4(),vQ:F4(),vX:F4(),vN:F4(),vT:{value:0},vL:{value:.3},vK:{value:0},vZ:{value:Array.from({length:7},()=>new THREE.Color())},vW:{value:[1,1,1,1,1,1,1]}};
 // 장갑판의 평균 밝기(그림 결을 살릴 때 기준)
 const LUM={e:.09,d:.068,a:.68,b:.045,c:.02}, maps={}, mats={}; let cur='';
 const tx=k=>maps[k]??=new Promise(r=>new THREE.TextureLoader().load('rush-assets/lv_'+k+'.webp',t=>{ t.flipY=false; t.colorSpace=THREE.NoColorSpace; t.anisotropy=8; t.wrapS=t.wrapT=THREE.RepeatWrapping; r(t); },undefined,()=>r(null)));
 // 은하 그림: 겹친 구름과 별
 function space(){ if(U.vS.value) return; const N=512,h=new Float32Array(N*N*3),rn=()=>Math.random(),oct=(ch,n,a,ridge)=>{ const g=Array.from({length:n*n},rn); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const u=x/N*n,v=y/N*n,i=u|0,j=v|0,f=u-i,e=v-j,s=f*f*(3-2*f),t=e*e*(3-2*e),q=(a,b)=>g[(b%n)*n+a%n],k=(q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t; h[(y*N+x)*3+ch]+=a*(ridge?1-Math.abs(k*2-1):k); } };
  for(const [c,r] of [[0,1],[1,0],[2,1]]){ oct(c,3,.42,r); oct(c,7,.3,r); oct(c,15,.2,r); oct(c,31,.12,1); oct(c,63,.07,0); }
  const D=new Uint8Array(N*N*4); for(let c=0;c<3;c++){ const H=new Float32Array(2048); let lo=9,hi=-9; for(let i=0;i<N*N;i++){ const v=h[i*3+c]; if(v<lo) lo=v; if(v>hi) hi=v; } const q=v=>Math.min(2047,(v-lo)/(hi-lo)*2048|0); for(let i=0;i<N*N;i++) H[q(h[i*3+c])]++; for(let i=1;i<2048;i++) H[i]+=H[i-1]; for(let i=0;i<N*N;i++) D[i*4+c]=H[q(h[i*3+c])]/(N*N)*255; }
  const st=new Float32Array(N*N); for(let i=0;i<520;i++){ const x=rn()*N|0,y=rn()*N|0,b=Math.pow(rn(),4),r=b>.5?2:1; for(let dy=-r*3;dy<=r*3;dy++) for(let dx=-r*3;dx<=r*3;dx++){ const d=Math.hypot(dx,dy),sp=b>.5?Math.exp(-Math.min(Math.abs(dx),Math.abs(dy))*2.4)*Math.exp(-d*.7)*.7:0; st[((y+dy+N)%N)*N+(x+dx+N)%N]+=(.3+b)*Math.exp(-d*d/(r*.5))+sp; } } for(let i=0;i<N*N;i++) D[i*4+3]=Math.min(255,st[i]*230);
  const t=new THREE.DataTexture(D,N,N); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; U.vS.value=t; }
 // 문양 그림: R 허벅지에 새기는 표식(왼쪽 반 번호, 오른쪽 반 문장), G 별자리 선(타일)
 const marks={}; function mark(id){ if(marks[id]) return marks[id]; const N=1024,cv=document.createElement('canvas'); cv.width=cv.height=N; const x=cv.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,N,N); x.globalCompositeOperation='lighter';
  const R='#f00',poly=(P,fill=R)=>{ x.fillStyle=fill; x.beginPath(); P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1])); x.closePath(); x.fill(); }, cut=P=>{ x.globalCompositeOperation='destination-out'; poly(P,'#000'); x.globalCompositeOperation='lighter'; };
  // 각진 숫자 0과 1: 등사판처럼 가운데를 끊는다
  const zero=(a,b,w,h,t,c)=>{ x.fillStyle=R; x.beginPath(); const o=[[a+c,b],[a+w-c,b],[a+w,b+c],[a+w,b+h-c],[a+w-c,b+h],[a+c,b+h],[a,b+h-c],[a,b+c]],n=[[a+t+c*.3,b+t],[a+t,b+t+c*.3],[a+t,b+h-t-c*.3],[a+t+c*.3,b+h-t],[a+w-t-c*.3,b+h-t],[a+w-t,b+h-t-c*.3],[a+w-t,b+t+c*.3],[a+w-t-c*.3,b+t]]; for(const P of [o,n]){ P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1])); x.closePath(); } x.fill('evenodd'); };
  if(id==='strike'){ zero(50,150,190,560,66,54); poly([[286,232],[372,150],[444,150],[444,710],[374,710],[374,250],[286,300]]); cut([[40,424],[460,396],[460,412],[40,440]]); x.fillStyle=R; for(let i=0;i<3;i++) x.fillRect(50,770+i*40,[394,300,170][i],14);
   // 문장: 위로 치고 오르는 화살촉 셋과 별
   const c=768; for(const [y,s,w] of [[250,1,60],[430,.82,50],[590,.62,42]]) poly([[c,y-150*s],[c+190*s,y+90*s],[c+190*s,y+90*s+w],[c,y-150*s+w*1.5],[c-190*s,y+90*s+w],[c-190*s,y+90*s]]); }
  else if(id==='gold'||id==='galaxy'){ const c=256,y=430,star=(cx,cy,r,q,n=4,ro=0)=>{ const P=[]; for(let i=0;i<n*2;i++){ const a=ro+i*Math.PI/n-Math.PI/2,d=i%2?q:r; P.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d]); } poly(P); }; for(const cx of [c,c+512]){ x.strokeStyle=R; x.lineWidth=16; x.beginPath(); x.arc(cx,y,180,0,7); x.stroke(); x.lineWidth=6; x.beginPath(); x.arc(cx,y,210,0,7); x.stroke(); star(cx,y,300,34); star(cx,y,150,30,4,Math.PI/4); } }
  // 별자리: 점을 뿌리고 가까운 것끼리 잇는다. 가장자리에서도 이어지게 감싼다
  x.fillStyle=x.strokeStyle='#0f0'; const S=[]; let g=7; const rn=()=>(g=(g*16807)%2147483647)/2147483647; for(let t=0;t<4000&&S.length<46;t++){ const p=[rn()*N,rn()*N]; if(S.every(q=>{ const a=Math.abs(p[0]-q[0]),b=Math.abs(p[1]-q[1]); return Math.hypot(Math.min(a,N-a),Math.min(b,N-b))>105; })) S.push(p); }
  const W=(f)=>{ for(const a of [-N,0,N]) for(const b of [-N,0,N]){ x.save(); x.translate(a,b); f(); x.restore(); } }, E=new Set(); S.forEach((p,i)=>{ const L=S.map((q,j)=>{ let a=q[0]-p[0],b=q[1]-p[1]; if(a>N/2) a-=N; if(a<-N/2) a+=N; if(b>N/2) b-=N; if(b<-N/2) b+=N; return [Math.hypot(a,b),j,a,b]; }).filter(q=>q[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,rn()<.45?2:1); for(const [d,j,a,b] of L){ const k=Math.min(i,j)+'_'+Math.max(i,j); if(E.has(k)) continue; E.add(k); const u=22/d; x.lineWidth=5; W(()=>{ x.beginPath(); x.moveTo(p[0]+a*u,p[1]+b*u); x.lineTo(p[0]+a*(1-u),p[1]+b*(1-u)); x.stroke(); }); } const r=rn()<.3?26:13; W(()=>{ x.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4,d=i%2?r*.24:r; x.lineTo(p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d); } x.fill(); }); });
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.NoColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return marks[id]=t; }
 // 꼭짓점마다 부위와 팔다리에서의 위치(0 뿌리, 1 가운데 관절, 2 끝)를 적어 둔다
 function zones(s){ const G=s.geometry; if(G.attributes.aZ) return; const n=G.attributes.position.count,P=G.attributes.position,I=G.attributes.skinIndex,W=G.attributes.skinWeight,B=s.skeleton.bones,A=new Uint8Array(n*4),Y=new Uint8Array(n*4),z=B.map(b=>ZN[b.name]||0),J={},m=new THREE.Matrix4(),bi=s.bindMatrix.clone().invert(); B.forEach((b,i)=>J[b.name]=new THREE.Vector3().setFromMatrixPosition(m.copy(s.skeleton.boneInverses[i]).invert().premultiply(bi)));
  const v=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),w=new Float32Array(7),seg=(q,r)=>{ if(!q||!r) return 0; a.subVectors(r,q); b.subVectors(v,q); return Math.max(0,Math.min(1,a.dot(b)/a.lengthSq())); };
  for(let i=0;i<n;i++){ w.fill(0); for(let c=0;c<4;c++) w[z[I.getComponent(i,c)]]+=W.getComponent(i,c); v.fromBufferAttribute(P,i); const h=v.x>=0?'Left':'Right',arm=w[2]+w[3],leg=w[4]+w[5]+w[6]; let t=0; if(arm>leg&&arm>.2) t=w[3]>w[2]?1+seg(J[h+'ForeArm'],J[h+'Hand']):seg(J[h+'Arm'],J[h+'ForeArm']); else if(leg>.2) t=w[5]+w[6]>w[4]?1+seg(J[h+'Leg'],J[h+'Foot']):seg(J[h+'UpLeg'],J[h+'Leg']);
   A[i*4]=w[2]*255; A[i*4+1]=w[3]*255; A[i*4+2]=w[4]*255; A[i*4+3]=w[5]*255; Y[i*4]=w[6]*255; Y[i*4+1]=w[1]*255; Y[i*4+2]=t*127; }
  { const C=[0,0,0,0,0,0],p=[0,1,2].map(()=>new THREE.Vector3()); G.computeBoundingBox(); const bb=G.boundingBox,H=bb.max.y-bb.min.y,cx=(bb.min.x+bb.max.x)/2; for(let i=0;i+2<n;i+=3){ if(A[i*4+2]<150||A[i*4+6]<150||A[i*4+10]<150) continue; for(let j=0;j<3;j++) p[j].fromBufferAttribute(P,i+j); a.subVectors(p[1],p[0]); b.subVectors(p[2],p[0]); a.cross(b); const L=a.length(); if(!L||a.z/L<.8) continue; const o=p[0].x+p[1].x+p[2].x>cx*3?0:3; C[o]+=L*(p[0].x+p[1].x+p[2].x)/3; C[o+1]+=L*(p[0].y+p[1].y+p[2].y)/3; C[o+2]+=L; } s.userData.tc=[0,3].flatMap(o=>C[o+2]?[(C[o]/C[o+2]-cx)/H,(C[o+1]/C[o+2]-bb.min.y)/H]:[o?-.146:.146,.53]); }
  G.setAttribute('aZ',new THREE.BufferAttribute(A,4,true)); G.setAttribute('aY',new THREE.BufferAttribute(Y,4,true)); }
 const HEAD=`uniform sampler2D vM,vS,vD; uniform vec3 vB,vC,vE,vF,vG,vH,vZ[7]; uniform vec4 vP,vQ,vX,vN; uniform float vT,vL,vK,vW[7]; varying vec3 vO,vJ; varying vec4 vZa,vZb; float lPn,lSe,lTr,lAc; vec3 lEm;
 float lB(float a,float b,float x,float w){ return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }\n`;
 const BODY=`float metalnessFactor=mix(.95,.5,pt);
 { vec3 lk=texture2D(vM,vMapUv).rgb; float sd=(lk.r-.5)*.044, aw=max(fwidth(sd)*.8,.0005), b2=smoothstep(.35,.65,lk.g), ln=lk.b*2.-1.;
  lPn=smoothstep(-aw,aw,sd); lTr=lPn*(1.-smoothstep(vP.x-aw,vP.x+aw,sd)); lSe=(1.-lPn)*(1.-smoothstep(vP.y*.35,vP.y,-sd)); lAc=b2*(1.-lPn);
  { float so=smoothstep(.44,.56,vZb.x)*smoothstep(.25,.55,-normalize(vJ).y); lPn*=1.-so; lTr*=1.-so; lSe*=1.-so; lAc*=1.-so; } // 발바닥은 뼈대로 둔다
  vec4 za=smoothstep(.44,.56,vZa); vec2 zb=smoothstep(.44,.56,vZb.xy); float lt=vZb.z*2.008, tor=1.-max(max(max(za.x,za.y),max(za.z,za.w)),max(zb.x,zb.y));
  float l0=dot(tx,vec3(.3,.59,.11)), dt=clamp(l0/vL,.3,1.7), pw=vW[0]; vec3 np=vec3((vO.x-vX.x)/vX.z,(vO.y-vX.y)/vX.z,(vO.z-vX.w)/vX.z), P=vZ[0], nO=normalize(vJ);
  P=mix(P,vZ[1],zb.y); pw=mix(pw,vW[1],zb.y); P=mix(P,vZ[2],za.x); pw=mix(pw,vW[2],za.x); P=mix(P,vZ[3],za.y); pw=mix(pw,vW[3],za.y); P=mix(P,vZ[4],za.z); pw=mix(pw,vW[4],za.z); P=mix(P,vZ[5],za.w); pw=mix(pw,vW[5],za.w); P=mix(P,vZ[6],zb.x); pw=mix(pw,vW[6],zb.x);
  P=mix(P,vB,b2*lPn); lEm=vec3(0.);
  if(vQ.x>2.5&&vQ.x<3.5){ // 돌격 줄무늬: 가슴을 가로지르는 띠, 팔과 정강이의 마디 띠
   float s=np.x*.62+np.y*.785, w=max(fwidth(s),.0012); vec3 rd=vec3(.42,.012,.018), nv=vec3(.01,.03,.12), wh=vec3(.62,.66,.72);
   P=mix(P,rd,lB(.622,.682,s,w)*tor); P=mix(P,nv,lB(.694,.708,s,w)*tor); float lw=max(fwidth(lt),.006);
   P=mix(P,rd,lB(1.42,1.56,lt,lw)*za.y); P=mix(P,nv,lB(1.6,1.63,lt,lw)*za.y); P=mix(P,wh,lB(.62,.7,lt,lw)*za.x); P=mix(P,wh,lB(1.5,1.62,lt,lw)*za.w); P=mix(P,rd,lB(1.65,1.7,lt,lw)*za.w); }
  if(vK>.5){ // 허벅지 앞면의 번호와 문장
   vec2 c=np.x>0.?vN.xy:vN.zw, u=(np.xy-c)/vec2(.066,.099)+.5; float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); float m=texture2D(vD,vec2((np.x>0.?0.:.5)+clamp(u.x,.01,.99)*.5,clamp(u.y,.01,.99))).r; P=mix(P,vE,m*in_*za.z*smoothstep(.25,.5,nO.z)*(1.-max(0.,-ln)*.5)*.92); }
  P*=mix(1.,dt,vQ.z); P*=1.-.6*max(0.,-ln); P=mix(P,vC,.4*max(0.,ln)); float mt=vP.z, ro=vP.w;
  if(vQ.x>.5&&vQ.x<1.5){ // 은하: 장갑판이 우주로 난 창처럼 보이고, 금박 별자리가 새겨져 있다
   vec3 vn=normalize(vNormal); vec2 u=vViewPosition.xy*vec2(-.062,-.062)+vn.xy*.07+vec2(vT*.004,-vT*.0026); vec4 A=texture2D(vS,u), D=texture2D(vS,u*2.17+vec2(.37-vT*.003,.11)), S1=texture2D(vS,u*1.6+.5), S2=texture2D(vS,u*3.1+vec2(.2,.7));
   float d=smoothstep(.25,.9,A.r*.62+D.g*.38), e=smoothstep(.44,.9,A.b*.66+D.r*.34), f=smoothstep(.56,.97,A.g*.66+D.b*.34);
   vec3 c=vec3(.001,.002,.012)+vec3(.018,.012,.13)*d+vec3(.5,.015,.42)*e*e+vec3(.0,.22,.62)*f*f*.9; c+=vec3(.8,.42,.3)*pow(e*max(d,f),3.); float tw=.6+.4*sin(vT*2.6+u.x*90.+u.y*70.);
   c+=vec3(.85,.92,1.)*(S1.a*1.5*tw+S2.a*.55); lEm+=c*pw*vQ.y*lPn*(1.-lTr);
   vec2 q=abs(nO.z)>abs(nO.x)*.9?np.xy:np.zy; float kl=texture2D(vD,q*2.1+.13).g*lPn*(1.-lTr)*smoothstep(.006,.011,sd)*(1.-za.y)*(1.-za.w)*(1.-b2); P=mix(P,vC,kl); mt=mix(mt,.95,kl); ro=mix(ro,.25,kl); lEm*=1.-kl*.8; lEm+=vC*kl*.16; }
  diffuseColor.rgb=mix(diffuseColor.rgb*vF,mix(P,vC,lTr),lPn);
  roughnessFactor=mix(roughnessFactor,mix(ro,.22,lTr)+.07*(1.-clamp(dt,0.,1.)),lPn); metalnessFactor=mix(metalnessFactor,mix(mt,.96,lTr),lPn);
  vec3 gc=mix(vG,vH,smoothstep(.3,.85,np.y));
  if(vQ.x>1.5&&vQ.x<2.5){ // 불씨: 장갑 틈에서 달아오른 빛이 번지고 가라앉는다
   float n1=texture2D(vS,np.xy*1.6+vec2(0.,-vT*.035)).r, n2=texture2D(vS,np.zy*2.7+vec2(vT*.02,-vT*.06)).g, k=smoothstep(.45,.85,n1*.6+n2*.45); float bd=lPn*(1.-smoothstep(0.,.015,sd)); lEm+=mix(vG,vec3(1.,.55,.14),k)*k*bd*1.25*vQ.y*pw; lSe*=.45+1.1*k; }
  if(vQ.x>3.5){ float y=np.y*2.2+abs(np.x)*.9-vT*.42, k=pow(fract(y),6.); lSe*=.5+1.6*k; }
  lEm+=gc*lSe*vQ.w; diffuseColor.rgb=mix(diffuseColor.rgb,gc*.5,lAc); lEm+=gc*lAc*.35; diffuseColor.rgb*=1.-.7*lSe; gw*=1.-lPn*.9; tx=mix(tx,gc*mx*1.25,.9*gw); }`;
 function mat(k,src){ if(mats[k]) return mats[k]; const q=new THREE.MeshStandardMaterial({map:src.map,bumpMap:src.bumpMap,bumpScale:src.bumpScale,metalness:1,roughness:1,envMap:src.envMap,envMapIntensity:src.envMapIntensity}); q.userData.L=src.userData.L; skinMat(q); const f=q.onBeforeCompile;
  q.onBeforeCompile=s=>{ f(s); Object.assign(s.uniforms,U); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aZ,aY; varying vec3 vO,vJ; varying vec4 vZa,vZb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position; vJ=normal; vZa=aZ; vZb=aY;');
   const a=s.fragmentShader; s.fragmentShader=HEAD+a.replace('float metalnessFactor=mix(.95,.5,pt);',BODY).replace('totalEmissiveRadiance+=tx*gw*1.1*uG;','totalEmissiveRadiance+=tx*gw*1.1*uG+lEm*mix(.55,1.,min(uG,1.));'); if(!/lEm\*mix/.test(s.fragmentShader)||!/float sd=/.test(s.fragmentShader)) console.error('도색 셰이더를 끼울 자리를 찾지 못했다'); };
  q.customProgramCacheKey=()=>'LV'+src.userData.L; return mats[k]=q; }
 let job=0;
 // 몸 b에 로봇 k의 도색 id를 입힌다. 도색이 없으면 원래 재질로 되돌린다
 async function wear(b,k,id){ const n=++job; let s=null; if(b) b.o.traverse(m=>{ if(m.isSkinnedMesh||m.isMesh&&!s) s=m; }); if(!s) return false; s.userData.m0??=s.material; const D=LIVERY[id]; if(!D||!s.isSkinnedMesh){ s.material=s.userData.m0; cur=''; return true; }
  const t=await tx(k); if(n!==job) return false; if(!t){ s.material=s.userData.m0; return false; } space(); zones(s); s.geometry.computeBoundingBox(); const B=s.geometry.boundingBox; U.vX.value.set((B.min.x+B.max.x)/2,B.min.y,B.max.y-B.min.y,(B.min.z+B.max.z)/2);
  U.vM.value=t; D.z.forEach((c,i)=>U.vZ.value[i].set(c)); D.w.forEach((c,i)=>U.vW.value[i]=c); U.vB.value.set(D.b); U.vC.value.set(D.t); U.vF.value.set(...D.f); U.vG.value.set(D.g); U.vH.value.set(D.g2); U.vP.value.set(...D.p); U.vQ.value.set(D.q[0],D.q[1],D.q[2]*(k==='e'?.3:1),D.q[3]); U.vN.value.set(...s.userData.tc); U.vL.value=LUM[k]; U.vE.value.set(D.e||0); U.vK.value=D.e?1:0; U.vD.value=mark(D.e?id:'none'); s.material=mat(k,s.userData.m0); cur=id; return true; }
 return {wear,U,mats,sky(){ space(); return U.vS.value; },step(t){ U.vT.value=t; },get id(){return cur;}};
}
