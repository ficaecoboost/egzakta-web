/* Prototype: LM TEK workstation assembled from cut-outs of one real photograph (prototypes/server-lmtek.html).
   Each .pc piece has data-t="start,end" (share of the scroll) and data-from="x%,y%,rotate,scale" (where it flies in from).
   Pieces with class .wipe pour in from left to right instead of flying.
   STEP_AT = where each of the 7 steps begins. GLASS, EXT = when the side panel closes and the outside view takes over.
   POWER = where the machine switches on. SMOOTH = how quickly the build follows the scroll. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const STEP_AT=[0,.12,.27,.42,.58,.7,.84],GLASS=[.7,.79],EXT=[.8,.88],FULL=[.58,.68],POWER=.86,SMOOTH=.12;
const CAPS=[
 'The board goes in first: processor, memory and the slots for everything else.',
 'Eight GPUs slide in, one slot after another.',
 'A water block on the processor, radiators and fans along the chassis wall, and the power supply.',
 'The coolant loop runs from the CPU and GPU water blocks to twin pumps.',
 'The chassis holds it together as one machine.',
 'The side panel closes it.',
 'Powered on. LM TEK liquid-cooled AI servers, built in Slovenia, for a standard server room.'];

const rigp=$('#rigp'),inner=$('#inner'),full=$('#full'),glass=$('#glass'),ext=$('#ext'),scan=$('#scan');
const build=$('#build'),bar=$('#bar'),cap=$('#cap'),steps=[...document.querySelectorAll('#steps li')],pb=$('#srvPause');
const clamp=v=>Math.max(0,Math.min(1,v)),seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const pieces=[...document.querySelectorAll('.pc')].map(el=>({el,clip:el.querySelector('.clip'),t:el.dataset.t.split(',').map(Number),f:(el.dataset.from||'0,0,0,1').split(',').map(Number),wipe:el.classList.contains('wipe'),k:el.dataset.k}));
const shadeCpu=$('#shadeCpu'),shadeTube=$('#shadeTube');

let stepNow=-1;
function render(p){
 for(const pc of pieces){
  const raw=seg(p,pc.t[0],pc.t[1]),e=ease(raw),r=1-e;
  if(pc.wipe){const m=`${100-100*e}% 0`;pc.clip.style.maskPosition=m;pc.clip.style.webkitMaskPosition=m;pc.el.style.opacity=raw>0?1:0;continue}
  pc.el.style.opacity=Math.min(1,e*2.5);
  pc.el.style.transform=`translate(${pc.f[0]*r}%,${pc.f[1]*r}%) rotate(${pc.f[2]*r}deg) scale(${1+(pc.f[3]-1)*r})`;
  /* shadow while it is in the air, a short flash of light as it lands */
  const flash=raw>0&&raw<1?Math.sin(Math.PI*raw)*.35:0;
  pc.el.style.filter=raw>0&&raw<1?`drop-shadow(0 ${18*r}px ${26*r}px rgba(0,0,0,${.7*r})) brightness(${1+flash})`:'none';
  if(pc.k==='cpu')shadeCpu.style.opacity=1-e;
  if(pc.k==='tube')shadeTube.style.opacity=1-e;
 }
 /* the tube shade must also wait for the wipe */
 const tubeE=ease(seg(p,.42,.5));shadeTube.style.opacity=1-tubeE;
 full.style.opacity=ease(seg(p,FULL[0],FULL[1]));
 inner.style.transform=`scale(${1.035-.035*ease(seg(p,FULL[0],FULL[1]))})`;
 glass.style.transform=`translateX(${105*(1-ease(seg(p,GLASS[0],GLASS[1])))}%)`;
 const x=ease(seg(p,EXT[0],EXT[1]));ext.style.opacity=x;ext.firstElementChild.style.transform=`scale(${1.12-.12*x})`;
 const on=p>=POWER;rigp.classList.toggle('on',on);pb.hidden=!on||RM;
 bar.style.transform=`scaleX(${p})`;
 let st=0;STEP_AT.forEach((a,j)=>{if(p>=a)st=j});
 if(st!==stepNow){stepNow=st;steps.forEach((li,j)=>{li.classList.toggle('now',j===st);li.classList.toggle('done',j<st)});cap.textContent=CAPS[st];
  if(!RM){scan.style.setProperty('--h',rigp.clientHeight+'px');scan.classList.remove('go');void scan.offsetWidth;scan.classList.add('go')}}
}

function progress(){const r=build.getBoundingClientRect(),span=r.height-innerHeight;return clamp(-r.top/span)}
let prog=0,target=0,ticking=false;
function glide(){const d=target-prog;if(Math.abs(d)<.0003){prog=target;render(prog);ticking=false;return}prog+=d*SMOOTH;render(prog);requestAnimationFrame(glide)}

const fixed=new URLSearchParams(location.search).get('p');
if(fixed!==null){prog=clamp(parseFloat(fixed)||0);build.style.height='100svh';$('.srv-intro').hidden=true;render(prog)}
else if(RM){render(1)}
else{prog=target=progress();render(prog);addEventListener('scroll',()=>{target=progress();if(!ticking){ticking=true;requestAnimationFrame(glide)}},{passive:true})}

pb.onclick=()=>{const s=rigp.classList.toggle('still');pb.textContent=s?'Play':'Pause'};
new IntersectionObserver(es=>{if(pb.textContent!=='Play')rigp.classList.toggle('still',!es[0].isIntersecting)}).observe(rigp);
}
