/* The four layer pages: the hero room and the AI pictures (room.css). Loaded after main.js by these pages only. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- looking around the room: the vanishing point follows the pointer a little, so the walls, the floor and the far door
   shift in depth (as in the rooms on the doors page). Only while the room is on screen, only for a mouse. ---------- */
const hero=document.querySelector('.room-hero');
if(hero&&!RM){
 const shell=hero.querySelector('.shell');let mx=.5,my=.5,px=.5,py=.5,raf=0,seen=true;
 const tick=()=>{raf=0;px+=(mx-px)*.07;py+=(my-py)*.07;
  shell.style.perspectiveOrigin=`${50+(px-.5)*10}% ${48+(py-.5)*7}%`;
  if(Math.abs(mx-px)>.002||Math.abs(my-py)>.002)raf=requestAnimationFrame(tick)};
 new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(hero);
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!seen)return;mx=e.clientX/innerWidth;my=e.clientY/innerHeight;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
}

/* ---------- the plan breaks at the handover (Consulting): a line is drawn from the left, and where it is handed over it breaks
   into points that drift away; the delivery line on the right never joins it. Drawn on a canvas, in the layer's colours. ---------- */
const DUR=2600;
function handover(cv){
 const g=cv.getContext('2d'),gold=getComputedStyle(document.body).getPropertyValue('--l1').trim()||'#31c4bf';
 let W=0,H=0,pts=[],raf=0,t0=0;
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);
  let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647;pts=[];
  for(let i=0;i<110;i++){const u=.36+rnd()*.2;pts.push({x:W*u,vx:(.15+rnd())*W*.16,vy:(rnd()-.5)*H*.5,z:1+rnd()*1.7,c:rnd()<.7?'49,196,191':'238,243,251'})}};
 const label=(t,x,y,a,al)=>{g.font='600 11px "Mark Pro","Outfit",sans-serif';g.textAlign=al;g.fillStyle=`rgba(169,184,208,${a})`;g.fillText(t,x,y)};
 const draw=T=>{
  g.clearRect(0,0,W,H);const y=Math.round(H*.58)+.5,x0=4,xb=W*.56,grow=Math.min(1,T/.4),k=Math.max(0,(T-.4)/.6),e=1-Math.pow(1-k,3);
  /* the plan: drawn to the handover, then its last part dissolves (the end of the line pulls back to 36% of the width) */
  const end=k?xb-(xb-W*.36)*e:x0+(xb-x0)*grow,gr=g.createLinearGradient(x0,0,xb,0);gr.addColorStop(0,gold);gr.addColorStop(1,'#31c4bf');
  g.strokeStyle=gr;g.lineWidth=2;g.beginPath();g.moveTo(x0,y);g.lineTo(end,y);g.stroke();
  g.fillStyle=gold;g.fillRect(x0-3,y-3,6,6);
  /* the points of the dissolved part: each one lets go when the end of the line passes it, drifts off and fades, never all the way */
  if(k){const span=xb-W*.36;for(const p of pts){const r=(xb-p.x)/span;if(e<=r)continue;const q=Math.min(1,(e-r)/Math.max(.001,1-r)),m=1-(1-q)*(1-q);
   g.fillStyle=`rgba(${p.c},${(1-.62*m).toFixed(3)})`;g.fillRect(p.x+p.vx*m-p.z/2,y+p.vy*m-p.z/2,p.z,p.z)}}
  /* delivery: a dashed line on the right that the plan never reaches */
  if(k){g.save();g.setLineDash([4,6]);g.strokeStyle=`rgba(169,184,208,${(.4*e).toFixed(3)})`;g.lineWidth=1.5;g.beginPath();g.moveTo(W*.7,y);g.lineTo(W-4,y);g.stroke();g.restore()}
  label('PLAN',x0,14,.85,'left');
  if(k){label('HANDOVER',xb,14,.85*e,'center');label('DELIVERY',W-4,14,.85*e,'right')}
 };
 const run=now=>{const T=Math.min(1,(now-t0)/DUR);draw(T);raf=T<1?requestAnimationFrame(run):0};
 size();draw(RM?1:0);
 cv.addEventListener('ai-play',()=>{if(RM){draw(1);return}cancelAnimationFrame(raf);t0=performance.now();raf=requestAnimationFrame(run)});
 new ResizeObserver(()=>{const w=cv.getBoundingClientRect().width;if(Math.abs(w-W)>1){size();if(!raf)draw(t0||RM?1:0)}}).observe(cv);
}
document.querySelectorAll('[data-handover]').forEach(handover);

/* ---------- the AI pictures play once when they come into view, and again when the pointer comes onto them (not while playing).
   Under reduced motion they show their end state (room.css). ---------- */
const LEN={flow:4400,ring:3900,route:3400,handover:DUR};
const kind=el=>el.classList.contains('ai-flow')?'flow':el.classList.contains('ai-ring')?'ring':el.classList.contains('ai-route')?'route':'handover';
function play(el){
 const now=performance.now();if(el._t&&now-el._t<LEN[kind(el)])return;el._t=now;
 el.classList.remove('ai-live');void el.offsetWidth;el.classList.add('ai-live');el.dispatchEvent(new Event('ai-play'));
}
const ai=[...document.querySelectorAll('[data-ai]')];
if(RM)ai.forEach(el=>el.classList.add('ai-live'));
else{
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);play(e.target)}}),{threshold:.5});
 ai.forEach(el=>{io.observe(el);el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&el._t)play(el)})});
}
}
