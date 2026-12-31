/* Home page: the four layer animations. Nothing is pinned: the text scrolls normally and one backdrop behind it
   shows the animation of the layer you are reading, moving from 0 (start) to 1 (finished) with the scroll.
   Nothing runs on a timer, so no pause button is needed. Under prefers-reduced-motion every animation shows its finished state. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const clamp=v=>Math.max(0,Math.min(1,v)),seg=(p,a,b)=>clamp((p-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const SMOOTH=.14; /* how quickly a scene follows the scroll (higher = snappier) */

/* ---------- 01 consulting: topics scattered, then sorted into a plan ---------- */
function consulting(el){
 const NOTES=['Strategy','Cost management','Due diligence','Operations','Data and AI','Organisation','Go-to-market','Finance and risk','Transformation'];
 const COLS=['ASSESS','DECIDE','CHANGE'],CX=[6,37,68],RY=[18,34,50];
 const SCATTER=[[4,62,-9],[58,8,7],[30,74,4],[70,40,-6],[12,30,10],[44,46,-4],[66,72,8],[36,14,-11],[8,82,5]];
 el.innerHTML=COLS.map((c,i)=>`<div class="col-h" style="left:${CX[i]}%">${c}</div>`).join('')+
  NOTES.map(n=>`<div class="cnote">${n}</div>`).join('')+
  `<svg class="board-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="#31c4bf" stroke-width=".45">
   <path pathLength="1" d="M32 40.25 C 34.5 40.25, 34.5 24.25, 37 24.25"/>
   <path pathLength="1" d="M63 24.25 C 65.5 24.25, 65.5 56.25, 68 56.25"/></g></svg>`+
  `<div class="road"><i></i><b style="left:0%"></b><b style="left:50%"></b><b style="left:100%"></b><span style="left:0%">today</span><span style="left:50%">decision</span><span style="left:100%">in production</span></div>`;
 const notes=[...el.querySelectorAll('.cnote')],heads=[...el.querySelectorAll('.col-h')],lines=[...el.querySelectorAll('.board-lines path')];
 const road=el.querySelector('.road'),fill=road.querySelector('i'),dots=[...road.querySelectorAll('b')];
 lines.forEach(l=>{l.style.strokeDasharray='1 1'});
 const HOT=[3,1,8]; /* one card per column lights up along the path */
 return p=>{
  const W=el.clientWidth,H=el.clientHeight;
  notes.forEach((n,i)=>{const e=ease(seg(p,.04+i*.035,.36+i*.035)),s=SCATTER[i],c=i%3,r=Math.floor(i/3);
   const x=lerp(s[0],CX[c],e),y=lerp(s[1],RY[r],e),rot=s[2]*(1-e);
   n.style.transform=`translate(${x/100*W}px,${y/100*H}px) rotate(${rot}deg)`;n.style.opacity=.55+.45*e});
  heads.forEach((h,i)=>{h.style.opacity=ease(seg(p,.3+i*.05,.45+i*.05))});
  const l1=ease(seg(p,.6,.7)),l2=ease(seg(p,.7,.8));
  lines[0].style.strokeDashoffset=1-l1;lines[1].style.strokeDashoffset=1-l2;
  notes[HOT[0]].classList.toggle('hot',p>.58);notes[HOT[1]].classList.toggle('hot',l1>.95);notes[HOT[2]].classList.toggle('hot',l2>.95);
  road.style.opacity=ease(seg(p,.78,.84));const rf=seg(p,.82,.98);fill.style.transform=`scaleX(${rf})`;
  dots.forEach((d,i)=>d.classList.toggle('on',rf>=i/2-.001&&p>.82));
 };
}

/* ---------- 02 solutions: code is typed, each step becomes a node, then a request runs through ---------- */
function solutions(el){
 const L=[
  [['c','// application to signed contract']],
  [['k','process '],['s','"Leasing request"'],['f',' {']],
  [['k','  step '],['s','"Application"  '],['f','form('],['s','"request"'],['f',')']],
  [['k','  step '],['s','"Credit check" '],['f','ews.score(client)']],
  [['k','  step '],['s','"Approval"     '],['f','role('],['s','"credit officer"'],['f',')']],
  [['k','  step '],['s','"Contract"     '],['f','edocumentus.sign()']],
  [['f','}']],[['f','']],
  [['k','deploy '],['f','to TubeIQ BPM']]];
 const NODES=[['Application','form'],['Credit check','EWS'],['Approval','role'],['Contract','eDocumentus']],NY=[10,32,54,76];
 const lens=L.map(l=>l.reduce((a,t)=>a+t[1].length,0)),total=lens.reduce((a,b)=>a+b,0);
 const ends=[];lens.reduce((a,b,i)=>(ends[i]=a+b),0);
 el.innerHTML=`<div class="code"></div><div class="flow">${NODES.map((n,i)=>`<div class="node" style="top:${NY[i]}%">${n[0]}<small>${n[1]}</small></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none"><g stroke="#31c4bf" stroke-width="1.2" fill="none">${[0,1,2].map(i=>`<path pathLength="1" d="M50 ${NY[i]+13} V${NY[i+1]}" style="stroke-dasharray:1 1;stroke-dashoffset:1"/>`).join('')}</g></svg><i class="token"></i></div>`;
 const code=el.querySelector('.code'),nodes=[...el.querySelectorAll('.node')],edges=[...el.querySelectorAll('.flow path')],tok=el.querySelector('.token');
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
 let lastN=-1;
 return p=>{
  const n=Math.round(total*ease(seg(p,.02,.6)));
  if(n!==lastN){lastN=n;let left=n,html='';
   L.forEach((line,i)=>{if(left<=0&&i>0&&html)return;let row=`<span class="ln">${i+1}</span>`;
    for(const[c,t]of line){if(left<=0)break;const part=t.slice(0,left);left-=part.length;row+=`<span class="${c}">${esc(part)}</span>`}
    html+=row+(left<=0&&n<total?'<i class="cur"></i>':'')+'\n'});
   code.innerHTML=html}
  /* lines 3 to 6 each create one node */
  nodes.forEach((nd,i)=>nd.classList.toggle('on',n>=ends[2+i]));
  edges.forEach((e,i)=>{e.style.strokeDashoffset=n>=ends[3+i]?0:1;e.style.transition='stroke-dashoffset .5s'});
  const t=seg(p,.68,.95),on=p>=.66&&p<1.01;tok.style.opacity=on&&t<1?1:0;
  const y=lerp(NY[0]+6.5,NY[3]+6.5,ease(t));tok.style.top=y+'%';
  nodes.forEach((nd,i)=>nd.classList.toggle('hot',on&&Math.abs(y-(NY[i]+6.5))<5||t>=1&&i===3));
 };
}

/* ---------- 03 AI Lab: a question travels through KVARK and back, without leaving the building ---------- */
function kvark(el){
 const Q='Policy on leasing write-offs?',qEl=el.querySelector('#kQ'),qWrap=el.querySelector('#kQwrap'),ans=el.querySelector('#kAns');
 const wires=[...el.querySelectorAll('.k-wire')].map(w=>({w,t:w.dataset.t.split(',').map(Number)}));
 const boxes=[...el.querySelectorAll('.k-box')].map(b=>({b,on:+b.dataset.on})),tags=[...el.querySelectorAll('.k-tag')].map(g=>({g,t:+g.dataset.t}));
 const glow=el.querySelector('.k-glow'),cloud=el.querySelector('.k-cloud');
 return p=>{
  qWrap.style.opacity=p>.01?1:0;qEl.textContent=Q.slice(0,Math.round(Q.length*seg(p,.02,.15)));
  wires.forEach(({w,t})=>{w.style.strokeDashoffset=1-ease(seg(p,t[0],t[1]))});
  boxes.forEach(({b,on})=>b.classList.toggle('on',p>=on+.01));
  tags.forEach(({g,t})=>{g.style.opacity=p>=t?1:0});
  glow.style.opacity=p>=.32?.9:0;
  ans.classList.toggle('on',p>=.66);
  cloud.style.opacity=p>=.7?.55:1;
 };
}

/* ---------- 04 infrastructure: the LM TEK 4U8GPU10KW server, seen from above, assembles, then powers on ----------
   assets/img/lmtek/4u8g/top-down-cut.webp is the top-down render with the backdrop removed (transparent background),
   1600 x 914. PIECES are cut from it (clip rectangles in % of the render; together they cover the whole chassis) and fly
   to their exact place; then the whole render closes over them (a diagonal reveal that hides the seams).
   p from .86 to 1 is the finale: the server sits in the middle of the screen and powers on (light inside the chassis,
   cyan rim glow, a glow underneath, a sheen over the top).
   The build follows the scroll; only the slow turn runs on time (with a pause button). */
function rack(el){
 const IMG='assets/img/lmtek/4u8g/top-down-cut.webp',PW=1600,PH=914;
 const R=(x0,y0,x1,y1)=>`${x0}% ${y0}%,${x1}% ${y0}%,${x1}% ${y1}%,${x0}% ${y1}%`;
 const PIECES=[
  {n:'radiator and fans',clip:R(0,0,27.5,100),T:[0,.1],F:[-35,0,0,1]},
  {n:'motherboard',clip:R(64.7,59.6,100,100),T:[.05,.16],F:[30,40,-3,1.04]},
  {n:'GPUs',clip:R(64.7,24.4,100,59.6),T:[.13,.24],F:[45,0,2,1]},
  {n:'power supply',clip:R(69.1,0,100,24.4),T:[.2,.3],F:[20,-45,0,1]},
  {n:'drive bay',clip:R(39.1,0,69.1,24.4),T:[.26,.36],F:[0,-50,0,1]},
  {n:'drive cage',clip:R(39.1,76.6,64.7,100),T:[.32,.42],F:[0,50,0,1]},
  {n:'manifold',clip:R(27.5,0,39.1,100),T:[.38,.48],F:[0,-60,0,1]},
  {n:'liquid loop',clip:R(39.1,24.4,64.7,76.6),T:[.45,.55],F:[-40,10,-3,1.03]}];
 const WHOLE=[.58,.82];
 /* parts that react to the mouse once the server is assembled. Rectangles in render pixels (PW x PH).
    Near the cursor a part lifts, moves away from it and glows; then it settles back. */
 const OUTER=[
  {n:'radiator',r:[77,67,332,796]},
  {n:'manifold',r:[457,177,510,784]},
  {n:'drive cage top',r:[770,55,955,210]},
  {n:'drive cage bottom',r:[760,700,945,855]},
  {n:'power supply',r:[1106,51,1501,154]},
  {n:'GPUs',r:[1030,242,1516,542]},
  {n:'CPU block',r:[1030,598,1239,773]}];
 /* soft-edged mask for a part outline (a small blurred image drawn once), so a lifted part has no hard cut lines */
 const softMask=pts=>{const c=document.createElement('canvas'),S=.25;c.width=Math.round(PW*S);c.height=Math.round(PH*S);const g=c.getContext('2d');g.filter='blur(2.5px)';g.fillStyle='#000';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x*S,y*S):g.moveTo(x*S,y*S));g.closePath();g.fill();const u=`url(${c.toDataURL()})`;return `-webkit-mask-image:${u};mask-image:${u};-webkit-mask-size:100% 100%;mask-size:100% 100%`};
 OUTER.forEach(o=>{const[x0,y0,x1,y1]=o.r;o.pts=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];o.cx=(x0+x1)/2/PW;o.cy=(y0+y1)/2/PH;o.f=0;o.to=0});
 el.innerHTML=`<div class="ws"><i class="pool"></i>
   <div class="ws-in">
    ${PIECES.map(pc=>`<div class="pc"><div class="clip" style="clip-path:polygon(${pc.clip})"><img src="${IMG}" alt="" decoding="async"></div></div>`).join('')}
    <div class="whole"><img src="${IMG}" alt="" decoding="async"></div>
    ${OUTER.map(o=>`<div class="op"><div class="clip" style="${softMask(o.pts)}"><img src="${IMG}" alt="" decoding="async"></div></div>`).join('')}
   </div>
   <i class="rgb"></i><div class="sheen"><img src="${IMG}" alt="" decoding="async"></div>
  </div><div class="rack-cap"><b>4U8GPU10KW liquid-cooled AI server</b></div>`;
 const els=[...el.querySelectorAll('.pc')];PIECES.forEach((pc,i)=>pc.el=els[i]);
 const inner=el.querySelector('.ws-in'),whole=el.querySelector('.whole'),rgb=el.querySelector('.rgb'),sheen=el.querySelector('.sheen'),pool=el.querySelector('.pool'),cap=el.querySelector('.rack-cap');
 /* the machine turns slowly left and right like the hero logo, from the moment the build starts.
    It runs on time, so it has a pause button (#rackPause) and rests while off screen. SWAY = max angle in degrees. */
 const ws=el.querySelector('.ws'),SWAY=16,pb=document.getElementById('rackPause');let started=false,paused=RM,vis=false,t=0,last=0,raf=0;
 const spin=now=>{raf=0;if(!started||paused||!vis)return;t+=Math.min(.05,(now-(last||now))/1000);last=now;
  const a=Math.sin(t*.45)*SWAY;ws.style.transform=`translate(-50%,-54%) rotateY(${a.toFixed(2)}deg)`;
  inner.style.setProperty('--sx',(-a*1.4).toFixed(1)+'px');raf=requestAnimationFrame(spin)};
 const kick=()=>{if(!raf&&started&&!paused&&vis){last=0;raf=requestAnimationFrame(spin)}};
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;kick()}).observe(el);
 /* mouse: each outer part follows its own target (how close the cursor is) with a soft spring */
 const ops=[...el.querySelectorAll('.op')];OUTER.forEach((o,i)=>o.el=ops[i]);
 let ready=false,hraf=0,mx=-9e3,my=-9e3;
 const hover=()=>{hraf=0;let moving=false;const r=ws.getBoundingClientRect();
  for(const o of OUTER){
   const px=r.left+o.cx*r.width,py=r.top+o.cy*r.height,dx=px-mx,dy=py-my,d=Math.hypot(dx,dy)||1,R=r.width*.42;
   o.to=ready?Math.max(0,1-d/R):0;o.f+=(o.to-o.f)*.14;if(Math.abs(o.to-o.f)>.002)moving=true;
   const f=o.f,ux=dx/d,uy=dy/d,st=o.el.style;
   st.opacity=ready?1:0;
   st.transform=`translate(${(ux*14*f).toFixed(1)}px,${(uy*14*f-6*f).toFixed(1)}px) scale(${(1+.035*f).toFixed(3)})`;
   st.transformOrigin=`${(o.cx*100).toFixed(1)}% ${(o.cy*100).toFixed(1)}%`;
   st.filter=f>.01?`drop-shadow(0 ${(16*f).toFixed(0)}px ${(22*f).toFixed(0)}px rgba(0,0,0,${(.65*f).toFixed(2)})) drop-shadow(0 0 ${(12*f).toFixed(0)}px rgba(49,196,191,${(.7*f).toFixed(2)})) brightness(${(1+.25*f).toFixed(2)})`:'none'}
  if(moving)hraf=requestAnimationFrame(hover)};
 if(!RM)addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!hraf&&ready&&vis)hraf=requestAnimationFrame(hover)},{passive:true});
 if(pb){pb.hidden=RM;pb.onclick=()=>{paused=!paused;pb.textContent=paused?'Play rotation':'Pause rotation';kick()}}
 return p=>{
  if(!started&&p>0.001){started=true;kick()}
  for(const pc of PIECES){const raw=seg(p,pc.T[0],pc.T[1]),e=ease(raw),r=1-e;
   pc.el.style.opacity=Math.min(1,e*2.2);
   pc.el.style.transform=`translate(${(pc.F[0]*r).toFixed(1)}%,${(pc.F[1]*r).toFixed(1)}%) rotate(${(pc.F[2]*r).toFixed(2)}deg) scale(${(1+(pc.F[3]-1)*r).toFixed(3)})`;
   /* in the air: a deep shadow; landing: a short flash of light */
   pc.el.style.filter=raw>0&&raw<1?`drop-shadow(0 ${(22*r).toFixed(0)}px ${(28*r).toFixed(0)}px rgba(0,0,0,${(.75*r).toFixed(2)})) brightness(${(1+Math.sin(Math.PI*raw)*.45).toFixed(2)})`:'none'}
  /* the whole render closes over the pieces, from the top right corner to the bottom left */
  const ar=ease(seg(p,WHOLE[0],WHOLE[1])),m=`${(100*ar).toFixed(1)}% ${(100-100*ar).toFixed(1)}%`;
  whole.style.maskPosition=m;whole.style.webkitMaskPosition=m;whole.style.opacity=ar>0?1:0;
  /* the parts become interactive once the whole render has closed */
  const rd=ar>=.999;if(rd!==ready){ready=rd;if(!hraf)hraf=requestAnimationFrame(hover)}
  const pw=ease(seg(p,.9,.98));
  inner.style.filter=`drop-shadow(var(--sx,0px) 40px 46px rgba(0,0,0,.7)) drop-shadow(0 0 ${(4+22*pw).toFixed(0)}px rgba(49,196,191,${(.12+.5*pw).toFixed(2)}))`;
  rgb.style.opacity=(.25*seg(p,.2,.6)+.75*pw).toFixed(3);pool.style.opacity=pw.toFixed(3);cap.style.opacity=pw.toFixed(3);
  sheen.style.opacity=(.55*pw).toFixed(3);const sp=`${(140-180*seg(p,.9,1)).toFixed(1)}% 0`;sheen.style.maskPosition=sp;sheen.style.webkitMaskPosition=sp;
 };
}
/* ---------- driver ----------
   Each text block drives its own animation: it starts when the block's top enters the bottom of the screen
   and finishes before the block leaves. The animation of the block nearest the middle is the visible one;
   neighbours hand over and drift upward as you scroll, so the backdrop never stops while the page moves.
   The infrastructure scene is longer: after its text comes an empty stretch (#finale) where the finished server
   slides to the middle of the screen, grows a little and powers on. That is the end of the section.
   DRIFT = upward drift in px. maxO = strongest backdrop opacity (lower on phones, where it sits behind the text). */
const SCENES=[['#consulting','#vizConsult',consulting],['#solutions','#vizCode',solutions],['#kvark','#vizKvark',kvark],['#infrastructure','#vizRack',rack]]
 .map(([s,v,make])=>{const sec=$(s),viz=$(v);return sec&&viz?{sec,viz,render:make(viz),cur:-1,target:0}:null}).filter(Boolean);
/* ---------- tab driver (index.html, 31 Dec 2026) ----------
   The layers are tabs: opening one plays its animation once, from start to finished (PLAY = seconds, all under 5).
   #consulting, #solutions, #kvark, #infrastructure in the address or in a link open their tab.
   index-v2.html has no tabs and keeps the scroll driver below. */
const layers=$('#layers');
if(layers){
 const PLAY=[3.2,3.8,4.4,4.8],tabs=[...layers.querySelectorAll('[role=tab]')];
 let now=0,raf=0,seen=false;
 const play=()=>{cancelAnimationFrame(raf);const sc=SCENES[now],t0=performance.now();
  const step=t=>{sc.cur=RM?1:clamp((t-t0)/1000/PLAY[now]);sc.render(sc.cur);if(sc.cur<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
 const pick=(i,focus)=>{now=i;tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;SCENES[k].sec.hidden=k!==i});
  if(focus)tabs[i].focus();if(seen)play();else SCENES[i].render(RM?1:0)};
 const fromHash=h=>{const i=SCENES.findIndex(s=>'#'+s.sec.id===h);if(i<0)return false;pick(i);layers.scrollIntoView();return true};
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(i));
  t.addEventListener('keydown',e=>{const k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(k===undefined)return;e.preventDefault();pick((k+tabs.length)%tabs.length,true)})});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&fromHash(a.hash)){e.preventDefault();history.replaceState(null,'',a.hash)}});
 addEventListener('hashchange',()=>fromHash(location.hash));
 addEventListener('resize',()=>{if(SCENES[now].cur>=0)SCENES[now].render(SCENES[now].cur)});
 pick(0);fromHash(location.hash);
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();seen=true;play()}},{threshold:.35});io.observe(layers.querySelector('.lt-tabs'));
}else{
const finale=$('#finale'),infra=SCENES.find(s=>s.sec.id==='infrastructure');
/* the backdrop is kept quiet (VIZ_O) so it never fights the text; the finished server in the finale comes up to FINALE_O */
const DRIFT=90,BUILD=.86,MOVE_AT=.3,VIZ_O=.55,FINALE_O=.92,maxO=()=>innerWidth<=900?.2:VIZ_O;
function targetOf(sc){
 if(RM)return 1;
 const r=sc.sec.getBoundingClientRect(),vh=innerHeight;
 /* infrastructure: sp = how far the section has passed the middle of the screen (0 = its top at the middle, 1 = its bottom).
    The build runs while it comes in; from MOVE_AT (30% of the section) the machine heads for the centre and is there by the end. */
 if(sc===infra){const sp=(vh*.5-r.top)/r.height,b=clamp((sp+.5)/(MOVE_AT+.5)),f=clamp((sp-MOVE_AT)/(.95-MOVE_AT));return b<1?b*BUILD:BUILD+f*(1-BUILD)}
 /* 0 when the block's top enters at the bottom of the screen, 1 when 60% of the block has passed the top */
 return clamp((vh-r.top)/(vh+r.height*.6))}
function place(sc){
 const r=sc.sec.getBoundingClientRect(),vh=innerHeight,d=(r.top+r.height/2-vh/2)/vh,st=sc.viz.style;
 let o,dy=d*-DRIFT,mx=0,s;
 if(sc===infra&&finale){
  /* stays on from its text to the end of the finale; then slides to the centre */
  const fb=finale.getBoundingClientRect(),f=clamp((sc.cur-BUILD)/(1-BUILD));
  o=clamp((vh*.8-r.top)/(vh*.35))*clamp((fb.bottom-vh*.2)/(vh*.35));o*=maxO()+(FINALE_O-maxO())*f;
  dy=dy*(1-f);
  const box=sc.viz.getBoundingClientRect(),now=parseFloat(st.getPropertyValue('--mx'))||0,cx=box.left+box.width/2-now;
  mx=(innerWidth/2-cx)*ease(f);s=.95+.05*Math.min(1,o)+.16*ease(f);
 }else{o=clamp((.52-Math.abs(d))/.22)*maxO();s=.95+.05*Math.min(1,o/maxO())}
 st.setProperty('--o',o.toFixed(3));
 if(!RM){st.setProperty('--dy',dy.toFixed(1)+'px');st.setProperty('--mx',mx.toFixed(1)+'px');st.setProperty('--sc',s.toFixed(3))}
 st.visibility=o<.01?'hidden':'visible'}

/* progress rail on the left: the segment of the layer you are in grows (CSS .now); each segment's line fills
   while you scroll through that layer (the hardware layer includes the finale); finished layers stay full */
const segs=[...document.querySelectorAll('.rail-seg')].map(el=>({el,sec:$('#'+el.dataset.for),line:el.querySelector('.rail-line u')})).filter(s=>s.sec);
const rail=$('#rail');
function sidebar(){
 const vh=innerHeight,mid=vh*.5;let any=false,cur=-1;
 segs.forEach((s,i)=>{const r=s.sec.getBoundingClientRect(),top=r.top,bottom=s.sec.id==='infrastructure'&&finale?finale.getBoundingClientRect().bottom:r.bottom;
  s.local=clamp((mid-top)/(bottom-top));if(top<mid&&bottom>mid){cur=i;any=true}});
 /* before the first layer reaches the middle, the first segment is already the one that is open */
 const first=segs[0].sec.getBoundingClientRect().top,last=finale?finale.getBoundingClientRect().bottom:0,show=any||(first<vh*.8&&last>vh*.3);
 if(cur<0&&show)cur=first>=mid?0:segs.length-1;
 segs.forEach((s,i)=>{s.el.classList.toggle('now',i===cur);s.el.classList.toggle('done',s.local>=1&&i!==cur);s.line.style.transform=`scaleY(${s.local.toFixed(4)})`});
 rail.classList.toggle('on',show);
}
let ticking=false;
function frame(){
 let moving=false;
 for(const sc of SCENES){const d=sc.target-sc.cur;
  if(sc.cur<0||Math.abs(d)<.0005){if(sc.cur!==sc.target){sc.cur=sc.target;sc.render(sc.cur)}}
  else{sc.cur+=d*SMOOTH;sc.render(sc.cur);moving=true}
  place(sc)}
 if(moving)requestAnimationFrame(frame);else ticking=false}
function update(){for(const sc of SCENES)sc.target=targetOf(sc);sidebar();if(!ticking){ticking=true;requestAnimationFrame(frame)}}
/* test helper: index.html?at=kvark opens the page scrolled to that layer */
const AT=new URLSearchParams(location.search).get('at');if(AT&&$('#'+AT))$('#'+AT).scrollIntoView({block:'center',behavior:'instant'});
for(const sc of SCENES){sc.target=targetOf(sc);sc.cur=sc.target;sc.render(sc.cur);place(sc)}
sidebar();
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
}
}