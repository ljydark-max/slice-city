/* 감염체의 죽음과 원거리 공격
   몸(corps): 골반·두 어깨·두 손·두 발, 점 일곱 개를 이은 인형. 맞은 방향과 무기가 첫 속도를 정하고 나머지는 중력과 바닥이 정한다.
     다 쓰러진 몸은 잠시 남아 있다가 가장자리부터 재로 타들어 간다. 피는 쓰지 않는다
   죽음(ty): g 총탄, x 폭발, z 감전, b 광선, f 불길, k 부딪힘
   원거리: 스피터(z6)가 독액을 뱉고, 투척 브루트(z7)가 차를 집어 던진다. 떨어질 자리는 바닥에 먼저 보인다 */
export function initZomb(G){
  const {THREE,V,R,clamp,col,scene,touch,ZT,P,fxAdd,glow,sparks,chip,ringAt,flashAt,scorch,sn,gate}=G;
  const HY=.95, TAU=Math.PI*2, ST={g:0,x:0,z:1,b:3,f:0,k:0}, CAP=touch?90:200, GR=27;
  const IM=[.45,.7,.7,2.4,2.4,1.3,1.3], ss=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  const D={}, corps=[], uB={value:V(3,2,.6)};
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _p=V(), _s=V(), _c=new THREE.Color();

  /* ---------- 모델에서 팔다리의 방향과 길이를 잰다 ---------- */
  function meas(g,v){ const p=g.attributes.position,S=v.SX+.03,far=[],F=[0,0,0]; for(let i=0;i<p.count;i++){ const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),ed=Math.max(v.SX+.02,v.SX+.04+(v.SY-.04-y)*.25),w=ss(ed-.06,ed+.06,x)*(1-ss(v.SY+.04,v.SY+v.TOP,y)); if(w>.7) far.push([Math.hypot(x-S,y-v.SY,z),x-S,y-v.SY,z]); else if(y<.18){ F[0]+=x; F[1]+=z; F[2]++; } }
    far.sort((a,b)=>b[0]-a[0]); const n=Math.max(1,far.length*.1|0),A=V(); for(let i=0;i<n;i++) A.add(V(far[i][1],far[i][2],far[i][3])); const AL=far.length?far[n>>1][0]*.94:.6; if(!far.length) A.set(.6,-.8,0); A.normalize();
    const f=F[2]?V(F[0]/F[2]-.1,.06-HY,F[1]/F[2]):V(.1,-.9,0),LL=f.length(); return {S,A,AL,L:f.normalize(),LL}; }
  const f3=a=>`vec3(${a.x.toFixed(4)},${a.y.toFixed(4)},${a.z.toFixed(4)})`;
  // 관절: 마디 가운데를 굽히고, 굽힌 팔다리의 곧은선을 원하는 쪽으로 돌린다
  const VS=(v,M)=>`attribute vec4 aP,aA,aB,aC,aD; varying vec3 vQ; varying vec4 vF; varying vec2 vWX;
void limb(inout vec3 p,inout vec3 n,vec3 S,vec3 b,float zs,float len,vec4 Q,float w){ if(w<=0.) return; vec3 q=p-S,m=n,k=normalize(cross(b,vec3(0.,0.,zs))); float f=2.*Q.w*smoothstep(len*.5-.08,len*.5+.08,dot(q,b)),c=cos(f),s=sin(f);
 vec3 E=b*len*.5,r=q-E; q=E+r*c+cross(k,r)*s+k*dot(k,r)*(1.-c); m=m*c+cross(k,m)*s+k*dot(k,m)*(1.-c);
 vec3 a=b*cos(Q.w)+cross(k,b)*sin(Q.w),d=normalize(mix(a,Q.xyz,w)),x=cross(a,d); float cc=dot(a,d),g=1./(1.03+cc); p=S+q*cc+cross(x,q)+x*dot(x,q)*g; n=m*cc+cross(x,m)+x*dot(x,m)*g; }
void nod(inout vec3 p,inout vec3 n,float y,float a){ float s=sin(a),k=cos(a); p.y-=y; p.yz=vec2(p.y*k-p.z*s,p.z*k+p.y*s); p.y+=y; n.yz=vec2(n.y*k-n.z*s,n.z*k+n.y*s); }
void dPose(inout vec3 p,inout vec3 n){ float sd=p.x>0.?1.:-1.,ax=abs(p.x),y0=p.y,ed=max(${(v.SX+.02).toFixed(3)},${(v.SX+.04).toFixed(3)}+(${(v.SY-.04).toFixed(3)}-y0)*.25);
 float wa=smoothstep(ed-.06,ed+.06,ax)*(1.-smoothstep(${(v.SY+.04).toFixed(3)},${(v.SY+v.TOP).toFixed(3)},y0)),wl=(1.-wa)*(1.-smoothstep(.79,1.01,y0)); vec3 X=vec3(sd,1.,1.);
 limb(p,n,${f3(V(M.S,v.SY,0))}*X,${f3(M.A)}*X,1.,${M.AL.toFixed(3)},sd>0.?aA:aB,wa); limb(p,n,vec3(.1,${HY},0.)*X,${f3(M.L)}*X,-1.,${M.LL.toFixed(3)},sd>0.?aC:aD,wl);
 nod(p,n,${v.SY.toFixed(3)},aP.x*smoothstep(${(v.SY).toFixed(3)},${(v.SY+.16).toFixed(3)},y0)*(1.-wa)); nod(p,n,${HY},aP.x*.42*max(wa,smoothstep(${(HY-.05).toFixed(3)},${(HY+.3).toFixed(3)},y0))); }
`;
  const FS=`uniform float kT; uniform vec3 mR,eB; varying vec3 vQ; varying vec4 vF; varying vec2 vWX; float zE;
float zh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float zn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(zh(i),zh(i+vec3(1,0,0)),f.x),mix(zh(i+vec3(0,1,0)),zh(i+vec3(1,1,0)),f.x),f.y),mix(mix(zh(i+vec3(0,0,1)),zh(i+vec3(1,0,1)),f.x),mix(zh(i+vec3(0,1,1)),zh(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
  function mat(o,k){ const M=new THREE.MeshStandardMaterial({map:o.map,normalMap:o.normalMap,roughnessMap:o.roughnessMap,metalnessMap:o.roughnessMap,roughness:1,metalness:1,envMap:o.envMap,envMapIntensity:.8}); M.normalScale.set(1.2,1.2); const v=ZT[k].v,Q=D[k].M;
    M.onBeforeCompile=q=>{ Object.assign(q.uniforms,{kT:G.KU.kT,mR:G.MU.mR,lampU:G.LAMPU,eB:uB});
      q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+VS(v,Q)).replace('#include <project_vertex>','#include <project_vertex>\n vWX=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vec3 zP=position; vQ=position; vF=aP; dPose(zP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=zP;');
      q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+FS+G.LAMPG)
        .replace('#include <map_fragment>','#include <map_fragment>\n float ty=floor(vF.w*.5),ch=vF.w-2.*ty; zE=1.; if(vF.z>0.){ zE=zn(vQ*7.)*.6+zn(vQ*19.)*.4+(ty>2.5?abs(vQ.y-1.15)*.34:0.)-vF.z*(ty>2.5?1.42:1.02)+.02; if(zE<0.) discard; ch=max(ch,1.-smoothstep(.03,.24,zE)); } diffuseColor.rgb*=mix(vec3(1.),vec3(.1,.09,.085),ch);')
        .replace('#include <emissivemap_fragment>','{ vec3 eC=ty<.5?vec3(3.3,1.05,.2):ty<1.5?vec3(.5,1.5,3.4):ty<2.5?vec3(1.1,2.9,.35):eB; totalEmissiveRadiance+=vec3(.42,1.75,.2)*texture2D(roughnessMap,vMapUv).r*.16*(1.-ch); if(vF.z>0.) totalEmissiveRadiance+=eC*(1.-smoothstep(.0,ty>2.5?.17:.075,zE))*(ty>2.5?1.5:1.25); float fr=1.-abs(dot(normal,normalize(vViewPosition))),fl=max(0.,vF.y); if(ty>.5&&ty<1.5) totalEmissiveRadiance+=eC*fl*(.05+1.25*fr*fr*fr+1.9*(1.-smoothstep(0.,.05,abs(zn(vQ*5.5+vec3(0.,kT*7.,vF.x*3.))-.5)))); else totalEmissiveRadiance+=(ty<.5?vec3(.5,.36,.2)+diffuseColor.rgb*vec3(1.3,1.05,.7):eC*.3)*fl*(.22+.9*fr);\n if(ty<.5&&ch>.4){ float e=abs(zn(vQ*8.)-.5); totalEmissiveRadiance+=vec3(3.2,.78,.1)*(1.-smoothstep(.012,.075,e))*smoothstep(.35,.62,zn(vQ*3.3+vec3(0.,-kT*.5,0.)))*(ch-.4)*2.2*(1.-vF.z); } }')
        .replace('#include <opaque_fragment>','{ float r=pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))),3.); outgoingLight+=mR*r*.1*(1.-ch); vec4 lm=lampL(vWX); outgoingLight=outgoingLight*mix(1.,lm.a,.8)+diffuseColor.rgb*lm.rgb*.3*(.35+.65*max(0.,dot(normalize(vNormal),vec3(0.,.35,.94)))); }\n#include <opaque_fragment>'); };
    M.customProgramCacheKey=()=>'zd3'+k; return M; }
  // 살아 있는 모델과 같은 모양을 나눠 쓰고, 관절 값만 따로 갖는다
  function dress(k,hi,lo,o){ D[k]={M:meas(lo.geometry,ZT[k].v),u:0}; const M=mat(o,k),mk=(src,n)=>{ const g=new THREE.BufferGeometry(); for(const q of ['position','normal','uv']) g.setAttribute(q,src.geometry.attributes[q]); g.setIndex(src.geometry.index); for(const q of ['aP','aA','aB','aC','aD']) g.setAttribute(q,new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage)); const I=new THREE.InstancedMesh(g,M,n); I.frustumCulled=false; I.count=0; I.cap=n; I.setColorAt(0,_c.set(0xffffff)); scene.add(I); return I; }; const big=ZT[k].big; D[k].hi=mk(hi,big?12:touch?14:34); D[k].lo=mk(lo,big?12:CAP); }
  const DK=k=>D[ZT[k].of||k];

  /* ---------- 쓰러지는 몸 ---------- */
  const X_=V(),Y_=V(),Z_=V(),_d=V(),_e=V();
  function fell(m,ty='g',d=null,E=1){ const K=DK(m.k); if(!K) return; const Z=ZT[m.k],v=Z.v,M=K.M,s=m.s,big=!!m.big;
    if(corps.length>=CAP){ let j=-1; for(let i=0;i<corps.length;i++) if(corps[i].ds>.35||corps[i].t>1.4){ j=i; break; } if(j<0) return null; corps.splice(j,1); } if(corps.length>CAP*.7){ const c=corps.find(c=>!c.go&&c.t>.9); if(c) c.go=.5; }
    const yw=clamp((P.x-m.x)/Math.max(8,P.z-m.z),-.7,.7),cy=Math.cos(yw),sy=Math.sin(yw),q=new Float32Array(21),w=new Float32Array(21),y0=m.y||0,rn=m.rn??Math.random();
    const put=(i,x,y,z)=>{ q[i*3]=m.x+(x*cy+z*sy)*s; q[i*3+1]=y0+Math.max(.03,y)*s; q[i*3+2]=m.z+(z*cy-x*sy)*s; }, ln=v.LN,ar=v.AR,st=Math.sin(m.ph||0)*v.SW*.6;
    put(0,0,HY-.03,0); const sh=(v.SY-HY); for(const [i,g] of [[1,1],[2,-1]]) put(i,g*M.S,HY+sh*Math.cos(ln),sh*Math.sin(ln)); { const ay=M.A.y*Math.cos(ar)+M.A.z*Math.sin(ar),az=M.A.z*Math.cos(ar)-M.A.y*Math.sin(ar); for(const [i,g] of [[3,1],[4,-1]]) put(i,g*(M.S+M.A.x*M.AL),HY+sh*Math.cos(ln)+ay*M.AL,sh*Math.sin(ln)+az*M.AL); } put(5,.12,.05,st*M.LL); put(6,-.12,.05,-st*M.LL);
    const c={k:m.k,K,M,s,q,w,t:0,ty,big,ti:!!m.titan,ds:0,go:0,fl:ty==='g'?.6:ty==='z'?1:.55,ch:0,hd:0,hv:(rn-.5)*1.1,tn:m.tn,hold:0,sl:0,dn:.34,el:.3,wt:0,rn,x0:m.x,z0:m.z,hx:0,hz:-1,br:0,rt:Z.rt||.12,sk:0};
    // 맞은 방향: 없으면 로봇에게서 멀어지는 쪽
    let dx=d?d.x:ty==='x'?R(-1,1):m.x-P.x,dz=d?d.z:ty==='x'?R(-1.2,.35):m.z-P.z-4; { const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; } c.hx=dx; c.hz=dz; const add=(i,x,y,z)=>{ w[i*3]+=x; w[i*3+1]+=y; w[i*3+2]+=z; },all=(x,y,z)=>{ for(let i=0;i<7;i++) add(i,x,y,z); };
    const go=m.atk||m.fz&&m.z>=m.fz?0:Math.min(11,m.sp||0)*.75; all(0,0,go); const u=R(); c.dn=u<.42?.34:u<.8?.62:.9;
    if(ty==='g'){ const F=(big?3.4:R(5.2,9.5))*E,tw=R(-.75,.75); if(m.k==='z2'&&u<.45){ // 달리던 놈은 다리가 걷어차여 앞으로 고꾸라진다
        add(5,dx*F*.9,3,dz*F*1.3); add(6,dx*F*.9,3,dz*F*1.3); add(1,0,1,2); add(2,0,1,2); c.dn=.6; }
      else { for(const [i,g] of [[1,1],[2,-1]]) add(i,dx*F*(1+g*tw),R(.5,3.2),dz*F*(1+g*tw)); add(0,dx*F*.42,R(0,1.6),dz*F*.42); for(const i of [3,4]) add(i,dx*F*.6+R(-4,4),R(2,8),dz*F*.35+R(0,4)); for(const i of [5,6]){ w[i*3]*=.1; w[i*3+2]*=.1; } c.hold=big?.42:R(.05,.13); c.pin=1; } }
    else if(ty==='x'||ty==='k'){ const F=(big?5:ty==='k'?R(8,13):R(8,17))*E,U=(big?4.5:ty==='k'?R(3,8):R(8,17))*Math.sqrt(E),f=R(4,11)*(R()<.5?-1:1)*(big?.3:1),n=big?1:5.5; for(let i=0;i<7;i++) add(i,dx*F+R(-n,n),U+R(-n,n)*.7,dz*F+R(-n,n)); for(const i of [1,2,3,4]) add(i,dx*f,-Math.abs(f)*.25,dz*f); for(const i of [5,6]) add(i,-dx*f,Math.abs(f)*.45,-dz*f); c.dn=.45; c.hold=big?.3:0; c.pin=big; }
    else if(ty==='z'){ c.hold=big?.7:R(.24,.44); c.pin=2; c.dn=R(.25,.4); for(let i=0;i<7;i++){ w[i*3]*=.12; w[i*3+2]*=.12; } }
    else if(ty==='b'){ c.go=.62; c.g=.3; for(const i of [1,2,3,4]) add(i,dx*R(3,6),R(1,4),dz*R(3,6)); add(0,dx*2,1.4,dz*2); c.hold=.06; c.pin=1; uB.value.copy(G.beam()); }
    else if(ty==='f'){ c.hold=big?.8:R(.18,.5); c.pin=3; c.dn=R(.3,.5); c.bn=1; for(const i of [1,2]) add(i,dx*2,0,dz*2); }
    if(c.ti) c.hold=1.5,c.pin=1; c.L=c.ty==='b'?.62:c.big?1.7:1; c.at=c.ty==='b'?.05:c.ty==='f'?R(1.3,1.9):c.big?R(3.6,4.8):R(2.2,5)*(1-.45*corps.length/CAP); corps.push(c); return c; }
  // 두 점 사이를 [a,b] 안에 둔다
  function tie(q,i,j,a,b){ i*=3; j*=3; const x=q[j]-q[i],y=q[j+1]-q[i+1],z=q[j+2]-q[i+2],l=Math.sqrt(x*x+y*y+z*z)||1e-5,t=l<a?a:l>b?b:0; if(!t) return; const A=IM[i/3],B=IM[j/3],k=(l-t)/l/(A+B); q[i]+=x*k*A; q[i+1]+=y*k*A; q[i+2]+=z*k*A; q[j]-=x*k*B; q[j+1]-=y*k*B; q[j+2]-=z*k*B; }
  const o_=new Float32Array(21);
  let itN=4; function sim(c,h){ const {q,w,s,M}=c,v=ZT[c.k].v,sd=Math.hypot(M.S,v.SY-HY)*s,ss_=2*M.S*s,A=M.AL*s,L=M.LL*s,st=c.t<c.hold,wall=G.wall(c); o_.set(q);
    for(let i=0;i<7;i++){ const j=i*3; w[j+1]-=GR*(c.g||1)*h; q[j]+=w[j]*h; q[j+1]+=w[j+1]*h; q[j+2]+=w[j+2]*h; }
    // 버티는 동안: 발은 땅에 붙고 골반은 천천히 내려앉는다
    if(st&&c.pin){ for(const i of [5,6]){ q[i*3]=o_[i*3]; q[i*3+1]=Math.min(o_[i*3+1],.06*s+(o_[i*3+1]-.06*s)*.8); q[i*3+2]=o_[i*3+2]; } const f=c.t/c.hold,H=(HY-(c.pin===1?.1:c.big?.34:.16)*f)*s; if(q[1]<H){ q[1]=H; } if(c.pin>1){ const top=(v.SY-(c.big?.3:.12)*f)*s; for(const i of [1,2]) if(q[i*3+1]<top) q[i*3+1]=top; }
      if(c.pin===2) for(let i=1;i<5;i++) for(let e=0;e<3;e++) q[i*3+e]+=R(-1,1)*.05*s*(i>2?1.7:.6); if(c.pin===3) for(const i of [3,4]){ q[i*3+1]+=Math.sin(c.t*31+i*2)*.09*s; q[i*3]+=Math.sin(c.t*23+i)*.06*s; } }
    for(let n=0;n<itN;n++){ tie(q,0,1,sd,sd); tie(q,0,2,sd,sd); tie(q,1,2,ss_,ss_); tie(q,1,3,A*c.el,A); tie(q,2,4,A*c.el,A); tie(q,0,5,L*c.dn,L*1.02); tie(q,0,6,L*c.dn,L*1.02); tie(q,5,6,.17*s,9e9); tie(q,1,5,.8*s,9e9); tie(q,2,6,.8*s,9e9); tie(q,3,0,.26*s,9e9); tie(q,4,0,.26*s,9e9); tie(q,3,2,.3*s,9e9); tie(q,4,1,.3*s,9e9);
      for(let i=0;i<7;i++){ const r=(i?i<3?c.rt*.92:i<5?.045:.06:c.rt)*s; if(q[i*3+1]<r) q[i*3+1]=r; if(wall&&q[i*3+2]>wall-r&&q[i*3+1]<2.7) q[i*3+2]=wall-r; } }
    let e=0,hit=0; const ih=1/h; for(let i=0;i<7;i++){ const j=i*3,r=(i?i<3?c.rt*.92:i<5?.045:.06:c.rt)*s,vy0=w[j+1]; let a=(q[j]-o_[j])*ih,b=(q[j+1]-o_[j+1])*ih,d=(q[j+2]-o_[j+2])*ih; const l=Math.hypot(a,b,d); if(l>46){ const k=46/l; a*=k; b*=k; d*=k; } if(q[j+1]<=r+.012*s){ const f=Math.exp(-(i<3?7.5:9)*h); a*=f; d*=f; if(vy0<-5){ b=-vy0*(i<3?.2:.12); if(i<3&&!c.big) hit=Math.max(hit,-vy0); else if(i<3) hit=Math.max(hit,-vy0*1.4); } } const f=Math.exp(-.5*h); w[j]=a*f; w[j+1]=b*f; w[j+2]=d*f; e+=a*a+b*b+d*d; }
    if(hit>7&&c.br<(c.big?2:1)) land(c,hit); c.sl=e<1.1*s&&!st?c.sl+h:0; }
  function land(c,v){ c.br++; const x=c.q[0],z=c.q[2],s=c.s; if(!G.near(z)) return; if(c.big){ const t=c.ti; ringAt(V(x,.2,z),t?22:8,t?.8:.45,t?0xbfd8a0:0x9a9284); G.shake(t?1.7:.55); sn('quake',t?.8:.26,t?.7:1.3); for(let i=0;i<(t?26:11);i++){ const a=i/(t?26:11)*TAU+R(.3); fxAdd(2,V(x+Math.cos(a)*s*.4,.5,z+Math.sin(a)*s*.4),R(.5,.8)*s*(t?.55:.6),0x8f867a,V(Math.cos(a)*R(5,11)*(t?1.7:1),R(.6,3),Math.sin(a)*R(5,11)*(t?1.7:1)),R(.7,1.2),{al:.55,g0:.4}); } if(t) blow(V(x,0,z),15,13,1); }
    else if(gate('zl',.05)||R()<.3) fxAdd(2,V(x,.35,z),.62*s,0x857d72,V(R(-2,2),R(.6,1.8),R(-2,2)),R(.4,.65),{al:.34,g0:.4}); }
  // 폭발이 이미 쓰러진 몸도 다시 띄운다
  function blow(p,r,E,U=0){ for(const c of corps){ if(c.ds>.5||c.big&&!U&&r<9) continue; const x=c.q[0]-p.x,z=c.q[2]-p.z,d=Math.hypot(x,z); if(d>r) continue; const k=(1.15-d/r)*(c.big?.3:1)*E,l=d||1; for(let i=0;i<7;i++){ c.w[i*3]+=x/l*k*R(.6,1)+R(-2,2); c.w[i*3+1]+=k*R(.45,.95); c.w[i*3+2]+=z/l*k*R(.6,1)+R(-2,2); } c.sl=0; c.br=0; c.hold=0; } }

  const I_=[]; function begin(){ for(const k in D){ D[k].hi.count=D[k].lo.count=0; } nB=0; }
  function step(dt){ itN=corps.length>70?3:4; for(let n=corps.length-1;n>=0;n--){ const c=corps[n],{q,w,s,M,K}=c; c.t+=dt; const v=ZT[c.k].v;
      if(dt>0&&c.sl<.35){ const m=Math.min(3,Math.ceil(dt/.0185)); for(let i=0;i<m;i++) sim(c,dt/m); }
      // 감전된 몸은 쓰러진 뒤에도 몇 번 움찔한다
      if(c.ty==='z'&&dt>0){ if(c.t<c.hold) c.fl=R(.25,1.3); else { c.fl=Math.max(0,c.fl-dt*5); if(c.t<1.9&&R()<dt*3.4){ c.fl=1.1; c.sl=0; for(const i of [3,4,5,6]) if(R()<.6){ w[i*3]+=R(-5,5); w[i*3+1]+=R(2,6); w[i*3+2]+=R(-5,5); } } } } else c.fl=Math.max(0,c.fl-dt*(c.ty==='g'?7:4));
      if(c.bn){ c.ch=Math.min(1,c.ch+dt*1.5); if(c.t<1.9&&R()<dt*(c.big?34:17)*(corps.length>40?.35:1)){ const j=R(7)|0,k=j?1:.6; fxAdd(0,V(q[0]+(q[j*3]-q[0])*k+R(-.1,.1)*s,q[1]+(q[j*3+1]-q[1])*k+R(.02,.2)*s,q[2]+(q[j*3+2]-q[2])*k+R(-.1,.1)*s),R(.24,.42)*s,0xffffff,V(R(-.4,.4),R(1.6,3.2),0),R(.22,.42),{g0:.5}); } } else if(c.ty==='x') c.ch=Math.min(.38,c.ch+dt*.8); else if(c.ty==='z') c.ch=Math.min(.4,c.ch+dt*.5);
      if(c.ti&&c.t<c.hold+.4&&dt>0){ if(R()<dt*15){ const a=V(q[0]+R(-1.6,1.6),q[1]+R(-3,6),q[2]+2.4); fxAdd(3,a,R(3,6),col(0xb8ff6a).multiplyScalar(1.4),V(),.1); fxAdd(1,a,R(2,3.4),col(0x8dff3a).multiplyScalar(.8),V(R(-5,5),R(2,9),R(2,8)),R(.4,.7),{g0:.4}); sparks(a,6,[0xd8ffb0,0x9dff4a],20); flashAt(a,60,col(0x9dff4a)); } }
      // 재가 되어 사라진다
      if(!c.go&&c.t>c.at) c.go=c.L; if(c.go){ const p0=c.ds; c.ds+=dt/c.go; if(p0<.12&&c.ds>=.12&&G.near(q[2])) ash(c); if(c.ds>=1||q[2]>P.z+20){ corps.splice(n,1); continue; } } else if(q[2]>P.z+20){ corps.splice(n,1); continue; }
      const nr=P.z-q[2],I=c.big?nr<95?K.hi:K.lo:G.dfd()||nr>34?K.lo:K.hi,i=I.count; if(i>=I.cap) continue;
      X_.set(q[3]-q[6],q[4]-q[7],q[5]-q[8]).normalize(); Y_.set((q[3]+q[6])/2-q[0],(q[4]+q[7])/2-q[1],(q[5]+q[8])/2-q[2]); Z_.crossVectors(X_,Y_).normalize(); Y_.crossVectors(Z_,X_);
      _m.makeBasis(X_,Y_,Z_); _m.scale(_s.set(s,s,s)); _m.setPosition(q[0]-Y_.x*HY*s,q[1]-Y_.y*HY*s,q[2]-Y_.z*HY*s); I.setMatrixAt(i,_m); const t=c.tn||[1,1,1],b=.86; I.setColorAt(i,_c.setRGB(t[0]*b,t[1]*b,t[2]*b));
      // 윗몸이 젖혀지는 빠르기만큼 고개가 늦게 따라온다
      if(dt>0){ const r=((w[3]+w[6]-w[9]*0)/2-w[0])*Z_.x+((w[4]+w[7])/2-w[1])*Z_.y+((w[5]+w[8])/2-w[2])*Z_.z; c.hd+=(clamp(-r*.05,-.75,.75)+c.hv*.55-c.hd)*Math.min(1,dt*8); }
      const A=I.geometry.attributes; A.aP.setXYZW(i,c.hd,c.fl,c.ds,2*ST[c.ty]+Math.min(.98,c.ch));
      const S=(at,a,b,ox,oy,len)=>{ _d.set(q[b*3],q[b*3+1],q[b*3+2]); if(a) _d.x-=q[a*3],_d.y-=q[a*3+1],_d.z-=q[a*3+2]; else _d.x-=q[0]+X_.x*ox*s,_d.y-=q[1]+X_.y*ox*s,_d.z-=q[2]+X_.z*ox*s; const l=_d.length()||1e-4; let x=_d.dot(X_)/l,y=_d.dot(Y_)/l,z=_d.dot(Z_)/l; if(a&&y>.25){ y=.25+(y-.25)*.38; const n=Math.hypot(x,y,z)||1; x/=n; y/=n; z/=n; } at.setXYZW(i,x,y,z,Math.acos(clamp(l/(len*s),.12,1))); };
      S(A.aA,1,3,0,0,M.AL); S(A.aB,2,4,0,0,M.AL); S(A.aC,0,5,.1,0,M.LL); S(A.aD,0,6,-.1,0,M.LL); I.count++;
      if(c.ds<.6) shade(q[0],Math.max(0,q[1]-.3*s),q[2],s*.95,.85*(1-c.ds)); }
    acStep(dt); mkStep(dt);
    for(const k in D) for(const I of [D[k].hi,D[k].lo]) if(I.count){ I.instanceMatrix.needsUpdate=true; I.instanceColor.needsUpdate=true; for(const q of ['aP','aA','aB','aC','aD']) I.geometry.attributes[q].needsUpdate=true; }
    bM.count=nB; if(nB) bM.instanceMatrix.needsUpdate=true; }
  function ash(c){ const q=c.q,s=c.s,b=c.ty==='b',n=c.big?6:b?2:1; for(let i=0;i<n;i++){ const p=V(q[0]+R(-.3,.3)*s,q[1]+R(0,.4)*s,q[2]+R(-.3,.3)*s); fxAdd(2,p,R(.4,.6)*s,b?0x6a665f:0x4a4643,V(R(-1,1),R(1.6,3.4),R(-1,.5)),R(.6,1),{al:.42,g0:.4}); } sparks(V(q[0],q[1]+.3*s,q[2]),c.big?16:b?7:3,b?[0xfff0c0,0xffd27a]:c.ty==='z'?[0x9fd8ff,0xffffff]:[0xffa04a,0xff6a1a],c.big?11:b?9:5,V(0,.9,-.2)); }

  /* ---------- 발밑 그늘 ---------- */
  let nB=0; const bM=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31); g.addColorStop(0,'rgba(0,0,0,.95)'); g.addColorStop(.45,'rgba(0,0,0,.6)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c),M=new THREE.MeshBasicMaterial({map:t,color:0,transparent:true,depthWrite:false,opacity:.62,polygonOffset:true,polygonOffsetFactor:-2}); const I=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),M,touch?300:520); I.frustumCulled=false; I.count=0; I.renderOrder=1; scene.add(I); return I; })();
  function shade(x,y,z,s,k=1){ if(nB>=bM.instanceMatrix.count||y>5) return; const r=s*(1.25-y*.12)*(.55+.45*k); _m.makeScale(r,1,r*.86); _m.setPosition(x,.07,z); bM.setMatrixAt(nB++,_m); }

  /* ---------- 바닥 표시: 0 독액 경고, 1 독 웅덩이, 2 투척 경고 ---------- */
  const MK=[],MN=16,mkM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{t:{value:0}},vertexShader:'attribute vec4 aK; varying vec4 k; varying vec2 q; void main(){ q=position.xz; k=aK; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader:`uniform float t; varying vec4 k; varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(q),an=atan(q.y,q.x),a=0.; vec3 c; if(r>1.) discard;
 if(k.y>.5&&k.y<1.5){ float w=n(q*2.6+k.w)*.5+n(q*7.+k.w)*.22+r*.85; a=1.-smoothstep(.72,.9,w); float e=smoothstep(.55,.8,w)*a,b=smoothstep(.72,.78,n(q*9.+vec2(k.w,-t*1.3)))*step(w,.7); c=mix(vec3(.1,.3,.03),vec3(1.5,2.7,.28),clamp(e*.85+b,0.,1.)); a*=(.62+.3*e+.4*b)*k.z; }
 else { float s=step(1.5,k.y); a=smoothstep(.88,.93,r)*(1.-smoothstep(.975,1.,r))*1.15+smoothstep(.78,.8,r)*(1.-smoothstep(.815,.835,r))*step(.4,fract(an*1.273+t*.5))*.8; float f=1.-smoothstep(k.x-.05,k.x,r); a+=f*(.22+.3*r); a+=(1.-smoothstep(.03,.06,min(abs(q.x),abs(q.y))))*step(.6,r)*step(r,.78)*.8*s; c=mix(vec3(2.1,.24,.05),s>.5?vec3(2.6,.5,.1):vec3(1.25,1.9,.12),f*.75); c=mix(c,vec3(2.8,2.3,1.6),smoothstep(.82,1.,k.x)*.6); a*=k.z*(.82+.18*sin(t*20.)); }
 gl_FragColor=vec4(c,clamp(a,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}), mkI=(()=>{ const g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2); g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(MN*4),4).setUsage(THREE.DynamicDrawUsage)); const I=new THREE.InstancedMesh(g,mkM,MN); I.frustumCulled=false; I.count=0; I.renderOrder=3; scene.add(I); return I; })();
  function mark(x,z,r,T,k){ if(MK.length>=MN) MK.shift(); const o={x,z,r,t:0,T,k,s:R(9)}; MK.push(o); return o; }
  function mkStep(dt){ for(let i=MK.length-1;i>=0;i--){ const o=MK[i]; o.t+=dt; if(o.t>=o.T) MK.splice(i,1); else if(o.k===1&&dt>0){ if(R()<dt*7) fxAdd(1,V(o.x+R(-.6,.6)*o.r,.3,o.z+R(-.6,.6)*o.r),R(.5,.9),col(0xa8ff3a).multiplyScalar(.5),V(R(-.4,.4),R(1.4,3),0),R(.4,.7),{g0:.4}); if((o.d=(o.d||.45)-dt)<=0){ o.d=.5; if(Math.hypot(P.x-o.x,P.z-o.z)<o.r*.9) G.harm(3,V(o.x,1,o.z),.6); } } }
    const A=mkI.geometry.attributes.aK; mkM.uniforms.t.value+=dt; MK.forEach((o,i)=>{ const k=o.t/o.T; _m.makeScale(o.r*(o.k===1?1.15*Math.min(1,.55+o.t*5):1),1,o.r*(o.k===1?1.15*Math.min(1,.55+o.t*5):1)); _m.setPosition(o.x,.13+i*.004,o.z); mkI.setMatrixAt(i,_m); A.setXYZW(i,k,o.k,o.k===1?1-ss(.6,1,k):Math.min(1,o.t*9),o.s); }); mkI.count=MK.length; if(MK.length){ mkI.instanceMatrix.needsUpdate=true; A.needsUpdate=true; } }

  /* ---------- 독액과 던진 차 ---------- */
  const AC=[],gl_=new THREE.ShaderMaterial({uniforms:{t:mkM.uniforms.t},vertexShader:'varying vec3 n,v; varying float g; uniform float t; void main(){ vec3 p=position; float a=float(gl_InstanceID)*2.1; g=sin(p.x*5.+t*13.+a)*sin(p.y*6.-t*11.)*sin(p.z*5.+t*9.); p*=1.+.16*g; vec4 e=modelViewMatrix*instanceMatrix*vec4(p,1.); n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal); v=normalize(-e.xyz); gl_Position=projectionMatrix*e; }',fragmentShader:'varying vec3 n,v; varying float g; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); vec3 c=mix(vec3(.55,1.15,.06),vec3(2.1,2.9,.35),smoothstep(.25,.95,f)+.35*g); gl_FragColor=vec4(c,1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }'}),
    acI=(()=>{ const I=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),gl_,12); I.frustumCulled=false; I.count=0; scene.add(I); return I; })();
  function lob(p,T,L,o){ const a={p:p.clone(),a:p.clone(),T,L,t:0,h:o.h||9,s:1,r:3,d:8,w:14,...o}; a.mk=mark(T.x,T.z,a.r,L,a.car?2:0); AC.push(a); return a; }
  function acStep(dt){ let n=0; for(const a of [...AC]){ a.t+=dt; const k=Math.min(1,a.t/a.L),x0=a.p.x,y0=a.p.y,z0=a.p.z; a.p.lerpVectors(a.a,a.T,k); a.p.y+=4*a.h*k*(1-k); if(dt>0){ a.v=V((a.p.x-x0)/dt,(a.p.y-y0)/dt,(a.p.z-z0)/dt); }
      if(a.car){ a.m.position.copy(a.p); a.m.rotation.x+=a.sx*dt; a.m.rotation.z+=a.sz*dt; if(dt>0&&R()<dt*34) fxAdd(2,a.p.clone(),R(1.2,2),0x3a3633,V(R(-1,1),R(0,2),R(-1,1)),R(.5,.9),{al:.5,g0:.4}); }
      else { if(n<12){ const s=a.s*(1+.12*Math.sin(a.t*17)); _q.setFromUnitVectors(G.UP,_p.copy(a.v||G.UP).normalize()); _m.compose(a.p,_q,_s.set(s*.9,s*1.25,s*.9)); acI.setMatrixAt(n++,_m); } glow(a.p,2.6*a.s,_c.setRGB(.34,.62,.06).clone()); if(dt>0) for(let i=0;i<2;i++) if(R()<dt*46) fxAdd(1,a.p.clone().add(V(R(-.3,.3),R(-.3,.3),R(-.3,.3))),R(.6,1.1)*a.s,col(0x9dff3a).multiplyScalar(.55),V(R(-1,1),R(-2,1),R(-1,1)),R(.25,.5),{g0:.6}); }
      if(k>=1) hitG(a); } acI.count=n; if(n) acI.instanceMatrix.needsUpdate=true; }
  const drop_=a=>{ const i=AC.indexOf(a); if(i>=0) AC.splice(i,1); const j=MK.indexOf(a.mk); if(j>=0) MK.splice(j,1); if(a.car){ a.x=1; scene.remove(a.m); G.unCar(a); } };
  // 떨어졌다: 둘레에 있으면 맞고, 아슬아슬하게 비켜났으면 회피
  function hitG(a){ drop_(a); const p=V(a.T.x,Math.max(.4,a.T.y),a.T.z),on=a.T.z>-6,d=Math.hypot(P.x-p.x,P.z-p.z); if(a.car){ G.boom(p,8.5); G.shake(1.1); G.wreck(p,a); G.wallHit(p,7.5,a.w); blow(p,11,15); for(let i=0;i<9;i++) chip(p,V(R(-14,14),R(8,20),R(-14,8)),R(.25,.7),[0x3a3d42,0x6a6e77,0xc8a23a][i%3]); G.area(p,7,a.z); }
    else { const c=col(0xa8ff3a); fxAdd(3,p,4.6,c.clone().multiplyScalar(.8),V(),.09); for(let i=0;i<9;i++){ const g=i*.7+R(.4); fxAdd(1,p.clone(),R(1,1.9),c.clone().multiplyScalar(.6),V(Math.cos(g)*R(4,10),R(3,9),Math.sin(g)*R(4,10)),R(.3,.55),{g0:.5}); } sparks(p,10,[0xe8ff9a,0x9dff4a],15,V(0,.9,0)); ringAt(V(p.x,.2,p.z),a.r*1.5,.35,0x9dff4a); flashAt(p,30,c); if(gate('acd',.08)) sn('zd'+(1+(R(3)|0)),.42,R(1.25,1.5)); if(a.T.z>-20) G.wallHit(p,3.6,a.w); if(on||a.pud) mark(p.x,p.z,a.r*.92,2.3,1); }
    if(on||a.pud){ if(d<a.r+.9) G.harm(a.d,V(p.x,3,p.z-2)); else if(d<a.r+3.4) G.dodge(); } }
  // 공중에서 맞혔다
  function carHit(a,D=1){ if(a.x) return; a.n=(a.n||0)+1; sparks(a.p.clone(),4,[0xffe0a0,0xff9a40],18); if(gate('ch',.08)) sn('clank2',.25,R(.9,1.2)); if(a.n>=a.need){ const p=a.p.clone(); drop_(a); G.boom(p,9); G.shake(.8); G.wreck(p,a); G.area(p,8,a.z*1.4); blow(V(p.x,0,p.z),12,13); G.word(p,'격추!'); for(let i=0;i<14;i++) chip(p,V(R(-16,16),R(2,18),R(-16,16)),R(.25,.7),[0x3a3d42,0x6a6e77,0xff7a2a][i%3]); } }
  const spitN=()=>AC.length;

  /* ---------- 원거리 감염체의 판단: 자리를 잡으면 멈춰 서서 쏜다. true면 걷지 않는다 ---------- */
  function brain(m,dt){ const Q=G.dcfg(),th=m.k==='z7'; if(m.in||m.ov||th&&m.dn) return false; if(m.fz===undefined){ m.fz=th?R(-60,-50):R(-56,-36); m.cc=R(.1,.9); } if(th&&!m.car&&!m.dn) carUp(m); if(m.z<m.fz) return false;
    if(m.tl>0){ m.ph+=dt*2; if((m.tl-=dt)<=0){ m.tl=0; th?toss(m,Q):spit(m,Q); m.cc=R(...Q.cool); } return true; }
    m.ph+=dt*1.1; m.cc-=dt; if(m.cc<=0&&(th||AC.length<Q.max)) m.tl=m.t0=th?1.05:.9; return true; }
  function aim(Q,wall){ const S=G.segs().filter(s=>s.hp>0); if(wall&&S.length){ const s=S[R(S.length)|0]; return V(s.x+R(-1.8,1.8),1.4,G.WZ-.6); } return V(clamp(P.x+(P.vx||0)*.3+R(-1.2,1.2),-10,10),.4,P.z); }
  function spit(m,Q){ const p=V(m.x,1.62*m.s,m.z+.35*m.s),T=aim(Q,R()<Q.wall); lob(p,T,Q.fly*R(.95,1.1),{h:10,s:.72,r:2.7,d:Q.dmg,w:Q.w}); fxAdd(3,p,2.2,col(0xc8ff70),V(),.08); sparks(p,6,[0xe8ff9a,0x9dff4a],12,V(0,.6,.9)); if(gate('sp',.12)) sn('z'+(1+(R(4)|0)),.34,R(1.35,1.6)); }
  const held=new Set(); function carUp(m){ m.car=1; const c=G.car(); if(!c){ m.dn=1; return; } m.cm=c; held.add(c); scene.add(c); }
  function carPos(m){ const c=m.cm; if(!c) return; const w=m.tl>0?1-m.tl/m.t0:0; c.position.set(m.x,(m.y||0)+(1.98+.05*Math.sin((m.ph||0)*.9))*m.s-.3*w*m.s,m.z-(.1+.5*w)*m.s); c.rotation.set(-.12-.55*w,Math.PI/2+.12*Math.sin((m.ph||0)*.45),.06*Math.sin((m.ph||0)*.9),'YXZ'); }
  function toss(m,Q){ m.dn=1; const c=m.cm; if(!c) return; m.cm=null; held.delete(c); const T=aim(Q,R()<.5); T.y=1.2; const a=lob(c.position.clone(),T,Q.fly*1.28,{h:13,r:4.5,d:Q.dmg*1.9,w:Q.w*2.4,car:1,m:c,sx:R(3,6)*(R()<.5?-1:1),sz:R(-1.6,1.6),need:Q.need,z:Q.boom}); G.addCar(a); G.roar(.8); if(gate('ct',7)) G.say('차량 투척!',1.1); }
  // 차를 든 채 쓰러지면 그 자리에서 터진다
  function lost(m){ const c=m.cm; if(!c) return; m.cm=null; held.delete(c); const Q=G.dcfg(),a={p:c.position.clone(),a:c.position.clone(),T:V(m.x+R(-2,2),1,m.z+R(-1,3)),L:.55,t:0,h:1.6,car:1,m:c,sx:R(-2,2),sz:R(-1,1),r:0,d:0,w:0,z:Q.boom*1.5,mk:null,x:0,need:99}; AC.push(a); }
  function clear(){ corps.length=0; for(const c of held) scene.remove(c); held.clear(); for(const a of [...AC]) drop_(a); MK.length=0; mkI.count=acI.count=bM.count=0; for(const k in D) D[k].hi.count=D[k].lo.count=0; }
  // 준필살·필살이 하늘의 독액을 지운다
  function sweep(p,r){ for(const a of [...AC]) if(Math.hypot(a.p.x-p.x,a.p.z-p.z)<r){ if(a.car){ a.n=99; carHit(a); } else { const q=a.p.clone(); drop_(a); fxAdd(1,q,2.2,col(0x9dff3a).multiplyScalar(.7),V(0,2,0),.35,{g0:.4}); sparks(q,8,[0xe8ff9a,0x9dff4a],15); } } }
  function warm(L){ const A=[...Object.values(D).flatMap(d=>[d.hi,d.lo]),acI,mkI,bM,...L],n=A.map(I=>I.count); _m.makeScale(1e-4,1e-4,1e-4).setPosition(P.x,0,P.z-30); for(const I of A) if(!I.count){ I.setMatrixAt(0,_m); I.instanceMatrix.needsUpdate=true; I.count=1; } return ()=>A.forEach((I,i)=>{ I.count=n[i]; }); }
  return {D,corps,AC,MK,warm,dress,fell,blow,begin,step,shade,brain,carPos,carHit,lost,clear,sweep,lob,mark,spitN};
}
