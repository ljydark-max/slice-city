/* 우주 전장: 부서진 함대 사이를 난다.
   하늘(성운·고향 별·해) · 전함 갑판(긴 조각) · 갑판 사이 빈 우주 · 떠다니는 함대와 소행성.
   floor(z)가 바닥이 있는 곳인지 알려 준다. 별이 꺼지는 정도는 dark(0~1). */
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export function initSpace(G){
const {scene,camera,V,R,clamp,col,P,EU,HOLE,envT,noi,touch,part,box,mk,M4,fxAdd,glow,sparks,chip,zap,gl,arrT,blds,gate,sn}=G;
const HP=Math.PI/2,TAU=Math.PI*2,_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=V(),_p=V(),UP=V(0,1,0);
let on=false,T=0,want=null;

/* ---------- 하늘 ---------- */
const U={tS:{value:null},tP:{value:null},sd:{value:V(.215,.30,-.93).normalize()},sg:{value:V(1,.93,.80)},pd:{value:V(-.155,.15,-.975).normalize()},px:{value:V()},py:{value:V()},pr:{value:.205},ec:{value:0},ed:{value:V(0,.18,-1).normalize()},ex:{value:1},sb:{value:1},tt:EU.eT};
const planetAt=(d,r)=>{ U.pd.value.copy(d).normalize(); U.px.value.crossVectors(U.pd.value,UP).normalize(); U.py.value.crossVectors(U.px.value,U.pd.value); U.pr.value=r; }; planetAt(U.pd.value.clone(),.205);
const sky=new THREE.Mesh(new THREE.SphereGeometry(2250,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:`uniform sampler2D tS,tP; uniform vec3 sd,sg,pd,px,py,ed; uniform float pr,ec,ex,sb,tt; varying vec3 vP;
 float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
 float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
 vec3 star(vec3 p,float n,float th){ vec3 a=abs(p); vec2 q; float f; if(a.z>=a.x&&a.z>=a.y){ q=p.xy/a.z; f=p.z>0.?1.:2.; } else if(a.x>=a.y){ q=p.zy/a.x; f=p.x>0.?3.:4.; } else { q=p.xz/a.y; f=p.y>0.?5.:6.; }
  vec2 g=q*n,i=floor(g); float h=H(i+f*37.); if(h<th) return vec3(0.); float m=(h-th)/(1.-th),k=H(i+f*5.+2.),d=length(fract(g)-.2-.6*vec2(H(i+f*11.+3.),H(i+f*7.+9.))); m*=m; m*=m; vec3 c=k<.3?vec3(1.,.74,.5):k<.6?vec3(.68,.84,1.):vec3(1.);
  return c*(smoothstep(.075+.05*m,.0,d)*(.5+5.*m)+smoothstep(.45,0.,d)*m*.35)*(.86+.14*sin(tt*(1.5+3.*k)+h*90.)); }
 void main(){ vec3 p=normalize(vP); vec2 uv=vec2(atan(p.x,-p.z)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.1415927+.5); vec3 c=texture2D(tS,uv).rgb; float ds=smoothstep(.0,.05,c.b-c.r*.55+.012); c=(c*c*1.45+c*.2)*ex;
  vec3 st=(star(p,34.,.80)+star(p,78.,.86)*.55)*sb*ds; float s=max(dot(p,sd),0.);
  // 고향 별
  float z=dot(p,pd); if(z>.2){ vec2 q=vec2(dot(p,px),dot(p,py))/(z*tan(pr)*1.09); if(max(abs(q.x),abs(q.y))<1.){ vec4 t=texture2D(tP,q*.5+.5); vec3 l=t.rgb+t.rgb*t.rgb*.7; float o=smoothstep(.9185,.912,length(q)); c=mix(c,vec3(0.),o)+l*1.05; st*=1.-o; } }
  vec3 sun=sg*(pow(s,22.)*.055+pow(s,260.)*.38+pow(s,2600.)*2.4+smoothstep(.99962,.99982,s)*14.);
  // 별이 꺼진다: 어둠이 한 점에서 번져 나간다
  if(ec>0.){ float an=acos(clamp(dot(p,ed),-1.,1.))+(N(uv*vec2(26.,13.)+tt*.05)-.5)*.34+(N(uv*vec2(80.,40.))-.5)*.1,e=ec*3.9-.5,k=smoothstep(e-.30,e+.12,an); c*=mix(.055,1.,k); st*=k; sun*=mix(.0,1.,k); c+=vec3(1.,.34,.42)*k*(1.-k)*4.*.22*smoothstep(0.,.1,ec)*smoothstep(1.,.85,ec); }
  gl_FragColor=vec4(c+st+sun,1.);
#include <colorspace_fragment>
}`})); sky.renderOrder=-1; sky.frustumCulled=false; sky.visible=false; scene.add(sky);

/* ---------- 전함 겉면 재질: 블렌더에서 구운 타일 석 장(장갑판·기계 설비·갑판) ---------- */
const HU={hA:{value:null},hN:{value:null},hNo:{value:noi},uFar:{value:700},uH:HOLE,hT:EU.eT};
{ const f=v=>new Uint8Array(12).map((_,i)=>v[i%4]); HU.hA.value=arrT(f([86,94,108,60]),1,THREE.SRGBColorSpace,3); HU.hN.value=arrT(f([128,128,140,0]),1,THREE.NoColorSpace,3); }
const DITH='float hD(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n';
const hullM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,metalness:1,envMap:envT,envMapIntensity:1.25});
hullM.onBeforeCompile=q=>{ Object.assign(q.uniforms,HU); q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 cU; varying vec3 cW,cO;').replace('#include <begin_vertex>','#include <begin_vertex>\ncU=uv; cO=normal;').replace('#include <project_vertex>','#include <project_vertex>\ncW=(modelMatrix*vec4(transformed,1.)).xyz;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
 uniform highp sampler2DArray hA,hN; uniform sampler2D hNo; uniform float uFar,hT; uniform vec3 uH[6]; varying vec2 cU; varying vec3 cW,cO; ${DITH}
 float hh(vec2 p){ return fract(sin(dot(p,vec2(41.73,289.31)))*4375.85); }
 mat3 hTF(vec3 e,vec3 n,vec2 u){ vec3 q0=dFdx(e),q1=dFdy(e); vec2 s0=dFdx(u),s1=dFdy(u); vec3 a=cross(q1,n),b=cross(n,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); d=d==0.?0.:inversesqrt(d); return mat3(T*d,B*d,n); }`).replace('void main() {',`void main() {
 for(int i=0;i<6;i++) if(uH[i].z>0.&&cW.y>-3.6&&length(cW.xz-uH[i].xy)<uH[i].z) discard; if(vViewPosition.z>uFar*(.86+.14*hD(gl_FragCoord.xy))) discard;`).replace('#include <map_fragment>',`
 float cL=floor(cU.x/64.),up=step(.7,abs(cO.y)); vec2 cV=vec2(cU.x-cL*64.,cU.y),cS=vec2(20.,16.); float ly=cL; if(up>.5){ cV=vec2(cW.x,-cW.z)/20.; ly=2.; cS=vec2(20.); } else if(cL>1.5){ cV*=vec2(1.6,1.3); cS=vec2(12.5,12.3); ly=cL>6.5?1.:2.; }
 vec4 cC=texture(hA,vec3(cV,ly)),cM=texture(hN,vec3(cV,ly)); vec2 wq=up>.5?cW.xz:vec2(cW.x+cW.z,cW.y); float n1=texture2D(hNo,wq*.0093).r,n2=texture2D(hNo,wq*.041+.3).g,n3=texture2D(hNo,wq*.19+.7).r,ax=abs(cW.x),fp=fwidth(ax)*.8+.004,em=0.; vec3 eA=vec3(0.);
 float bn=smoothstep(.60,.78,n1*.75+n2*.25); vec3 bc=cC.rgb*mix(.78,1.24,n2)*(1.-.62*bn)*(up>.5&&abs(cW.y)<.3?mix(vec3(.50,.55,.62),vec3(.74,.75,.76),n1):vec3(1.));
 if(cL>6.5){ bc*=.55; eA+=vec3(1.7,.46,.07)*smoothstep(.52,.86,n2*.5+n3*.5)*.7; }
 // 활주로 표시: 테두리 줄, 가운데 점선, 앞을 가리키는 화살, 앞으로 달리는 유도등
 if(up>.5&&ax<15.&&abs(cW.y)<.2){ float fz=fwidth(cW.z)*.8+.004,wr=smoothstep(.2,.42,n3*.6+n2*.4),wl=smoothstep(.10+fp,.10-fp,abs(ax-12.7)),pz=mod(cW.z,14.); wl=max(wl,smoothstep(.14+fp,.14-fp,ax)*smoothstep(0.,fz,pz)*smoothstep(6.+fz,6.,pz));
  float hz=step(13.5,ax)*step(ax,14.6),hs=smoothstep(-.06,.06,sin((cW.z+cW.x*sign(cW.x))*3.1416/1.1)); bc=mix(bc,mix(vec3(.022,.022,.024),vec3(.62,.36,.035),hs)*(.65+.6*n3),hz*mix(.35,.95,wr));
  float cz=mod(cW.z-ax*.62,72.),ch=smoothstep(0.,fz,cz)*smoothstep(1.5+fz,1.5,cz)+smoothstep(3.,3.+fz,cz)*smoothstep(4.5+fz,4.5,cz); bc=mix(bc,vec3(.50,.17,.03)*(.7+.5*n3),min(ch,1.)*step(ax,8.6)*mix(.3,.9,wr)); bc=mix(bc,vec3(.55,.56,.55)*(.7+.5*n3),wl*mix(.3,.9,wr));
  vec2 lp=vec2(ax-13.05,mod(cW.z,4.)-2.); float ld=length(lp),id=floor(cW.z/4.),run=exp(-fract(-id*.055+hT*1.15)*5.5),lit=step(.16,hh(vec2(id,sign(cW.x)))); bc=mix(bc,vec3(.02),smoothstep(.26+fp,.26-fp,ld)); eA+=vec3(.45,1.5,2.0)*(smoothstep(.17+fp,.17-fp,ld)+.10*smoothstep(1.1,0.,ld))*(.22+2.6*run)*lit; }
 diffuseColor.rgb*=bc; { float g0=hh(floor(cV*vec2(4.,3.))+ly*7.),on=step(.38,g0)*(g0>.86?step(.3,fract(hT*(3.+7.*g0)+sin(hT*23.*g0)*.6)):1.); eA+=cC.rgb*smoothstep(.62,.95,cC.a)*1.7*on; }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(cM.b+.22*(n2-.5)+.3*bn+up*.16,.08+up*.36,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=cC.a<.5?min(1.,cC.a*1.7)*(1.-.7*bn):0.;').replace('#include <normal_fragment_maps>',`{ mat3 cF=hTF(-vViewPosition,normal,cV*cS); vec3 m=vec3(cM.rg*2.-1.,1.); m.xy*=1.25; m.z=sqrt(max(.04,1.-dot(m.xy,m.xy))); normal=normalize(cF*m); }`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=eA;').replace('#include <opaque_fragment>','{ float r=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.); outgoingLight+=vec3(.035,.085,.105)*r; }\n#include <opaque_fragment>'); }; hullM.customProgramCacheKey=()=>'hull1';
const litM=new THREE.MeshBasicMaterial({vertexColors:true}); litM.color.setRGB(2.1,2.1,2.1);

/* ---------- 부서진 전함과 소행성 ---------- */
const rockM=new THREE.MeshStandardMaterial({color:0x8d8078,roughness:1,metalness:0,envMap:envT,envMapIntensity:.55});
rockM.onBeforeCompile=q=>{ q.uniforms.hNo=HU.hNo; q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP,oN;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position; oN=normal;'); q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D hNo; varying vec3 oP,oN; ${DITH} vec4 tri(float k){ vec3 w=pow(abs(normalize(oN)),vec3(4.)); w/=w.x+w.y+w.z; return texture2D(hNo,oP.yz*k)*w.x+texture2D(hNo,oP.xz*k+.3)*w.y+texture2D(hNo,oP.xy*k+.6)*w.z; }`).replace('#include <map_fragment>',`{ float a=tri(.42).r,b=tri(1.5).g,c=tri(4.6).r; diffuseColor.rgb*=(.36+.62*a*b*1.8+.34*c)*mix(vec3(1.05,.97,.9),vec3(.82,.9,1.02),a); }`).replace('#include <normal_fragment_maps>',`{ float h0=tri(1.5).g*.6+tri(4.6).r*.4; vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); vec3 g=sign(dt)*(dFdx(h0)*r1+dFdy(h0)*r2); float l=length(dx)+1e-6; normal=normalize(abs(dt)*normal-g*l*min(9.,.9/l)); }`); }; rockM.customProgramCacheKey=()=>'rock1';
const rockMM=rockM.clone(); { const f=rockM.onBeforeCompile; rockMM.envMap=envT; rockMM.envMapIntensity=.7; rockMM.onBeforeCompile=q=>{ f(q); q.uniforms.hT=EU.eT; q.vertexShader=q.vertexShader.replace('varying vec3 oP,oN;','attribute vec2 aP; varying vec2 vP; varying vec3 oP,oN;').replace('oP=position;','oP=position; vP=aP;'); q.fragmentShader=q.fragmentShader.replace('varying vec3 oP,oN;','uniform float hT; varying vec2 vP; varying vec3 oP,oN;').replace('#include <emissivemap_fragment>','{ float a=tri(.33).g,b=tri(1.1).r,v=smoothstep(.055,.0,abs(a-.5+.12*(b-.5)))*smoothstep(.35,.6,b); totalEmissiveRadiance+=mix(vec3(1.5,.16,.26),vec3(4.2,2.,1.8),v)*v*(1.1+.5*sin(hT*3.+vP.x*7.)); totalEmissiveRadiance+=(vec3(.55,.36,.2)+diffuseColor.rgb*2.2)*vP.y; }').replace('#include <opaque_fragment>','{ float r=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.5); outgoingLight+=vec3(.10,.17,.20)*r; }\n#include <opaque_fragment>'); }; rockMM.customProgramCacheKey=()=>'rock2'; }
// 소행성 모양: 잡음으로 울퉁불퉁하게 하고 충돌 자국을 판다
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function rockGeo(seed,det,sq){ const r=rnd(seed),g=mergeVertices(new THREE.IcosahedronGeometry(1,det).deleteAttribute('normal').deleteAttribute('uv')),p=g.attributes.position,v=V(),C=Array.from({length:9},()=>[V(r()-.5,r()-.5,r()-.5).normalize(),.22+.34*r()]),W=Array.from({length:22},(_,i)=>[V(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(1.6*Math.pow(1.17,i)),r()*TAU,.21*Math.pow(.86,i)]); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).normalize(); let h=1; for(const [k,a,b] of W) h+=Math.sin(v.dot(k)*2+a)*b; for(const [c,s] of C){ const d=v.distanceTo(c)/s; if(d<1.35) h+=d<1?-.26*s*(1-d*d):.16*s*(1.35-d)/.35*(d-1)/.35*1.6; } p.setXYZ(i,v.x*h*sq[0],v.y*h*sq[1],v.z*h*sq[2]); } g.computeVertexNormals(); return g; }
const RG=[[11,9,[1,.78,.9]],[29,8,[1.25,.8,.86]],[53,8,[.86,.9,1.2]]].map(a=>rockGeo(a[0],touch?a[1]-2:a[1],a[2])), RN=touch?26:40;
const rocks=RG.map((g,k)=>{ const I=new THREE.InstancedMesh(g,rockM,RN); I.frustumCulled=false; I.visible=false; I.userData.L=Array.from({length:RN},(_,i)=>{ const f=i/RN,sd=R()<.5?-1:1,far=f>.55; return {x:sd*(far?R(120,520):R(30,120)),y:far?R(-170,190):R(-42,58),z:R(1500),s:far?R(5,22)*(R()<.12?2.2:1):Math.pow(R(),2.2)*6+.7,a:R(TAU),b:R(TAU),w:R(-.22,.22)}; }); scene.add(I); return I; });
{ const mkI=(g,n)=>{ const q=g.clone(); q.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(THREE.DynamicDrawUsage)); const I=new THREE.InstancedMesh(q,rockMM,n); I.frustumCulled=false; I.count=0; I.cap=n; I.castShadow=true; I.setColorAt(0,new THREE.Color(1,1,1)); scene.add(I); return I; }; ['rk0','rk1','rk2'].forEach((k,i)=>{ const I=mkI(RG[i],26); G.KIM[k]={hi:I,lo:I}; }); }
const FLT=[[-150,-26,-330,300,.05,.42,-.12],[190,34,-620,380,-.1,-.5,.2],[-330,70,-980,460,.12,2.5,.3],[260,-90,-1160,420,.3,.9,-.4],[-95,-74,-820,240,-.25,-1.2,.5],[430,130,-1500,560,.1,-2.2,-.2],[-520,-40,-1650,620,-.15,.3,.15],[120,-150,-1900,520,.5,1.7,.8],[-230,150,-2050,420,-.4,-.8,-.6],[620,-30,-2250,640,.05,2.9,.1]];
let ships=null; const fleet=FLT.map(a=>({x:a[0],y:a[1],z:-a[2],s:a[3],rx:a[4],ry:a[5],rz:a[6]}));
const farM=M=>{ M.envMap=envT; M.envMapIntensity=1.1; M.onBeforeCompile=q=>{ q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+DITH).replace('#include <opaque_fragment>','{ float r=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.); outgoingLight+=vec3(.04,.10,.125)*r; }\n#include <opaque_fragment>'); }; M.customProgramCacheKey=()=>'fleet1'; return M; };
let towerG=null; const dk=[];
// 우주 배경 파일은 이 챕터에 들어갈 때만 받는다
function load(){ return want||(want=(async()=>{ const S=touch?768:1024,c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d',{willReadFrequently:true}); g.setTransform(1,0,0,-1,0,S);
  const im=async n=>{ const r=await fetch('rush-assets/ct_'+n+'.jpg'); if(!r.ok) throw new Error(n); return createImageBitmap(await r.blob()); },px=b=>{ g.drawImage(b,0,0,S,S); return g.getImageData(0,0,S,S).data; },A=new Uint8Array(S*S*12),B=new Uint8Array(S*S*12);
  const tx=(f,s)=>new Promise((ok,no)=>new THREE.TextureLoader().load('rush-assets/'+f,t=>{ t.colorSpace=THREE.SRGBColorSpace; t.wrapS=s?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping; if(s===1){ t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; } else t.anisotropy=4; ok(t); },undefined,no));
  const mdl=f=>new Promise((ok,no)=>gl.load('rush-assets/'+f+'.glb',q=>{ const o={}; let k=1; q.scene.updateMatrixWorld(true); q.scene.traverse(m=>{ if(m.isMesh){ o[m.name]=m; k=m.matrixWorld.getMaxScaleOnAxis(); } }); ok({o,k}); },undefined,no));
  await Promise.all([Promise.all(['hulla','hullb','deck'].map(async(n,k)=>{ const [x,y,z]=(await Promise.all(['_c','_n','_o'].map(q=>im(n+q)))).map(px); for(let i=0,j=k*S*S*4;i<x.length;i+=4,j+=4){ A[j]=x[i]; A[j+1]=x[i+1]; A[j+2]=x[i+2]; A[j+3]=z[i+2]; B[j]=y[i]; B[j+1]=y[i+1]; B[j+2]=z[i+1]; B[j+3]=z[i]; } })).then(()=>{ HU.hA.value=arrT(A,S,THREE.SRGBColorSpace,3); HU.hN.value=arrT(B,S,THREE.NoColorSpace,3); }),
   ...['ct_deck_c.jpg','ct_deck_n.jpg'].map((f,i)=>tx(f,2).then(t=>{ t.colorSpace=i?THREE.NoColorSpace:THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(.4,.4); dk[i]=t; })), tx('sp_sky.webp',1).then(t=>U.tS.value=t), tx('sp_planet.webp').then(t=>U.tP.value=t),
   mdl('sp_ship').then(({o,k})=>{ const M=farM(o.hi.material),mk1=(m,n)=>{ const I=new THREE.InstancedMesh(m.geometry,M,n); I.frustumCulled=false; I.count=0; I.userData.k=k; I.visible=on; scene.add(I); return I; }; ships=[mk1(o.hi,3),mk1(o.lo,FLT.length)]; }),
   mdl('sp_tower').then(({o,k})=>{ const m=o.hi.material; farM(m); towerG={g:o.hi.geometry,m,k}; })]); })().catch(e=>{ console.warn('우주 배경을 못 불러옴',e); want=null; })); }

/* ---------- 갑판 조각 ---------- */
const segs=[],WT=[0xffffff,0xdfe4ec,0xc9d0dc,0xeee6d8],DK=0x6d7480,tint=()=>WT[R(4)|0]; let nextS=60,segN=0;
const cy=(r0,r1,h,x,y,z,c,n=14,rx=0,ry=0,rz=0)=>part(new THREE.CylinderGeometry(r0,r1,h,n),c,M4(x,y,z,rx,ry,rz));
// 갈가리 찢긴 단면: 판이 들쭉날쭉 튀어나오고 휜 뼈대와 관이 삐져나온다. d: 앞 1, 뒤 -1
function torn(B,A,z,d,L,Q){ for(let x=-36;x<36;){ const w=Math.min(36-x,R(3,7.5)),p=R(.3,Math.abs(x+w/2)<14?4:8.5); B(w,2.2,p,x+w/2,-1.1,z+d*p/2,tint()); if(R()<.62) Q.push(box(w*R(.4,.96),R(.1,.32),.12,x+w/2+R(-.3,.3),-R(.3,1.9),z+d*(p+.02),R()<.6?0xff6a1e:0xffb04a)); if(R()<.5) B(w*.5,.25,p*.5,x+w/2,-.6,z+d*(p+R(.4,1.4)),DK,{rx:d*R(.2,.9),rz:R(-.4,.4)}); x+=w; }
  if(d<0) return; for(const y of [-6.4,-11.6,-16.8]) for(let x=-34;x<34;){ const w=Math.min(34-x,R(5,11)),p=R(.2,6); B(w,.7,12+p,x+w/2,y,z-7+p/2,tint()); if(R()<.4) Q.push(box(w*R(.3,.9),R(.08,.2),.1,x+w/2,y+R(-.2,.2),z-1+p+.02,0xff6a1e)); if(R()<.35) Q.push(box(R(1,2.4),.14,.3,x+w/2,y-.42,z-R(1,5),0xffc27a)); x+=w; }
  B(69,18,1,0,-10.5,z-14,0xb9c0cc,{f:1,du:(R(4)|0)*.25}); for(let x=-31;x<33;x+=R(7,12)) B(.7,15.5,11+R(-2,3),x,-9.6,z-7,tint());
  for(const y of [-3.6,-8.6,-13.8]) for(let i=0;i<5;i++) B(R(2,6),R(1.4,3.6),R(3,8),R(-31,31),y-R(0,.8),z-R(6,11),DK,{f:R()<.5?1:0,du:(R(4)|0)*.25}); for(let i=0;i<13;i++) B(.34,.34,R(4,12),R(-34,34),R(-17,-1),z+R(-1,3),DK,{rx:R(-.55,.55),ry:R(-.6,.6)}); for(let i=0;i<9;i++){ const r=R(.2,.6),l=R(5,12); A.push(cy(r,r,l,R(-33,33),R(-16,-2.6),z+R(-2,2.4),i%3?DK:0x9a6a48,9,HP+R(-.16,.16),0,R(-.2,.2))); } }
const lit=(L,w,h,d,x,y,z,c)=>L.push(box(w,h,d,x,y,z,c));
const AMB=0xff9a3a,RED=0xff3a20,CYN=0x7fdcff;
function gantry(B,A,Q,z,k){ // 갑판 위를 가로지르는 문틀. k: 0 온전, 1 왼쪽만, -1 오른쪽만
  for(const s of [-1,1]){ if(k===s) { B(2,R(6,13),2.4,s*18.4,4,z,tint(),{rz:s*R(.05,.2)}); continue; } B(2,27,2.4,s*18.4,13.5,z,tint()); B(3.4,2.4,4,s*18.4,1.2,z,DK); B(.7,9,.7,s*15.6,23.6,z,DK,{rz:s*-.72}); lit(Q,.18,9,.3,s*17.32,10,z+.6,k?RED:AMB); for(let y=5;y<25;y+=5) B(2.3,.5,2.7,s*18.4,y,z,DK); }
  if(!k){ B(38.8,2.6,2.6,0,28,z,0xd2d8e2,{f:1,du:(R(4)|0)*.25}); B(38.8,.4,3.2,0,26.6,z,DK); for(let x=-15;x<=15;x+=3) if(R()<.8) lit(Q,1.5,.16,.5,x,26.34,z,AMB); } else B(19,2.4,2.4,-k*8.6,25.4,z,0xd2d8e2,{rz:-k*R(.14,.3)}); }
function ribs(B,A,Q,z,L){ // 뚫린 격납고: 갈비뼈처럼 늘어선 뼈대와 군데군데 남은 지붕·벽
  for(let i=0,n=Math.floor(L/14);i<=n;i++){ const zz=z-i*14; for(const s of [-1,1]){ B(2.4,25,2.6,s*18.6,12.5,zz,tint()); B(2.2,13,2.4,s*13.7,28.6,zz,tint(),{rz:s*.82}); lit(Q,.16,7,.26,s*17.34,9,zz+.8,i%3?AMB:RED); if(i<n&&R()<.72) B(1.4,R(9,24),13.6,s*19.6,R(5,12),zz-7,tint(),{f:R()<.6?0:1,du:(R(4)|0)*.25}); if(R()<.4) B(.3,.3,R(5,9),s*R(10,16),R(24,30),zz-R(3,8),DK,{rx:R(-.5,.5),ry:R(-.4,.4)}); }
    B(20,2.2,2.6,0,32.9,zz,DK); if(i<n&&R()<.6) B(R(12,24),1.1,13.2,R(-4,4),34.4,zz-7,tint()); if(i<n) for(const s of [-1,1]) if(R()<.5) B(11,.9,13.4,s*14.4,29.6,zz-7,tint(),{rz:s*.82}); } }
function deck(z0,L,k){ const A=[],Q=[],B=(...a)=>A.push(box(...a)); const g=new THREE.Group(); g.position.z=z0; B(72,2.2,L,0,-1.1,-L/2,0xffffff); torn(B,A,0,1,L,Q); torn(B,A,-L,-1,L,Q); for(const s of [-1,1]) B(2,16,L-3,s*35,-9.9,-L/2,0xffffff,{f:0});
  for(const s of [-1,1]){ for(let z=2;z<L-9;z+=8){ const t=R(); if(t<.8) B(1.3,1.2,7.5,s*15.7,.6,-z-4,tint()); else if(t<.92) B(1.2,.6,R(2,5),s*15.8,.3,-z-4,DK,{ry:R(-.3,.3)}); if(t<.8&&R()<.5) lit(Q,.1,.12,2.4,s*15.02,.86,-z-4,CYN); } A.push(cy(.34,.34,L-8,s*17.3,.5,-L/2,DK,9,HP),cy(.2,.2,L-8,s*17.95,.34,-L/2,0x9a6a48,8,HP)); }
  if(k==='rib') ribs(B,A,Q,-12,L-26); else for(let z=R(26,46);z<L-12;z+=R(52,86)) gantry(B,A,Q,-z,R()<.62?0:R()<.5?1:-1);
  const m=mk(A,hullM); m.castShadow=true; g.add(m); if(Q.length){ const l=mk(Q,litM,false); l.receiveShadow=false; g.add(l); } scene.add(g);
  const S={g,z0,z1:z0-L,k,fi:[]}; for(let i=0;i<2+R(3);i++) S.fi.push({x:R()<.5?-R(17,33):R(17,33),y:R(0,1),z:z0-R(L),s:R(1.2,2.4),n:R()}); for(let i=0;i<3;i++) S.fi.push({x:R(-30,30),y:R(-15,-3),z:z0+R(0,2),s:R(1.6,3),n:R()}); segs.push(S);
  if(k!=='rib') for(const s of [-1,1]) for(let z=z0-15;z>z0-L+13;z-=R(24,33)) if(R()<.8) struct(s*25.8,z); return S; }

/* ---------- 갑판 위 구조물: 건물처럼 잘리고 무너진다 ---------- */
const rotY=(L,a)=>{ const c=Math.cos(a),s=Math.sin(a); for(const q of L) for(let i=0;i<q.p.length;i+=3){ const x=q.p[i],z=q.p[i+2]; q.p[i]=x*c+z*s; q.p[i+2]=z*c-x*s; } return L; };
const ST={
 // 3연장 주포
 gun(B,A,s){ A.push(cy(7.2,7.6,2.6,0,1.3,0,tint(),22),cy(6.1,6.1,1.4,0,3.2,0,DK,22)); const T=[],b=(...a)=>T.push(box(...a)),e=R(.06,.34); b(9.6,4.4,10.5,0,6,1.6,tint()); b(9.2,.7,6.6,0,6.9,-5.4,tint(),{rx:-.52}); for(const q of [-1,1]){ b(1.3,3.8,11.5,q*5.2,5.9,1,tint()); b(.9,1.4,3,q*3.6,8.6,3.4,DK); } b(3.2,1.5,3.4,0,8.9,3.6,0xc9d0dc); for(const q of [-3,0,3]){ T.push(cy(.62,.86,14,q,6.4+Math.sin(e)*7,-4-Math.cos(e)*7,DK,12,-HP+e),cy(1.05,1.05,2.4,q,6.4+Math.sin(e)*2.4,-4-Math.cos(e)*2.4,tint(),12,-HP+e),cy(.95,.95,1.3,q,6.4+Math.sin(e)*13.6,-4-Math.cos(e)*13.6,0x4c525c,12,-HP+e)); } rotY(T,R(-.9,.9)+(R()<.25?Math.PI:0)); A.push(...T); return 10; },
 // 층층이 쌓인 함교
 blk(B,A,s){ const h1=R(5,9),h2=R(4,9),h3=R(3,7),du=()=>(R(4)|0)*.25; B(15,h1,20,0,h1/2,0,tint(),{f:0,du:du(),dv:R(1)}); B(15.8,.7,20.8,0,h1+.2,0,DK); B(11,h2,14.5,-s*1.4,h1+h2/2,-1,tint(),{f:R()<.5?0:1,du:du(),dv:R(1)}); B(11.8,.6,15.3,-s*1.4,h1+h2+.1,-1,DK); B(6.4,h3,8,-s*2.4,h1+h2+h3/2,-2,tint(),{f:0,du:du(),dv:R(1)}); const H=h1+h2+h3; B(7.6,.5,9.2,-s*2.4,H,-2,DK); B(.7,h1*.8,8,s*7.7,h1*.45,R(-4,4),0xffffff,{f:1,du:du()}); A.push(cy(.16,.26,R(7,13),-s*2.4,H+4.5,-3,DK,7),cy(.1,.14,R(5,9),-s*1,H+3,0,DK,6),cy(2.2,.5,1,-s*4,H+1.6,1,0xc9d0dc,18,.7,s*.5)); B(3.6,.22,.4,-s*2.4,H+6,-3,DK); B(2.4,1.6,2.4,s*3.6,h1+1,6,tint()); A.push(cy(.9,1.1,2.4,s*4.4,h1+1.4,-6.4,DK,12),cy(.26,.3,5,s*4.4,h1+2.6,-9,DK,8,-HP+.2)); return H+2; },
 // 열을 뿜는 굴뚝
 stk(B,A,s){ B(15,3.2,20,0,1.6,0,tint(),{f:1,du:(R(4)|0)*.25}); B(15.6,.5,20.6,0,3.3,0,DK); let H=0; for(let i=0;i<3+(R(2)|0);i++){ const r=R(1.9,3.1),h=R(8,16),x=R(-4,4),z=-7+i*4.8; H=Math.max(H,h); A.push(cy(r,r*1.12,h,x,3.4+h/2,z,tint(),18),cy(r*1.14,r*1.14,.8,x,3.4+h*.42,z,DK,18),cy(r*1.16,r*1.04,1.3,x,3.4+h,z,DK,18)); } return H+4; },
 // 열린 미사일 발사구
 sil(B,A,s){ B(15,2.6,20,0,1.3,0,tint(),{f:0,du:(R(4)|0)*.25}); for(let i=0;i<6;i++){ const x=(i%2?1:-1)*3.5,z=-6.4+(i>>1)*6.4; A.push(cy(2.5,2.7,.8,x,2.9,z,DK,18)); if(R()<.55) A.push(cy(2.3,2.3,.4,x,3.5,z,0xffffff,18)); else A.push(cy(2.3,2.3,.4,x+(i%2?2.5:-2.5),5.1,z,0xffffff,18,0,0,(i%2?-1:1)*1.35),cy(.02,1.1,2.4,x,3.6,z,0xd87a48,12)); } B(4,5,4,-s*4.6,4.8,8,tint(),{f:0}); return 7; } };
function struct(x,z){ const s=-Math.sign(x)||1,t=R(); if(t<.16&&towerG){ const m=new THREE.Mesh(towerG.g,towerG.m); m.scale.setScalar(towerG.k*R(34,48)); m.position.set(x*1.12,-.6,z); m.rotation.y=(R()<.5?0:Math.PI)+R(-.4,.4); m.castShadow=m.receiveShadow=true; scene.add(m); props.push(m); return; }
  const k=t<.40?'gun':t<.74?'blk':t<.87?'stk':'sil',A=[],B=(...a)=>A.push(box(...a)),h=ST[k](B,A,s),m=mk(A,hullM); m.position.set(x,0,z); scene.add(m); const b={m,mat:hullM,parts:A,x,z,w:15,d:20,h,hp:k==='gun'?26:20,row:0,cut:h+4}; blds.push(b); G.tank&&R()<.2&&G.tank(b,s,z); }
const props=[];

/* ---------- 매 프레임 ---------- */
const gaps=[]; const gapOf=z=>gaps.find(g=>z<g.z0&&z>g.z1);
// 땅을 걷는 것들은 빈 곳을 뛰어넘는다: 그 자리에서의 높이
const gapY=z=>{ const g=gapOf(z); if(!g) return 0; const u=(g.z0-z)/(g.z0-g.z1); return Math.sin(Math.PI*Math.min(1,Math.max(0,u)))*7; };
// 물건을 놓을 자리: 빈 곳이면 다음 갑판 위로 옮긴다
const onDeck=z=>{ const g=gapOf(z); return g?g.z1-12:z; };
const floor=z=>{ for(const s of segs) if(z<=s.z0+1&&z>=s.z1-1) return true; return false; };
const plan=()=>{ // 다음 조각의 길이와 종류. 준보스가 있는 동안에는 빈 우주를 만들지 않는다
  segN++; const rib=segN%3===2; return [rib?R(112,140):R(140,200),rib?'rib':'deck',G.busy()?0:R(64,96)]; };
function spawn(z0){ const end=-G.run(); while(nextS>z0-(touch?560:720)&&nextS>end-10){ let [L,k,gap]=plan(); if(segN===1){ L=230; k='deck'; } if(nextS-L<end+60) L=Math.max(60,nextS-end+14); deck(nextS,L,k); nextS-=L; if(gap){ gaps.push({z0:nextS,z1:nextS-gap,n:0}); nextS-=gap; } }
  for(let i=gaps.length-1;i>=0;i--){ const g=gaps[i]; if(!g.n&&g.z0>z0-165){ g.n=1; G.belt&&G.belt(g.z0,g.z1); } if(g.z1>P.z+30) gaps.splice(i,1); }
  for(let i=segs.length-1;i>=0;i--) if(segs[i].z1>P.z+46){ drop(segs[i]); segs.splice(i,1); } for(let i=props.length-1;i>=0;i--) if(props[i].position.z>P.z+46){ scene.remove(props[i]); props.splice(i,1); } }
const drop=s=>{ scene.remove(s.g); s.g.traverse(o=>o.geometry&&o.geometry.dispose()); };
function clear(){ for(const s of segs) drop(s); segs.length=0; for(const m of props) scene.remove(m); props.length=0; gaps.length=0; nextS=60; segN=0; U.ec.value=0; U.ex.value=1; }
function set(v){ if(v) load(); if(on===v) return; on=v; sky.visible=v; for(const I of rocks) I.visible=v; if(ships) for(const I of ships) I.visible=v; if(!v) clear(); }
let bt=0,hid=0,hk=0;
// 거인이 서는 동안에는 한가운데의 함선을 치운다
const hide=v=>{ hid=v; if(!v&&!on) hk=0; };
function step(dt){ if(!on) return; T+=dt; hk+=((hid?1:0)-hk)*Math.min(1,dt*1.4); sky.position.copy(camera.position); const z=P.z;
  rocks.forEach(I=>{ I.userData.L.forEach((o,i)=>{ const q=((o.z+z)%1500+1500)%1500; _m.compose(_p.set(o.x,o.y+Math.sin(T*.2+o.a)*1.5,z+60-q),_q.setFromEuler(_e.set(o.a+T*o.w,o.b+T*o.w*.7,0)),_s.setScalar(o.s*(hk>.01&&o.s>2.6&&Math.abs(o.x)<230?Math.max(.001,1-hk):1))); I.setMatrixAt(i,_m); }); I.instanceMatrix.needsUpdate=true; });
  if(ships){ let a=0,b=0; for(const o of fleet){ const c=hk>.01&&Math.abs(o.x)<330?1-hk:1; if(c<.03) continue; const q=((o.z+z)%2400+2400)%2400,near=q<620,I=ships[near&&a<3?0:1]; _m.compose(_p.set(o.x,o.y,z+260-q),_q.setFromEuler(_e.set(o.rx+Math.sin(T*.03+o.s)*.05,o.ry+T*.004,o.rz)),_s.setScalar(o.s*I.userData.k*c)); I.setMatrixAt(I===ships[0]?a++:b++,_m);
      if(dt&&R()<dt*(near?5:1.4)) fxAdd(near?0:3,_p.clone().add(V(R(-.1,.1)*o.s,R(-.03,.05)*o.s,R(-.03,.03)*o.s)),near?R(4,9):R(9,26),near?0xffffff:R()<.6?0xffa04a:0x9adfff,V(R(-2,2),R(-1,3),0),near?R(.6,1.1):R(.12,.3),{nn:1}); }
    ships[0].count=a; ships[1].count=b; for(const I of ships) I.instanceMatrix.needsUpdate=true; }
  if(!dt) return; for(const s of segs) for(const f of s.fi){ const d=z-f.z; if(d>150||d<-16) continue; f.n-=dt; if(f.n<0){ f.n=R(.07,.13)*(d>80?2:1); fxAdd(0,V(f.x+R(-.8,.8),f.y+R(1,1.8),f.z+R(-.8,.8)),R(.8,1.3)*f.s,0xffffff,V(R(-.8,.8),R(3,7),R(0,2)),R(.35,.65)); if(R()<.3) fxAdd(2,V(f.x,f.y+3,f.z),R(1.2,2)*f.s,0x2a2726,V(R(-1,1),R(4,7),R(0,2)),R(.9,1.5),{al:.55,g0:.4}); if(R()<.07) sparks(V(f.x,f.y+1,f.z),6,[0xffffff,0xffc070],16,V(0,.8,0)); } }
  // 끊어진 전선
  if((bt-=dt)<0){ bt=R(.5,1.6); const s=segs.find(q=>q.k==='rib'&&q.z0>z-90&&q.z1<z); if(s){ const x=R()<.5?-17:17,p=V(x,R(8,24),z-R(18,70)); zap(p,p.clone().add(V(-Math.sign(x)*R(2,6),R(-5,2),R(-3,3))),.35,0x9fe6ff,.1); sparks(p,8,[0xffffff,0x9fe6ff,0xffc070],14); } } }
return {load,set,step,spawn,clear,hide,floor,gapY,onDeck,gaps,rockMM,U,HU,hullM,rockM,litM,RG,planetAt,deck,struct,segs,cy,rotY,get on(){ return on; },get nextS(){ return nextS; },set nextS(v){ nextS=v; },get towerG(){ return towerG; },get dk(){ return dk[1]&&dk[0]?dk:null; },
  mats:()=>[hullM,litM,rockM,rockMM,...(ships?[ships[0].material]:[]),...(towerG?[towerG.m]:[])]};
}
