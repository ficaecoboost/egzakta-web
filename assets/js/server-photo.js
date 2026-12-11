/* Prototype: the real photograph, lit part by part as the visitor scrolls (prototypes/server-photo.html).
   All positions are in photo pixels (the photo is 1200 x 1600).
   VIEW = where the camera looks at each of the 7 steps: focus point x, y and zoom.
   LABELS = the tags pinned to parts, shown during their step. side 'r' or 'l' = which way the tag points.
   STEP_AT = where each step begins (share of the scroll). POWER = where the machine switches on. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const PW=1200,PH=1600;
const STEP_AT=[0,.12,.26,.4,.56,.7,.86],POWER=.86,SMOOTH=.12;
const VIEW=[[600,690,1.9],[590,870,1.9],[660,760,1.75],[830,1110,1.7],[660,900,1.25],[640,820,1.02],[630,840,1]];
const CAPS=[
 'The board everything else plugs into: processor, memory and the GPU slots.',
 'The GPUs that run your models, each under its own water block.',
 'A water block on the processor, memory and the power supply.',
 'Hard tubes and a distribution plate close the liquid loop.',
 'An open white frame holds it together as one machine.',
 'The armour wraps it, and it is ready.',
 'Powered on. LM TEK liquid-cooled AI servers, built in Slovenia, for a standard server room.'];
const LABELS=[
 [0,560,640,'Motherboard','r'],
 [1,590,880,'GPU water block','l'],
 [2,652,716,'CPU water block','l'],[2,706,770,'Memory','r'],[2,540,1080,'Power supply','l'],
 [3,772,1060,'Hard-tube loop','r'],[3,905,1200,'Distribution plate','l'],
 [4,432,640,'Chassis','r'],
 [5,820,430,'Armour','l']];

const shot=$('#shot'),cam=$('#cam'),base=$('#base'),lit=$('#lit'),rgb=$('#rgb'),scan=$('#scan'),labelsEl=$('#labels'),dust=$('#dust');
const build=$('#build'),bar=$('#bar'),cap=$('#cap'),steps=[...document.querySelectorAll('#steps li')],pb=$('#srvPause');
const clamp=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

labelsEl.innerHTML=LABELS.map(l=>`<div class="lbl ${l[4]}"><i></i><s></s><b>${l[3]}</b></div>`).join('');
const lbls=[...labelsEl.children];

let FW=0,FH=0,K=1;
function size(){FW=shot.clientWidth;FH=shot.clientHeight;K=FW/PW;dust.width=FW*Math.min(devicePixelRatio||1,2);dust.height=FH*Math.min(devicePixelRatio||1,2);scan.style.setProperty('--h',FH+'px');render(prog)}

/* camera for a scroll position: hold on each step, then glide to the next */
function view(p){
 let i=0;STEP_AT.forEach((a,j)=>{if(p>=a)i=j});
 if(i>=VIEW.length-1)return VIEW[VIEW.length-1];
 const local=(p-STEP_AT[i])/(STEP_AT[i+1]-STEP_AT[i]),f=ease(clamp((local-.45)/.55));
 return VIEW[i].map((v,k)=>lerp(v,VIEW[i+1][k],f));
}
let tx=0,ty=0,sc=1;
function toFrame(x,y){return[tx+x*K*sc,ty+y*K*sc]}

let prog=0,target=0,stepNow=-1,power=0;
function render(p){
 const[fx,fy,s]=view(p);sc=s;
 tx=Math.min(0,Math.max(FW-PW*K*s,FW/2-fx*K*s));ty=Math.min(0,Math.max(FH-PH*K*s,FH/2-fy*K*s));
 cam.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
 /* the room lights come up slowly; colour returns near the end */
 const b=.2+.14*clamp(p/.56)+.34*clamp((p-.56)/.3),sat=.2+.75*clamp((p-.5)/.36);
 base.style.filter=`brightness(${b}) saturate(${sat}) contrast(1.15)`;
 lit.style.opacity=.95*clamp(p/.04);
 lit.style.setProperty('--mx',fx/PW*100+'%');lit.style.setProperty('--my',fy/PH*100+'%');
 lit.style.setProperty('--rx',lerp(13,36,clamp(p/.86))+'%');lit.style.setProperty('--ry',lerp(9,30,clamp(p/.86))+'%');
 power=p>=POWER?1:0;
 rgb.style.opacity=.2+.25*clamp(p/.56)+.55*power;
 shot.classList.toggle('on',!!power);pb.hidden=!power||RM;
 bar.style.transform=`scaleX(${p})`;
 let st=0;STEP_AT.forEach((a,j)=>{if(p>=a)st=j});
 if(st!==stepNow){stepNow=st;steps.forEach((li,j)=>{li.classList.toggle('now',j===st);li.classList.toggle('done',j<st)});cap.textContent=CAPS[st];
  if(!RM){scan.classList.remove('go');void scan.offsetWidth;scan.classList.add('go')}}
 LABELS.forEach((l,j)=>{const[x,y]=toFrame(l[1],l[2]);const inside=x>20&&x<FW-20&&y>20&&y<FH-20;
  lbls[j].style.transform=`translate(${x}px,${y}px)`;lbls[j].classList.toggle('show',l[0]===st&&inside)});
}

/* rising light dust from inside the case, only when powered */
const g=dust.getContext('2d'),P=[];let paused=false,visible=true,last=performance.now();
for(let i=0;i<70;i++)P.push({x:0,y:0,v:0,a:0,life:0,max:1,r:1});
function spawn(d){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random());d.x=680+Math.cos(a)*r*210;d.y=960+Math.sin(a)*r*300;d.v=18+Math.random()*30;d.life=0;d.max=2.5+Math.random()*3;d.r=.6+Math.random()*1.6;d.w=Math.random()<.25}
P.forEach(d=>{spawn(d);d.life=Math.random()*d.max});
function dustTick(now){
 const dt=Math.min((now-last)/1000,.05);last=now;
 const live=power&&visible&&!paused&&!RM;
 const dpr=dust.width/FW;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,FW,FH);
 if(live){for(const d of P){d.life+=dt;d.y-=d.v*dt;if(d.life>d.max)spawn(d);const k=d.life/d.max,al=Math.sin(Math.PI*k)*.8;const[x,y]=toFrame(d.x,d.y);
  g.fillStyle=d.w?`rgba(255,255,255,${al})`:`rgba(98,219,242,${al})`;g.beginPath();g.arc(x,y,d.r*sc,0,7);g.fill()}}
 /* camera glide */
 if(Math.abs(target-prog)>.0003){prog+=(target-prog)*SMOOTH;render(prog)}else if(prog!==target){prog=target;render(prog)}
 requestAnimationFrame(dustTick);
}

function progress(){const r=build.getBoundingClientRect(),span=r.height-innerHeight;return clamp(-r.top/span)}
const fixed=new URLSearchParams(location.search).get('p');
if(fixed!==null){prog=target=clamp(parseFloat(fixed)||0);build.style.height='100svh';$('.srv-intro').hidden=true}
else if(RM){prog=target=1}
else{prog=target=progress();addEventListener('scroll',()=>{target=progress()},{passive:true})}
addEventListener('resize',size);
const ready=()=>{size();requestAnimationFrame(dustTick)};
base.complete?ready():base.addEventListener('load',ready);

pb.onclick=()=>{paused=!paused;shot.classList.toggle('still',paused);pb.textContent=paused?'Play':'Pause'};
new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(shot);
}
