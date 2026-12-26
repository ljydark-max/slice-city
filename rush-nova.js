/* 미스트랄 레인 시즌 필살기 연출 '초신성': 밤하늘이 열리고 등 뒤에 금빛 성좌진이 펼쳐진다.
   화려함만 다르다. 위력과 충전은 다른 필살 색과 똑같다 */
export function initNova(G){
 const {THREE,scene,camera,V,R,clamp,eio,fxAdd,sparks,flashAt,ringAt,later,segs,col,grade,P}=G, U=grade.material.uniforms, INK=0xffc765;
 let made=null, far0=0, spin=0, up=false, going=0;
 // 카메라 멀리보기를 줄여 도시를 걷어내고, 하늘과 성좌진은 늘 맨 뒤에 그린다
 const VS='uniform float w; varying vec3 p; varying vec2 u; void main(){ p=position; u=uv; vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=vec4(q.xy,q.w*mix(.9999,-.98,w*smoothstep(.44,.6,abs(q.x)/max(q.w,.001))),q.w); }';
 const BG=`uniform float t,a,s,k; uniform vec3 c; uniform sampler2D m; varying vec3 p;
 float h(float x){ return fract(sin(x*91.7)*4375.5); }
 void main(){ vec3 d=normalize(p); float rad=acos(clamp(d.z,-1.,1.)), an=atan(d.y,d.x)/6.28318+.5; vec2 u=d.xy/(1.+abs(d.z))*.7;
  vec2 w=vec2(texture2D(m,u*.7+t*.004).g,texture2D(m,u*.7-t*.005+.3).b)-.5; vec4 A=texture2D(m,u*.8+w*.26+vec2(t*.007,0.)), B=texture2D(m,u*2.+w*.34-vec2(0.,t*.009));
  float f=smoothstep(.3,.95,A.r*.65+B.g*.35), e=smoothstep(.42,.95,A.b*.68+B.r*.32), g=smoothstep(.5,.97,A.g*.7+B.b*.3);
  vec3 b=vec3(.003,.003,.016)+vec3(.02,.012,.14)*f+vec3(.36,.02,.36)*e*e+vec3(.0,.12,.4)*g*g+vec3(.9,.5,.28)*pow(e*max(f,g),2.6)*.6;
  float tw=.65+.35*sin(t*3.+u.x*140.+u.y*90.); b+=vec3(.88,.93,1.)*(texture2D(m,u*1.7+.17).a*1.25*tw+texture2D(m,u*3.4+.51).a*.5);
  float ry=0.; for(int i=0;i<3;i++){ float n=26.+float(i)*22.,x=an*n,id=floor(x),v=abs(fract(x)-.5),on=step(.66,h(id+float(i)*31.)),y=fract(rad*.55+(k>.5?-1.:1.)*t*(.5+h(id*3.7)*.9)*(k>.5?3.:1.)+h(id*7.3)); ry+=on*smoothstep(.4,.05,v)*smoothstep(0.,.3,y)*smoothstep(1.,.5,y); }
  float z=exp(-rad*rad*7.)*(.16+.85*s)+exp(-rad*rad*1.6)*.12*s; b=b*(.7+.3*s)+c*ry*s*smoothstep(.12,.7,rad)*(.3+.5*k)+mix(c,vec3(1.,.95,.85),.35)*z;
  gl_FragColor=vec4(b,a);
  #include <colorspace_fragment>
 }`;
 const SG=`uniform sampler2D m; uniform vec3 c; uniform float a,v; varying vec2 u; void main(){ vec2 q=u*2.-1.; float r=length(q), an=atan(q.x,q.y)/6.28318+.5, k=texture2D(m,u).r, on=smoothstep(v,v-.05,an-.001), ed=smoothstep(.045,0.,abs(an-v))*step(v,.995);
  gl_FragColor=vec4(c*(k*(on+ed*3.)+ed*smoothstep(1.,.9,r)*smoothstep(.2,.8,r)*.12)*a,1.);
  #include <colorspace_fragment>
 }`;
 const disc=(N,f)=>{ const cv=document.createElement('canvas'); cv.width=cv.height=N; const x=cv.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,N,N); x.translate(N/2,N/2); x.scale(N/2,N/2); x.strokeStyle=x.fillStyle='#fff'; x.lineCap=x.lineJoin='round'; f(x); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.NoColorSpace; t.anisotropy=8; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; return t; };
 const ring=(x,r,w)=>{ x.lineWidth=w; x.beginPath(); x.arc(0,0,r,0,7); x.stroke(); }, star=(x,X,Y,r,q,n=4,ro=0)=>{ x.beginPath(); for(let i=0;i<n*2;i++){ const a=ro+i*Math.PI/n-Math.PI/2,d=i%2?q:r; x[i?'lineTo':'moveTo'](X+Math.cos(a)*d,Y+Math.sin(a)*d); } x.closePath(); x.fill(); }, seg=(x,a,b,c,d,w)=>{ x.lineWidth=w; x.beginPath(); x.moveTo(a,b); x.lineTo(c,d); x.stroke(); };
 // 바깥 고리에 새긴 열두 별자리(점을 이은 모양). 실제 하늘의 별자리를 단순하게 줄였다
 const ZO=[[[-5,3],[-1,1],[3,-1],[5,-4]],[[-5,-4],[-1,0],[0,1],[5,-3],[0,1],[1,5]],[[-4,-5],[-3,0],[-4,5],[-3,0],[2,0],[4,-5],[2,0],[4,5]],[[0,-5],[0,0],[-4,4],[0,0],[4,4]],[[-5,4],[4,4],[5,0],[1,-1],[0,-4],[3,-5]],[[-5,-3],[-1,-1],[1,2],[5,4],[1,2],[-3,4],[-1,-1],[2,-4]],[[-4,4],[-2,-2],[3,-3],[4,3],[3,-3],[-2,-2]],[[-5,-4],[-3,0],[-1,3],[3,4],[5,1],[4,-1]],[[-4,0],[-1,-3],[2,-1],[1,3],[-3,3],[-1,-3],[2,-1],[5,-4]],[[-5,-2],[0,4],[5,-3],[1,-2],[-5,-2]],[[-5,-1],[-1,-3],[1,0],[5,-1],[1,0],[2,4]],[[-5,-4],[0,4],[5,-2],[3,-4],[5,-2]]];
 function make(){ if(made) return made; const U0=()=>({t:{value:0},w:{value:0},a:{value:0},s:{value:0},k:{value:0},c:{value:col(INK)},m:{value:G.sky()}});
  const bg=new THREE.Mesh(new THREE.SphereGeometry(30,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,uniforms:U0(),vertexShader:VS,fragmentShader:BG})); bg.renderOrder=2; bg.frustumCulled=false;
  const T=[disc(1024,x=>{ ring(x,.985,.011); ring(x,.95,.004); ring(x,.79,.004); ring(x,.765,.013); for(let i=0;i<180;i++){ const a=i*Math.PI/90,l=i%15?i%5?.014:.03:.05; seg(x,Math.sin(a)*.95,Math.cos(a)*.95,Math.sin(a)*(.95-l),Math.cos(a)*(.95-l),.004); } ZO.forEach((Z,i)=>{ x.save(); x.rotate(i*Math.PI/6); seg(x,0,-.79,0,-.95,.005); x.rotate(Math.PI/12); x.translate(0,-.862); x.scale(.0108,.0108); Z.forEach((p,j)=>{ if(j) seg(x,...Z[j-1],...p,.42); }); for(const p of Z) star(x,...p,1.7,.55); x.restore(); }); for(let i=0;i<12;i++){ const a=i*Math.PI/6; star(x,Math.sin(a)*.765,Math.cos(a)*.765,.036,.009,4,-a); } }),
   disc(1024,x=>{ ring(x,.97,.013); ring(x,.925,.004); for(let i=0;i<8;i++) for(const k of [2,3]){ const a=i*Math.PI/4,b=(i+k)*Math.PI/4; seg(x,Math.sin(a)*.925,Math.cos(a)*.925,Math.sin(b)*.925,Math.cos(b)*.925,k===3?.009:.004); } ring(x,.5,.004); ring(x,.47,.01); for(let i=0;i<96;i++){ const a=i*Math.PI/48; x.beginPath(); x.arc(Math.sin(a)*.72,Math.cos(a)*.72,i%4?.0035:.008,0,7); x.fill(); }
     // 차고 기우는 달 여덟
     for(let i=0;i<8;i++){ const a=i*Math.PI/4+Math.PI/8,X=Math.sin(a)*.6,Y=Math.cos(a)*.6,r=.04,f=Math.cos(i*Math.PI/4); x.lineWidth=.004; x.beginPath(); x.arc(X,Y,r,0,7); x.stroke(); x.beginPath(); x.arc(X,Y,r,-Math.PI/2,Math.PI/2,i>4); x.ellipse(X,Y,Math.abs(f)*r,r,0,Math.PI/2,-Math.PI/2,i>4?f<0:f>0); x.fill(); } }),
   disc(512,x=>{ ring(x,.95,.02); ring(x,.86,.006); star(x,0,0,.86,.1); star(x,0,0,.52,.09,4,Math.PI/4); x.globalCompositeOperation='destination-out'; x.beginPath(); x.arc(0,0,.17,0,7); x.fill(); x.globalCompositeOperation='source-over'; ring(x,.17,.014); star(x,0,0,.13,.035); for(let i=0;i<4;i++){ const a=Math.PI/4+i*Math.PI/2; x.beginPath(); x.arc(Math.sin(a)*.7,Math.cos(a)*.7,.045,0,7); x.fill(); ring(x,.7,.003); } })];
  const pl=new THREE.PlaneGeometry(2,2), S=T.map((m,i)=>{ const q=new THREE.Mesh(pl,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,depthTest:true,fog:false,blending:THREE.AdditiveBlending,uniforms:{m:{value:m},c:{value:col(INK)},a:{value:0},v:{value:0}},vertexShader:VS,fragmentShader:SG})); q.renderOrder=3+i; q.frustumCulled=false; return q; });
  const g=new THREE.Group(); g.add(bg,...S); g.visible=false; scene.add(g); return made={g,bg,S}; }
 const SZ=[6,4.2,2], ce=V(), dr=V(), AT=[[.62,.42],[.8,.4],[.98,.36]], VR=[.1,-.17,.3];
 // 화면 가득 뒤집힌 빛: 터지는 순간 딱 한 번
 const inv=v=>{ U.uN.value=v; };
 // 필살기 카메라가 자리를 잡은 뒤에 부른다. m 로봇 자리, s 로봇 크기
 function cam(c,m,s,HOLD,wd=0){ const M=make(),t=c.t,k=c.go?t-HOLD:0,p=c.p,B=M.bg.material.uniforms; if(!up){ up=true; far0=camera.far; spin=0; going=0; } M.g.visible=true; M.bg.position.set(m.x,m.y+3.6*s,m.z); const dt=1/60*(1+p*2+(c.go?5:0)); spin+=dt;
  B.t.value=c.lt; B.w.value=wd; B.a.value=eio(t/.16); B.s.value=c.go?1.25-.5*clamp(k/.7,0,1):t<.72?.1:.18+.72*p*p; B.k.value=c.go?1:0;
  const q=c.go?eio(k/.5):0, br=c.go?2.6*(1-eio((k-.12)/.62))+.35:.5+1.15*p+.35*c.kick; ce.set(m.x,m.y+5*s,m.z); dr.copy(ce).sub(camera.position).normalize(); M.S.forEach((o,i)=>{ const u=o.material.uniforms; o.position.copy(ce).addScaledVector(dr,9.5-i*1.1); o.rotation.set(.1*Math.sin(spin*.5+i),Math.PI+.16*Math.cos(spin*.4+i),spin*VR[i]*3); o.scale.setScalar(SZ[i]*(1+.05*c.kick+(c.go?q*(.55+.3*i):.05*p))); u.v.value=c.go?1.06:1.06*eio((t-AT[i][0])/AT[i][1]); u.a.value=br*(i===2?1.15:1)*(t<AT[i][0]?0:1); });
  const d=camera.position.distanceTo(M.bg.position)+6.5*s; if(Math.abs(camera.far-d)>.05){ camera.far=d; camera.updateProjectionMatrix(); }
  if(c.go&&!going){ going=1; G.flash(.16); } inv(c.go&&k>.015&&k<.085?1:0); }
 // 바르칸의 락온처럼 적진을 보는 동안에는 잠깐 걷는다
 function hide(){ if(!up) return; up=false; made.g.visible=false; inv(0); if(far0){ camera.far=far0; camera.updateProjectionMatrix(); } }
 // 필살기가 나가는 동안 별이 적진으로 떨어진다(눈에만 보이고 피해는 없다)
 function end(){ hide(); const C=[0xffd98a,0xb48bff,0x7fd4ff]; const n=G.touch?12:18; for(let i=0;i<n;i++) later(.12+i*.085,()=>{ const b=G.boss&&G.state==='boss'?G.boss:null, z=b?b.z0+R(-7,9):P.z-R(16,82), q=V(R(-10,10),.4,z), a=q.clone().add(V(R(-16,16),R(46,60),R(-22,6))), c=C[i%3], D=q.clone().sub(a); for(let j=0;j<4;j++) segs.add({a:a.clone().addScaledVector(D,.24*j),b:a.clone().addScaledVector(D,.24*(j+1)+.04),t:-.035*j,l:.2,w:.1+.09*j,c:col(c).multiplyScalar(1.4+j*.5)}); later(.15,()=>{ flashAt(q,26,col(c)); ringAt(q,6.5,.5,c); fxAdd(4,q.clone().setY(1.4),4.2,col(c).multiplyScalar(1.8),V(),.26,{g0:.2}); fxAdd(3,q.clone().setY(1.2),3.4,col(0xffffff).multiplyScalar(1.5),V(),.14,{gr:.5}); sparks(q.clone().setY(1),9,[c,0xffffff,0xffe6b0],20,V(0,.9,0)); }); }); }
 /* ---- 2D 위에 덧그리기 ---- */
 const st4=(x,X,Y,r,a)=>{ x.save(); x.translate(X,Y); x.rotate(a); x.beginPath(); for(let i=0;i<8;i++){ const q=i*Math.PI/4,d=i%2?r*.2:r; x.lineTo(Math.cos(q)*d,Math.sin(q)*d); } x.closePath(); x.fill(); x.restore(); };
 const LN=[[.05,.17],[.13,.13],[.22,.165],[.27,.23],[.2,.28],[.1,.26]], LK=[[0,1],[1,2],[2,3],[3,4],[4,5],[2,4]];
 function draw(x,w,h,c,at){ const t=c.t; x.save(); x.globalCompositeOperation='lighter'; x.fillStyle=x.strokeStyle='#ffdc9a'; const f=c.go?1-eio((t-1.15)/.3):eio((t-.5)/.3); // 양쪽 귀퉁이에서 별자리가 이어진다
  if(f>.01) for(const q of [0,1]){ const X=v=>(q?1-v:v)*w,Y=v=>h*(.02+v*.92+(q?.03:0)); LK.forEach(([a,b],i)=>{ const u=clamp((t-.55-i*.09)/.16,0,1); if(!u) return; const A=LN[a],B=LN[b]; x.globalAlpha=.55*f; x.lineWidth=1.3; x.beginPath(); x.moveTo(X(A[0]),Y(A[1])); x.lineTo(X(A[0]+(B[0]-A[0])*u),Y(A[1]+(B[1]-A[1])*u)); x.stroke(); }); LN.forEach((p,i)=>{ const u=clamp((t-.5-i*.09)/.12,0,1); if(!u) return; x.globalAlpha=f*(.7+.3*Math.sin(t*6+i*2)); st4(x,X(p[0]),Y(p[1]),(i%2?6:9)*(2-u),0); }); }
  if(t>.8&&!c.go){ const H=(i,q)=>{ const v=Math.sin((i+1)*q)*43758.5; return v-Math.floor(v); }, R0=Math.hypot(w,h)*.5; for(let i=0;i<10+c.p*16;i++){ const u=(c.lt*(.35+H(i,3.7)*.4)+H(i,7.1))%1,a=H(i,12.9)*6.283+u*1.4,r=R0*(1-u)*(1-u)+16; x.globalAlpha=Math.min(1,u*3)*(1-u*.3); x.fillStyle=i%3?'#ffdc9a':'#c9b0ff'; st4(x,at.x+Math.cos(a)*r,at.y+Math.sin(a)*r,(4+7*H(i,5.3))*(1.2-u*.6),u*3); } }
  if(c.go){ const k=t-1.15,n=26; for(let i=0;i<n;i++){ const a=i/n*6.283+.3*Math.sin(i*7),v=.55+.45*Math.abs(Math.sin(i*3.3)),r=Math.hypot(w,h)*.62*v*(1-Math.pow(1-clamp(k/.7,0,1),3)); x.globalAlpha=clamp(1.3-k*1.7,0,1); x.fillStyle=i%3?'#ffdc9a':i%2?'#c9b0ff':'#ffffff'; st4(x,at.x+Math.cos(a)*r,at.y+Math.sin(a)*r,(7+9*v)*(1-.4*clamp(k,0,1)),k*4+i); } }
  x.restore(); }
 const ink=(x,z)=>{ const g=x.createLinearGradient(0,-z*.5,0,z*.45); g.addColorStop(0,'#ffffff'); g.addColorStop(.45,'#fff1c9'); g.addColorStop(.52,'#ffc765'); g.addColorStop(1,'#fff0c4'); return g; };
 // 이름판 위의 작은 글자
 function label(x,w,z,k,F){ const s=Math.min(w*.052,24); x.save(); x.globalAlpha*=clamp((k-.1)/.12,0,1); x.font=`${s}px ${F}`; x.textAlign='center'; x.textBaseline='middle'; const S='성좌 강림 · 초신성',L=x.measureText(S).width/2,y=-z*.58-s*.95; x.fillStyle='rgba(14,7,38,.82)'; x.fillRect(-L-s*1.9,y-s*.78,L*2+s*3.8,s*1.5); x.fillStyle='#ffdc9a'; x.fillText(S,0,y); for(const q of [-1,1]) st4(x,q*(L+s*.95),y-s*.05,s*.42,0); x.restore(); }
 return {INK,cam,hide,end,draw,ink,label,make,get up(){return up;}};
}
