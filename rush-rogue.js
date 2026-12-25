/* 준보스: 챕터 가운데를 막아서는 폭주 기체. 로봇 대 로봇 싸움이다.
   하늘에서 떨어져 앞을 막고, 바닥에 예고를 띄운 뒤 친다. 예고 동안 준필살기로 맞히면 공격이 끊긴다.
   모든 예고는 조종사를 따라 함께 움직이므로 좌우 위치만 보고 피하면 된다. */
export function initRogue(G){
const {THREE,scene,V,R,clamp,col,P,PM,mons,fxAdd,glow,sparks,chip,boom,burst,ringAt,flashAt,scorch,puff,zap,crawl,sn,later,gate,harm,word,say,ttl,teleM,trc,mz,BOT,$}=G;
const HP=Math.PI/2,TAU=Math.PI*2,eo=x=>1-Math.pow(1-clamp(x,0,1),3),ss=x=>{ x=clamp(x,0,1); return x*x*(3-2*x); };
let g=null; const DZ=25,HY=8.6,HH=3.35;

/* ---------- 바닥 예고: 줄(lane)과 원(disc) ---------- */
const lg=new THREE.PlaneGeometry(1,1,1,1).rotateX(-HP),dg=new THREE.PlaneGeometry(2,2).rotateX(-HP); { const p=lg.attributes.position,u=lg.attributes.uv; for(let i=0;i<p.count;i++) u.setXY(i,p.getZ(i)+.5,p.getX(i)+.5); const q=dg.attributes.position,w=dg.attributes.uv; for(let i=0;i<q.count;i++) w.setXY(i,q.getX(i),q.getZ(i)); }
const mk=(gm,n,m)=>Array.from({length:n},()=>{ const o=new THREE.Mesh(gm,teleM(m)); o.visible=false; o.frustumCulled=false; o.renderOrder=2; scene.add(o); return o; }),LN=mk(lg,14,1),DC=mk(dg,18,0),tl=[];
const free=L=>L.find(m=>!tl.some(o=>o.m===m));
// 줄: x 자리에 폭 w. T초 뒤에 f가 불린다
function lane(x,w,T,o={}){ const m=free(LN); if(!m) return null; const q={m,x,w,t:0,T,l:1,...o}; m.material.uniforms.s.value=o.safe?1:0; tl.push(q); return q; }
function disc(x,z,r,T,f,o={}){ const m=free(DC); if(!m) return null; const q={m,x,z,r,t:0,T,f,...o}; m.material.uniforms.s.value=0; tl.push(q); return q; }
// 맞은 순간 기체가 쓰러지거나 공격이 끊기면 목록이 통째로 비워진다. 그때는 이번 프레임을 그만둔다
function tlStep(dt){ for(let i=tl.length-1;i>=0;i--){ const q=tl[i]; if(!q) break; const m=q.m,u=m.material.uniforms; if(q.wait>0){ q.wait-=dt; m.visible=false; continue; } q.t+=dt; const k=clamp(q.t/q.T,0,1); if(q.t>=q.T&&!q.done){ q.done=1; if(q.f){ q.f(q); if(tl[i]!==q) break; } } if(q.x0!==undefined||q.off||q.t>q.T+(q.hold||.1)){ m.visible=false; tl.splice(i,1); continue; } m.visible=true; u.k.value=k; u.t.value=G.time(); u.w.value=q.done?.8:k>.8?.22+.22*Math.sin(q.t*50):0; if(q.l){ const z0=q.z0??-DZ+3,z1=9; m.position.set(q.x,.16,P.z+(z0+z1)/2); m.scale.set(q.w*(.4+.6*eo(q.t/.18)),1,z1-z0); } else { m.position.set(q.x,.17,P.z+q.z); m.scale.setScalar(q.r*(.5+.5*eo(q.t/.18))); m.scale.y=1; } } }
const tlOff=()=>{ for(const q of tl){ q.m.visible=false; } tl.length=0; };

/* ---------- 등장 ---------- */
// d: {k 기체, n 이름, t 별칭, c 빛깔, a [어두운 곳, 밝은 곳, 고르기], seq 공격 순서}, hp 체력, D 난도 값
function spawn(d,hp,D){ clear(); const A=G.make(d.k,U=>{ U.uA.value.set(d.a[0]); U.uB.value.set(d.a[1]); U.uK.value=.9; U.uP.value=d.a[2]||.8; U.uG.value=1.6; U.uF.value=.55; }); A.G.scale.setScalar(1.9); A.fy=Math.PI; A.hh=HH*1.9; A.st='on'; A.lean=0; A.yaw=Math.PI; A.p.set(0,80,P.z-DZ); A.aim.set(0,-.2,1);
  const m={k:'rogue',rg:1,x:0,z:P.z-DZ,y:HY,s:3.6,hp,max:hp,big:true,titan:1,sp:0,ph:0,hit:0,vx:0,w:0,spit:0,dead:false,vul:1}; g={d,A,m,D,c:col(d.c),ch:d.c,st:'wait',t:0,w:0,x:0,vx:0,tx:0,mt:0,dz:DZ,y:80,gap:1.1,si:0,a:null,rage:0,sg:0,sd:1,ln:0,ro:0,ju:.6}; sn('alarm',.7); later(.45,()=>sn('alarm',.7)); say('미확인 기체 접근!',1.5); }
function clear(){ if(g){ G.unmake(g.A); g=null; $('#boss').classList.add('hidden'); } tlOff(); for(const b of bms) b.visible=false; }
const bms=[]; const beam=i=>bms[i]||(bms[i]=(()=>{ const b=BOT().beamNew(); b.visible=false; return b; })());

const muz=()=>g.A.mu?g.A.mu.clone():V(g.x,HY,P.z-g.dz+4), rel=(x,y,z)=>V(x,y,P.z+z), inX=(x,w)=>Math.abs(P.x-x)<w/2+.35;
const hurtX=(x,w,d)=>{ if(inX(x,w)) harm(d,V(x,4,P.z-8)); };
const lanes=(n,sp=4.2)=>{ const L=[clamp(P.x,-8.2,8.2)]; let k=0; while(L.length<n&&k++<40){ const x=R(-8.4,8.4); if(L.every(q=>Math.abs(q-x)>sp)) L.push(x); } return L; };
const cry=(v=.7)=>{ sn('servo',.6,.55); sn('roar',v*.4,1.5); }, bm3=()=>'boom'+(1+(Math.random()*3|0)), ht3=()=>'hit'+(1+(Math.random()*3|0));

/* ---------- 공격 ----------
   on(a) 예고를 깐다, hit(a,dt) 치는 동안, T 예고 시간, L 치는 시간 */
const ATK={
  // 기관포 훑기: 선 줄을 따라 탄이 쓸려 온다
  gun:{T:.95,L:.8,on(a){ a.x=lanes(1+Math.min(2,g.D.n+(g.rage?1:0)),4.6); for(const x of a.x) lane(x,3.3,a.T,{hold:.8}); sn('spin',.5,1.1); },
    aim:a=>rel(a.x[0],1,-4),
    hit(a,dt){ a.n=(a.n||0)-dt; a.d=(a.d||0)-dt; g.A.fire=.2; const u=a.t/a.L; while(a.n<=0){ a.n+=.026; const x=a.x[a.i=((a.i||0)+1)%a.x.length],M=g.A.mu2?g.A.mu2[a.i%2]||muz():muz(),q=rel(x+R(-1.1,1.1),.15,-DZ+8+(DZ+2)*Math.min(1,u*1.5)+R(-3,3)),v=q.clone().sub(M),L=v.length(); v.divideScalar(L); trc.add({p:M.clone(),v,sp:230,g:0,d:L,n:0,L:R(6,10),k:R(1.2,1.7),c:col(g.ch).multiplyScalar(3)}); if(R()<.5) mz(M,v,1.7); if(R()<.7){ sparks(q,3,[0xffe0a0,g.ch],16); fxAdd(2,q,R(.9,1.5),0xa69c8c,V(R(-2,2),R(6,12),R(8,14)),R(.3,.5),{al:.6}); chip(q,V(R(-5,5),R(7,15),R(4,12)),R(.12,.32),0x55504a); } } if(gate('rgg',.07)) sn('shot'+(1+(R()*2|0)),.5,R(.7,.82)); G.shake(.3); if(a.d<=0&&u>.12){ a.d=.12; for(const x of a.x) hurtX(x,3.3,7); } }},
  // 미사일 비: 원이 찍힌 자리에 차례로 떨어진다
  rain:{T:.5,L:1.75,on(a){ const n=5+2*g.D.n+(g.rage?3:0),T=1.15*g.D.tell; for(let i=0;i<n;i++) later(i*.13,()=>{ if(!g||g.a!==a) return; const x=i%3===0?clamp(P.x+R(-1,1),-9,9):R(-9,9),z=R(-4,1.5),q=V(x,.4,P.z+z),o=disc(x,z,3,T,p=>{ const c=rel(x,.5,z); boom(c,4.6); ringAt(c,8,.3,0xffb070); scorch(V(c.x,.05,c.z),2.8,g?g.ch:0xff7a2a); sn(ht3(),.6,R(.7,.95)); if(Math.hypot(P.x-x,z)<3.1) harm(11,c); }); if(!o) return; o.q=q; o.zz=z; const M=muz(),up=V(R(-.5,.5),1.2,.3).normalize(); G.miss(M.add(V(R(-3,3),4,-2)),up,q,T); a.q=(a.q||[]).concat(o); }); sn('servo',.6,1.3); },
    aim:()=>rel(P.x*.5,14,-6), hit(a){ for(const o of a.q||[]) if(o.q&&!o.done) o.q.z=P.z+o.zz; }},
  // 빔: 길 반쪽을 태운다
  beam:{T:1.1,L:.9,on(a){ a.s=a.s||(P.x>0?1:-1); a.xc=a.s*4.9; lane(a.xc,9.4,a.T,{hold:.9}); sn('charge',.7,1.2); },
    aim:a=>rel(a.xc,0,-3), tell(a,dt){ const M=muz(),k=a.t/a.T; glow(M,(1.5+5*k)*R(.9,1.1),g.c.clone().multiplyScalar(.7+.8*k)); if(dt&&R()<.7){ const q=M.clone().add(V(R(-5,5),R(-4,4),R(0,4))); fxAdd(1,q,R(.3,.6),g.ch,M.clone().sub(q).multiplyScalar(3.4),.28,{nn:1}); } },
    hit(a,dt){ const u=a.t/a.L,x=a.s*(.7+8.2*ss(u*1.1)),M=muz(),to=rel(x,0,8),w=(6.4)*Math.min(1,a.t*12)*clamp((1-u)*7,0,1); for(const i of [0,1]){ const b=beam(i); b.visible=true; BOT().beamSet(b,M,to,w*(i?.42:1),g.c); b.material.uniforms.H.value=i?1:.15; } glow(M,3.4,g.c); G.shake(.55); if(gate('rgb',.05)){ const q=rel(x+R(-1.5,1.5),.4,R(-18,3)); fxAdd(0,q,R(2,3.4),0xffffff,V(R(-3,3),R(5,10),8),.45,{g0:.35}); sparks(q,5,[g.ch,0xffffff],20,V(0,.8,.4)); BOT().scar(x,P.z-19,x,P.z+4,1.5,g.c); } if(!a.h&&inX(x,3.6)){ a.h=1; harm(15,V(x,4,P.z-8)); } },
    off(a){ for(const b of bms) if(b) b.visible=false; if((g.rage||g.D.n>1)&&!a.two){ start('beam',{two:1,s:-a.s},.75); } }},
  // 벼락: 줄이 하나씩 켜지고 곧바로 내리친다
  bolt:{T:.3,L:1.7,on(a){ const n=4+g.D.n+(g.rage?2:0),T=.78*g.D.tell; for(let i=0;i<n;i++) later(i*.26,()=>{ if(!g||g.a!==a) return; const x=i%2?R(-8.6,8.6):clamp(P.x+R(-.6,.6),-8.6,8.6); lane(x,2.9,T,{hold:.12,f:()=>{ if(!g) return; for(let j=0;j<4;j++){ const q=rel(x+R(-.7,.7),0,4-j*7.5); zap(V(q.x+R(-9,9),64,q.z-R(12)),q,j?1:1.7,j%2?0xffffff:g.ch,.18); if(j<2) fxAdd(3,q,4,g.c,V(),.1); sparks(q,5,[0xffffff,g.ch],20); } flashAt(rel(x,3,0),46,g.c); G.shake(.6); if(gate('rgz',.12)) sn('thun'+(1+(R()*2|0)),.55,R(1.05,1.3)); hurtX(x,2.9,10); }}); }); crawl(4,g.ch,.4); sn('railS',.5,.7); },
    aim:()=>rel(P.x*.3,30,-14), hit(){ if(R()<.35){ const M=muz(); zap(M,M.clone().add(V(R(-5,5),R(-5,5),R(-3,3))),.5,g.ch,.08); } }},
  // 플라스마: 느린 불덩이가 떨어져 넓게 태운다
  plasma:{T:.55,L:1.6,on(a){ const n=1+Math.min(3,g.D.n)+(g.rage?1:0),T=1.2*g.D.tell; for(let i=0;i<n;i++) later(i*.36,()=>{ if(!g||g.a!==a) return; const x=i%2?clamp(-P.x+R(-2,2),-7,7):clamp(P.x,-8,8),z=R(-3,0),M=muz(),o=disc(x,z,4.8,T,()=>{ const c=rel(x,.6,z); BOT().blast(c,6.4,0,{air:0}); boom(c,8); ringAt(c,15,.4,g?g.ch:0xff7a2a); BOT().burn(V(x,0,P.z+z),5,2.2,0); sn(bm3(),.7,.75); G.shake(1); if(Math.hypot(P.x-x,z)<4.9) harm(16,c); }); if(!o) return; o.b=M; a.q=(a.q||[]).concat(o); mz(M,rel(x,8,-8).sub(M).normalize(),3); g.A.kick=1; sn('plasS',.7,.6); }); },
    aim:()=>rel(P.x*.6,12,-8), hit(a){ for(const o of a.q||[]) if(o.b&&!o.done){ const u=clamp(o.t/o.T,0,1),e=rel(o.x,.6,o.z),q=o.b.clone().lerp(e,u); q.z=o.b.z+(e.z-o.b.z)*u; q.y+=Math.sin(Math.PI*u)*12; glow(q,5.2*R(.92,1.08),g.c.clone().multiplyScalar(1.6)); glow(q,2.4,col(0xffffff).multiplyScalar(2)); fxAdd(0,q,R(1.6,2.6),0xffffff,V(R(-1,1),R(0,2),0),.26,{nn:1}); } }},
  // 돌진: 몸통째 들이받고 머리 위로 되돌아온다
  dash:{T:1,L:1.75,on(a){ a.x=[clamp(P.x,-7.5,7.5)]; lane(a.x[0],5.4,a.T,{hold:.2}); sn('jet',.7,.7); cry(.8); },
    aim:a=>rel(a.x[0],3,0), tell(a){ g.ju=.4+1.4*a.t/a.T; g.tx=a.x[0]; g.dz=DZ+4*ss(a.t/a.T); g.ln=-.55*ss(a.t/a.T); if(R()<.8) fxAdd(2,V(g.x+R(-2,2),.6,P.z-g.dz-R(1,4)),R(1.6,2.6),0xb5aa9a,V(R(-9,9),R(1,4),-R(6,18)),.5,{al:.55}); },
    hit(a,dt){ const t=a.t; if(t<.42){ const k=Math.pow(t/.42,1.7); g.dz=(DZ+4)-(DZ+18)*k; g.y=HY-3.4*Math.min(1,t*8); g.ln=-1.12; g.ju=2.4; g.x=a.x[0]; G.shake(.9); glow(V(g.x,6,P.z-g.dz+3),7,g.c.clone().multiplyScalar(.6)); for(let i=0;i<2;i++) fxAdd(0,V(g.x+R(-3,3),R(1,8),P.z-g.dz-R(3,7)),R(2,3),0xffffff,V(0,0,-20),.3); if(!a.h&&g.dz<4){ a.h=1; sn('wsh',1,.6); G.punch(.8); flashAt(V(g.x,5,P.z),60,g.c); for(let i=0;i<10;i++) chip(V(g.x+R(-4,4),.4,P.z-R(8)),V(R(-14,14),R(8,22),R(6,20)),R(.3,.9),0x4a463f); if(Math.abs(P.x-a.x[0])<3.3) harm(20,V(a.x[0],5,P.z-6)); } } else { const k=ss((t-.5)/1.15); g.dz=-16+(DZ+16)*k; g.y=HY+16*Math.sin(Math.PI*Math.min(1,k*1.02)); g.x+=(0-g.x)*Math.min(1,dt*2.4); g.ln=.55*(1-k); g.ro=TAU*ss((t-.6)/.9); g.ju=1.6; } }, off(){ g.ro=0; g.dz=DZ; g.ln=0; }},
  // 전 차선: 초록 줄 하나만 안전하다
  all:{T:1.75,L:.8,on(a){ const X=[-8.2,-4.1,0,4.1,8.2],k=R(5)|0; let s=X[k]; if(Math.abs(s-P.x)<2.5) s=X[(k+2)%5]; a.x=X.filter(x=>x!==s); a.s=s; for(const x of X) lane(x,3.9,a.T,{safe:x===s,hold:.8}); sn('charge',.9,.9); cry(1); say('초록 줄로 피하라!',1.4); },
    aim:()=>rel(0,2,-6), tell(a){ glow(V(g.x,g.y+2,P.z-g.dz+3),(2+9*a.t/a.T)*R(.92,1.08),g.c.clone().multiplyScalar(.8)); if(R()<.3) crawl(1,g.ch,.2); },
    hit(a,dt){ a.n=(a.n||0)-dt; while(a.n<=0){ a.n+=.05; const x=a.x[R(a.x.length)|0],q=rel(x+R(-1.4,1.4),.4,R(-DZ+8,6)); fxAdd(3,q,4.4,g.c,V(),.1); fxAdd(0,q,R(2,3.6),0xffffff,V(R(-2,2),R(5,11),8),.45,{g0:.35}); if(R()<.5) zap(muz(),q,.8,g.ch,.1); for(let i=0;i<2;i++) chip(q,V(R(-7,7),R(10,22),R(2,12)),R(.2,.6),0x4a463f); } if(gate('rga',.09)) sn(bm3(),.5,R(.9,1.15)); G.shake(1.1); if(!a.h&&Math.abs(P.x-a.s)>2.2){ a.h=1; harm(16,V(P.x+(P.x>a.s?1:-1),4,P.z-8)); } }},
};
function start(k,o={},tk=1){ const q=ATK[k]; g.a={k,ph:0,t:0,T:q.T*g.D.tell*tk,L:q.L,...o}; q.on(g.a); }
function stop(o){ if(!g||!g.a) return; const a=g.a; g.a=null; tlOff(); for(const b of bms) if(b) b.visible=false; g.ro=0; g.dz=DZ; g.ln=0; g.ju=.6; if(!o) g.gap=g.D.gap; }

/* ---------- 매 프레임 ---------- */
function step(dt){ tlStep(dt); if(!g) return; const A=g.A,m=g.m; A.t+=dt; if(A.b) A.b.U.uH.value*=Math.exp(-dt*9);
  if(g.st==='wait'){ g.w+=dt; if(A.b&&A.b.rest.length&&g.w>1.1){ g.st='in'; g.t=0; A.G.visible=true; sn('jet',.9,.75); } else if(g.w>12) clear(); return; }
  if(dt) g.t+=dt; if(m.stn>0){ m.stn-=dt; dt*=.62; }
  if(g.st==='in') inStep(dt); else if(g.st==='die') return dieStep(dt); else fight(dt);
  // 움직임: 좌우로 미끄러지며 기운다
  if(g.st!=='in'&&!(g.a&&g.a.k==='dash'&&g.a.ph)){ const ax=(g.tx-g.x)*(g.a?9:6)-g.vx*4.4; g.vx+=ax*dt; g.x+=g.vx*dt; g.y+=(HY+Math.sin(A.t*1.7)*.7-g.sg*3.4-g.y)*Math.min(1,dt*4); }
  A.p.set(g.x,g.y,P.z-g.dz); A.v.set(g.vx,0,g.ju*20); A.bank=clamp(-g.vx*.03,-.42,.42)+Math.sin(A.t*31)*.03*g.sg; A.roll=g.ro; A.lean+=((g.ln||(-.16-.3*g.sg))-A.lean)*Math.min(1,dt*(g.a&&g.a.k==='dash'?14:5)); A.sg=g.sg; A.th=g.ju; m.x=g.x; m.z=P.z-g.dz; m.y=g.y-4;
  const T=g.a?ATK[g.a.k].aim(g.a):V(P.x*.7,3,P.z); A.aim.lerp(T.sub(A.mu||A.p).normalize(),Math.min(1,dt*7)).normalize(); A.yaw=Math.PI+clamp((P.x-g.x)*.035,-.35,.35)+(g.a&&g.a.k==='dash'?0:Math.sin(A.t*.9)*.05); G.pose(A,dt); aura(dt);
  if(g.st==='on'){ $('#bhp').style.width=clamp(m.hp/m.max*100,0,100)+'%'; if(m.hit>0) A.b.U.uH.value=Math.max(A.b.U.uH.value,.05); } }
// 폭주한 빛: 눈과 가슴에서 불빛이 새고 몸 둘레로 전류가 튄다
function aura(dt){ const A=g.A,n=A.b.bn,k=g.rage?1.6:1,h=n.Head&&n.Head.getWorldPosition(V()); if(h) glow(h.add(V(0,.4,1.6)),1.5*k*R(.85,1.15),g.c.clone().multiplyScalar(1.5)); if(!dt) return; if(R()<dt*7*k) fxAdd(1,V(g.x+R(-4,4),g.y+R(-5,5),P.z-g.dz+R(-1,2)),R(.2,.45),g.ch,V(R(-1,1),R(3,7),-16),R(.5,.9),{nn:1}); if(R()<dt*3*k){ const p=V(g.x+R(-3.4,3.4),g.y+R(-4,5),P.z-g.dz+1.4); zap(p,p.clone().add(V(R(-2.6,2.6),R(-2.6,2.6),R(1))),.24,g.ch,.09); } const lo=g.m.hp/g.m.max; if(lo<.5&&R()<dt*18*(1-lo)) fxAdd(2,V(g.x+R(-3,3),g.y+R(-2,5),P.z-g.dz-1),R(1.4,2.6),lo<.25?0x201d1e:0x46423f,V(R(-1,1),R(3,6),-16),R(.6,1.1),{al:.6}); }
// 낙하 → 바닥을 부수며 착지 → 미끄러지며 일어선다
function inStep(dt){ const t=g.t,A=g.A,F=.6; g.dz=DZ; if(t<F){ const k=t/F; g.y=80*(1-k*k)+4*k; g.ln=.0001; A.sg=0; g.ju=2; for(let i=0;i<3;i++) fxAdd(0,V(R(-2,2),g.y+R(4,12),P.z-DZ),R(2.4,4),0xffffff,V(0,30,0),R(.25,.45)); fxAdd(2,V(R(-2,2),g.y+R(8,16),P.z-DZ),R(2.4,4),0x4a4448,V(0,14,0),R(.6,1),{al:.6}); glow(V(0,g.y,P.z-DZ),11,g.c); return; }
  if(!g.ld){ g.ld=1; const p=V(0,0,P.z-DZ); G.pit(p,11); boom(V(0,2,p.z),13); ringAt(V(0,.3,p.z),46,.7,0xffc890); G.shake(2); G.stop(.13); G.flash(.4); G.punch(1); sn('land',1.1,.8); sn('quake',.9); scorch(p,10,g.ch); burst(V(0,1,p.z),30,2,[0x5a5750,0x3e3b38,0x77726a],24); for(let i=0;i<26;i++){ const a=i/26*TAU; fxAdd(2,V(Math.cos(a)*3,.8,p.z+Math.sin(a)*3),R(2.4,4),0xb3a894,V(Math.cos(a)*R(16,30),R(1,6),Math.sin(a)*R(12,22)),R(.7,1.3),{al:.75}); if(i%2) chip(V(Math.cos(a)*2,1,p.z),V(Math.cos(a)*R(6,20),R(14,34),R(0,18)),R(.5,1.5),i%4?0x55504a:0x2f2d2c); } for(const q of [...mons]) if(!q.dead&&Math.hypot(q.x,q.z-p.z)<18) G.hurt(q,1e5,1); }
  const k=t-F; if(k<1.05){ g.y=5.1; g.sg=1; g.ju=.3; if(dt) for(const s of [-1,1]){ const q=V(s*2.6,.3,P.z-DZ); sparks(q,3,[0xffffff,0xffc070,g.ch],22,V(s*.3,.6,1)); if(R()<.6) fxAdd(2,q,R(1.5,2.6),0xa89d8c,V(s*R(3,10),R(1,4),R(4,12)),R(.5,.9),{al:.6}); } if(gate('rgs',.12)) sn('clank'+(1+(R()*3|0)),.4,.7); }
  else { const u=ss((k-1.05)/.8); g.sg=1-u; g.y=5.1+(HY-5.1)*u; g.ju=.3+1.3*Math.sin(Math.PI*u)+.3*u; if(!g.tt){ g.tt=1; ttl('준보스 · '+g.d.t,g.d.n); cry(1.1); G.shake(.8); flashAt(V(0,HY+4,P.z-DZ+4),60,g.c); fxAdd(4,V(0,HY,P.z-DZ+3),12,g.c.clone().multiplyScalar(1.6),V(),.5,{g0:.15}); crawl(5,g.ch,.4); }
    if(k>1.9&&g.st==='in'){ g.st='on'; g.sg=0; g.ln=0; mons.push(g.m); $('#bossT').textContent=g.d.n; $('#bhp').style.width='100%'; $('#boss').classList.remove('hidden'); } } }
function fight(dt){ const m=g.m; if(m.dead) return; if(g.sT>0){ g.sT-=dt; g.sg+=(1-g.sg)*Math.min(1,dt*12); m.vul=1.7; g.ju=.25; if(dt&&R()<.5) sparks(V(g.x+R(-2,2),g.y+R(-2,4),P.z-g.dz+2),4,[0xffffff,0xffc070,g.ch],16); if(g.sT<=0){ m.vul=1; g.gap=.5; } return; }
  g.sg*=Math.exp(-dt*6); if((g.mt-=dt)<=0){ g.mt=R(1.1,2.2); g.tx=clamp(P.x*.35+R(-6,6),-7,7); }
  if(!g.rage&&m.hp<m.max*.5){ g.rage=1; stop(1); boom(V(g.x+3,g.y+3,P.z-g.dz+2),7); burst(V(g.x,g.y+2,P.z-g.dz+2),18,1.4,[0x2a2d33,0x4a4f58,g.ch],24); G.stop(.1); G.shake(1.2); g.A.b.U.uG.value=3; cry(1.2); word(V(g.x,g.y+11,P.z-g.dz),'출력 폭주!',true); start('all'); return; }
  const a=g.a; if(!a){ g.ju+=(.55-g.ju)*Math.min(1,dt*4); if((g.gap-=dt)<=0){ const S=g.d.seq,k=g.rage&&g.si%4===3?'all':S[g.si%S.length]; g.si++; start(k); } return; }
  a.t+=dt; const q=ATK[a.k]; if(a.ph===0){ q.tell&&q.tell(a,dt); if(a.t>=a.T){ a.ph=1; a.t=0; g.A.kick=1; } return; } if(a.t<a.L){ q.hit&&q.hit(a,dt); return; } g.a=null; g.gap=g.D.gap*(g.rage?.75:1); q.off&&q.off(a); }
// 격파: 몸 곳곳이 터지고, 길바닥에 처박혀 구르다 크게 폭발한다
function die(){ if(!g||g.st==='die') return; const m=g.m; m.dead=true; stop(1); g.st='die'; g.t=0; g.vy=6; G.stop(.16); G.slow(.7); G.shake(1.6); G.flash(.5); $('#boss').classList.add('hidden'); sn('boom1',1,.7); word(V(g.x,g.y+12,P.z-g.dz),g.d.n+' 격파!',true); G.won(g); }
function dieStep(dt){ const A=g.A,t=g.t,p=()=>V(g.x+R(-4,4),g.y+R(-4,5),P.z-g.dz+R(0,3)); if(!g.bm){ g.vy-=26*dt; g.y=Math.max(4.2,g.y+g.vy*dt); g.dz+=dt*(g.y>4.3?4:-13); g.sg=1; g.ju=Math.max(0,.6-t); A.p.set(g.x,g.y,P.z-g.dz); A.bank=.5*ss(t)*g.sd; A.roll=0; A.lean=-.5*ss(t*1.4)+Math.sin(t*38)*.03; A.sg=1; A.th=g.ju*R(.3,1.6); A.v.set(0,0,g.ju*20); G.pose(A,dt); if(dt){ if(gate('rgd',.1)){ boom(p(),R(3,6)); sn(ht3(),.6,R(.7,1)); } fxAdd(2,p(),R(2,3.6),0x2b2728,V(R(-1,1),R(5,9),-10),R(.7,1.2),{al:.7}); if(g.y<=4.3) for(const s of [-2,2]) sparks(V(g.x+s,.4,P.z-g.dz),4,[0xffffff,0xffb050],24,V(0,.6,1)); }
    if(t>1.35){ g.bm=1; const c=V(g.x,5,P.z-g.dz); A.G.visible=false; for(const j of [...A.jets,...A.wp]) j.visible=false; boom(c,19); boom(c.clone().add(V(5,4,0)),11); boom(c.clone().add(V(-5,3,0)),11); ringAt(V(c.x,.3,c.z),60,.8,0xffd0a0); BOT().dome(V(c.x,0,c.z),30,.6,g.c); burst(c,60,2.6,[0x2a2d33,0x4a4f58,0x71777f,g.ch],34); for(let i=0;i<24;i++) chip(c.clone().add(V(R(-3,3),R(-3,3),0)),V(R(-26,26),R(10,36),R(-6,30)),R(.4,1.5),[0x31353c,0x565d67,0x22252a][i%3]); G.pit(V(c.x,0,c.z),12); scorch(V(c.x,.05,c.z),13,g.ch); G.shake(2.2); G.flash(.7); G.punch(1.2); G.blast(); G.loot(c,g); } }
  else if(t>1.9) clear(); }

return {spawn,step,clear,die,ATK,lane,disc,tlOff,start:(k,o)=>g&&(stop(1),start(k,o)),
  tele:()=>!!g&&g.st==='on'&&!!g.a&&g.a.ph===0&&g.a.t>.1,
  // 준필살기로 예고를 끊는다
  brk(){ if(!g||!g.a) return false; const p=V(g.x,g.y,P.z-g.dz+2); stop(1); g.sT=2.1; g.vx=0; word(p.clone().add(V(0,11,0)),'브레이크!',2); boom(p,9); burst(p,20,1.4,[0x3a3e46,0x5a606a,g.ch],24); return true; },
  mats:()=>[LN[0].material,DC[0].material], get on(){ return !!g; }, get tl(){ return tl; }, get g(){ return g; }, get alive(){ return !!g&&g.st!=='die'; }};
}
