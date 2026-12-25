/* 지원 장비 ----------
   출격 전에 보석으로 사 두고, 전투 중에 버튼을 눌러 부른다. 쓰지 않은 것은 남는다
   strike 폭격 편대, fix 긴급 수리, shield 보호막, charge 긴급 충전 */
export const SVG = {
  strike: '<svg viewBox="0 0 24 24"><path d="M12 1.4c1 0 1.6 1.2 1.7 3l.2 4.3 8.6 5.2v2.3l-8.5-2.3-.4 5 2.6 1.9v1.8L12 21.5l-4.2 1.1v-1.8l2.6-1.9-.4-5-8.5 2.3v-2.3l8.6-5.2.2-4.3c.1-1.8.7-3 1.7-3z"/></svg>',
  fix: '<svg viewBox="0 0 24 24"><path d="M21.6 6.4a6 6 0 0 1-8 7.1l-7.2 7.8a2.6 2.6 0 0 1-3.7-3.7l7.8-7.2a6 6 0 0 1 7.1-8l-3.5 3.5.6 3.4 3.4.6z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 1.5l8.6 3.1v6.5c0 5.3-3.6 9.4-8.6 11.4-5-2-8.6-6.1-8.6-11.4V4.6zM12 4.7L6.3 6.8v4.4c0 3.7 2.3 6.6 5.7 8.2z"/></svg>',
  charge: '<svg viewBox="0 0 24 24"><path d="M14.2 1.2L4.4 13.6h6l-1.4 9.2 10.6-13.2h-6.4z"/></svg>',
};
export function initSup(G){
  const {THREE,scene,V,R,clamp,col,P,PM,mons,fxAdd,glow,sparks,boom,ringAt,flashAt,scorch,zap,crawl,sn,later,gate,hurt,word,say,trc}=G, KEYS=['strike','fix','shield','charge'], TAU=Math.PI*2, UP=V(0,1,0);
  const S={n:{},sh:0,sT:0,hl:0,cd:0,pl:null,used:0,t:0}, box=G.$('#gear'), eo=x=>1-Math.pow(1-clamp(x,0,1),3);

  /* 보호막: 정이십면체를 잘게 나눈 삼각망에서 꼭짓점마다 육각 칸이 하나씩 생긴다 */
  const dome=(()=>{ const g=new THREE.IcosahedronGeometry(1,5),p=g.attributes.position,N=p.count,b=new Float32Array(N*3),r=new Float32Array(N*3),H=i=>{ const s=Math.sin(Math.round(p.getX(i)*50+.137)*12.9898+Math.round(p.getY(i)*50+.137)*78.233+Math.round(p.getZ(i)*50+.137)*37.719)*43758.5453; return s-Math.floor(s); };
    for(let i=0;i<N;i+=3){ const q=[H(i),H(i+1),H(i+2)]; for(let j=0;j<3;j++){ b[(i+j)*3+j]=1; for(let k=0;k<3;k++) r[(i+j)*3+k]=q[k]; } } g.setAttribute('b',new THREE.BufferAttribute(b,3)); g.setAttribute('r3',new THREE.BufferAttribute(r,3));
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},o:{value:0},on:{value:0},w:{value:0},h:{value:[...Array(4)].map(()=>new THREE.Vector4(0,-99,0,2))}},
      vertexShader:'attribute vec3 b,r3; varying vec3 vb,vr,nn,vv,wp,lp; void main(){ vb=b; vr=r3; lp=position; vec4 w=modelMatrix*vec4(position,1.); wp=w.xyz; vec4 p=viewMatrix*w; nn=normalize(normalMatrix*normal); vv=-p.xyz; gl_Position=projectionMatrix*p; }',
      fragmentShader:`uniform float t,o,on,w; uniform vec4 h[4]; varying vec3 vb,vr,nn,vv,wp,lp; void main(){ float m=max(vb.x,max(vb.y,vb.z)),l=min(vb.x,min(vb.y,vb.z)),e=m-(1.-m-l),id=vb.x>=m?vr.x:vb.y>=m?vr.y:vr.z,y=lp.y*.5+.5,st=id*.35+(1.-y)*.55,k=smoothstep(st,st+.1,on); float ln=smoothstep(.13,.02,e),fr=pow(max(0.,1.-abs(dot(normalize(nn),normalize(vv)))),2.),sw=smoothstep(.93,1.,sin(lp.y*5.-t*3.2)),q=0.; for(int i=0;i<4;i++) if(h[i].w<1.){ float d=distance(wp,h[i].xyz),z=(d-h[i].w*9.)*.9; q+=exp(-z*z)*(1.-h[i].w)*1.2+exp(-d*d*.3)*(1.-h[i].w); }
 float pop=smoothstep(st+.3,st+.08,on)*k; float a=ln*(.16+.75*fr+.5*sw+q+pop*1.3)+fr*.2+sw*.05+q*.35+pop*.3+step(.86,id)*.07+w*(ln+.25); vec3 c=mix(vec3(.12,.75,1.45),vec3(.85,1.5,1.8),clamp(q+ln*fr*.6+pop*.6,0.,1.)); gl_FragColor=vec4(c*a*k*o,1.); }`})); m.visible=false; m.frustumCulled=false; m.renderOrder=6; scene.add(m); return m; })(), U=dome.material.uniforms; let hi=0;
  const guard=(d,src)=>{ if(!(S.sh>0)) return false; const c=dome.position,v=src?V(src.x,src.y??6,src.z).sub(c):V(R(-.6,.6),R(.1,.8),-1); if(v.z>0) v.z*=-1; v.normalize(); const p=v.multiplyScalar(S.r||6).add(c); U.h.value[hi=(hi+1)%4].set(p.x,p.y,p.z,0); sparks(p,14,[0xffffff,0x9fe8ff,0x3ab8ff],20,v); flashAt(p,28,col(0x8fdcff)); fxAdd(4,p,5,col(0x7fd8ff).multiplyScalar(1.5),V(),.3,{g0:.2}); sn('clank1',.45,1.35); G.shake(.4); if(gate('sbk',.5)) word(p,'방어!',true); return true; };

  /* 폭격 편대: 세 대가 머리 위를 지나며 길 전체에 폭탄을 깐다 */
  const jets=()=>S.jt||(S.jt=[0,1,2].map(i=>{ const g=new THREE.Group(),m=G.plane().clone(); m.position.set(0,0,0); m.rotation.set(0,0,0); m.visible=true; g.add(m); g.userData.f=(G.plane().userData.f||[]).map(([f,l],j)=>[m.children[G.plane().children.indexOf(f)],l]); return g; }));
  const strike=()=>{ const J=jets(); S.pl={t:0,k:0,b:0}; for(const g of J) scene.add(g); say('폭격 편대, 진입한다!',1.3); sn('jet',1,.6); sn('lock',.4,.8); };
  const drop=(q,r,d)=>{ boom(q,r); ringAt(V(q.x,.2,q.z),r*1.5,.35,0xffb46a); for(const m of [...mons]) if(!m.dead){ const e=Math.hypot(m.x-q.x,m.z-q.z); if(m.rg){ if(e<r+7) hurt(m,m.max*.034/(m.vul||1),1); } else if(e<r){ m.kx=m.x-q.x; m.kz=m.z-q.z; const h=m.max||m.hp; hurt(m,Math.max(d,m.big?h*.5:h)*(1.25-e/r*.6),1); } } G.wreck(q,r); };
  function plStep(dt){ const p=S.pl; if(!p) return; p.t+=dt; const J=jets(),bs=G.boss(),zc=bs?bs.z0:P.z; J.forEach((g,i)=>{ const t=p.t-(i?.13:0),z=(bs?P.z:P.z)+78-165*t,x=(i?i*2-3:0)*15+P.x*.25,y=(bs?64:30)+Math.max(0,t-1.1)*16+Math.sin(p.t*3+i)*.6; g.position.set(x,y,z); g.rotation.set(.02,0,Math.sin(p.t*2.2+i)*.09+(i?(i*2-3)*-.1:0)); g.scale.setScalar(1.15); for(const [f,l] of g.userData.f) if(f) f.scale.y=l*R(.85,1.2); for(const q of [-8.6,8.6]) glow(V(x+q*1.15,y,z+6),1,col(q>0?0x3aff6a:0xff3a2a).multiplyScalar(1.6)); if(R()<.5) fxAdd(2,V(x+R(-1,1),y,z+13),R(1.4,2.4),0xcfd6de,V(R(-1,1),0,R(4,10)),R(.5,.9),{al:.32}); }); if(gate('jjs',.5)) sn('jet',.75,.72); if(p.t<1) G.shake(.35);
    const D=G.dmg(); if(bs){ if(p.t>.62) while(p.b<18&&p.t>.62+p.b*.07){ const i=p.b++,T=G.part(); if(!bs.g) break; const o=T&&bs.ok(T),c=o?bs.at(o):V(bs.g.position.x,50,bs.g.position.z+10),q=c.clone().add(V((i%6-2.5)*9+R(-4,4),R(-26,22),R(16,27))); trc.add({p:V(q.x*.6,q.y+44,q.z+16),v:V(q.x*.4,-44,-16).normalize(),sp:150,g:0,d:46,n:9,L:3,k:2.2,c:col(0xffc46a).multiplyScalar(2)}); later(.3,()=>{ const b=G.boss(); if(!b) return; boom(q,R(13,19)); fxAdd(4,q,R(14,20),col(0xffb060).multiplyScalar(1.5),V(),.3,{g0:.2}); if(i%2===0) sparks(q,16,[0xfff0c0,0xff9a3a],42,V(0,.3,1)); const e=b.ok(T)||G.part(); if(e) b.hit(q,b.max*.0056*(e.heart?1.1:1)/((b.hot>0||b.mv&&b.mv.vul)?1.8:1),e); G.shake(.9); }); } }
    else while(p.k<11&&p.t>.4+p.k*.1){ const bz=P.z-20-p.k++*11.5; for(const bx of [-9,0,9]){ const x=bx+R(-1.8,1.8),z=bz+R(-3,3); trc.add({p:V(x*.7,27,z+12),v:V(x*.3,-27,-12).normalize(),sp:92,g:0,d:30,n:9,L:2.2,k:1.8,c:col(0xffc46a).multiplyScalar(1.6)}); later(.31+R(.05),()=>drop(V(x,.8,z),8.6,28*D)); } }
    if(p.t>1.95){ for(const g of J) scene.remove(g); S.pl=null; } }

  /* 긴급 수리 · 보호막 · 긴급 충전 */
  const mid=()=>V(P.x,G.y()+3.6,P.z), fix=()=>{ S.hl=.9; S.h0=45; say('긴급 수리!',1); sn('servo',.6,1.2); sn('pick',.7,.9); sn('steam',.4,1.2); ringAt(V(P.x,.2,P.z),11,.5,0x5dff9a); flashAt(mid(),34,col(0x5dff9a)); G.num(mid().add(V(0,5,0)),'+45%'); };
  const shield=()=>{ S.sh=7; S.sT=0; say('보호막 전개!',1); sn('charge',.8,1.35); sn('go',.7,1); ringAt(V(P.x,.2,P.z),13,.45,0x6ad4ff); flashAt(mid(),42,col(0x8fdcff)); for(const h of U.h.value) h.w=2; };
  const charge=()=>{ S.ch=.8; say('에너지 충전 완료!',1.1); sn('thun1',.7,1.1); sn('railS',.6,.8); const c=mid(); for(let i=0;i<3;i++) later(i*.07,()=>zap(V(P.x+R(-10,10),70,P.z-R(4,14)),mid(),1.1,0x9cc4ff,.2)); ringAt(V(P.x,.2,P.z),14,.45,0x7fb8ff); flashAt(c,24,col(0x8fb8ff)); G.flash(.1); G.fill(); };

  const can=k=>!!S.n[k]&&S.cd<=0&&G.live()&&!(k==='shield'&&S.sh>0)&&!(k==='strike'&&S.pl)&&!(k==='fix'&&P.hp>=99.5)&&!(k==='charge'&&G.full());
  function use(k){ if(!can(k)) { if(S.n[k]&&gate('spn',.2)) sn('tap',.35,.6); return false; } S.n[k]--; S.cd=.8; G.spend(k); ({strike,fix,shield,charge})[k](); hud(true); return true; }
  function hud(f){ if(!box) return; const L=KEYS.filter(k=>k in S.n),h=L.map(k=>k+S.n[k]+(can(k)?1:0)+(k==='shield'&&S.sh>0?Math.ceil(S.sh):'')).join(); if(h===S.h&&!f) return; S.h=h; if(!L.length||!G.live()&&!S.on){ box.classList.add('hidden'); return; } if(box.childElementCount!==L.length||box.dataset.l!==L.join()){ box.dataset.l=L.join(); box.innerHTML=L.map((k,i)=>`<button data-k="${k}" data-n="${i+1}" style="--c:${G.data[k].c}" aria-label="${G.data[k].n}">${SVG[k]}<em></em><b>${G.data[k].s}</b></button>`).join(''); } box.classList.remove('hidden'); L.forEach((k,i)=>{ const b=box.children[i],on=k==='shield'&&S.sh>0; b.classList.toggle('no',!S.n[k]&&!on); b.classList.toggle('wt',!!S.n[k]&&!can(k)&&!on); b.classList.toggle('on',on); b.children[1].textContent=on?Math.ceil(S.sh):S.n[k]; }); }
  if(box) box.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation(); G.audio(); use(b.dataset.k); });
  return { S, use, guard, hud, KEYS,
    begin(n){ this.clear(); for(const k of KEYS) if(n&&n[k]>0) S.n[k]=n[k]; S.on=Object.keys(S.n).length; S.h=''; hud(true); },
    clear(){ S.n={}; S.sh=S.hl=S.cd=S.on=0; if(S.pl) for(const g of jets()) scene.remove(g); S.pl=null; dome.visible=false; if(box){ box.classList.add('hidden'); } S.h=''; },
    step(dt){ S.cd=Math.max(0,S.cd-dt); plStep(dt);
      if(S.hl>0){ const a=Math.min(dt,S.hl)/.9*S.h0; S.hl-=dt; P.hp=Math.min(100,P.hp+a); const g=S.hl*9; for(let i=0;i<2;i++){ const q=g+i*Math.PI; fxAdd(1,V(P.x+Math.cos(q)*3.4,G.y()+7*(1-S.hl/.9),P.z+Math.sin(q)*3.4),.95,col(0x2fe07a).multiplyScalar(1.25),V(0,3,0),.42,{g0:.55}); } if(R()<dt*26) sparks(mid().add(V(R(-2,2),R(-2,3),1)),4,[0xffffff,0xa8ffd0,0x5dff9a],10,V(0,.4,1)); }
      if(S.ch>0){ S.ch-=dt; if(gate('sch',.07)) crawl(2,0x9fc8ff,.35); }
      if(S.sh>0||S.sT>0&&S.sT<.35){ if(S.sh>0){ S.sh-=dt; if(S.sh<=0){ S.sh=0; S.sT=.34; sn('go',.4,.7); ringAt(V(P.x,.2,P.z),16,.4,0x6ad4ff); } else S.sT=0; } else S.sT-=dt; S.t+=dt; S.r=(G.port()?5.6:6.7); dome.visible=true; dome.position.set(P.x,4.3+(P.up||0)*13,P.z-(G.boss()?0:.6)); dome.rotation.y+=dt*.2; U.t.value=S.t; U.on.value=S.sh>0?Math.min(1.3,(7-S.sh)*3):1.3; U.o.value=S.sh>0?1:clamp(S.sT/.34,0,1); U.w.value=S.sh>0?(S.sh<1.4&&Math.sin(S.sh*26)>.1?.32:0):.5; dome.scale.setScalar(S.r*(S.sh>0?1+.012*Math.sin(S.t*8):1+.5*(1-S.sT/.34))); for(const h of U.h.value) if(h.w<1) h.w=Math.min(1,h.w+dt*1.7); if(S.sh<=0&&S.sT<=.01){ dome.visible=false; S.sT=0; } }
      hud(); },
    mats:()=>[dome.material] };
}
