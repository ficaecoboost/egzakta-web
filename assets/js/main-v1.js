{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);

/* ---------- particle E ---------- */
const cv=$('#field'),cx=cv.getContext('2d');
/* The E is a 3D model: one layer of real cubes on a straight grid, turned as one object.
   YAW = how far it turns left/right (radians), PITCH = tilt toward the viewer, SHADE = brightness (0-1, lower sits deeper in the background),
   CENTER = where the E sits across the hero (share of the width; lower moves it left, behind the text).
   CHARGE = seconds between two charging waves that sweep through the cubes; GLOW = strength of the light they give off. */
const SPRING=.045,DAMP=.86,PUSH=5,YAW=.55,PITCH=-.16,FOCAL=1100,SHADE=.4,CENTER=.6,CHARGE=6.5,GLOW=1;
const BG=[2,12,28],WHITE=[255,255,255];
/* one soft light dot, drawn once and reused for every glowing cube */
const SPRITE=document.createElement('canvas');SPRITE.width=SPRITE.height=64;
{const g=SPRITE.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(170,235,255,1)');gr.addColorStop(1,'rgba(170,235,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
let W=0,H=0,DPR=1,P=[],mouse={x:-9e3,y:-9e3},running=true,heroPaused=false,t0=performance.now(),ccx=0,ccy=0,eSize=1;
function build(){
  DPR=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  const narrow=W<900;
  const size=narrow?Math.min(W*.9,420):Math.min(W*.42,H*.78,600);
  const ox=narrow?(W-size)/2:W*CENTER-size/2,oy=narrow?H*.06:(H-size*.833)/2;
  const off=document.createElement('canvas'),g=off.getContext('2d'),S=200;off.width=S;off.height=Math.round(S*.833);
  g.scale(S/100.21,S/100.21);g.fillStyle='#fff';g.beginPath();
  [[83.51,0],[45.93,0],[45.93,16.7],[83.51,16.7],[83.51,33.41],[16.7,33.41],[16.7,16.7],[37.58,16.7],[37.58,0],[0,0],[0,83.51],[75.16,83.51],[75.16,66.81],[16.7,66.81],[16.7,50.11],[83.51,50.11],[83.51,83.51],[100.21,83.51],[100.21,0]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();
  const d=g.getImageData(0,0,off.width,off.height).data,step=narrow?8:7,k=size/S;P=[];
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let y=Math.floor(step/2);y<off.height;y+=step)for(let x=Math.floor(step/2);x<off.width;x+=step){if(d[(y*off.width+x)*4+3]>128){const tx=ox+x*k,ty=oy+y*k;const c=rnd();P.push({tx,ty,x:RM?tx:rnd()*W,y:RM?ty:rnd()*H,vx:0,vy:0,c,u:(x/off.width)*.65+(1-y/off.height)*.35,col:c>.8?[215,232,248]:c>.42?[98,219,242]:[72,84,226]})}}
  /* ambient dust */
  const n=narrow?60:140;for(let i=0;i<n;i++){P.push({dust:1,x:rnd()*W,y:rnd()*H,tx:0,ty:0,vx:(rnd()-.5)*.15,vy:(rnd()-.5)*.15,c:rnd(),z:rnd()})}
  cell=Math.max(3,step*k*.7);narrowF=narrow;ccx=ox+size/2;ccy=oy+size*.833/2;eSize=size;
}
let cell=4,narrowF=false;
function frame(now){
  if(!running)return;
  const t=(now-t0)/1000;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  /* ambient dust */
  for(const p of P){
    if(!p.dust)continue;
    p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;cx.fillStyle=`rgba(98,219,242,${.12+p.z*.25})`;cx.fillRect(p.x,p.y,1.5,1.5);
  }
  /* rotation of the whole E: yaw around the vertical axis, a little pitch */
  const th=Math.sin(t*.25)*YAW,ph=PITCH+Math.sin(t*.17)*.05,cy=Math.cos(th),sy=Math.sin(th),cp=Math.cos(ph),spt=Math.sin(ph);
  const rot=(x,y,z)=>{const x1=x*cy+z*sy,z1=-x*sy+z*cy;return[x1,y*cp-z1*spt,y*spt+z1*cp]};
  const h=cell/2,ex=rot(h,0,0),ey=rot(0,h,0),ez=rot(0,0,h);
  /* cursor in the E's own flat space, so the push lands where the pointer is */
  const mlx=ccx+(mouse.x-ccx)/Math.max(.4,cy),mly=mouse.y;
  const list=[];
  for(const p of P){
    if(p.dust)continue;
    let ax=(p.tx-p.x)*SPRING,ay=(p.ty-p.y)*SPRING;
    const dx=p.x-mlx,dy=p.y-mly,d2=dx*dx+dy*dy,R=120;
    if(d2<R*R){const f=(1-Math.sqrt(d2)/R)*PUSH;const d=Math.sqrt(d2)||1;ax+=dx/d*f;ay+=dy/d*f}
    p.vx=(p.vx+ax)*DAMP;p.vy=(p.vy+ay)*DAMP;p.x+=p.vx;p.y+=p.vy;
    p.C=rot(p.x-ccx,p.y-ccy,0);p.sp=Math.min(1,Math.hypot(p.vx,p.vy)/4);list.push(p);
  }
  list.sort((a,b)=>b.C[2]-a.C[2]); /* far cubes first */
  const proj=(C,a,b,c)=>{const x=C[0]+a[0]+b[0]+c[0],y=C[1]+a[1]+b[1]+c[1],z=C[2]+a[2]+b[2]+c[2],s=FOCAL/(FOCAL+z);return[ccx+x*s,ccy+y*s]};
  const neg=v=>[-v[0],-v[1],-v[2]];
  /* the three faces that point at the viewer, with their light */
  const fz=ez[2]<0?ez:neg(ez),fx=ex[2]<0?ex:neg(ex),fy=ey[2]<0?ey:neg(ey),topLit=fy===ey?.42:.85;
  const faces=[[fx,ey,ez,.55],[fy,ex,ez,topLit],[fz,ex,ey,1]];
  /* charging: a band of light runs diagonally through the E, leaves a fading trail,
     and when it reaches the far corner the whole mark flashes briefly as if fully charged */
  const tc=Math.max(0,t-2.2),cp2=(tc%CHARGE)/CHARGE,front=tc>0?cp2*1.55-.22:-9;
  const flash=front>1?.28*Math.exp(-(front-1)*9):0;
  const charge=u=>{const q=(u-front)/.07,g=Math.exp(-q*q),tr=u<front?.2*Math.exp(-(front-u)/.28):0;return Math.min(1,(g+tr+flash)*GLOW)};
  cx.globalAlpha=narrowF?.3:1;
  /* soft light behind the E, breathing and brighter on the flash */
  const halo=cx.createRadialGradient(ccx,ccy,0,ccx,ccy,eSize*.8);
  const hb=.05+.025*Math.sin(t*.8)+flash*.35;
  halo.addColorStop(0,`rgba(120,220,255,${hb})`);halo.addColorStop(.5,`rgba(50,45,204,${hb*.45})`);halo.addColorStop(1,'rgba(2,12,28,0)');
  cx.fillStyle=halo;cx.fillRect(0,0,W,H);
  cx.lineWidth=1;const hot=[];
  for(const p of list){
    const e=charge(p.u);
    const col=[p.col[0]+(WHITE[0]-p.col[0])*e*.75,p.col[1]+(WHITE[1]-p.col[1])*e*.75,p.col[2]+(WHITE[2]-p.col[2])*e*.75];
    for(const[n,u,v,light]of faces){
      const a=proj(p.C,n,u,v),b=proj(p.C,n,u,neg(v)),c=proj(p.C,n,neg(u),neg(v)),d=proj(p.C,n,neg(u),v);
      const m=Math.min(1,SHADE*light+p.sp*.3+e*.55*light);
      cx.fillStyle=`rgb(${BG[0]+(col[0]-BG[0])*m|0},${BG[1]+(col[1]-BG[1])*m|0},${BG[2]+(col[2]-BG[2])*m|0})`;
      cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.lineTo(c[0],c[1]);cx.lineTo(d[0],d[1]);cx.closePath();cx.fill();
      if(light===1){cx.strokeStyle=`rgba(225,245,255,${.07+e*.55})`;cx.stroke();if(e>.25)hot.push([(a[0]+c[0])/2,(a[1]+c[1])/2,e])}
    }
  }
  /* glow around the cubes the wave is passing through, added as light */
  if(hot.length){cx.globalCompositeOperation='lighter';const r=cell*1.6,base=narrowF?.3:1;
   for(const[x,y,e]of hot){cx.globalAlpha=base*e*.22;cx.drawImage(SPRITE,x-r,y-r,r*2,r*2)}
   cx.globalCompositeOperation='source-over'}
  cx.globalAlpha=1;
  requestAnimationFrame(frame);
}
function start(){build();if(RM){running=false;running=true;frame(performance.now());running=false;return}requestAnimationFrame(frame)}
start();
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{build();if(RM){running=true;frame(performance.now());running=false}},150)});
cv.parentElement.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
cv.parentElement.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-9e3});
let heroVisible=true;
const heroObs=new IntersectionObserver(es=>{if(RM)return;heroVisible=es[0].isIntersecting;if(heroVisible&&!running&&!heroPaused){running=true;requestAnimationFrame(frame)}else if(!heroVisible)running=false});heroObs.observe(cv);
/* pause button for the hero animation (it runs longer than 5 s) */
const hp=$('#heroPause');
if(RM)hp.hidden=true;
hp.onclick=()=>{heroPaused=!heroPaused;hp.textContent=heroPaused?'Play':'Pause';if(heroPaused)running=false;else if(heroVisible&&!running){running=true;requestAnimationFrame(frame)}};

/* ---------- typing placeholder ---------- */
const qs=['Where does my data go?','What is KVARK?','Do we have to buy all four layers?','How do we start?'];
/* types each example once, then rests on the first one; stops early when the hero leaves the screen */
let qi=0,typeIv=0,typeTo=0,typeDone=false;const typer=$('#typer');
function stopTyping(){if(typeDone)return;typeDone=true;clearInterval(typeIv);clearTimeout(typeTo);typer.textContent='Ask: '+qs[0]}
function typeQ(){if(RM||typeDone)return;const s='Ask: '+qs[qi];let i=5;typer.textContent='Ask: ';typeIv=setInterval(()=>{typer.textContent=s.slice(0,++i);if(i>=s.length){clearInterval(typeIv);typeTo=setTimeout(()=>{qi++;qi<qs.length?typeQ():stopTyping()},2600)}},38)}
if(RM)stopTyping();else typeQ();
new IntersectionObserver(es=>{if(!es[0].isIntersecting)stopTyping()}).observe(typer);

/* ---------- numbers ---------- */
const no=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting||RM)return;no.disconnect();document.querySelectorAll('[data-n]').forEach(b=>{const n=+b.dataset.n,s=b.dataset.s||'',t=performance.now();const f=now=>{const k=Math.min(1,(now-t)/1100),v=Math.round(n*(1-Math.pow(1-k,3)));b.textContent=v+s;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})})},{threshold:.6});no.observe($('#nums'));

/* ---------- layers ---------- */
const L=[
 {n:'01',k:'Consulting',h:'Strategy and change',p:'This is where it starts. Before a line of code, we sit with your people, decide what should change and what AI is for, and stay through the change.',b:['Business, IT and AI strategy','Restructuring, M&A and due diligence','IT Health Check and AI readiness']},
 {n:'02',k:'Solutions',h:'Process software',p:'AI cannot learn from chaos. TubeIQ BPM and eDocumentus put your processes and documents in order, and our products run on top of them.',b:['TubeIQ BPM and eDocumentus','EWS, eLeasing, PIFC (eFUK), e-Registry office','Connected to your core banking, ERP and CRM']},
 {n:'03',k:'AI Lab',h:'Enterprise AI',p:'The KVARK platform, Waggle and our own models: assistants, agents and memory that run on your premises.',b:['On your premises or fully air-gapped','Permission inheritance and a complete audit trail','Several open-weight models, under your control']},
 {n:'04',k:'AI Infrastructure',h:'Infrastructure',p:'LM TEK liquid-cooled AI servers, built in Slovenia, for a standard server room.',b:['4U8GPU10KW with a closed in-chassis liquid loop','No external coolant distribution unit','Workstations and cooling components']}];
const tabs=$('#tabs'),pane=$('#pane'),iso=$('#iso');
tabs.innerHTML=L.map((l,i)=>`<button class="tab" role="tab" id="t${i}" aria-selected="${!i}"><small>${l.n}</small>${l.k}</button>`).join('');
/* each slab floats in its own rhythm (duration and offset differ per layer) */
iso.innerHTML=L.map((l,i)=>`<div class="lvl" style="transform:translateZ(${(3-i)*58}px)"><div class="slab" style="--i:${i};animation-duration:${5.2+i*.9}s;animation-delay:-${i*1.7}s"><span>${l.n} ${l.k}</span></div></div>`).join('');
function sel(i){tabs.querySelectorAll('.tab').forEach((t,j)=>t.setAttribute('aria-selected',j===i));const l=L[i];pane.innerHTML=`<h3>${l.h}</h3><p class="lead">${l.p}</p><ul>${l.b.map(x=>`<li>${x}</li>`).join('')}</ul><a class="more" href="#layers">Explore ${l.k} <span class="arrow">→</span></a>`;iso.querySelectorAll('.lvl').forEach((v,j)=>{v.firstChild.classList.toggle('on',j===i);v.style.transform=`translateZ(${(3-j)*58+(j===i?26:0)}px)`})}
tabs.addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)sel(+b.id.slice(1))});
tabs.addEventListener('keydown',e=>{const c=[...tabs.children].indexOf(document.activeElement);if(c<0)return;let n=c;if(e.key==='ArrowRight')n=(c+1)%4;if(e.key==='ArrowLeft')n=(c+3)%4;if(n!==c){tabs.children[n].focus();sel(n)}});
sel(0);
iso.addEventListener('click',e=>{const l=e.target.closest('.lvl');if(l)sel([...iso.children].indexOf(l))});
/* floating: pause button, and it rests while the stack is off screen */
const stack=$('#stack'),sp=$('#stackPause');
if(RM)sp.hidden=true;
sp.onclick=()=>{const s=stack.classList.toggle('still');sp.textContent=s?'Play':'Pause'};
new IntersectionObserver(es=>stack.classList.toggle('off',!es[0].isIntersecting)).observe(stack);

/* ---------- perimeter log ---------- */
const svg=$('#peri'),log=$('#log');let paused=RM;
const events=[['Question','m.petrovic','policy on leasing write-offs'],['Sources read','DMS','3 docs, permissions checked'],['Answer','KVARK','2 citations'],['Model','on-prem','open-weight, GPU 3'],['Export','blocked','outside perimeter'],['Question','a.jovic','EWS flags this week']];
let ei=0,lines=[];
function tick(){if(paused)return;const d=new Date();const ts=d.toTimeString().slice(0,8);const e=events[ei++%events.length];lines.unshift(`${ts}  <b>${e[0]}</b>  ${e[1]} · ${e[2]}`);lines=lines.slice(0,4);log.innerHTML=lines.join('<br>')}
/* runs only while the diagram is on screen and the visitor has not paused it */
let periVisible=false,logIv=0;
function syncPeri(){const run=periVisible&&!paused;run?svg.unpauseAnimations():svg.pauseAnimations();if(run&&!logIv)logIv=setInterval(tick,1800);if(!run&&logIv){clearInterval(logIv);logIv=0}}
const pb=$('#pause');function setPause(v){paused=v;pb.textContent=v?'Play':'Pause';syncPeri()}
for(let i=0;i<3;i++){paused=false;tick()}
pb.onclick=()=>setPause(!paused);setPause(RM);
new IntersectionObserver(es=>{periVisible=es[0].isIntersecting;syncPeri()}).observe(svg);

/* ---------- solutions ---------- */
const SOL=[
 {k:'KVARK',e:'Enterprise AI that runs inside your walls',p:'Assistant, search and agents on your premises. KVARK inherits your access rights, cites a source with every answer and can run fully disconnected.',c:['On-prem','Air-gapped','Audit trail'],open:1},
 {k:'EWS',e:'Early warning for credit risk',p:'Flags at-risk clients from repayment, financial and court-registry signals while there is still time to act.',c:['Banks','Leasing','Factoring']},
 {k:'TubeIQ BPM and eDocumentus',e:'Processes and documents in order',p:'The process and document layer every other product runs on, connected to your core banking, ERP and CRM.',c:['BPM','DMS']},
 {k:'eLeasing and factoring',e:'Application to signed contract',p:'Runs every request from application to signed contract in one tracked workflow.',c:['Leasing','Factoring']},
 {k:'e-Registry office and e-Sessions',e:'Paperless public institutions',p:'Electronic registry office and paperless sessions with agendas, speakers and electronic voting.',c:['Ministries','Assemblies']}];
$('#acc').innerHTML=SOL.map((s,i)=>`<details${s.open?' open':''}><summary><i>0${i+1}</i>${s.k}<em>${s.e}</em></summary><div class="body"><p>${s.p} <a href="#solutions">See ${s.k} →</a></p><div class="chips">${s.c.map(c=>`<span class="chip">${c}</span>`).join('')}</div></div></details>`).join('');

/* ---------- industries ---------- */
const IND=[['Financial institutions','Banks, leasing, factoring and insurers under NBS, EBA and EU AI Act scrutiny.'],['Public sector','Ministries, funds and agencies where every decision has to leave a record.'],['Telecom and media','Some of the most complex onboarding and customer processes in the region.'],['Energy and utilities','Grids, pipelines and plants under safety and regulatory constraints.'],['Healthcare','Procurement, claims and records under the strictest data rules.']];
$('#inds').innerHTML=IND.map((x,i)=>`<a class="card" href="#industries"><small>0${i+1}</small><h3>${x[0]}</h3><p>${x[1]}</p></a>`).join('');

/* ---------- FAQ + console answers ---------- */
const QA=[
 {q:'What is KVARK?',a:'KVARK is Egzakta\'s enterprise AI platform: an assistant, search and agents that run on your own premises. It inherits the access rights you already manage, shows the source behind every answer and can run fully disconnected from the internet.',s:[['KVARK','#solutions'],['Perimeter','#perimeter']]},
 {q:'Where does my data go?',a:'Nowhere outside your building by default. With KVARK on LM TEK servers, documents, models and logs stay in your server room. Public cloud AI is not connected unless you decide otherwise, and Egzakta support only joins when you allow it.',s:[['Perimeter','#perimeter'],['Trust centre','#trust']]},
 {q:'Do we have to buy all four layers?',a:'No. You can start at any layer: consulting, process software, enterprise AI or infrastructure. Each connects to the next without a handover, so you can add the others when you are ready.',s:[['Four layers','#layers']]},
 {q:'How do we start?',a:'With one defined step: a fixed scope, a fixed fee and a result you keep. Most clients begin with the free first dimension of the IT Health Check, an AI readiness assessment or a 6-week KVARK pilot.',s:[['Ways to start','#start']]},
 {q:'What does the EU AI Act require from us as a deployer?',a:'An inventory of the AI systems you use, a risk classification and controls for the high-risk ones. Our 3-week EU AI Act readiness review delivers that inventory and a gap plan your board and auditors can sign off.',s:[['EU AI Act review','#start'],['Trust centre','#trust']]},
 {q:'We already use Microsoft. Does KVARK replace it?',a:'No. Your people keep signing in with the company account they already use, for example Microsoft Entra ID. KVARK adds AI that runs on your premises and reads your documents with the permissions already set.',s:[['KVARK','#solutions']]}];
$('#faq').innerHTML=QA.map(x=>`<details><summary>${x.q}</summary><p>${x.a}</p></details>`).join('');

const con=$('#con'),inp=$('#qi'),sug=$('#sug'),ans=$('#ans');let lastFocus=null,stream=null;
const NAV=[['Go to: What we do','#layers'],['Go to: Solutions','#solutions'],['Go to: Book a conversation','#contact']];
function renderSug(f=''){const fl=f.toLowerCase();const qa=QA.filter(x=>x.q.toLowerCase().includes(fl));const nv=NAV.filter(x=>x[0].toLowerCase().includes(fl));
 sug.innerHTML=(qa.length?'<p>Ask</p>'+qa.map(x=>`<button type="button" data-q="${QA.indexOf(x)}">${x.q}<i>↵</i></button>`).join(''):'')+(nv.length?'<p>Jump</p>'+nv.map(x=>`<button type="button" data-go="${x[1]}">${x[0]}<i>→</i></button>`).join(''):'')||'<p>Press Enter to ask the closest question</p>'}
function open(){lastFocus=document.activeElement;con.hidden=false;inp.value='';ans.hidden=true;renderSug();setTimeout(()=>inp.focus(),10)}
function close(){con.hidden=true;clearInterval(stream);lastFocus&&lastFocus.focus&&lastFocus.focus()}
function answer(i){const x=QA[i];clearInterval(stream);ans.hidden=false;sug.innerHTML='';inp.focus();
 ans.innerHTML=`<div class="q">› ${x.q}</div><div id="at"></div><div class="src" id="as" hidden>${x.s.map(s=>`<a href="${s[1]}" data-close>${s[0]}</a>`).join('')}</div>`;
 const at=$('#at'),as=$('#as'),words=x.a.split(' ');let k=0;
 if(RM){at.textContent=x.a;as.hidden=false;return}
 at.innerHTML='<span class="caret"></span>';
 stream=setInterval(()=>{k++;at.innerHTML=words.slice(0,k).join(' ')+'<span class="caret"></span>';if(k>=words.length){clearInterval(stream);at.textContent=x.a;as.hidden=false}},45)}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();con.hidden?open():close()}else if(e.key==='Escape'&&!con.hidden)close()});
con.addEventListener('click',e=>{if(e.target===con)close();const q=e.target.closest('[data-q]');if(q)answer(+q.dataset.q);const g=e.target.closest('[data-go]');if(g){close();location.hash=g.dataset.go}if(e.target.closest('[data-close]'))close()});
inp.addEventListener('input',()=>{ans.hidden=true;renderSug(inp.value)});
/* keyboard inside the console: arrows move through suggestions and source links, Tab stays inside the window */
con.addEventListener('keydown',e=>{
 const box=con.querySelector('.box');
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  const items=[...box.querySelectorAll('.sug button,.src:not([hidden]) a')];if(!items.length)return;
  e.preventDefault();const c=items.indexOf(document.activeElement);
  let n=e.key==='ArrowDown'?c+1:(c<0?items.length-1:c-1);
  if(n<0||n>=items.length){inp.focus();return}
  items[n].focus();
 }else if(e.key==='Tab'){
  const f=[...box.querySelectorAll('input,button,a[href]')].filter(el=>el.offsetParent!==null);if(!f.length)return;
  const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
$('#qf').addEventListener('submit',e=>{e.preventDefault();const v=inp.value.toLowerCase().trim();if(!v)return;const words=v.split(/\W+/).filter(w=>w.length>2);let best=0,bs=-1;QA.forEach((x,i)=>{const t=(x.q+' '+x.a).toLowerCase();const sc=words.reduce((a,w)=>a+(t.includes(w)?1:0),0);if(sc>bs){bs=sc;best=i}});answer(best)});

/* ---------- scroll reveal ---------- */
/* each element fades and rises once when it enters the screen; siblings follow 60 ms apart */
if(!RM){
 const RV=['.nums > div','.head > *','#layers h2','#layers h2 + .lead','.tabs','.pane','.stack','.peri h2','.peri .lead','.facts > div','.diagram','.acc details','.inds .card','.cases .card','.offers .card','.isos > div','.posts .card','.faq > div:first-child','#faq details','.close > div','main .more'];
 const els=[...new Set(document.querySelectorAll(RV.join(',')))];
 const rvo=new IntersectionObserver(es=>{const batch=new Map();es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;rvo.unobserve(el);
  const n=batch.get(el.parentElement)||0;batch.set(el.parentElement,n+1);
  const d=Math.min(n,6)*60;
  el.style.transitionDelay=d+'ms';el.classList.add('in');
  setTimeout(()=>{el.classList.remove('rv','in');el.style.transitionDelay=''},d+1800)})},{rootMargin:'0px 0px -8% 0px'});
 els.forEach(el=>{el.classList.add('rv');rvo.observe(el)});
}

/* ---------- mobile menu ---------- */
const sheet=$('#sheet');$('#burger').onclick=()=>{sheet.hidden=false};$('#closeSheet').onclick=()=>{sheet.hidden=true};sheet.addEventListener('click',e=>{if(e.target.tagName==='A')sheet.hidden=true});
}
