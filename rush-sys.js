/* 미스트랄 레인 일시 정지, 설정, 나가기 확인, 뒤로 가기.
   토스 연결부는 window.RushToss={close()}를 두고, 뒤로 가기가 오면 window.RushGame.back()을 부른다 */
export const YCSS=`
#sys{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:rgba(3,5,10,.72);padding:calc(16px + var(--sat)) 18px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#fff;word-break:keep-all;animation:shF .14s ease-out}
#sys .bx{width:min(100%,340px);max-height:100%;overflow-y:auto;box-sizing:border-box;background:linear-gradient(#131b28,#090e16);border:1px solid var(--ln);border-top:2px solid var(--accent);padding:20px 17px 17px;display:grid;gap:9px}
#sys h3{margin:0;font:27px/1.1 var(--f)}#sys p{margin:0 0 5px;font-size:13.5px;line-height:1.5;color:#b4c1cf}
#sys .b{border:0;padding:14px 10px 13px;font:20px/1 var(--f);color:#eaf1f8;background:rgba(150,180,215,.16)}#sys .b.go{background:linear-gradient(#ffc35c,#f5921a);color:#251200;clip-path:var(--cut);padding:16px 10px 15px;font-size:22px}#sys .b.hot{background:#7a2418;color:#ffe3dc}#sys .r{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sys .r .b{font-size:17px}
#sys .sw{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;border-top:1px solid var(--ln);background:none;color:#e4ecf4;padding:14px 2px 13px;font:16px/1 var(--f)}#sys .sw u{position:relative;width:46px;height:25px;border-radius:13px;background:#38424f;transition:background .15s}#sys .sw u::after{content:"";position:absolute;left:3px;top:3px;width:19px;height:19px;border-radius:50%;background:#fff;transition:transform .15s}#sys .sw[aria-checked=true] u{background:#2a9be0}#sys .sw[aria-checked=true] u::after{transform:translateX(21px)}
`;
export function initSys(G){
 const {$,save,store,sn}=G; { const s=document.createElement('style'); s.textContent=YCSS; document.head.append(s); } document.body.insertAdjacentHTML('beforeend','<div id="sys" class="hidden" role="dialog" aria-modal="true"></div>');
 const E=$('#sys'), O=save.set=Object.assign({snd:1,vib:1},save.set||{}); let kind='', drew=0;
 const sw=(k,n)=>`<button class="sw" role="switch" data-s="${k}" aria-checked="${!!O[k]}">${n}<u></u></button>`, sws=()=>sw('snd','소리')+(navigator.vibrate?sw('vib','진동'):'');
 const VIEW={
  pause:()=>`<h3>일시 정지</h3><p>${G.where()}</p><button class="b go" data-a="on">계속하기</button><div class="r"><button class="b" data-a="again">다시 시작</button><button class="b" data-a="home">격납고로</button></div>${sws()}`,
  set:()=>`<h3>설정</h3>${sws()}${G.noBill()?'':'<button class="b" data-a="bill">구매 내역</button>'}${window.RushToss?'<button class="b" data-a="quit">게임 끝내기</button>':''}<button class="b go" data-a="x">닫기</button>`,
  quit:()=>`<h3>게임을 끝낼까?</h3><p>지금까지의 기록은 저장되어 있다.</p><div class="r"><button class="b" data-a="bye">끝내기</button><button class="b go" data-a="x" style="font-size:19px">계속하기</button></div>`};
 function open(k){ kind=k; drew=0; E.innerHTML=`<div class="bx">${VIEW[k]()}</div>`; E.classList.remove('hidden'); if(k==='pause') G.hush(true); }
 function shut(){ if(!kind) return; const p=kind==='pause'; kind=''; E.classList.add('hidden'); E.innerHTML=''; if(p) G.hush(false); }
 E.onclick=e=>{ const b=e.target.closest('button'); if(!b){ if(e.target===E&&kind!=='pause') shut(); return; } const d=b.dataset; if(d.s){ O[d.s]=O[d.s]?0:1; b.setAttribute('aria-checked',!!O[d.s]); store(); G.apply(); if(d.s==='snd'&&O.snd&&kind!=='pause'){ G.audio(); sn('tap',.5); } if(d.s==='vib'&&O.vib) navigator.vibrate?.(20); return; }
  // 판을 버리는 버튼은 두 번 눌러야 듣는다
  if((d.a==='again'||d.a==='home')&&!d.ok){ for(const q of E.querySelectorAll('[data-ok]')){ delete q.dataset.ok; q.classList.remove('hot'); q.textContent=q.dataset.a==='again'?'다시 시작':'격납고로'; } d.ok=1; b.classList.add('hot'); b.textContent='한 번 더 누르기'; E.querySelector('p').textContent='지금 나가면 이번 판의 보상은 받지 못한다.'; return; }
  shut(); if(d.a==='on') G.soft(); else if(d.a==='again') G.again(); else if(d.a==='home') G.home(); else if(d.a==='bill') G.bill(); else if(d.a==='quit') open('quit'); else if(d.a==='bye') window.RushToss?.close(); else G.audio(); };
 // 위에 떠 있는 것부터 하나씩 닫는다. 격납고에서 더 닫을 것이 없으면 끝낼지 묻는다
 function back(){ if(G.sheet()) return true; if(kind){ const p=kind==='pause'; shut(); if(p) G.soft(); return true; } if(G.up()) return true; if(G.live()){ open('pause'); return true; } if(!window.RushToss) return false; open('quit'); return true; }
 addEventListener('visibilitychange',()=>{ if(document.hidden&&!kind&&G.live()) open('pause'); });
 G.apply(); const API={open,shut,back,O,get on(){return !!kind;},get hold(){return kind==='pause';},draw(){ return performance.now()-drew>300?(drew=performance.now(),true):false; }}; window.RushGame={back,pause:()=>{ if(!kind&&G.live()) open('pause'); }}; return API;
}
