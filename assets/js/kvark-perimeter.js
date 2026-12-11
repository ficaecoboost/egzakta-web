/* KVARK perimeter animation, ported from the Lovable home page (designer file "KVARK Perimeter Animation", 20 Oct 2026;
   PerimeterAnimation.tsx + perimeter-timeline.ts in egzakta-relaunch-main). Same scenes, timing, camera and copy;
   re-coloured for the dark site in Egzakta colours (navy cards, turquoise accent, KVARK indigo core, gold source chip).
   A 1920 x 1080 stage scaled to its box. Plays only while on screen, loops (about 35 s), has a pause button,
   and shows the finished frame under prefers-reduced-motion.
   Usage: <figure class="kp" data-kvark-perimeter><div class="kp-box"></div><button class="kp-pause" type="button"></button></figure> */
{
const host=document.querySelector('[data-kvark-perimeter]');
if(host){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=1920,H=1080;
/* colours (the designer's light palette mapped to the dark site) */
const C={card:'#10244a',ink:'#eef3fb',mute:'#7d8fae',accent:'#31C4BF',accentInk:'#31c4bf',navy:'#132544',gold:'#C6B683',red:'#ff8a8a',stage:'#081631',area:'#0c1f40',dots:'#1f3a66'};

/* ---------- timeline (perimeter-timeline.ts) ---------- */
const SCENES=[['Perimeter',3.5],['Core',3.5],['People',3.5],['Access',4],['Models',3.5],['Answer',3.5],['Audit',3.5],['Outside',5],['Offline',4],['Reset',1.2]];
const Q={};let acc=0;SCENES.forEach(([n,d])=>{Q[n]=acc;acc+=d});
const LOOP=acc,STILL=Q.Offline+2.6;
const clamp01=v=>Math.max(0,Math.min(1,v));
const eOut=t=>1-(1-t)**3,eInOut=t=>t<.5?4*t**3:1-(-2*t+2)**3/2,eBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*(t-1)**3+c1*(t-1)**2};
const enter=(T,s,d=.6)=>eOut(clamp01((T-s)/d)),draw=(T,s,d=.8)=>eInOut(clamp01((T-s)/d)),pop=(T,s,d=.55)=>eBack(clamp01((T-s)/d));
const span=(T,a,b,f=.35)=>enter(T,a,f)*(1-enter(T,b,f));
const CAM=[['Perimeter',1,960,590],['Core',1.14,760,470],['People',1.16,560,480],['Access',1.12,640,640],['Models',1.16,1000,480],['Answer',1.1,600,500],['Audit',1.1,960,640],['Outside',1.08,1380,620],['Offline',1,960,590]];
function camera(T){let s=1.04,cx=960,cy=590;CAM.forEach(([n,ks,kx,ky],i)=>{if(i===0){s=1.04+(ks-1.04)*draw(T,0,3);return}const e=draw(T,Q[n]-.35,1.2);s+=(ks-s)*e;cx+=(kx-cx)*e;cy+=(ky-cy)*e});
 return `translate(${960-cx*s}px,${610-cy*s}px) scale(${s})`}
const CAPS=['Perimeter','Core','People','Access','Models','Answer','Audit','Outside','Offline'];
function captionAt(T){let i=0;CAPS.forEach((n,k)=>{if(T>=Q[n]-.25)i=k});const start=Q[CAPS[i]]-.25+(i===0?.4:0),next=i<CAPS.length-1?Q[CAPS[i+1]]-.25:Q.Reset+.6;
 return{i,o:span(T,start,next,.3),lift:(1-enter(T,start,.5))*14}}

/* ---------- copy (site_copy seed, English) ---------- */
const TX={perimeter:'Your building · your perimeter',perimeterSub:'Servers you own, in your server room. Data, models and logs stay here.',
 people:['Your people','Sign in with your company account','e.g. Microsoft Entra ID'],kvark:['KVARK','Assistant, search, agents','Inherits your access rights','Source with every answer'],
 models:['Models','Open-weight models on your GPUs','e.g. LM TEK 4U8GPU10KW'],docs:['Your documents and systems','DMS, ERP, core, file shares'],audit:['Audit log','Every question, answer and action'],
 nothing:'Nothing leaves by default.',internet:'Internet connection is optional: KVARK can run fully disconnected.',outside:'Outside',
 support:['Egzakta support','Only when you allow it: on site, or a supervised remote session you open'],cloud:['Public cloud AI','Not used, unless you decide otherwise'],notConnected:'Not connected',
 summary:'KVARK runs inside your building. Users, KVARK, the models, your documents and systems, and the audit log all sit inside your perimeter. Nothing leaves by default. Egzakta reaches the system only for support, through a supervised session you open, and the internet connection is optional.',
 captions:['KVARK runs entirely inside your building.','One platform: assistant, search and agents.','Your people sign in with their company account.','KVARK only reads what each person is already allowed to see.','Open-weight models run on your own GPUs.','Every answer comes back with its source.','Every question, answer and action is logged.','Support only when you allow it. No public cloud AI.','Nothing leaves by default.'],
 onPrem:'ON-PREM',locked:'HR',sourceLabel:'SOURCE',sourceFile:'Contract_2024.pdf · p. 4',
 logs:[['09:41:02','Question','m.petrovic'],['09:41:04','Sources read','DMS · 3 docs'],['09:41:05','Answer','with 2 citations']],pause:'Pause the KVARK animation',play:'Play the KVARK animation'};

/* ---------- icons (lucide shapes, as in the original) ---------- */
const ICON={lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 cpu:'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
 folder:'<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
 scroll:'<path d="M15 12h-5M15 8h-5M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
 headset:'<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
 cloudOff:'<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
 check:'<path d="M20 6 9 17l-5-5"/>'};
const svgI=(k,s,col)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:${col};position:relative;display:block">${ICON[k]}</svg>`;

/* ---------- building blocks ---------- */
const tile=(k,ref,dim)=>`<div class="kp-tile${dim?' dim':''}" data-r="${ref}"><div class="kp-tile-hl"></div>${svgI(k,28,dim?C.mute:C.accentInk)}</div>`;
const card=(ref,x,y,w,h,inner,dashed)=>`<div class="kp-card${dashed?' dashed':''}" data-r="${ref}" style="left:${x}px;top:${y}px;width:${w}px;min-height:${h}px"><div class="kp-ring"></div><div class="kp-dot"></div>${inner}</div>`;
const title=(t,s=32)=>`<div class="kp-title" style="font-size:${s}px">${t}</div>`,desc=t=>`<div class="kp-desc">${t}</div>`,eg=t=>`<div class="kp-eg">${t}</div>`;
const line=(ref,x1,y1,x2,y2,o={})=>{const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI,col=o.color||C.ink;
 return `<g data-r="${ref}" data-l="${x1},${y1},${x2},${y2},${o.dashed?1:0}">${o.dashed?`<line x1="${x1}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="2" stroke-dasharray="6 7"/>`
  :`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`}${o.head===false?'':`<polygon points="0,-6 11,0 0,6" fill="${col}" opacity="0" transform="translate(${x2},${y2}) rotate(${a}) translate(-11,0)"/>`}</g>`};
const chips=TX.docs[1].split(',').map(c=>c.trim()).slice(0,4);

const box=host.querySelector('.kp-box');
box.setAttribute('role','img');box.setAttribute('aria-label',TX.summary);
box.innerHTML=`<div class="kp-stage" aria-hidden="true"><div class="kp-scene">
 <div class="kp-cam" data-r="cam">
  <svg width="${W}" height="${H}" class="kp-svg"><defs><pattern id="kpdots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="${C.dots}"/></pattern></defs>
   <rect data-r="area" x="80" y="160" width="1290" height="880" rx="28" fill="${C.area}" opacity="0"/>
   <rect data-r="dots" x="80" y="160" width="1290" height="880" rx="28" fill="url(#kpdots)" opacity="0"/>
   <rect data-r="perHl" x="80" y="160" width="1290" height="880" rx="28" fill="none" stroke="${C.accent}" stroke-width="12" opacity="0"/>
   <rect data-r="per" x="80" y="160" width="1290" height="880" rx="28" fill="none" stroke="#8fb3e8" stroke-width="2.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
  <div class="kp-abs" data-r="perLabel" style="left:140px;top:200px"><div class="kp-pill">${svgI('lock',18,C.accent)}${TX.perimeter}</div></div>
  <div class="kp-abs kp-sub" data-r="perSub" style="left:140px;top:252px">${TX.perimeterSub}</div>
  ${card('people',140,320,320,280,`${tile('users','peopleTile')}<div style="margin-top:22px">${title(TX.people[0])}</div>${desc(TX.people[1])}${eg(TX.people[2])}`)}
  <div class="kp-abs kp-source" data-r="src" style="left:140px;top:618px"><span>${TX.sourceLabel}</span><span>${TX.sourceFile}</span></div>
  <div class="kp-abs kp-core" data-r="core" style="left:540px;top:300px">
   <div class="kp-core-head" data-r="coreHead"><div class="kp-core-name">${TX.kvark[0]}</div><div class="kp-onprem"><i></i>${TX.onPrem}</div></div>
   <div class="kp-bullets">${[1,2,3].map(i=>`<div class="kp-bullet" data-r="b${i}"><div class="kp-check">${svgI('check',18,C.accent)}</div><div class="kp-btext">${TX.kvark[i]}</div></div>`).join('')}</div></div>
  ${card('models',1050,320,270,300,`${tile('cpu','modelsTile')}<div style="margin-top:22px">${title(TX.models[0])}</div>${desc(TX.models[1])}${eg(TX.models[2])}`)}
  ${card('docs',140,690,560,220,`<div style="display:flex;gap:20px">${tile('folder','docsTile')}<div>${title(TX.docs[0],28)}${desc(TX.docs[1])}</div></div>
   <div class="kp-chips">${chips.map((c,i)=>`<div class="kp-chip" data-r="chip${i}"><i></i>${c}</div>`).join('')}<div class="kp-chip locked" data-r="locked">${svgI('lock',15,C.mute)}<span>${TX.locked}</span></div></div>`)}
  ${card('audit',770,690,540,220,`<div style="display:flex;gap:20px">${tile('scroll','auditTile')}<div>${title(TX.audit[0],28)}${desc(TX.audit[1])}</div></div>
   <div class="kp-logs">${TX.logs.map((l,i)=>`<div class="kp-log" data-r="log${i}"><span class="t">${l[0]}</span><span class="a">${l[1]}</span><span class="d">${l[2]}</span></div>`).join('')}</div>`)}
  <div class="kp-abs kp-rule" data-r="rule" style="left:140px;top:935px;width:1170px"></div>
  <div class="kp-abs kp-foot" style="left:140px;top:952px;width:1170px"><div class="kp-nothing" data-r="nothing">${TX.nothing}</div><div class="kp-internet" data-r="internet">${TX.internet}</div></div>
  <div class="kp-abs kp-outside" data-r="outL" style="left:1470px;top:200px">${TX.outside}</div>
  <div data-r="outGroup">
   ${card('support',1470,330,390,270,`${tile('headset','supportTile')}<div style="margin-top:22px">${title(TX.support[0],30)}</div>${desc(TX.support[1])}`,true)}
   ${card('cloud',1470,680,390,270,`${tile('cloudOff','cloudTile',true)}<div style="margin-top:22px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">${title(TX.cloud[0],30)}<div class="kp-nc" data-r="nc">✕ ${TX.notConnected}</div></div>${desc(TX.cloud[1])}`,true)}
  </div>
  <svg width="${W}" height="${H}" class="kp-svg kp-top">
   ${line('lPe',460,460,540,460)}${line('lMo',980,460,1050,460)}${line('lDo',620,620,620,690)}${line('lAu',900,620,900,690)}
   ${line('lSu',1370,465,1470,465,{dashed:true,head:false})}${line('lCu',1370,815,1470,815,{dashed:true,head:false,color:C.mute})}
   <g data-r="pulses"></g>
   <g data-r="gate" opacity="0"><circle r="17" fill="${C.card}" stroke="${C.ink}" stroke-width="2"/><g transform="translate(-9,-9) scale(0.75)" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></g></g>
   <g data-r="x" opacity="0"><circle r="17" fill="${C.card}" stroke="${C.red}" stroke-width="2"/><path d="M-7,-7 L7,7 M7,-7 L-7,7" stroke="${C.red}" stroke-width="2.5" stroke-linecap="round"/></g>
  </svg>
 </div>
 <div class="kp-caption" data-r="caption"><div class="kp-count" data-r="count"></div><div class="kp-ctext" data-r="ctext"></div></div>
</div></div>`;
const R={};box.querySelectorAll('[data-r]').forEach(n=>R[n.dataset.r]=n);
const stage=box.querySelector('.kp-stage');
/* pulses: circles moving along a line between two moments a and b */
const PULSES=[['People',1.2,'Access',-.1,460,460,540,460,.9,C.accent],['Access',.8,'Models',-.1,620,620,620,690,.8,C.accent],['Models',.9,'Answer',-.1,980,460,1050,460,.9,C.accent],
 ['Answer',.1,'Answer',2.4,540,460,460,460,.9,C.gold],['Audit',.8,'Outside',-.1,900,620,900,690,.8,C.accent]];
R.pulses.innerHTML=PULSES.map(()=>[0,1].map(()=>`<circle r="7" stroke="${C.stage}" stroke-width="2.5" opacity="0"/>`).join('')).join('');
const pulseEls=[...R.pulses.children];

/* ---------- per-frame updates ---------- */
const set=(n,o,t)=>{n.style.opacity=o;if(t!==undefined)n.style.transform=t};
function upCard(n,p,hl){n.style.opacity=p;n.style.transform=`translateY(${(1-p)*22-hl*4}px) scale(${.97+.03*p})`;
 n.style.boxShadow=n.classList.contains('dashed')?'none':`0 1px 2px rgba(0,0,0,.2),0 ${10+18*hl}px ${28+30*hl}px rgba(0,0,0,${.25+.2*hl})`;
 n.firstElementChild.style.opacity=hl;n.children[1].style.background=hl>.3?C.accent:'#2a4470';n.children[1].style.boxShadow=`0 0 0 ${5*hl}px rgba(49,196,191,.25)`}
function upTile(n,hl){if(!n)return;n.firstElementChild.style.opacity=hl;const s=n.querySelector('svg');if(!n.classList.contains('dim'))s.style.color=hl>.5?C.navy:C.accentInk}
function upLine(g,p){const[x1,y1,x2,y2,d]=g.dataset.l.split(',').map(Number),l=g.firstElementChild;
 if(d){l.setAttribute('x2',x1+(x2-x1)*p);l.setAttribute('y2',y1+(y2-y1)*p)}else l.setAttribute('stroke-dashoffset',1-p);
 const h=g.querySelector('polygon');if(h)h.setAttribute('opacity',p>.95?1:0)}
function render(T){
 const out=1-enter(T,Q.Reset+.1,.9),per=draw(T,.2,1.4),perHl=span(T,Q.Offline+.2,Q.Reset,.6),kv=pop(T,Q.Core+.2);
 R.cam.style.transform=camera(T);R.cam.style.opacity=out;
 R.area.setAttribute('opacity',enter(T,.8,1));R.dots.setAttribute('opacity',.7*enter(T,1,1.2));R.perHl.setAttribute('opacity',.35*perHl);
 R.per.setAttribute('stroke-dashoffset',1-per);R.per.setAttribute('stroke-width',2.5+perHl*1.5);
 set(R.perLabel,enter(T,1),`translateY(${(1-enter(T,1))*10}px)`);R.perSub.style.opacity=enter(T,1.4);
 const pe=enter(T,Q.People+.1),peHl=Math.min(1,span(T,Q.People+.1,Q.Access)+span(T,Q.Answer+.6,Q.Audit));upCard(R.people,pe,peHl);upTile(R.peopleTile,peHl);
 const src=pop(T,Q.Answer+1);set(R.src,clamp01(src),`scale(${.85+.15*src})`);
 set(R.core,clamp01(kv),`scale(${.9+.1*kv})`);
 R.core.style.boxShadow=`0 30px 70px rgba(0,0,0,.45),0 0 0 1px rgba(49,196,191,.3),0 0 0 ${8+4*Math.sin(T*2.4)}px rgba(49,196,191,${.12*enter(T,Q.Core+.6)})`;
 R.coreHead.style.opacity=enter(T,Q.Core+.5);
 [[enter(T,Q.Core+.9),span(T,Q.Core+.9,Q.People)],[enter(T,Q.Access+.6),span(T,Q.Access+.6,Q.Models)],[enter(T,Q.Answer+.7),span(T,Q.Answer+.7,Q.Audit)]].forEach(([p,h],i)=>{
  const b=R['b'+(i+1)],c=b.firstElementChild;set(b,.35+.65*p,`translateX(${(1-p)*-10}px)`);
  c.style.background=`rgba(49,196,191,${.12+.5*h})`;c.style.transform=`scale(${1+.08*h})`;c.querySelector('svg').style.color=h>.5?C.navy:C.accent;b.lastElementChild.style.fontWeight=h>.5?600:400});
 const mo=enter(T,Q.Models+.2),mHl=span(T,Q.Models+.2,Q.Answer);upCard(R.models,mo,mHl);upTile(R.modelsTile,mHl);
 const dc=enter(T,Q.Access+.2),dHl=span(T,Q.Access+.2,Q.Models);upCard(R.docs,dc,dHl);upTile(R.docsTile,dHl);
 chips.forEach((_,i)=>R['chip'+i].classList.toggle('on',enter(T,Q.Access+1.4+i*.2,.3)>.5));
 const hr=enter(T,Q.Access+2.4);R.locked.classList.toggle('on',hr>.5);R.locked.style.opacity=.4+.6*hr;
 const au=enter(T,Q.Audit+.2),uHl=span(T,Q.Audit+.2,Q.Outside);upCard(R.audit,au,uHl);upTile(R.auditTile,uHl);
 TX.logs.forEach((_,i)=>{const p=enter(T,Q.Audit+1+i*.45,.35);set(R['log'+i],p,`translateX(${(1-p)*12}px)`)});
 const f1=enter(T,Q.Offline+.3),f2=enter(T,Q.Offline+.9),outDim=1-.55*span(T,Q.Offline+.2,Q.Reset+2,.6);
 R.rule.style.opacity=f1;set(R.nothing,f1,`translateY(${(1-f1)*10}px)`);set(R.internet,f2,`translateY(${(1-f2)*10}px)`);
 R.outL.style.opacity=enter(T,Q.Outside+.1)*outDim;R.outGroup.style.opacity=outDim;
 const su=enter(T,Q.Outside+.3),suHl=span(T,Q.Outside+.3,Q.Outside+2);upCard(R.support,su,suHl);upTile(R.supportTile,suHl);
 const cu=enter(T,Q.Outside+2.1),cuHl=span(T,Q.Outside+2.1,Q.Offline);upCard(R.cloud,cu,cuHl);
 const nc=pop(T,Q.Outside+3.3);set(R.nc,clamp01(nc),`scale(${.8+.2*nc})`);
 upLine(R.lPe,draw(T,Q.People+.6,.6));upLine(R.lMo,draw(T,Q.Models+.1,.6));upLine(R.lDo,draw(T,Q.Access+.1,.6));upLine(R.lAu,draw(T,Q.Audit+.1,.6));
 upLine(R.lSu,draw(T,Q.Outside+.8,.7));upLine(R.lCu,draw(T,Q.Outside+2.5,.6));R.lSu.setAttribute('opacity',outDim);R.lCu.setAttribute('opacity',outDim);
 PULSES.forEach(([sa,da,sb,db,x1,y1,x2,y2,per,col],k)=>{const a=Q[sa]+da,b=Q[sb]+db;[0,1].forEach(j=>{const c=pulseEls[k*2+j];
  if(T<a||T>b){c.setAttribute('opacity',0);return}const ph=(((T-a)/per)+j*.5)%1,f=Math.min(1,ph*6,(1-ph)*6)*span(T,a,b,.3);
  c.setAttribute('cx',x1+(x2-x1)*ph);c.setAttribute('cy',y1+(y2-y1)*ph);c.setAttribute('fill',col);c.setAttribute('opacity',f)})});
 const gate=pop(T,Q.Outside+1.3),x=pop(T,Q.Outside+3);
 R.gate.setAttribute('opacity',clamp01(gate)*outDim);R.gate.setAttribute('transform',`translate(1420,465) scale(${.6+.4*gate})`);
 R.x.setAttribute('opacity',clamp01(x)*outDim);R.x.setAttribute('transform',`translate(1420,815) scale(${.6+.4*x})`);
 const cap=captionAt(T);R.caption.style.opacity=out;R.count.textContent=`${String(cap.i+1).padStart(2,'0')}/${String(CAPS.length).padStart(2,'0')}`;R.count.style.opacity=cap.o;
 if(R.ctext.textContent!==TX.captions[cap.i])R.ctext.textContent=TX.captions[cap.i];set(R.ctext,cap.o,`translateY(${cap.lift}px)`);
}

/* ---------- size, play while on screen, pause ---------- */
const fit=()=>{stage.style.transform=`scale(${box.clientWidth/W})`};
new ResizeObserver(fit).observe(box);fit();
const btn=host.querySelector('.kp-pause');let T=RM?STILL:0,last=0,raf=0,paused=false,seen=false;
function label(){if(!btn)return;btn.textContent=paused?'Play':'Pause';btn.setAttribute('aria-label',paused?TX.play:TX.pause)}
function loop(now){raf=0;T=(T+Math.min(.1,(now-last)/1000))%LOOP;last=now;render(T);if(seen&&!paused)raf=requestAnimationFrame(loop)}
function run(){if(RM||paused||!seen||raf)return;last=performance.now();raf=requestAnimationFrame(loop)}
render(T);
if(RM){if(btn)btn.hidden=true}else{
 label();btn&&btn.addEventListener('click',()=>{paused=!paused;label();paused?(cancelAnimationFrame(raf),raf=0):run()});
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen?run():(cancelAnimationFrame(raf),raf=0)},{threshold:.2}).observe(box);
 /* in a room of index-vrata.html: each visit starts the story from the beginning */
 const rm=host.closest('.room');let was=false;
 if(rm)new MutationObserver(()=>{const on=rm.classList.contains('on');if(on&&!was){T=0;render(T)}was=on}).observe(rm,{attributes:true,attributeFilter:['class']});
}
}
}
