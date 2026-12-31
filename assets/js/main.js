{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
/* scrollbar width, so photos that bleed to the screen edge (--edge in style.css) stop at the visible edge, not under the scrollbar */
const sbw=()=>document.documentElement.style.setProperty('--sbw',(innerWidth-document.documentElement.clientWidth)+'px');
sbw();addEventListener('resize',sbw);

/* ---------- home page only (hero logo, typing prompt, counting numbers); other pages skip this part ---------- */
if($('#field')){
/* ---------- particle E ---------- */
const cv=$('#field'),cx=cv.getContext('2d');
/* The E is a 3D model: one layer of real cubes on a straight grid, turned as one object.
   YAW = how far it turns left/right (radians), PITCH = tilt toward the viewer, SHADE = brightness (0-1, lower sits deeper in the background),
   SPAN_L, SPAN_R = the area across the hero the E is centred in (share of the screen width); LOGO_SCALE = its size within that area.
   LINES = rows of lines per stroke, LINE_W = line thickness in logo units (a stroke is 16.7, so 3 rows of 4.4 leave thin gaps).
   BUILD_S = spread in seconds of the lines' start: small, so they all fly in together from every side and land almost at once, with a flash.
   CHARGE = seconds between two charging waves that sweep through the cubes; GLOW = strength of the light they give off. */
const SPRING=.045,DAMP=.86,PUSH=5,YAW=.55,PITCH=-.16,FOCAL=1100,SHADE=.62,SPAN_L=.53,SPAN_R=.91,CHARGE=6.5,GLOW=1,BUILD_S=.25,LINES=3,LINE_W=4.4;
const BG=[2,12,28],WHITE=[255,255,255],RAYS=.28,LINE_COL=[49,196,191],LOGO_SCALE=.6,CLOUD=2.4,OCC=document.createElement('canvas'),RAY=document.createElement('canvas');
/* the doors page (canvas data-e="mark", Filip, 11 Dec 2026): the canvas draws only the night, twinkling stars with no light of
   its own (Filip tried rays and a glow behind the mark and chose none); the E is the neon outline mark from the doors above the
   headline (.hero-mark in index-vrata.html, vrata.css), which leans toward the pointer (--rx/--ry, below).
   K holds the brightness for each look: shade of the faces, rays behind the E, charging wave, halo. */
/* the home page (canvas data-e="cubes", Filip, 31 Dec 2026): the E is built of small cubes on a straight grid, four to a stroke, as on the Lovable
   relaunch, instead of lines. CUBE = grid step in logo units (every corner of the mark falls on it), CUBE_W = a cube's side. index-v2.html keeps the lines. */
const CUBES=cv.dataset.e==='cubes',CUBE=16.7/4,CUBE_W=CUBE*.86,CUBE_SCALE=.78;
const MARK=cv.dataset.e==='mark',K=MARK?{shade:0,rays:0,glow:0,halo:0}:{shade:1,rays:RAYS,glow:GLOW,halo:1};
/* the Egzakta mark's outline in logo units (100.21 x 83.51) */
const E_PTS=[[83.51,0],[45.93,0],[45.93,16.7],[83.51,16.7],[83.51,33.41],[16.7,33.41],[16.7,16.7],[37.58,16.7],[37.58,0],[0,0],[0,83.51],[75.16,83.51],[75.16,66.81],[16.7,66.81],[16.7,50.11],[83.51,50.11],[83.51,83.51],[100.21,83.51],[100.21,0]];
/* one soft light dot, drawn once and reused for every glowing cube */
const SPRITE=document.createElement('canvas');SPRITE.width=SPRITE.height=64;
{const g=SPRITE.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(49,196,191,1)');gr.addColorStop(1,'rgba(49,196,191,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
let W=0,H=0,DPR=1,P=[],mouse={x:-9e3,y:-9e3},running=true,heroPaused=false,t0=performance.now(),ccx=0,ccy=0,eSize=1;
function build(){
  DPR=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  const narrow=W<900;
  /* desktop: the E spans from SPAN_L to SPAN_R of the screen width (left part runs under the text), limited by the hero height */
  /* mark: the soft light sits behind the outline mark above the headline (.hero-mark), a little wider than it, measured on the page */
  const hd=MARK&&cv.parentElement.querySelector('.hero-mark'),hb=hd&&hd.getBoundingClientRect(),cb=cv.getBoundingClientRect(),hmid=hb?hb.top-cb.top+hb.height/2:H*.3;
  const size=MARK?(hb?hb.width*1.5:W*.2):(narrow?Math.min(W*.9,420):Math.min(W*(SPAN_R-SPAN_L),H*.9/.833))*(CUBES&&!narrow?CUBE_SCALE:LOGO_SCALE);
  /* LIFT raises the E above the vertical middle of the hero (share of the hero height), so it lines up with the headline */
  const LIFT=.07,ox=MARK||narrow?(W-size)/2:W*SPAN_L+(W*(SPAN_R-SPAN_L)-size)/2,oy=MARK?hmid-size*.833/2:narrow?28:(H-size*.833)/2-H*LIFT;
  const off=document.createElement('canvas'),g=off.getContext('2d'),S=200;off.width=S;off.height=Math.round(S*.833);
  g.scale(S/100.21,S/100.21);g.fillStyle='#fff';g.beginPath();
  E_PTS.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();
  const d=g.getImageData(0,0,off.width,off.height).data,step=narrow?8:7,k=size/S;P=[];
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  /* The E is filled with long lines: every stroke of the mark gets LINES parallel rows, and each row is cut into
     lines of only three lengths (2, 3 or 4 half-strokes, picked at random), so the rows never line up and the mark still reads as the logo.
     Strokes in logo units (the mark is 100.21 x 83.51, a stroke is 16.7 wide); corners belong to the horizontal strokes. */
  const STROKES=[[0,0,37.58,16.7,0],[45.93,0,100.21,16.7,0],[16.7,33.41,83.51,50.11,0],[0,66.81,75.16,83.51,0],[0,16.7,16.7,66.81,1],[83.51,16.7,100.21,83.51,1]];
  const HU=8.35,SIZES=[2,3,4],GAP=.9,sc=size/100.21,FAR=Math.max(W,H)*.75;
  /* mark: no lines on the canvas (the E is the outline mark in the page) */
  if(CUBES)for(let r=0;r<20;r++)for(let q=0;q<24;q++){
   const X=(q+.5)*CUBE,Y=(r+.5)*CUBE;if(!STROKES.some(([x0,y0,x1,y1])=>X>x0&&X<x1&&Y>y0&&Y<y1))continue;
   const tx=ox+X*sc,ty=oy+Y*sc,c=rnd(),sx0=ox+size/2+(rnd()-.5)*size*CLOUD,sy0=oy+size*.833/2+(rnd()-.5)*size*CLOUD*.75;
   P.push({tx,ty,v:0,hl:CUBE_W*sc/2,spin:RM?0:(rnd()-.5)*Math.PI*2.4,dz:RM?0:(rnd()-.35)*size*1.1,d0:Math.hypot(sx0-tx,sy0-ty)||1,x:RM?tx:sx0,y:RM?ty:sy0,vx:0,vy:0,c,born:RM?-9:0,k:RM?1:0,land:0,u:(X/100.21)*.65+(1-Y/83.51)*.35,col:LINE_COL})}
  else if(!MARK)for(const[x0,y0,x1,y1,v]of STROKES){
   const L=v?y1-y0:x1-x0,T=v?x1-x0:y1-y0;
   for(let q=0;q<LINES;q++){
    const segs=[];let rem=L/HU;
    while(rem>=2){const fit=SIZES.filter(s=>s<=rem&&(rem-s===0||rem-s>=2||rem-s<1));const l=fit[Math.floor(rnd()*fit.length)]||2;segs.push(l);rem-=l}
    let pos=rem*HU/2;
    for(const l of segs){
     const len=l*HU,mid=pos+len/2,across=(q+.5)/LINES*T;pos+=len;
     const X=v?x0+across:x0+mid,Y=v?y0+mid:y0+across,tx=ox+X*sc,ty=oy+Y*sc;
     /* intro (as on the relaunch site, without its pause): every line starts somewhere in a loose cloud around the logo,
        turned at a random angle and a little nearer or farther away; all fly in at once, spinning less as they get closer */
     const c=rnd(),bx=ox+size/2,by=oy+size*.833/2,sx0=bx+(rnd()-.5)*size*CLOUD,sy0=by+(rnd()-.5)*size*CLOUD*.75,born=RM?-9:0;
     P.push({tx,ty,v,hl:(len-GAP)*sc/2,spin:RM?0:(rnd()-.5)*Math.PI*2.4,dz:RM?0:(rnd()-.35)*size*1.1,d0:Math.hypot(sx0-tx,sy0-ty)||1,x:RM?tx:sx0,y:RM?ty:sy0,vx:0,vy:0,c,born,k:RM?1:0,land:0,u:(X/100.21)*.65+(1-Y/83.51)*.35,col:LINE_COL})}}
  }
  /* ambient dust */
  const n=MARK?(narrow?110:260):narrow?60:140;for(let i=0;i<n;i++){P.push({dust:1,x:rnd()*W,y:rnd()*H,tx:0,ty:0,vx:(rnd()-.5)*.15,vy:(rnd()-.5)*.15,c:rnd(),z:rnd()})}
  cell=Math.max(2,size*(CUBES?CUBE_W:LINE_W)/100.21);narrowF=narrow;ccx=ox+size/2;ccy=oy+size*.833/2;eSize=size;
}
let cell=4,narrowF=false;
function frame(now){
  if(!running)return;
  const t=(now-t0)/1000;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  /* ambient dust */
  for(const p of P){
    if(!p.dust)continue;
    p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
    /* the doors page: the dust twinkles as stars, a third of them white */
    if(MARK){const tw=.55+.45*Math.sin(t*(.6+p.c*1.6)+p.c*40),s=1+p.z*1.2;cx.fillStyle=p.c<.33?`rgba(238,243,251,${(.2+p.z*.45)*tw})`:`rgba(49,196,191,${(.16+p.z*.36)*tw})`;cx.fillRect(p.x,p.y,s,s)}
    else{cx.fillStyle=`rgba(49,196,191,${.12+p.z*.25})`;cx.fillRect(p.x,p.y,1.5,1.5)}
  }
  /* rotation of the whole E: yaw around the vertical axis, a little pitch */
  const th=Math.sin(t*.25)*YAW,ph=PITCH+Math.sin(t*.17)*.05,cy=Math.cos(th),sy=Math.sin(th),cp=Math.cos(ph),spt=Math.sin(ph);
  const rot=(x,y,z)=>{const x1=x*cy+z*sy,z1=-x*sy+z*cy;return[x1,y*cp-z1*spt,y*spt+z1*cp]};
  const h=cell/2,ez=rot(0,0,h);
  /* cursor in the E's own flat space, so the push lands where the pointer is */
  const mlx=ccx+(mouse.x-ccx)/Math.max(.4,cy),mly=mouse.y;
  const list=[];
  for(const p of P){
    if(p.dust)continue;
    const age=t-p.born;if(age<0)continue;
    /* intro: the bar waits for its moment, flies to its place, grows to full length and flashes as it lands */
    const near=1-Math.min(1,Math.hypot(p.x-p.tx,p.y-p.ty)/p.d0),fly=1-near*near*(3-2*near); /* 1 at the start, 0 when in place */
    p.k=.55+.45*(1-fly);p.ph=p.spin*fly;p.z=p.dz*fly;p.land=Math.max(0,1-Math.abs(age-.95)/.35);
    let ax=(p.tx-p.x)*SPRING,ay=(p.ty-p.y)*SPRING;
    const dx=p.x-mlx,dy=p.y-mly,d2=dx*dx+dy*dy,R=120;
    if(d2<R*R){const f=(1-Math.sqrt(d2)/R)*PUSH;const d=Math.sqrt(d2)||1;ax+=dx/d*f;ay+=dy/d*f}
    p.vx=(p.vx+ax)*DAMP;p.vy=(p.vy+ay)*DAMP;p.x+=p.vx;p.y+=p.vy;
    p.C=rot(p.x-ccx,p.y-ccy,p.z||0);p.sp=Math.min(1,Math.hypot(p.vx,p.vy)/4);list.push(p);
  }
  list.sort((a,b)=>b.C[2]-a.C[2]); /* far cubes first */
  const proj=(C,a,b,c,k=1)=>{const x=C[0]+(a[0]+b[0]+c[0])*k,y=C[1]+(a[1]+b[1]+c[1])*k,z=C[2]+(a[2]+b[2]+c[2])*k,s=FOCAL/(FOCAL+z);return[ccx+x*s,ccy+y*s]};
  const neg=v=>[-v[0],-v[1],-v[2]];
  /* the three faces that point at the viewer, with their light */
  /* two bar shapes: lying (long along x) and standing (long along y) */
  const facesOf=(ex,ey)=>{const fz=ez[2]<0?ez:neg(ez),fx=ex[2]<0?ex:neg(ex),fy=ey[2]<0?ey:neg(ey),topLit=fy===ey?.3:.7;return[[fx,ey,ez,.32],[fy,ex,ez,topLit],[fz,ex,ey,1]]};
  /* charging: a band of light runs diagonally through the E, leaves a fading trail,
     and when it reaches the far corner the whole mark flashes briefly as if fully charged */
  const tc=Math.max(0,t-2.4),cp2=(tc%CHARGE)/CHARGE,front=tc>0?cp2*1.55-.22:-9;
  const flash=front>1?.28*Math.exp(-(front-1)*9):0;
  const charge=u=>{const q=(u-front)/.07,g=Math.exp(-q*q),tr=u<front?.2*Math.exp(-(front-u)/.28):0;return Math.min(1,(g+tr+flash)*K.glow)};
  cx.globalAlpha=1;
  /* soft light behind the E, breathing and brighter on the flash */
  const halo=cx.createRadialGradient(ccx,ccy,0,ccx,ccy,eSize*.8);
  const hb=(.03+.015*Math.sin(t*.8)+flash*.25)*K.halo;
  halo.addColorStop(0,`rgba(49,196,191,${hb})`);halo.addColorStop(.5,`rgba(58,93,174,${hb*.45})`);halo.addColorStop(1,'rgba(19,37,68,0)');
  cx.fillStyle=halo;cx.fillRect(0,0,W,H);
  /* light behind the logo: a bright source behind the E, hidden by its lines; what leaks through the openings and the gaps
     between lines is smeared outward from the centre (radial blur), which reads as rays. Drawn at quarter size for speed.
     RAYS = strength (0 turns them off). The source is wider than the E, so some light also spills around its edges. They come up once the lines have landed. */
  /* each line's own axes, turned by its spin while it is still flying */
  for(const p of list){const a=p.ph||0,c=Math.cos(a),s=Math.sin(a),L=p.v?h:p.hl,Tn=p.v?p.hl:h;p.F=facesOf(rot(c*L,s*L,0),rot(-s*Tn,c*Tn,0))}
  const lit=K.rays*Math.min(1,Math.max(0,(t-.9)/1.2))*(.85+.15*Math.sin(t*1.1)+flash*1.5);
  if(lit>0){
   const q=.25,og=OCC.getContext('2d'),rg=RAY.getContext('2d');
   if(OCC.width!==Math.ceil(W*q)){OCC.width=RAY.width=Math.ceil(W*q);OCC.height=RAY.height=Math.ceil(H*q)}
   og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,OCC.width,OCC.height);og.setTransform(q,0,0,q,0,0);
   const src=og.createRadialGradient(ccx,ccy,0,ccx,ccy,eSize*1.15);src.addColorStop(0,'rgba(49,196,191,.55)');src.addColorStop(.45,'rgba(49,196,191,.42)');src.addColorStop(.8,'rgba(49,196,191,.16)');src.addColorStop(1,'rgba(49,196,191,0)');
   og.fillStyle=src;og.fillRect(0,0,W,H);og.fillStyle='#000';
   for(const p of list){const[n,u,v]=p.F[2],k=p.k,a=proj(p.C,n,u,v,k),b=proj(p.C,n,u,neg(v),k),c=proj(p.C,n,neg(u),neg(v),k),d=proj(p.C,n,neg(u),v,k);
    og.beginPath();og.moveTo(a[0],a[1]);og.lineTo(b[0],b[1]);og.lineTo(c[0],c[1]);og.lineTo(d[0],d[1]);og.closePath();og.fill()}
   rg.setTransform(1,0,0,1,0,0);rg.clearRect(0,0,RAY.width,RAY.height);rg.globalCompositeOperation='lighter';
   const lx=ccx*q,ly=ccy*q;
   for(let i=0;i<18;i++){const s=1+i*.065;rg.globalAlpha=.24*Math.pow(.9,i);rg.setTransform(s,0,0,s,lx*(1-s),ly*(1-s));rg.drawImage(OCC,0,0)}
   cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=(1)*Math.min(1,lit);cx.drawImage(RAY,0,0,W,H);cx.restore();
  }
  cx.lineWidth=1;const hot=[];
  for(const p of list){
    const e=Math.max(charge(p.u),p.land*.8),k=p.k;
    const col=[p.col[0]+(WHITE[0]-p.col[0])*e*.75,p.col[1]+(WHITE[1]-p.col[1])*e*.75,p.col[2]+(WHITE[2]-p.col[2])*e*.75];
    for(const[n,u,v,light]of p.F){
      const a=proj(p.C,n,u,v,k),b=proj(p.C,n,u,neg(v),k),c=proj(p.C,n,neg(u),neg(v),k),d=proj(p.C,n,neg(u),v,k);
      const m=Math.min(1,K.shade*light+p.sp*.3+e*.55*light);
      cx.fillStyle=`rgb(${BG[0]+(col[0]-BG[0])*m|0},${BG[1]+(col[1]-BG[1])*m|0},${BG[2]+(col[2]-BG[2])*m|0})`;
      cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.lineTo(c[0],c[1]);cx.lineTo(d[0],d[1]);cx.closePath();cx.fill();
      if(light===1){cx.strokeStyle=`rgba(225,245,255,${.07+e*.55})`;cx.stroke();if(e>.25)hot.push([(a[0]+c[0])/2,(a[1]+c[1])/2,e])}
    }
  }
  /* glow around the cubes the wave is passing through, added as light */
  if(hot.length){cx.globalCompositeOperation='lighter';const r=cell*1.6,base=1;
   for(const[x,y,e]of hot){cx.globalAlpha=base*e*.22;cx.drawImage(SPRITE,x-r,y-r,r*2,r*2)}
   cx.globalCompositeOperation='source-over'}
  cx.globalAlpha=1;
  requestAnimationFrame(frame);
}
function start(){build();if(RM){running=false;running=true;frame(performance.now());running=false;return}requestAnimationFrame(frame)}
/* the mark and its light are placed by the headline, so they wait for the brand font that sets the headline's size */
if(MARK&&document.fonts)document.fonts.ready.then(start);else start();
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{build();if(RM){running=true;frame(performance.now());running=false}},150)});
cv.parentElement.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
cv.parentElement.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-9e3});
/* the doors page: the outline mark leans toward the pointer, up to about 18 degrees each way (vrata.css, .hm-tilt) */
const hm=MARK&&!RM&&$('.hero-mark');
if(hm){cv.parentElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=hm.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/innerWidth,dy=(e.clientY-(r.top+r.height/2))/innerHeight;
  hm.style.setProperty('--ry',(Math.max(-1,Math.min(1,dx*2))*18).toFixed(1)+'deg');hm.style.setProperty('--rx',(Math.max(-1,Math.min(1,-dy*2))*12).toFixed(1)+'deg')});
 cv.parentElement.addEventListener('pointerleave',()=>{hm.style.setProperty('--ry','0deg');hm.style.setProperty('--rx','0deg')})}
let heroVisible=true;
const heroObs=new IntersectionObserver(es=>{if(RM)return;heroVisible=es[0].isIntersecting;if(heroVisible&&!running&&!heroPaused){running=true;requestAnimationFrame(frame)}else if(!heroVisible)running=false});heroObs.observe(cv);
/* pause button for the hero animation (it runs longer than 5 s) */
const hp=$('#heroPause');
if(RM)hp.hidden=true;
hp.onclick=()=>{heroPaused=!heroPaused;hp.textContent=heroPaused?'Play':'Pause';cv.parentElement.classList.toggle('paused',heroPaused);if(heroPaused)running=false;else if(heroVisible&&!running){running=true;requestAnimationFrame(frame)}};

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



} /* end of home-only part */
/* ---------- console answers (prewritten from site content; later this can call KVARK) ---------- */
const QA=[
 {q:'What is KVARK?',a:'KVARK is Egzakta\'s enterprise AI platform: an assistant, search and agents that run on your own premises. It inherits the access rights you already manage, shows the source behind every answer and can run fully disconnected from the internet.',s:[['KVARK','#kvark'],['Start a pilot','#start']]},
 {q:'Where does my data go?',a:'Nowhere outside your building by default. With KVARK on LM TEK servers, documents, models and logs stay in your server room. Public cloud AI is not connected unless you decide otherwise, and Egzakta support only joins when you allow it.',s:[['Your perimeter','#kvark'],['Certificates','#trust']]},
 {q:'Do we have to buy all four layers?',a:'No. You can start at any layer: consulting, process software, enterprise AI or infrastructure. Each connects to the next without a handover, so you can add the others when you are ready.',s:[['Four layers','#consulting']]},
 {q:'How do we start?',a:'With one defined step: a fixed scope, a fixed fee and a result you keep. Most clients begin with the free first dimension of the IT Health Check, an AI readiness assessment or a 6-week KVARK pilot.',s:[['Ways to start','#start']]},
 {q:'What does the EU AI Act require from us as a deployer?',a:'An inventory of the AI systems you use, a risk classification and controls for the high-risk ones. Our 3-week EU AI Act readiness review delivers that inventory and a gap plan your board and auditors can sign off.',s:[['EU AI Act review','#start'],['Certificates','#trust']]},
 {q:'We already use Microsoft. Does KVARK replace it?',a:'No. Your people keep signing in with the company account they already use, for example Microsoft Entra ID. KVARK adds AI that runs on your premises and reads your documents with the permissions already set.',s:[['KVARK','#kvark']]}];

/* links like #kvark point at the home page; sub-pages say where home is with <body data-home="../../../index.html"> */
const HOME=document.body.dataset.home||'',link=h=>h.startsWith('#')?HOME+h:h;
/* ROOT: the way from this page to the site's root folder (data-home without index.html); the site search and the menu use it */
const ROOT=HOME.replace(/index\.html$/,''),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),cut=(s,n)=>s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s;
const con=$('#con'),inp=$('#qi'),sug=$('#sug'),ans=$('#ans');let lastFocus=null,stream=null;
const NAV=[['Go to: What we do','#consulting'],['Go to: Solutions','#solutions'],['Go to: Book a conversation','#contact']];
/* the site search (assets/js/ask.js on the site's own text in assets/js/ask-index.js; Filip, 11 Dec 2026): loaded the first time the
   console opens, from disk too. Until it is there, the console works as before: the prewritten answers and the fixed jumps. */
let askState=0;const askReady=()=>askState===2&&window.EgzaktaAsk&&window.ASK_INDEX;
function loadAsk(){if(askState)return;askState=1;
 ['assets/js/ask-index.js','assets/js/ask.js'].forEach((f,i)=>{const s=document.createElement('script');s.src=ROOT+f;s.async=false;
  if(i)s.onload=()=>{askState=2;if(!con.hidden&&ans.hidden)renderSug(inp.value)};s.onerror=()=>{askState=0};document.head.appendChild(s)})}
function renderSug(f=''){const fl=f.toLowerCase().trim();const qa=QA.filter(x=>x.q.toLowerCase().includes(fl));
 /* while typing, the pages that fit the words (KVARK, Careers, Contact...); with nothing typed, the fixed jumps */
 const nv=fl&&askReady()?EgzaktaAsk.jumps(f,ASK_INDEX,4).map(p=>['Go to: '+cut(p.t,64),ROOT+p.u]):NAV.filter(x=>x[0].toLowerCase().includes(fl));
 sug.innerHTML=(qa.length?'<p>Ask</p>'+qa.map(x=>`<button type="button" data-q="${QA.indexOf(x)}">${x.q}<i>↵</i></button>`).join(''):'')+(nv.length?'<p>Jump</p>'+nv.map(x=>`<button type="button" data-go="${esc(x[1])}">${esc(x[0])}<i>→</i></button>`).join(''):'')||`<p>Press Enter to ${askReady()?'ask':'ask the closest question'}</p>`}
function open(){lastFocus=document.activeElement;con.hidden=false;inp.value='';ans.hidden=true;renderSug();loadAsk();setTimeout(()=>inp.focus(),10)}
function close(){con.hidden=true;clearInterval(stream);lastFocus&&lastFocus.focus&&lastFocus.focus()}
/* an answer: the question, the text typed out word by word, then the links to its sources */
function show(q,text,src){clearInterval(stream);ans.hidden=false;sug.innerHTML='';inp.focus();
 ans.innerHTML=`<div class="q">› ${esc(q)}</div><div id="at"></div><div class="src" id="as" hidden>${src.map(s=>`<a href="${esc(s[1])}" data-close>${esc(cut(s[0],56))}</a>`).join('')}</div>`;
 const at=$('#at'),as=$('#as'),words=text.split(' ');let k=0;
 if(RM){at.textContent=text;as.hidden=false;return}
 at.innerHTML='<span class="caret"></span>';
 stream=setInterval(()=>{k++;at.innerHTML=esc(words.slice(0,k).join(' '))+'<span class="caret"></span>';if(k>=words.length){clearInterval(stream);at.textContent=text;as.hidden=false}},45)}
function answer(i){const x=QA[i];show(x.q,x.a,x.s.map(s=>[s[0],link(s[1])]))}
/* any other question: the site search; when it finds nothing, the prewritten questions are offered under the answer */
function ask(q){const r=EgzaktaAsk.answer(q,ASK_INDEX,QA);if(r.kind==='qa')return answer(r.i);
 show(q,r.text,r.src.map(s=>[s.t,ROOT+s.u]));
 if(r.kind==='none')sug.innerHTML='<p>Ask</p>'+QA.map((x,i)=>`<button type="button" data-q="${i}">${x.q}<i>↵</i></button>`).join('')}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();con.hidden?open():close()}else if(e.key==='Escape'&&!con.hidden)close()});
con.addEventListener('click',e=>{if(e.target===con)close();const q=e.target.closest('[data-q]');if(q)answer(+q.dataset.q);const g=e.target.closest('[data-go]');if(g){close();const go=g.dataset.go;if(!go.startsWith('#'))location.href=go;else HOME?location.href=link(go):location.hash=go}if(e.target.closest('[data-close]'))close()});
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
$('#qf').addEventListener('submit',e=>{e.preventDefault();if(inp.value.trim()&&askReady())return ask(inp.value.trim());const v=inp.value.toLowerCase().trim();if(!v)return;const words=v.split(/\W+/).filter(w=>w.length>2);let best=0,bs=-1;QA.forEach((x,i)=>{const t=(x.q+' '+x.a).toLowerCase();const sc=words.reduce((a,w)=>a+(t.includes(w)?1:0),0);if(sc>bs){bs=sc;best=i}});answer(best)});

/* ---------- scroll reveal ---------- */
/* each element fades and rises once when it enters the screen; siblings follow 60 ms apart */
if(!RM){
 const RV=['.nums > div','.head > *','.layer-text > *','.close > div','.foot-cols > div','.foot-iso',
  /* sub-pages */'.stagger > *','.sec-head > *','.fit > div','.ledger > div','.law > div','.deflist > div','.stories article','.bars > div','.connect > *','.giant > *','.made','.spec tr','.offices > div'];
 const els=[...new Set(document.querySelectorAll(RV.join(',')))];
 const rvo=new IntersectionObserver(es=>{const batch=new Map();es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;rvo.unobserve(el);
  const n=batch.get(el.parentElement)||0;batch.set(el.parentElement,n+1);
  const d=Math.min(n,6)*60;
  el.style.transitionDelay=d+'ms';el.classList.add('in');
  setTimeout(()=>{el.classList.remove('rv','in');el.style.transitionDelay=''},d+1800)})},{rootMargin:'0px 0px -8% 0px'});
 els.forEach(el=>{el.classList.add('rv');rvo.observe(el)});
}

/* ---------- Page transition into the four layer pages (CSS .egz-t in style.css) ----------
   'in': on a click, data points stream in, assemble the Egzakta logo and a scan line reveals it; then the page changes.
   'out': on arrival the logo breaks into points that scatter while the page appears. Off under reduced motion. */
{
 const LAYER=/\/en\/what-we-do\/(consulting|solutions|kvark|infrastructure)(\/index\.html)?\/?$/;
 const mark=document.querySelector('.nav .logo svg');
 const ease=t=>1-Math.pow(1-t,4);
 const points=(svg,w,W,H)=>{ // fill the logo on a hidden canvas and keep one point per grid cell
  const k=w/425.24,h=83.51*k,c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
  const x=c.getContext('2d');x.scale(k,k);x.fillStyle='#fff';
  svg.querySelectorAll('polygon').forEach(p=>{const n=p.getAttribute('points').trim().split(/[\s,]+/).map(Number),P=new Path2D();for(let i=0;i<n.length;i+=2)P[i?'lineTo':'moveTo'](n[i],n[i+1]);P.closePath();x.fill(P)});
  svg.querySelectorAll('path').forEach(p=>x.fill(new Path2D(p.getAttribute('d'))));
  const d=x.getImageData(0,0,c.width,c.height).data,step=Math.max(3,Math.round(w/150)),ox=(W-w)/2,oy=(H-h)/2,out=[];
  for(let y=0;y<c.height;y+=step)for(let X=0;X<c.width;X+=step)if(d[(y*c.width+X)*4+3]>128)out.push([ox+X,oy+y]);
  return {out,ox,w};
 };
 const play=(mode,done)=>{
  const o=document.createElement('div');o.className='egz-t';o.setAttribute('aria-hidden','true');
  const cv=document.createElement('canvas'),svg=mark.cloneNode(true),scan=document.createElement('i');scan.className='scan';
  o.append(cv,svg,scan);document.body.append(o);
  const W=o.clientWidth,H=o.clientHeight,dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;
  const g=cv.getContext('2d');g.scale(dpr,dpr);
  const {out,ox,w}=points(svg,Math.min(560,innerWidth*.7),W,H),R=Math.max(W,H);
  const P=out.map(([tx,ty])=>{const a=Math.random()*6.283,r=R*(.35+Math.random()*.55),bend=(Math.random()-.5)*R*.25;
   return {tx,ty,sx:W/2+Math.cos(a)*r,sy:H/2+Math.sin(a)*r,bx:-Math.sin(a)*bend,by:Math.cos(a)*bend,d:Math.random()*.3,z:1.2+Math.random()*1.4,c:Math.random()<.72?'49,196,191':'238,243,251'}});
  const at=(p,t)=>{const e=ease(t),u=Math.sin(Math.PI*e);return [p.sx+(p.tx-p.sx)*e+p.bx*u,p.sy+(p.ty-p.sy)*e+p.by*u]};
  const D=mode==='in'?950:760,t0=performance.now();
  if(mode==='in')requestAnimationFrame(()=>o.classList.add('on')); // fade the cover in
  else{o.classList.add('now');svg.style.clipPath='none';document.documentElement.classList.remove('t-in')}
  const frame=now=>{
   const T=Math.min(1,(now-t0)/D);g.clearRect(0,0,W,H);
   if(mode==='in'){
    const q=Math.min(1,Math.max(0,(T-.62)/.28)),sx=ox+w*q; // the scan sweeps the logo from 62% to 90% of the time
    scan.style.opacity=q>0&&q<1?1:0;scan.style.left=sx+'px';svg.style.clipPath=`inset(0 ${(1-q)*100}% 0 0)`;
    for(const p of P){const t=Math.min(1,Math.max(0,(T-p.d)/.55));if(!t)continue;
     const [x,y]=at(p,t),[px,py]=at(p,Math.max(0,t-.035)),a=(q&&p.tx<sx)?0:Math.min(1,t*3);
     g.strokeStyle=`rgba(${p.c},${a*.22})`;g.lineWidth=1;g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke();
     g.fillStyle=`rgba(${p.c},${a})`;g.fillRect(x-p.z/2,y-p.z/2,p.z,p.z)}
   }else{
    svg.style.opacity=Math.max(0,1-T*7);o.style.opacity=Math.max(0,1-Math.max(0,T-.22)/.7);
    for(const p of P){const t=Math.min(1,Math.max(0,(T-p.d*.4)/.8)),e=t*t,x=p.tx+(p.sx-p.tx)*e*.6+p.bx*e,y=p.ty+(p.sy-p.ty)*e*.6+p.by*e-e*40;
     g.fillStyle=`rgba(${p.c},${Math.max(0,1-t*1.15)})`;g.fillRect(x-p.z/2,y-p.z/2,p.z,p.z)}
   }
   if(T<1)requestAnimationFrame(frame);else if(mode==='in')done();else o.remove();
  };
  requestAnimationFrame(frame);
 };
 if(mark&&!RM){
  if(document.documentElement.classList.contains('t-in')){try{sessionStorage.removeItem('egz-t')}catch{}play('out')}
  document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   /* a door on the doors page plays its own way in (vrata.js), not this */
   const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||a.classList.contains('door'))return;
   const u=new URL(a.href,location.href);if(!LAYER.test(u.pathname)||u.pathname===location.pathname)return;
   e.preventDefault();try{sessionStorage.setItem('egz-t','1')}catch{}
   play('in',()=>{location.href=a.href});
  });
  addEventListener('pageshow',e=>{if(e.persisted)document.querySelectorAll('.egz-t').forEach(n=>n.remove())});
 }
}
document.documentElement.classList.remove('t-in'); // reduced motion or no logo: never leave the page covered

/* ---------- Background photos scroll inside their own frame ([data-par] > .pb-img, CSS in pages.css) ----------
   --py runs from -1 (frame entering at the bottom) to 1 (leaving at the top); under reduced motion the photo rests centred. */
const parFrames=[...document.querySelectorAll('[data-par]')];
if(parFrames.length&&!RM){
 const vis=new Set();let queued=false;
 /* --pt (photo bands, Filip 11 Dec 2026): how far the photo travels each way, in px, so it moves at about 65% of the page's speed
    and clearly scrolls behind the words (DEPTH = the share of the pass it lags behind) */
 const DEPTH=.35;
 const update=()=>{queued=false;const vh=innerHeight;vis.forEach(f=>{const r=f.getBoundingClientRect();const t=(r.top+r.height/2-vh/2)/(vh/2+r.height/2);f.style.setProperty('--py',(-Math.max(-1,Math.min(1,t))).toFixed(3));
  const pt=Math.round(DEPTH*(vh+r.height)/2)+'px';if(f.style.getPropertyValue('--pt')!==pt)f.style.setProperty('--pt',pt)})};
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));queue()},{rootMargin:'120px 0px'});
 parFrames.forEach(f=>io.observe(f));
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
}

/* ---------- About: the header video behind the hero (as on egzakta.com). Muted and looping, it plays only while the hero is on screen;
   the Pause button holds it; under reduced motion it rests on its first frame (the poster). ---------- */
const hv=$('[data-hero-video]');
if(hv){
 const v=hv.querySelector('video'),b=hv.querySelector('.vh-pause');let held=RM,seen=false;
 const run=()=>{if(seen&&!held)v.play().catch(()=>{});else v.pause()};
 const label=()=>{b.textContent=held?'Play':'Pause';b.setAttribute('aria-label',held?'Play the background video':'Pause the background video')};
 b.addEventListener('click',()=>{held=!held;label();run()});
 new IntersectionObserver(es=>{seen=es[0].isIntersecting;run()}).observe(hv);
 label();
}

/* ---------- KVARK page: demo player ----------
   Six silent clips, one per step. A click (or the arrow keys) changes the step; nothing changes on its own.
   The clip loads only once the player is near the screen, plays only while it is on screen, and Pause stops it.
   Under reduced motion it starts paused on the poster. */
const demo=$('.demo');
if(demo){
 const v=demo.querySelector('video'),pb=demo.querySelector('.demo-pause'),panel=demo.querySelector('[role=tabpanel]'),tabs=[...demo.querySelectorAll('[role=tab]')];
 let held=RM,near=false,onScreen=false;
 const cur=()=>tabs.find(t=>t.getAttribute('aria-selected')==='true');
 const label=()=>{pb.textContent=held?'Play':'Pause';pb.setAttribute('aria-pressed',held)};
 const run=()=>{if(near&&onScreen&&!held)v.play().catch(()=>{});else v.pause()};
 const pick=(t,focus)=>{
  tabs.forEach(x=>{const s=x===t;x.setAttribute('aria-selected',s);x.tabIndex=s?0:-1});
  panel.setAttribute('aria-labelledby',t.id);
  v.poster=t.dataset.poster;v.setAttribute('aria-label','KVARK demo: '+t.querySelector('b').textContent);
  if(near){v.src=t.dataset.src;v.load()}
  if(focus)t.focus();run()};
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));
  t.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();pick(tabs[(i+k+tabs.length)%tabs.length],true)})});
 pb.addEventListener('click',()=>{held=!held;label();run()});
 /* a tap on the clip, or Full screen, opens it full screen (on iPhone in its own player) and plays it */
 const full=()=>{if(document.fullscreenElement)return;held=false;label();run();
  if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()};
 v.addEventListener('click',full);demo.querySelector('.demo-full').addEventListener('click',full);
 /* full screen shows the browser's own controls (pause, exit); back on the page they go away again */
 document.addEventListener('fullscreenchange',()=>{const f=document.fullscreenElement===v;v.controls=f;if(!f){held=v.paused&&onScreen;label()}});
 new IntersectionObserver(es=>{if(es[0].isIntersecting&&!near){near=true;v.src=cur().dataset.src}run()},{rootMargin:'300px 0px'}).observe(v);
 new IntersectionObserver(es=>{onScreen=es[0].isIntersecting;run()}).observe(v);
 label();
}

/* ---------- client logo strip (home): pause button, and it rests while off screen ---------- */
const cl=$('.clients'),lp=$('#logoPause');
if(cl&&lp){
 lp.onclick=()=>{const p=cl.classList.toggle('paused');lp.textContent=p?'Play':'Pause';lp.setAttribute('aria-pressed',p)};
 new IntersectionObserver(es=>cl.classList.toggle('off',!es[0].isIntersecting)).observe(cl);
}

/* ---------- main menu with dropdowns ----------
   Structure and URLs from the Lovable relaunch menu (docs/sitemap.csv). One definition for every page:
   it is drawn into .links (desktop) and #sheet (phone). Pages that exist link to their index.html; the rest keep their
   planned URL. Before launch the menu should also be written into the HTML for search engines. ROOT is set with the console above. */
const BUILT=['/en/what-we-do/consulting','/en/what-we-do/solutions','/en/what-we-do/kvark','/en/what-we-do/infrastructure','/en/contact','/en/offers/kvark-pilot-to-production','/en/offers/it-health-check','/en/about','/en/trust','/en/industries','/en/products/ews','/en/insights','/en/careers','/en/trust/certifications','/en/about/leadership','/en/customers','/en/industries/financial-institutions','/en/customers/aofi','/en/products/eleasing','/en/products/legal-collection',
 '/en/products','/en/products/tubeiq-bpm','/en/products/edocumentus','/en/products/bde','/en/products/lmtek-ai-server','/en/products/pifc','/en/products/risk-register','/en/products/factoring',
 '/en/products/e-procurement','/en/products/e-registry-office','/en/products/e-sessions','/en/products/order-management','/en/products/ibm-maximo','/en/products/smart-asset-suite','/en/products/maximo-dms-add-on',
 '/en/industries/public-sector','/en/industries/telecom','/en/industries/energy-utilities','/en/industries/healthcare',
 '/en/offers/ai-readiness-assessment','/en/offers/eu-ai-act-review','/en/offers/ews-portfolio-proof',
 '/en/what-we-do/consulting/strategy','/en/what-we-do/consulting/it-strategy','/en/what-we-do/consulting/digital-transformation','/en/what-we-do/consulting/transformation',
 '/en/what-we-do/ai-lab','/en/what-we-do/ai-lab/waggle','/en/what-we-do/ai-lab/waggle-code-lab','/en/what-we-do/ai-lab/gluo-mem','/en/what-we-do/ai-lab/sparkle',
 '/en/insights/ai-weekly','/en/insights/guides','/en/insights/reports','/en/insights/glossary','/en/insights/is-your-it-ready-for-ai','/en/insights/ai-pilot-budget-line',
 '/en/about/press','/en/events',
 /* pages from the sitemap built from 14 Dec 2026 (listed in advance so links between them work as they arrive) */
 '/en/about/enablers','/en/about/facts','/en/about/group','/en/about/people/aleksandar-radoicic','/en/about/people/aleksa-ocokoljic','/en/about/people/bojana-sasic','/en/about/people/djordje-lazic','/en/about/people/goran-golubovic','/en/about/people/ivana-visnjic','/en/about/people/jovana-trifunovic','/en/about/people/ljiljana-milic','/en/about/people/magdalena-pejovic','/en/about/people/marija-djurovic','/en/about/people/marina-perosevic','/en/about/people/marko-dadic','/en/about/people/marko-markovic','/en/about/people/mark-tanko','/en/about/people/milos-pavlovic','/en/about/people/milos-radovic','/en/about/people/mirjana-lazic','/en/about/people/nenad-tesic','/en/about/people/nikola-babic','/en/about/people/petar-sutara','/en/about/people/rajka-sinik-vulic','/en/about/people/ratko-kupresak','/en/about/people/slobodan-vujasinovic','/en/about/people/snezana-vuckovic','/en/about/people/srdjan-cecaric','/en/about/people/stevan-masal','/en/about/people/strahinja-stojic','/en/about/people/tijana-ivanovic','/en/about/people/vladan-atanasijevic','/en/about/people/vladimir-pavlovic','/en/about/people/vuk-subotic','/en/about/people/zoran-radisavljevic','/en/ai-team','/en/customers/ap-vojvodina-e-sessions','/en/customers/energy-operators','/en/customers/mimis-market-surveillance','/en/customers/ministry-of-finance-eexcise','/en/customers/public-debt-administration','/en/customers/rf-pio','/en/customers/rfzo','/en/events/learn-and-lead-ai-in-business','/en/events/learn-and-lead-eleasing','/en/events/learn-and-lead-ews','/en/events/learn-and-lead-fuk','/en/events/learn-and-lead-sovereign-ai-kvark','/en/events/learn-and-lead-tubeiq-bpm','/en/faq','/en/industries/environmental-protection','/en/industries/fmcg','/en/industries/gaming-esport','/en/industries/it-industry','/en/industries/manufacturing','/en/industries/real-estate','/en/industries/wholesale-and-retail','/en/insights/ai-pressure','/en/insights/ai-statistics','/en/insights/ai-tco-advisor','/en/insights/ai-use-cases','/en/insights/detector','/en/insights/document-demo','/en/insights/eu-ai-act-checklist','/en/insights/eu-ai-act-navigator','/en/insights/find-the-right-solution','/en/insights/guides/ai-pilot-to-production','/en/insights/guides/eu-ai-act','/en/insights/guides/on-prem-vs-cloud-ai-tco','/en/insights/guides/pifc','/en/insights/guides/sovereign-ai','/en/insights/lm-tek-sizing','/en/insights/process-sketch','/en/insights/reports/ai-agents-regulated-institutions-2026','/en/insights/reports/ai-aml-financial-crime-2026','/en/insights/reports/ai-data-centre-power-water-serbia-2026','/en/insights/reports/ai-health-insurance-hospitals-2026','/en/insights/reports/ai-labour-market-serbia-2026','/en/insights/reports/ai-talent-serbia-2026','/en/insights/reports/ai-use-case-atlas-2026','/en/insights/reports/ai-value-pilot-to-pnl-2026','/en/insights/reports/bank-ai-readiness-2026','/en/insights/reports/credit-risk-early-warning-serbia-2026','/en/insights/reports/digital-client-onboarding-balkans-2026','/en/insights/reports/energy-asset-maintenance-balkans-2026','/en/insights/reports/eu-ai-act-regulated-organisations-2026','/en/insights/reports/liquid-cooling-gpu-density-2026','/en/insights/reports/on-prem-vs-cloud-ai-tco-2026','/en/insights/reports/open-weight-vs-frontier-models-2026','/en/insights/reports/pifc-serbia-2026','/en/insights/reports/public-administration-digitalisation-2026','/en/insights/reports/shadow-ai-regulated-organisations-2026','/en/insights/reports/sovereign-ai-in-practice-2026','/en/insights/reports/telecoms-and-ai-2026','/en/legal/accessibility','/en/legal/cookies','/en/legal/impressum','/en/legal/privacy','/en/legal/terms','/en/middle-east','/en/offers','/en/offers/kvark-business-analysis','/en/products/b2b-procurement-portal','/en/products/broker-management','/en/products/client-onboarding','/en/products/cxml-punchout','/en/products/damage-control','/en/tools/ai-tco-calculator','/en/trust/ai-governance','/en/trust/data-protection','/en/trust/security','/en/what-we-do','/en/what-we-do/ai-lab/innovations','/en/what-we-do/consulting/business-plan','/en/what-we-do/consulting/cost-management','/en/what-we-do/consulting/due-diligence','/en/what-we-do/consulting/finance','/en/what-we-do/consulting/financial-planning','/en/what-we-do/consulting/go-to-market','/en/what-we-do/consulting/growth','/en/what-we-do/consulting/m-and-a','/en/what-we-do/consulting/operations','/en/what-we-do/consulting/organisational-design','/en/what-we-do/consulting/product-development','/en/what-we-do/consulting/production-operations','/en/what-we-do/consulting/sales-efficiency','/en/what-we-do/consulting/supply-chain',
 /* Insights articles, written by tools/insights-gen.mjs */
 /*ins:start*/'/en/insights/the-path-to-a-high-value-added-economy','/en/insights/everyone-is-investing-in-ai','/en/insights/digital-signature-is-not-the-end','/en/insights/how-ai-is-changing-tenders','/en/insights/the-check-up-nobody-runs','/en/insights/sovereign-ai-digital-distrust','/en/insights/do-generations-divide-us','/en/insights/metamorphosis-of-the-market','/en/insights/how-do-you-stand-with-risk','/en/insights/serbian-company-building-europes-ai-infrastructure','/en/insights/value-chain-to-intelligence-chain','/en/insights/transitional-economies-ask-for-instant-results','/en/insights/market-is-not-a-pie-its-dough-that-rises','/en/insights/same-advice-millions-in-london-quarter-in-serbia','/en/insights/egzakta-learn-and-lead','/en/insights/egzakta-launches-learn-and-lead-event-series','/en/insights/reactive-data-and-system-protection-costly-lesson','/en/insights/egzakta-and-serbias-digital-transformation','/en/insights/egzakta-group-one-team-one-goal','/en/insights/crisis-as-catalyst-for-change-is-your-company-ready','/en/insights/year-ai-became-part-of-egzaktas-dna','/en/insights/slaves-to-consumerism-and-the-environmental-cost','/en/insights/from-legacy-it-systems-to-the-ai-revolution','/en/insights/subscription-paradox-prepaid-models-and-service-quality','/en/insights/glimmers-and-shadows-of-serbias-it-industry','/en/insights/evolution-of-youth-generational-stereotypes','/en/insights/egzakta-group-on-the-wings-of-innovation-in-dubai','/en/insights/shut-up-it-could-be-worse-status-quo-or-happiness','/en/insights/do-you-believe-me-or-your-own-eyes','/en/insights/egzaktas-project-receives-support-from-innovation-fund','/en/insights/equilibrium-essential-balance-in-everything-around-us','/en/insights/change-management','/en/insights/innovation-fund-of-the-republic-of-serbia','/en/insights/home-as-freedom-or-home-as-office','/en/insights/embrace-digital-transformation-and-maintain-competitiveness','/en/insights/the-blue-screen-debacle','/en/insights/olympics-rose-wilted-by-money-or-model-for-sports','/en/insights/ready-for-a-new-era-of-consulting','/en/insights/lazy-investors','/en/insights/what-ai-will-bring-to-development-expectations-are-epic','/en/insights/business-analyst-bridge-between-business-and-technology','/en/insights/from-consulting-to-technological-leadership','/en/insights/egzakta-business-challenge-2024-finale','/en/insights/future-of-legal-services-ai-and-eu-ai-act','/en/insights/punk-but-slower-please','/en/insights/ai-washing-unveiling-the-illusion','/en/insights/behind-the-label-true-cost-of-fashion-sustainability','/en/insights/no-code-platforms-revolutionizing-software-market','/en/insights/how-to-write-an-article-when-you-dont-have-time','/en/insights/egzakta-project-receives-innovation-fund-support','/en/insights/rbs-belgrade-executive-mba-ticket-to-success','/en/insights/future-of-it-professionals-collaboration-with-ai','/en/insights/ai-chance-to-recognize-signs-along-the-road','/en/insights/challenges-of-investing-in-startups','/en/insights/when-i-rest-my-head-in-my-hands','/en/insights/questionable-self-sufficiency-of-artificial-intelligence','/en/insights/executive-mba-game-changer','/en/insights/solar-flare-a-reality-we-ignore','/en/insights/ai-adoption-crucial-for-business-and-every-organization','/en/insights/ocean-our-greatest-ally-against-climate-change','/en/insights/who-put-salt-in-the-lemonade','/en/insights/ecological-footprint-of-fashion','/en/insights/future-belongs-to-the-brave','/en/insights/time-traveling-into-the-future-peek-at-2024','/en/insights/planning-at-a-click','/en/insights/is-knowledge-a-necessity-or-a-burden','/en/insights/sailing-through-the-esg-ocean','/en/insights/world-on-life-support-or-economic-boom','/en/insights/there-is-work-for-those-who-want-to-work','/en/insights/how-to-destroy-a-project-in-four-simple-steps','/en/insights/ai-bridge-connects-past-present-and-future','/en/insights/from-heat-to-a-sustainable-future','/en/insights/advantages-of-e-invoices','/en/insights/behind-the-glitter-of-artificial-intelligence','/en/insights/why-define-the-it-strategy-of-a-company','/en/insights/lets-go-conquer-the-market','/en/insights/impact-of-open-banking-on-economic-activity','/en/insights/serbia-cannot-feed-half-of-europe','/en/insights/thank-you-were-just-looking','/en/insights/ecological-and-social-engagement','/en/insights/how-to-proceed-further','/en/insights/disorder-is-no-longer-a-one-time-event','/en/insights/new-year-christmas-birthday-vacation-and-back-in-a-circle','/en/insights/artificial-intelligence-in-service-of-creativity','/en/insights/biggest-battle-and-true-victory-for-all-companies','/en/insights/is-carbon-offset-ecology-or-a-farce','/en/insights/web3-future-or-just-another','/en/insights/dressing-system-or-pollution','/en/insights/victory-over-dinosaurs','/en/insights/not-metal-but-trust','/en/insights/industry-4-0','/en/insights/augmented-reality-in-real-estate','/en/insights/the-benefits-of-open-data','/en/insights/it-promised-land','/en/insights/deus-ex-machina-digital-transformation','/en/insights/abba-in-a-financial-way','/en/insights/power-of-local-in-the-business-world','/en/insights/ljiljana-milic-30-under-30','/en/insights/product-pricing-for-small-business-survival','/en/insights/son-bane-what-are-you-studying-now','/en/insights/the-digital-universe-parallel-worlds-or-the-future-of-fashion','/en/insights/we-live-in-the-era-of-data','/en/insights/local-company-with-global-vision','/en/insights/local-needs-international-knowledge','/en/insights/do-i-need-an-mba','/en/insights/digital-transformation-as-a-state-of-mind','/en/insights/riskopol-war-in-ukraine-and-serbian-economy','/en/insights/love-in-the-time-of-crisis','/en/insights/green-is-the-color-of-money-again','/en/insights/how-much-does-stress-cost','/en/insights/connecting-local-expertise-and-holistic-approach','/en/insights/our-children-the-martians','/en/insights/the-cryptocurrency-mystery-how-the-idea-of-new-money-developed-and-implemented','/en/insights/who-approaches-strategically-profits','/en/insights/six-steps-for-companies-in-serbia-to-overcome-crisis','/en/insights/knowledge-is-heritage','/en/insights/together-we-are-stronger','/en/insights/great-unutilized-potential','/en/insights/pandemics-teach-us-better-communication','/en/insights/leasing-in-the-time-of-corona','/en/insights/process-then-profit','/en/insights/utilize-fertile-serbian-land-to-sow-seeds-of-your-labor','/en/insights/deep-pockets-fast-growth','/en/insights/made-in-serbia','/en/insights/new-unicorn-for-tech-companies-in-financial-services','/en/insights/economic-covid-crisis-will-last-few-more-years','/en/insights/even-more-intense-game','/en/insights/equations-with-multiple-unknowns','/en/insights/ironing-the-medal','/en/insights/sipping-brain-through-a-green-straw','/en/insights/we-strive-to-continue-developing','/en/insights/virtual-champions-league','/en/insights/play-and-win','/en/insights/ecological-invoice','/en/insights/belgrade-richer-with-prestigious-business-school','/en/insights/hey-siri-make-me-beautiful','/en/insights/may-the-force-be-with-you','/en/insights/my-precious-bitcoin','/en/insights/digitalisation-of-the-cosmetics-industry','/en/insights/why-serbia-imports-what-it-can-produce','/en/insights/the-battle-for-the-digital-iron-throne','/en/insights/digital-light-at-end-of-optical-fiber','/en/insights/step-beyond','/en/insights/ai-weekly/2026-12-09','/en/insights/ai-weekly/2026-12-02','/en/insights/ai-weekly/ai-research-2026-11','/en/insights/ai-weekly/2026-11-26','/en/insights/ai-weekly/2026-11-18','/en/insights/ai-weekly/2026-11-11','/en/insights/ai-weekly/2026-11-04','/en/insights/ai-weekly/2026-10-28','/en/insights/ai-weekly/2026-10-21','/en/insights/ai-weekly/2026-10-14','/en/insights/ai-weekly/2026-10-07','/en/insights/ai-weekly/2026-09-30','/en/insights/ai-weekly/2026-09-23','/en/insights/ai-weekly/2026-09-16','/en/insights/ai-weekly/2026-09-09','/en/insights/ai-weekly/2026-09-02','/en/insights/ai-weekly/2026-08-26','/en/insights/ai-weekly/2026-08-19','/en/insights/ai-weekly/2026-08-12','/en/insights/ai-weekly/2026-08-05','/en/insights/ai-weekly/2026-07-29','/en/insights/ai-weekly/2026-07-23','/en/insights/ai-weekly/2026-07-15'/*ins:end*/];
const url=h=>{if(/^https?:/.test(h))return h;const[p,hash]=h.split('#');return BUILT.includes(p)?ROOT+p.slice(1)+'/index.html'+(hash?'#'+hash:''):h};
/* links in page text written as site paths (/en/...) point to the page file as soon as that page is in BUILT */
document.querySelectorAll('main a[href^="/en/"],footer a[href^="/en/"]').forEach(a=>{a.href=url(a.getAttribute('href'))});
const MENU=[
 {k:'What we do',wide:1,cols:[
  {h:['Consulting','/en/what-we-do/consulting'],l:[['AI readiness and transformation','/en/offers/ai-readiness-assessment'],['Business strategy','/en/what-we-do/consulting/strategy'],['IT strategy','/en/what-we-do/consulting/it-strategy'],['Digital transformation','/en/what-we-do/consulting/digital-transformation'],['Restructuring and transformation','/en/what-we-do/consulting/transformation'],['IT Health Check ↗','https://ithc.egzakta.com']],all:['All consulting services','/en/what-we-do/consulting']},
  {h:['Solutions','/en/what-we-do/solutions'],l:[['KVARK platform','/en/what-we-do/kvark'],['TubeIQ BPM','/en/products/tubeiq-bpm'],['eDocumentus','/en/products/edocumentus'],['EWS','/en/products/ews'],['BDE: Business Development Expert','/en/products/bde']],all:['All solutions','/en/products']},
  {h:['AI Lab','/en/what-we-do/ai-lab'],l:[['KVARK platform','/en/what-we-do/kvark'],['Waggle','/en/what-we-do/ai-lab/waggle'],['Waggle Code Lab','/en/what-we-do/ai-lab/waggle-code-lab'],['Kvark Gluo Mem','/en/what-we-do/ai-lab/gluo-mem'],['Kvark Sparkle','/en/what-we-do/ai-lab/sparkle'],['kvark.ai ↗','https://kvark.ai']],all:['All of AI Lab','/en/what-we-do/ai-lab']},
  {h:['AI Infrastructure','/en/what-we-do/infrastructure'],l:[['4U8GPU10KW AI server','/en/products/lmtek-ai-server'],['Workstations','/en/what-we-do/infrastructure'],['Partner programme','/en/what-we-do/infrastructure'],['AI Compute Configurator ↗','https://www.lmtek.com/configure'],['lmtek.com ↗','https://www.lmtek.com']],all:['All of AI Infrastructure','/en/what-we-do/infrastructure']}]},
 {k:'Solutions',wide:1,cols:[
  {h:['Platforms'],l:[['KVARK platform','/en/what-we-do/kvark'],['TubeIQ BPM','/en/products/tubeiq-bpm'],['eDocumentus','/en/products/edocumentus'],['BDE: Business Development Expert','/en/products/bde'],['LM TEK 4U8GPU10KW AI server','/en/products/lmtek-ai-server']]},
  {h:['Products'],l:[['EWS','/en/products/ews'],['PIFC (eFUK)','/en/products/pifc'],['Risk register','/en/products/risk-register'],['Factoring','/en/products/factoring'],['Legal & late collection','/en/products/legal-collection'],['e-Procurement','/en/products/e-procurement'],['e-Registry office','/en/products/e-registry-office'],['e-Sessions','/en/products/e-sessions'],['Order Management','/en/products/order-management']]},
  {h:['Asset management'],l:[['IBM Maximo / MAS','/en/products/ibm-maximo'],['Smart Asset Suite','/en/products/smart-asset-suite'],['Maximo DMS add-on','/en/products/maximo-dms-add-on']]},
  {h:['Ways to start'],l:[['KVARK pilot-to-production','/en/offers/kvark-pilot-to-production'],['AI readiness assessment','/en/offers/ai-readiness-assessment'],['EWS proof on your portfolio','/en/offers/ews-portfolio-proof'],['EU AI Act readiness review','/en/offers/eu-ai-act-review']],all:['All solutions','/en/products']}]},
 {k:'Industries',l:[['Financial institutions','/en/industries/financial-institutions'],['Public sector','/en/industries/public-sector'],['Telecommunications & media','/en/industries/telecom'],['Energy & utilities','/en/industries/energy-utilities'],['Healthcare','/en/industries/healthcare']],all:['All industries','/en/industries']},
 {k:'Insights',l:[['Articles','/en/insights'],['Guides','/en/insights/guides'],['AI Weekly','/en/insights/ai-weekly'],['Events','/en/events'],['Reports','/en/insights/reports'],['Glossary','/en/insights/glossary']]},
 {k:'Company',l:[['About','/en/about'],['Leadership','/en/about/leadership'],['Clients','/en/customers'],['Trust and compliance','/en/trust'],['Careers','/en/careers'],['Press','/en/about/press'],['Contact','/en/contact']]}];
const here=location.pathname.replace(/\\/g,'/');
const A=([t,h],cls='')=>{const u=url(h),ext=/^https?:/.test(u),cur=!ext&&u!==h&&here.endsWith(u.replace(ROOT,'').replace(/#.*/,''));
 return `<a class="${cls}" href="${u}"${ext?' target="_blank" rel="noopener"':''}${cur?' aria-current="page"':''}>${t}</a>`};
const panel=m=>m.cols?`<div class="mm-cols">${m.cols.map(c=>`<div class="mm-col">${c.h[1]?A(c.h,'mm-h'):`<span class="mm-h">${c.h[0]}</span>`}${c.l.map(x=>A(x)).join('')}${c.all?A(c.all,'mm-all'):''}</div>`).join('')}</div>`
 :`<div class="mm-list">${m.l.map(x=>A(x)).join('')}${m.all?A(m.all,'mm-all'):''}</div>`;
const links=$('.nav .links');
if(links){
 links.innerHTML=MENU.map((m,i)=>`<div class="mi${m.wide?' wide':''}"><button type="button" class="mi-b" aria-expanded="false" aria-controls="mm${i}">${m.k}<i aria-hidden="true"></i></button><div class="mm" id="mm${i}" hidden>${panel(m)}</div></div>`).join('');
 const items=[...links.querySelectorAll('.mi')];let closeT=0;
 const set=(mi,on)=>{const b=mi.querySelector('.mi-b'),p=mi.querySelector('.mm');b.setAttribute('aria-expanded',on);p.hidden=!on;mi.classList.toggle('open',on)};
 const only=mi=>items.forEach(x=>set(x,x===mi));
 items.forEach(mi=>{
  /* hover opens (with a short grace period so the pointer can travel into the panel); click and Enter toggle */
  mi.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(closeT);only(mi)});
  mi.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;closeT=setTimeout(()=>set(mi,false),180)});
  mi.querySelector('.mi-b').addEventListener('click',()=>{const on=mi.classList.contains('open');only(on?null:mi)});
  mi.addEventListener('focusout',e=>{if(!mi.contains(e.relatedTarget))set(mi,false)});
 });
 addEventListener('keydown',e=>{if(e.key==='Escape'){const o=items.find(x=>x.classList.contains('open'));if(o){set(o,false);o.querySelector('.mi-b').focus()}}});
 document.addEventListener('click',e=>{if(!links.contains(e.target))only(null)});
}

/* ---------- mobile menu: the same sections as accordions ---------- */
const sheet=$('#sheet');
if(sheet){
 const cta=sheet.querySelector('.btn');
 sheet.querySelectorAll(':scope > a:not(.btn)').forEach(a=>a.remove());
 const acc=document.createElement('div');acc.className='sheet-acc';
 acc.innerHTML=MENU.map(m=>`<details><summary>${m.k}</summary>${m.cols?m.cols.map(c=>`<div class="sh-group">${c.h[1]?A(c.h,'mm-h'):`<span class="mm-h">${c.h[0]}</span>`}${c.l.map(x=>A(x)).join('')}</div>`).join(''):`<div class="sh-group">${m.l.map(x=>A(x)).join('')}${m.all?A(m.all,'mm-all'):''}</div>`}</details>`).join('');
 sheet.insertBefore(acc,cta);
 $('#burger').onclick=()=>{sheet.hidden=false};$('#closeSheet').onclick=()=>{sheet.hidden=true};sheet.addEventListener('click',e=>{if(e.target.tagName==='A')sheet.hidden=true});
}
}
