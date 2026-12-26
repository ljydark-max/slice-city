/* 전진 방어선
   물결 사이의 정비 시간에 길 위 여섯 자리(세 길 × 두 줄)에 시설을 놓는다
   바리케이드: 한 길을 막아 무리를 세운다. 줄이 길어지면 뒤쪽은 열린 길로 샌다. 콘크리트 → 강철 가시 → 전격 장벽
   지뢰밭: 밟은 자리에서 터지고 물결마다 다시 깔린다
   전방 포탑: 방벽 뒤 포탑보다 가까이에서 쏜다. 부서질 수 있다
   길 예고: 다음 물결이 어느 길로 몰리는지 바닥 화살표와 표로 미리 보인다 */
export function initFort(G){
  const {THREE,V,R,clamp,col,box,cyl,cone,mk,M4,gearM,scene,camera,colX,COLS,WZ,SEGW,fxAdd,glow,sparks,puff,chip,ringAt,flashAt,scorch,boom,sn,gate,say,bolt,trailFx,PR,NUT}=G;
  const C=G.C.fort, TAU=Math.PI*2, HP=Math.PI/2, $=q=>document.querySelector(q), W=8, H=6.6;
  const KN={zt:'좀비 타이탄',z7:'투척 브루트',z3:'브루트',z6:'스피터',z5:'폭발체',z4:'중장 감염자',z2:'질주자'};
  const PT=[[1,1,1,'전면 공세'],[3.4,1,.6,'왼쪽 집중'],[.8,3.4,.8,'가운데 집중'],[.6,1,3.4,'오른쪽 집중'],[2.6,.4,2.6,'양쪽 협공'],[2.5,2.2,.35,'왼쪽과 가운데'],[.35,2.2,2.5,'가운데와 오른쪽']];
  let S=null, B=[];

  /* ---------- 바닥 표시: 빈자리와 몰려올 길 ---------- */
  const flat=(w,h)=>new THREE.PlaneGeometry(w,h).rotateX(-HP), VT='varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const add=(U,f)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:VT,fragmentShader:f});
  const slG=flat(W,H), slM=()=>add({c:{value:col(0x5fd0ff)},k:{value:0},t:{value:0},p:{value:1},s:{value:0}},`varying vec2 u; uniform vec3 c; uniform float k,t,p,s;
void main(){ vec2 q=(u-.5)*vec2(${W.toFixed(1)},${H.toFixed(1)}),a=abs(q),h=vec2(${(W/2).toFixed(2)},${(H/2).toFixed(2)}),e=a-h+.8; float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.55, o=1.-smoothstep(.06,.17,abs(d+.14)), cr=step(h.x-2.,a.x)*step(h.y-1.8,a.y), in_=1.-smoothstep(-.1,.02,d);
 float pl=max(step(a.x,.2)*step(a.y,1.05),step(a.y,.2)*step(a.x,1.05))*p, sw=smoothstep(.0,.5,fract(u.y*.8+t*.35))*(1.-smoothstep(.5,.62,fract(u.y*.8+t*.35))), pu=.7+.3*sin(t*4.);
 gl_FragColor=vec4(c*k*(o*(cr*1.7+.26+s*.9)+pl*(.8+s)*pu+in_*(.05+.1*s+sw*(.05+.09*s))),1.); }`);
  const arG=flat(1,1).translate(0,0,0), arM=()=>add({c:{value:col(0x5fd0ff)},k:{value:0},t:{value:0}},`varying vec2 u; uniform vec3 c; uniform float k,t;
void main(){ float x=abs(u.x-.5)*2., v=fract(u.y*7.+t-x*.55), a=smoothstep(0.,.05,v)*(1.-smoothstep(.3,.36,v))*(1.-smoothstep(.88,.95,x)); gl_FragColor=vec4(c*k*(a*(.45+.55*smoothstep(.75,.2,fract(u.y*.9+t*.17)))+.035*(1.-x))*smoothstep(0.,.1,u.y)*smoothstep(1.,.72,u.y),1.); }`);

  /* ---------- 모양 ---------- */
  const GEO={}, geo=(k,f)=>GEO[k]||(GEO[k]=f()), EM=new THREE.MeshBasicMaterial({vertexColors:true});
  const cross=(x,z,s,Q)=>{ for(const [a,b,c] of [[.95,.3,.2],[-.9,.1,1.1],[.15,.5,-1]]) Q.push(box(.24*s,3.1*s,.24*s,x,1.02*s,z,0x87929c,{rx:a,ry:b,rz:c})); Q.push(box(.5*s,.5*s,.5*s,x,1.02*s,z,0x66707a,{rx:.5,rz:.6})); };
  function barMesh(l){ const g=new THREE.Group(),q=PR.barrier; if(q) for(const s of [-1,1]){ const m=new THREE.Mesh(q.g,q.v[0]); m.scale.setScalar(q.k*.95); m.position.set(s*2.12,0,.35); m.rotation.y=s*HP; m.castShadow=m.receiveShadow=true; g.add(m); }
    const [a,b]=geo('b'+l,()=>{ const Q=[],E=[]; for(const x of [-3.1,0,3.1]) cross(x,-1.15,l?1:.86,Q); for(const x of [-4.15,4.15]) Q.push(box(.36,2.5,.36,x,1.25,.35,0x3d454d),box(.44,.2,.44,x,2.45,.35,0xd9a21a)); for(let i=0;i<4;i++) E.push(box(.5,.1,.06,-3.2+i*2.13,1.78,-.38,0xffa030));
      if(l>0){ Q.push(box(8.1,.95,.18,0,1.62,-.48,0x9aa6b1),box(8.3,.16,.3,0,2.16,-.42,0x6a747e)); for(let i=0;i<16;i++) Q.push(box(.52,.2,.05,-3.9+i*.52,2.02,-.6,i%2?0xd9a21a:0x1d2227)); for(let i=0;i<9;i++) Q.push(cone(.17,1.7,-3.8+i*.95,1.5,-1.22,0xaeb8c1,{rx:-1.35}),box(.32,.32,.12,-3.8+i*.95,1.42,-.6,0x343b43)); for(let i=0;i<10;i++) Q.push(cyl(.07,.06,0xc3ccd4,M4(-3.9+i*.866,1.95,-.6,HP),6)); }
      if(l>1){ for(const x of [-4.15,0,4.15]){ Q.push(box(.62,3.5,.62,x,1.75,.55,0x5b6670),cyl(.3,.5,0x8b96a0,M4(x,3.7,.55),10)); for(let i=0;i<3;i++) Q.push(cyl(.46-.06*i,.12,0xb87a3a,M4(x,3.05+i*.3,.55),12)); E.push(cyl(.24,.5,0x7fd8ff,M4(x,4.15,.55),10),box(.12,2.2,.06,x,1.5,.22,0x5fc8ff)); } E.push(box(8,.08,.08,0,2.3,-.3,0x5fc8ff)); }
      return [mk(Q,gearM).geometry,mk(E,EM).geometry]; }); const m=new THREE.Mesh(a,gearM),e=new THREE.Mesh(b,G.glowM); m.castShadow=m.receiveShadow=true; g.add(m,e); return g; }
  const baseMesh=()=>{ const g=new THREE.Group(),a=geo('gb',()=>mk([cyl(2.5,.5,0x59626b,M4(0,.25,0),12),cyl(2.15,.26,0x7a858f,M4(0,.6,0),12),...[...Array(12)].map((_,i)=>box(.5,.1,.26,Math.sin(i/12*TAU)*2.3,.52,Math.cos(i/12*TAU)*2.3,i%2?0xd9a21a:0x22272c,{ry:i/12*TAU}))],gearM).geometry),m=new THREE.Mesh(a,gearM),q=PR.barrier; m.castShadow=m.receiveShadow=true; g.add(m); if(q) for(const t of [-2.55,2.55,-1.35,1.35]){ const w=new THREE.Mesh(q.g,q.v[0]),r=Math.abs(t)>2?2.75:3; w.scale.setScalar(q.k*.58); w.position.set(Math.sin(t)*r,0,Math.cos(t)*r); w.rotation.y=t+HP; w.castShadow=w.receiveShadow=true; g.add(w); } return g; };
  const MN=64, mineG=()=>geo('mine',()=>mk([cyl(.62,.2,0x3b434b,M4(0,.12,0),14),cyl(.46,.16,0x59636d,M4(0,.28,0),14),cyl(.17,.12,0xc23a22,M4(0,.4,0),10),...[0,1,2,3].map(i=>box(.34,.14,.2,Math.sin(i*HP)*.6,.14,Math.cos(i*HP)*.6,0xd9a21a,{ry:i*HP}))],gearM).geometry);

  /* ---------- 시작과 정리 ---------- */
  function init(){ const D=G.D(),g=new THREE.Group(); D.g.add(g); B=[]; S={g,sl:[],mine:[],tur:[],ln:PT[2],lp:2,sel:0,t:0,T:0,k:0,tm:0,h:'',ar:[],im:null,seen:0};
    C.z.forEach((z,r)=>C.x.forEach((x,l)=>{ const m=new THREE.Mesh(slG,slM()); m.position.set(x,.09,z); m.renderOrder=2; m.visible=false; g.add(m); S.sl.push({i:r*3+l,x,z,l,r,b:null,m}); }));
    for(const x of C.x){ const m=new THREE.Mesh(arG,arM()); m.position.set(x,.1,-73); m.scale.set(6,1,50); m.renderOrder=2; m.visible=false; g.add(m); S.ar.push(m); }
    G.load('barrier'); }
  function clear(){ if(S){ for(const m of [...S.sl.map(s=>s.m),...S.ar]) m.material.dispose(); if(S.im) S.im.dispose(); } S=null; B=[]; $('#frt').classList.add('hidden'); document.body.classList.remove('fb'); }

  /* ---------- 다음 물결 읽기 ---------- */
  function route(n){ const zt=G.C.waves[n]&&G.C.waves[n].zt; let i=n===0||zt?2:S.lp; while(n&&!zt&&i===S.lp) i=R(PT.length)|0; S.lp=i; S.ln=PT[i]; }
  function laneX(sp){ const L=S?S.ln:PT[0]; let r=R(L[0]+L[1]+L[2]),i=0; while(i<2&&(r-=L[i])>0) i++; return C.x[i]+R(-sp,sp); }
  const share=i=>S.ln[i]/(S.ln[0]+S.ln[1]+S.ln[2]);

  /* ---------- 정비 시간 ---------- */
  const spent=b=>{ let s=0; for(let i=0;i<=b.lv;i++) s+=C[b.k].c[i]; return s; }, fixC=b=>Math.max(10,Math.ceil(spent(b)*C.fix*(1-b.hp/b.max)/5)*5), backC=b=>Math.round(spent(b)*C.back*(b.k==='mine'?1:.4+.6*b.hp/b.max)/5)*5;
  function rec(){ const L=[0,1,2].sort((a,b)=>S.ln[b]-S.ln[a]); for(const r of [0,1]) for(const l of L) if(!S.sl[r*3+l].b) return r*3+l; const q=S.sl.filter(s=>s.b&&s.b.k!=='mine').sort((a,b)=>a.b.hp/a.b.max-b.b.hp/b.b.max)[0]; return q?q.i:0; }
  function open(){ const D=G.D(); if(!S||!D) return G.prep(); route(D.n); D.ph='build'; D.t=0; S.T=S.t=C.time[D.n?1:0]; if(!D.n) D.part+=C.start; S.h=''; S.sel=rec(); for(const s of S.sl) if(s.b&&s.b.k==='mine') lay(s.b); document.body.classList.add('fb'); $('#frt').classList.remove('hidden'); draw(); sn('servo',.35,.9); }
  function go(){ const D=G.D(); if(!S||!D||D.ph!=='build') return; $('#frt').classList.add('hidden'); document.body.classList.remove('fb'); G.prep(); }
  const LK=()=>{ const D=G.D(),Q=G.C.waves[D.n],K=G.C.lv[G.lv()-1].n*(G.touch?.8:1); return Object.keys(KN).filter(k=>Q[k]).slice(0,3).map(k=>k==='zt'?`<span class="hot">${KN[k]}</span>`:`<span>${KN[k]} <b>${k==='z3'||k==='z7'?Q[k]:Math.round(Q[k]*K)}</b></span>`).join(''); };
  const SV={bar:'<svg viewBox="0 0 48 40"><path d="M3 32h42v5H3zM6 14h36v9H6zM12 23h5v9h-5zM31 23h5v9h-5z"/><path d="M10 14l5-10h5l-5 10zM23 14l5-10h5l-5 10z" opacity=".6"/></svg>',mine:'<svg viewBox="0 0 48 40"><path d="M7 27h34v6H7zM12 19h24v7H12zM20 13h8v5h-8z"/><path d="M23 1h2v8h-2zM9 7l2-2 6 6-2 2zM39 7l-2-2-6 6 2 2z" opacity=".6"/></svg>',gun:'<svg viewBox="0 0 48 40"><path d="M11 33h26v5H11zM19 25h10v8H19zM13 13h18v11H13z"/><path d="M31 14h15v3H31zM31 20h15v3H31z" opacity=".75"/></svg>',up:'<svg viewBox="0 0 48 40"><path d="M24 3l15 15h-9v7H18v-7H9zM18 29h12v8H18z"/></svg>',fix:'<svg viewBox="0 0 48 40"><path d="M34 3a10 10 0 00-10 13L7 32l5 5 17-17A10 10 0 0042 8l-6 6-5-1-1-5 6-6z"/></svg>',off:'<svg viewBox="0 0 48 40"><path d="M10 11h28l-3 27H13zM8 5h32v4H8zM19 1h10v4H19z"/></svg>'};
  const card=(k,a,n,d,c,ok,o={})=>`<button data-a="${a}" style="--c:${k}" class="${ok?'':'no'}" ${o.dis?'disabled':''}><i>${SV[o.s||a]}</i><b>${n}</b><p>${d}</p><em>${o.t||`${c}${NUT}`}</em></button>`;
  function draw(){ const D=G.D(),e=$('#frt'); if(!S||!D||D.ph!=='build') return; const h=[D.part,S.sel,S.sl.map(s=>s.b?s.b.k+s.b.lv+Math.round(s.b.hp):'-').join(),D.seg.map(s=>s.hp>0?1:0).join('')].join('|'); if(h===S.h) return; S.h=h; const Q=G.C.waves[D.n],P_=D.part,b=S.sl[S.sel].b,br=D.seg.filter(s=>s.hp<=0).length; let c='';
    if(!b) c=['bar','mine','gun'].map(k=>card(C[k].k,k,C[k].n,C[k].d,C[k].c[0],P_>=C[k].c[0])).join('');
    else { const K=C[b.k],mx=b.lv>=2,full=b.k==='mine'||b.hp>=b.max*.99; c=card(K.k,'up',mx?'최고 단계':K.up[b.lv+1],mx?K.n+' 강화 완료':K.ud[b.lv+1],mx?0:K.c[b.lv+1],!mx&&P_>=K.c[b.lv+1],{dis:mx,t:mx?'완료':0})+card('#8fd6ff','fix','수리',full?(b.k==='mine'?'물결마다 다시 깔린다':'손상 없음'):`내구 ${Math.round(b.hp/b.max*100)}%`,full?0:fixC(b),!full&&P_>=fixC(b),{dis:full,t:full?'필요 없음':0})+card('#c9d2dc','off','철거','자리를 비우고 부품을 돌려받는다',0,1,{t:`+${backC(b)}${NUT}`}); }
    const nm=b?`${C[b.k].n} Lv.${b.lv+1}`:`${['먼','가까운'][S.sl[S.sel].r]} ${['왼쪽','가운데','오른쪽'][S.sl[S.sel].l]} 자리`;
    e.innerHTML=`<div class="fw"><div><small>다음 물결 ${D.n+1}</small><b>${Q.t}</b></div><div class="fln"><small>${S.ln[3]}</small><span>${[0,1,2].map(i=>`<i style="--v:${share(i).toFixed(2)};--h:${share(i)>.45?'#ff5a3a':share(i)>.28?'#ffb03a':'#5fc8ff'}"></i>`).join('')}</span></div>${br?`<button class="fx${P_>=C.wall?'':' no'}" data-a="wall">방벽 ${br}칸 붕괴<b>다시 세우기</b><em>${C.wall}${NUT}</em></button>`:`<p>${LK()||'<span>감염자 무리</span>'}</p>`}</div><div class="fc">${c}</div><div class="fh"><span class="fnt">${NUT}<b>${P_.toLocaleString()}</b></span><small>${nm}</small><button class="fg">물결 시작<i></i></button></div>`; tick(1); }
  function tick(f){ const q=$('#frt .fg i'),v=Math.ceil(S.t); if(q&&(f||v!==S.tv)){ S.tv=v; q.textContent=v; q.parentNode.classList.toggle('hot',v<=5); if(!f&&v<=3&&v>0) sn('tap',.4,1.3); } }
  function pick(x,y){ if(!S||G.D().ph!=='build') return false; const r=G.ray(x,y),o=camera.position; if(r.y>-.02) return true; const k=-o.y/r.y,p=[o.x+r.x*k,o.z+r.z*k]; let b=-1,d=1; for(const s of S.sl){ const q=Math.max(Math.abs(p[0]-s.x)/4.9,Math.abs(p[1]-s.z)/6.2); if(q<d){ d=q; b=s.i; } } if(b>=0&&b!==S.sel){ S.sel=b; sn('tap',.5,1.1); draw(); } return true; }
  const no=()=>{ if(gate('tn',.15)) sn('hit1',.25,.6); const e=$('#frt .fnt'); if(e){ e.classList.remove('sh'); void e.offsetWidth; e.classList.add('sh'); } };
  function act(a){ const D=G.D(); if(!S||!D||D.ph!=='build') return; if(a==='go') return go(); const s=S.sl[S.sel],pay=c=>D.part>=c?(D.part-=c,true):(no(),false);
    if(a==='wall'){ const q=D.seg.find(s=>s.hp<=0); if(!q||!pay(C.wall)) return; G.segUp(q); sn('land',.5,1.2); sn('servo',.5,1.2); }
    else if(C[a]&&!s.b){ if(!pay(C[a].c[0])) return; make(s,a,0); S.sel=rec(); }
    else if(s&&s.b){ const b=s.b; if(a==='up'){ if(b.lv>=2||!pay(C[b.k].c[b.lv+1])) return; const l=b.lv+1; drop(b); make(s,b.k,l,1); sn('can',.7,1); } else if(a==='fix'){ if(!pay(fixC(b))) return; b.hp=b.max; sn('servo',.5,1.3); for(let i=0;i<4;i++) sparks(V(b.x+R(-3,3),R(.6,2),b.z+.6),6,[0xffffff,0x9fe0ff,0xffc070],12,V(0,.6,.6)); } else if(a==='off'){ D.part+=backC(b); drop(b); s.b=null; sn('hit2',.4,.7); for(let i=0;i<8;i++) puff(V(b.x+R(-3,3),.6,b.z),R(1,1.8),0xb9b2a8,V(R(-4,4),R(1,4),R(-3,3)),R(.4,.8)); } }
    draw(); }
  function drop(b){ S.g.remove(b.g); if(b.lt) b.lt.material.dispose(); if(b.t){ G.D().g.remove(b.t.g); const i=S.tur.indexOf(b.t); if(i>=0) S.tur.splice(i,1); } if(b.k==='mine') S.mine=S.mine.filter(m=>m.b!==b); }
  const ltG=new THREE.RingGeometry(2.28,2.52,48).rotateX(-Math.PI/2);
  function make(s,k,l,up){ const K=C[k],hp=(K.hp?K.hp[l]:1)*G.hpK(),b={k,lv:l,sl:s,x:s.x,z:s.z,hp,max:hp,j:0,f:up?.28:.45,g:new THREE.Group(),d:k==='gun'?2.4:1.75,top:new Float32Array(COLS),rk:new Int16Array(COLS),cn:new Int16Array(COLS),c2:new Int16Array(COLS),op:new Int16Array(COLS),t:null,vk:1}; const hw=k==='gun'?2.1:4.2; b.a=COLS; b.e=-1; for(let c=0;c<COLS;c++) if(Math.abs(colX(c)-s.x)<=hw){ b.a=Math.min(b.a,c); b.e=c; } s.b=b; b.g.position.set(s.x,60,s.z); S.g.add(b.g);
    if(k==='bar') G.load('barrier',()=>{ if(s.b===b) b.g.add(barMesh(l)); }); else if(k==='gun'){ b.lt=new THREE.Mesh(ltG,new THREE.MeshBasicMaterial({color:0x3fe09a,transparent:true,opacity:.9,depthWrite:false})); b.lt.position.y=.8; b.g.add(b.lt); G.load('barrier',()=>{ if(s.b===b) b.g.add(baseMesh()); }); G.tur(s.x,s.z,.5+.06*l,t=>{ if(s.b!==b){ G.D().g.remove(t.g); return; } t.m=K.dmg[l]; t.f=b.f+.12; t.fw=1; t.y0=.72; b.t=t; S.tur.push(t); }); } else { b.f=0; lay(b); }
    sn('servo',.4,1.15); if(k!=='mine') sn('jet',.25,1.4); }
  // 지뢰는 두 줄로 어긋나게 깔고, 하나씩 떨어져 박힌다
  function lay(b){ const n=C.mine.num[b.lv]; S.mine=S.mine.filter(m=>m.b!==b); for(let i=0;i<n;i++){ const q=i%2; S.mine.push({b,x:b.x-3.4+6.8*(n>1?i/(n-1):.5)+R(-.25,.25),z:b.z+(q?1.7:-1.7)+R(-.4,.4),f:.25+i*.07,t:R(9)}); } if(!S.im){ S.im=new THREE.InstancedMesh(mineG(),gearM,MN); S.im.castShadow=true; S.im.frustumCulled=false; S.im.count=0; S.g.add(S.im); } }

  /* ---------- 무리가 시설에 막히는 규칙 ---------- */
  function pre(){ B=S?S.sl.filter(s=>s.b&&s.b.k!=='mine'&&!(s.b.f>0)&&s.b.hp>0).map(s=>s.b):[]; for(const b of B){ b.cn.set(b.c2); b.c2.fill(0); b.rk.fill(0); b.top.fill(b.z-b.d); } for(const b of B) for(let c=b.a;c<=b.e;c++){ b.op[c]=-1; for(let d=1;d<COLS&&b.op[c]<0;d++) for(const q of c<7?[c+d,c-d]:[c-d,c+d]) if(q>=0&&q<COLS&&!B.some(o=>o.sl.r===b.sl.r&&q>=o.a&&q<=o.e)){ b.op[c]=q; break; } } }
  function line(m,c,w){ m.bs=null; if(m.titan||!B.length) return false; const a=Math.max(0,c-w),e=Math.min(COLS-1,c+w); let q=null; for(const b of B) if(m.z<b.z-.6&&e>=b.a&&a<=b.e&&(!q||b.z<q.z)) q=b; if(!q) return false; const i0=Math.max(a,q.a),i1=Math.min(e,q.e); let s=1e8; for(let i=i0;i<=i1;i++) s=Math.min(s,q.top[i]); if(w) s-=m.s*.28; m.bs=q; m.st=s; m.rk=q.rk[clamp(c,i0,i1)]; if(m.z>=s-.4) for(let i=i0;i<=i1;i++){ q.rk[i]++; q.c2[i]++; q.top[i]=s-(w?m.s*.7:1+.12*m.s); } return true; }
  function push(m,dt){ const b=m.bs,c=clamp(m.c,b.a,b.e),n=b.cn[c],D=G.D(); m.z+=(m.st-m.z)*Math.min(1,dt*7);
    if(!m.big){ const o=b.op[c]; if(m.rk>4&&o>=0){ m.atk=0; m.y=Math.max(0,(m.y||0)-dt*4); m.x+=clamp(colX(o)-m.x,-1,1)*dt*m.sp*.8; m.ph+=dt*m.sp*1.2; return; } const h=Math.min(1,Math.max(0,n-4)*.22); m.y+=(h*(1-m.rk/Math.max(1,n))-(m.y||0))*Math.min(1,dt*3); m.x+=(colX(m.c)+m.jx-m.x)*Math.min(1,dt*3); }
    if(m.rk>0){ m.atk=0; m.ph+=dt*4.5; return; } if(m.k==='z5') return G.kill(m,true);
    if(m.big){ m.atk=0; m.ph+=dt*4; if(m.tl>0){ if((m.tl-=dt)<=0){ m.cd=1.15; b.hp-=C.brute*G.atk(); b.j=.5; G.shake(.6); const p=V(m.x,1.5,b.z-1); sparks(p,16,[0xffe0a0,0xff8a3a],20,V(0,.5,.8)); for(let i=0;i<7;i++) chip(p,V(R(-8,8),R(5,14),R(2,12)),R(.2,.5),0x8b8f98); G.clank(1); } } else if((m.cd-=dt)<=0) m.tl=.5; return; }
    m.atk=1; m.ph+=dt*8; b.hp-=G.bite(m.k)*G.atk()*dt; b.j=Math.max(b.j,.06); if(gate('bt',.17)) sn('hit'+(R(3)|0),.13,R(.55,.75));
    const k=b.k==='bar'?C.bar.back[b.lv]:0; if(k){ m.hp-=k*D.b*dt; if(R()<dt*2) sparks(V(m.x,1.2,b.z-1.4),3,b.lv>1?[0xffffff,0x9fd8ff]:[0xffe0a0,0xff8a3a],10); if(m.hp<=0) G.killAs(m,b.lv>1?'z':'k'); } }
  function hit(p,r,d){ for(const b of B){ const q=Math.hypot(Math.max(0,Math.abs(b.x-p.x)-(b.k==='gun'?2:4)),b.z-p.z); if(q<r){ b.hp-=d*G.atk()*(1-.7*q/r); b.j=.4; } } }
  // 좀비 타이탄은 멈추지 않고 밟아 부순다
  function crush(m){ for(const b of B) if(b.hp>0&&m.z>b.z-3.2&&m.z<b.z+3&&Math.abs(m.x-b.x)<(b.k==='gun'?5:7)) b.hp=0; }
  function die(b){ const p=V(b.x,1.4,b.z); boom(p,b.k==='gun'?7:5.5); G.shake(.9); for(let i=0;i<20;i++) chip(V(b.x+R(-3.5,3.5),R(.3,2),b.z),V(R(-9,9),R(6,16),R(-4,14)),R(.25,.8),[0x8b8f98,0x5a5e66,0xc8a23a][i%3]); G.crumble(); say(b.k==='gun'?'전방 포탑 파괴!':'바리케이드 붕괴!',1); drop(b); b.sl.b=null; }

  /* ---------- 매 순간 ---------- */
  const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3();
  function mines(dt){ const L=S.mine,M=G.mons,K=C.mine,D=G.D(); for(let i=L.length-1;i>=0;i--){ const m=L[i]; m.t+=dt; if(m.f>0){ m.f-=dt; if(m.f<=0){ if(gate('mn',.05)) sn('clank'+(R(3)|0),.3,R(1.4,1.8)); puff(V(m.x,.3,m.z),R(.5,.9),0xb9b2a8,V(R(-1,1),R(1,2),0),.4); } continue; }
      if(D.ph!=='fight') continue; if((m.w=(m.w||0)+1)%3) continue; let n=0; for(const z of M) if(!z.dead&&!z.ov){ const d=Math.abs(z.x-m.x)+Math.abs(z.z-m.z); if(d<2.6) n+=z.big?9:1; } if(n<3) continue; L.splice(i,1); const p=V(m.x,1,m.z),r=K.r+.5*m.b.lv; boom(p,r+.6); ringAt(V(m.x,.2,m.z),r*2,.34,0xffa04a); scorch(V(m.x,0,m.z),r*.8,0xff8a3a); for(let j=0;j<6;j++) chip(p,V(R(-9,9),R(8,18),R(-9,9)),R(.15,.4),0x6a6e77); for(const z of [...M]) if(!z.dead){ const q=Math.hypot(z.x-m.x,z.z-m.z); if(q<r){ z.kx=z.x-m.x; z.kz=z.z-m.z; G.hurt(z,K.dmg[m.b.lv]*D.b*G.ex()*(1.2-q/r),true); } } if(m.b.lv>1&&R()<.5) D.fire.push({x:m.x,z:m.z,r:3.4,t:2.4,e:0}); break; }
    if(!S.im) return; S.im.count=Math.min(MN,L.length); for(let i=0;i<S.im.count;i++){ const m=L[i]; _p.set(m.x,Math.max(0,m.f)/.25*9,m.z); S.im.setMatrixAt(i,_m.compose(_p,_q,_s.setScalar(1+.12*m.b.lv))); if(!(m.f>0)&&Math.sin(m.t*5)>.1) glow(V(m.x,.62,m.z),.55,col(0xff3a1a).multiplyScalar(1.6)); } S.im.instanceMatrix.needsUpdate=true; }
  function step(dt){ if(!S) return; const D=G.D(),on=D.ph==='build'; S.tm+=dt; S.k+=((on?1:0)-S.k)*Math.min(1,dt*(on?5:9)); const vis=S.k>.02;
    for(const s of S.sl){ s.m.visible=vis; if(vis){ const U=s.m.material.uniforms,q=S.sel===s.i&&on; U.t.value=S.tm; U.s.value+=((q?1:0)-U.s.value)*Math.min(1,dt*12); U.p.value=s.b?0:1; U.k.value=S.k*(q?1.5:s.b?.5:.85); U.c.value.setHex(q?0xffc24a:s.b?0x7fd694:0x5fd0ff); } }
    S.ar.forEach((m,i)=>{ m.visible=vis; if(vis){ const v=share(i),U=m.material.uniforms; U.t.value=S.tm*(.7+v*1.6); U.k.value=S.k*(.35+2.6*v); U.c.value.setHex(v>.45?0xff4a26:v>.28?0xffa02a:0x4fb8ff); m.scale.x=3.4+7*v; } });
    if(on){ if((S.t-=dt)<=0) return go(); tick(); }
    for(const s of S.sl){ const b=s.b; if(!b||b.k==='mine') continue; if(b.f>0){ b.f-=dt; b.g.position.y=Math.max(0,b.f/.45)*60; if(b.f>0) trailFx(V(b.x,b.g.position.y+3,b.z),V(0,-140,0),1.3,dt); else { b.g.position.y=0; G.clank(1); sn('land',.45,1.25); G.shake(.7); for(let i=0;i<14;i++){ const a=i/14*TAU; puff(V(b.x+Math.cos(a)*2.4,.6,b.z+Math.sin(a)*1.4),R(1,2),0xb9b2a8,V(Math.cos(a)*R(5,11),R(1,4),Math.sin(a)*R(5,11)),R(.4,.9)); } if(b.lv) ringAt(V(b.x,.2,b.z),11,.35,b.lv>1?0x7fd8ff:0xffc24a); } continue; }
      if(b.hp<=0){ die(b); continue; } b.j=Math.max(0,b.j-dt); b.vk+=(b.hp/b.max-b.vk)*Math.min(1,dt*8); const q=1-b.vk,J=b.j>0?.04+.1*b.j:0; b.g.position.set(b.x+R(-J,J),-.22*q*q,b.z+.3*q*q+R(-J,J)); b.g.rotation.x=.1*q*q; if(q>.55&&R()<dt*4) fxAdd(2,V(b.x+R(-3,3),R(1,2),b.z),R(1,1.7),0x3a3633,V(R(-1,1),R(3,6),R(0,2)),R(.8,1.3),{al:.5,g0:.4});
      if(b.lt){ const h=b.vk,lo=h<.35,c=lo?0xff4a2a:h<.7?0xffb03a:0x3fe09a,w=lo?.45+.55*Math.abs(Math.sin(S.tm*9)):1; b.lt.material.color.setHex(c).multiplyScalar(1.15*w); for(const x of [-2.9,2.9]) glow(V(b.x+x,1.5,b.z+1.9),1.15,col(c).multiplyScalar(.75*w)); }
      if(b.k==='bar'){ if(b.lv<2){ if(Math.sin(S.tm*3+b.x)>0) for(const x of [-4.15,4.15]) glow(V(b.x+x,2.7,b.z+.35),.8,col(0xffa030).multiplyScalar(1.3)); } else { for(const x of [-4.15,0,4.15]) glow(V(b.x+x,4.2,b.z+.55),1,col(0x5fc8ff).multiplyScalar(1.5)); if(R()<dt*(D.ph==='fight'?5:1.6)){ const i=R()<.5?-1:0; bolt(V(b.x+i*4.15,4.2,b.z+.55),V(b.x+(i+1)*4.15,4.2,b.z+.55),.14,0x7fc4ff,.13,{n:2,br:0,r:.4}); } } } }
    mines(dt); }
  function mend(){ if(S) for(const s of S.sl) if(s.b&&s.b.hp>0) s.b.hp=Math.min(s.b.max,s.b.hp+s.b.max*C.mend); }
  // 내구 막대: 방벽과 같은 모양으로 그린다
  const bars=()=>S?S.sl.filter(s=>s.b&&s.b.k!=='mine'&&!(s.b.f>0)).map(s=>({p:V(s.x,s.b.k==='gun'?4.6:3.4,s.z),k:clamp(s.b.hp/s.b.max,0,1),s:s.b.k==='gun'?.62:1})):[];
  $('#frt').addEventListener('pointerdown',e=>{ e.stopPropagation(); }); $('#frt').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; G.audio(); act(b.classList.contains('fg')?'go':b.dataset.a); });
  const key=c=>{ if(!S||G.D().ph!=='build') return false; if(/^(Digit|Numpad)[123]$/.test(c)){ const b=$('#frt').querySelectorAll('.fc button')[+c.slice(-1)-1]; if(b&&!b.disabled) act(b.dataset.a); return true; } if(/^(Space|Enter)$/.test(c)){ go(); return true; } const d={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-3,KeyW:-3,ArrowDown:3,KeyS:3}[c]; if(d){ const v=S.sel+d; if(v>=0&&v<6&&(Math.abs(d)>1||(v/3|0)===(S.sel/3|0))){ S.sel=v; sn('tap',.4,1.1); draw(); } return true; } return false; };
  // 첫 물결에서 멈칫하지 않게 셰이더와 모양을 미리 준비한다
  const warm=()=>{ const g=new THREE.Group(); g.add(new THREE.Mesh(slG,slM()),new THREE.Mesh(arG,arM()),barMesh(2),baseMesh(),new THREE.InstancedMesh(mineG(),gearM,1)); return g; };
  return {init,clear,open,go,step,pre,line,push,hit,crush,mend,bars,pick,key,act,laneX,warm,get S(){ return S; },get tur(){ return S?S.tur:[]; },rec,draw};
}
