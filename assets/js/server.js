/* Prototype: the server assembles as the visitor scrolls through #build.
   Each .part has data-t="start,end" (share of the scroll, 0-1) and data-from="x,y,rotate,scale" (where it flies in from).
   Tubes (.draw) draw themselves over their data-t range. Past POWER the machine switches on. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const build=$('#build'),rig=$('#rig'),bar=$('#bar'),cap=$('#cap'),steps=[...document.querySelectorAll('#steps li')],pb=$('#srvPause');

const STEP_AT=[0,.15,.30,.44,.66,.77,.94]; /* where each of the 7 steps begins */
const POWER=.94;
const CAPS=[
 'The board goes in first: processor socket, memory and the slots for everything else.',
 'The GPUs that run your models, each with its own water block.',
 'A water block on the processor, a radiator with fans on the side.',
 'A closed liquid loop inside the chassis, with no external coolant distribution unit.',
 'The frame holds it together as one machine.',
 'The armour closes it, in Egzakta colours.',
 'Powered on. LM TEK liquid-cooled AI servers, built in Slovenia, for a standard server room.'];

const range=el=>el.dataset.t.split(',').map(Number);
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2; /* soft start and soft landing */
const clamp=v=>Math.max(0,Math.min(1,v));
const parts=[...rig.querySelectorAll('.part')].map(el=>({el,t:range(el),f:el.dataset.from.split(',').map(Number)}));
const draws=[...rig.querySelectorAll('.draw')].map(el=>({el,t:range(el)}));
const res=$('#resFill'),RES_T=[.56,.68];

let last=-1,stepNow=-1;
function render(p){
  for(const{el,t,f}of parts){
    const e=ease(clamp((p-t[0])/(t[1]-t[0]))),r=1-e;
    el.style.opacity=e;
    el.style.transform=`translate(${f[0]*r}px,${f[1]*r}px) rotate(${f[2]*r}deg) scale(${1+(f[3]-1)*r})`;
  }
  for(const{el,t}of draws)el.style.strokeDashoffset=1-ease(clamp((p-t[0])/(t[1]-t[0])));
  res.style.transform=`scaleY(${ease(clamp((p-RES_T[0])/(RES_T[1]-RES_T[0])))})`;
  bar.style.transform=`scaleX(${p})`;
  let s=0;STEP_AT.forEach((a,i)=>{if(p>=a)s=i});
  if(s!==stepNow){stepNow=s;steps.forEach((li,i)=>{li.classList.toggle('now',i===s);li.classList.toggle('done',i<s)});cap.textContent=CAPS[s]}
  const on=p>=POWER;rig.classList.toggle('on',on);pb.hidden=!on||RM;
}

function progress(){const r=build.getBoundingClientRect(),span=r.height-innerHeight;return clamp(-r.top/span)}
/* smooth follow: the build glides toward the scroll position instead of jumping with each wheel step.
   SMOOTH = share of the remaining distance covered per frame (higher = snappier). */
const SMOOTH=.14;
let target=0,ticking=false;
function glide(){const d=target-last;if(Math.abs(d)<.0004){last=target;render(last);ticking=false;return}last+=d*SMOOTH;render(last);requestAnimationFrame(glide)}
function onScroll(){target=progress();if(!ticking){ticking=true;requestAnimationFrame(glide)}}

/* preview a fixed moment of the build: server.html?p=0.5 (0 = empty, 1 = powered on) */
const fixed=new URLSearchParams(location.search).get('p');
if(fixed!==null){render(clamp(parseFloat(fixed)||0));build.style.height='100svh';$('.srv-intro').hidden=true}
else if(RM){render(1)}else{last=target=progress();render(last);addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll)}

/* fans and coolant flow run constantly once powered: pause button, and they rest off screen */
pb.onclick=()=>{const s=rig.classList.toggle('still');pb.textContent=s?'Play':'Pause'};
new IntersectionObserver(es=>{if(!pb.textContent.includes('Play'))rig.classList.toggle('still',!es[0].isIntersecting)}).observe(rig);
}
