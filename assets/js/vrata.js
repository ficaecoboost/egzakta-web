/* index-vrata.html: depth navigation. Under the hero (the same as on index.html, but centred, with the neon outline E) the lobby
   fills the last screen of the page. It has four doors; a click swings the door open, the camera flies through it toward the room's
   light, and the layer's page opens: its hero is that room (room.css), which comes toward you as the page appears
   (Filip, 11 Dec 2026; until then the rooms opened on this page). A link to #consulting, #solutions, #kvark or #infrastructure
   goes in through that door too. Under reduced motion the page opens at once. Back from that page plays the way in backwards and
   the door swings shut (leave()). Loaded after main.js (hero, menu, console, logo strip). */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ROOMS=['consulting','solutions','kvark','infrastructure'];
const html=document.documentElement,doorway=$('#doorway'),world=$('#world');
const door=r=>$(`.door[data-room="${r}"]`);
/* SPEED scales every pause in the door animation (0.9 = 10% faster, Filip, 9 Dec 2026); the CSS durations in vrata.css match it */
const SPEED=.9,wait=ms=>new Promise(res=>setTimeout(res,ms*SPEED));
history.scrollRestoration='manual';

/* a link to a room in the address (#consulting and so on) opens that layer's page */
{const h=location.hash.slice(1);if(ROOMS.includes(h)){location.replace(door(h).href)}}

/* ---------- the page: the hero, then the lobby as the last screen. The way in needs the lobby in view, so the page scrolls there first. ---------- */
const maxScroll=()=>Math.max(0,html.scrollHeight-innerHeight),atLobby=()=>scrollY>=maxScroll()-2;
function scrollPage(top){return new Promise(res=>{
 if(Math.abs(scrollY-top)<2){res();return}
 let done=false;const fin=()=>{if(done)return;done=true;removeEventListener('scrollend',fin);res()};
 addEventListener('scrollend',fin);setTimeout(fin,RM?60:1000);
 scrollTo({top,behavior:RM?'instant':'smooth'});
})}

/* ---------- the way in: the door opens, the camera speeds toward it until the opening is a little taller than the screen,
   then the threshold layer takes over (lined up with the real door, in the same perspective): the camera passes the door's frame
   and one more frame toward the room's light, and the layer's page opens while it still covers the screen. ---------- */
const tunnel=$('#tunnel'),RIBS=[...tunnel.querySelectorAll('.rib')],tEnd=tunnel.querySelector('.t-end'),tFloor=tunnel.querySelector('.t-floor');
/* FILL = how much taller than the screen the open door gets before the threshold takes over;
   GAP = space between the two frames (share of the perspective); IN = time through the threshold in ms (before SPEED) */
const FILL=1.18,GAP=.55,IN=480;
let geo=null,busy=false;
/* where the camera has to go: the door moves to the vanishing point and the camera dollies in until the opening is FILL x the screen height.
   Measured against the threshold layer, which is fixed to the screen under the nav. */
function geometry(d){
 const st=tunnel.getBoundingClientRect(),w=doorway.getBoundingClientRect(),cs=getComputedStyle(doorway),o=cs.perspectiveOrigin.split(' ').map(parseFloat);
 const p=d.querySelector('.portal').getBoundingClientRect(),P=parseFloat(cs.perspective)||820;
 const s=Math.max(1.05,st.height*FILL/p.height),ox=w.left+o[0],oy=w.top+o[1];
 return {move:`translate3d(${ox-(p.left+p.width/2)}px,${oy-(p.top+p.height/2)}px,${P*(1-1/s)}px)`,x:ox-st.left,y:oy-st.top,w:p.width*s,h:p.height*s,P};
}
/* the threshold takes the door's colours, and the door's size and place on screen */
function setLight(t){const s=door(t).style;['--l1','--l2'].forEach(v=>tunnel.style.setProperty(v,s.getPropertyValue(v)))}
function tunnelFit(g){
 geo=g;tunnel.style.perspective=g.P+'px';tunnel.style.perspectiveOrigin=`${g.x}px ${g.y}px`;
 [['--tx',g.x],['--ty',g.y],['--tw',g.w],['--th',g.h]].forEach(([k,v])=>tunnel.style.setProperty(k,v+'px'));
}
/* e = how far the camera is (0 = in the real doorway, 1 = past the second frame) */
function tunnelAt(e){
 const G=geo.P*GAP,d=G*e;
 RIBS.forEach((r,k)=>{const z=-k*G+d,a=z>0?Math.max(0,1-z/(geo.P*.42)):1;r.style.transform=`translateZ(${z}px)`;r.style.opacity=a.toFixed(3)});
 tEnd.style.transform=`translateZ(${-2*G+d}px)`;tEnd.style.opacity=(.5+.5*e).toFixed(3);
 tFloor.style.backgroundPosition=`0 ${-d}px`;
}
function travel(from,to,ms,curve){return new Promise(res=>{const t0=performance.now();
 const step=now=>{const u=Math.min(1,(now-t0)/(ms*SPEED));tunnelAt(from+(to-from)*curve(u));u<1?requestAnimationFrame(step):res()};requestAnimationFrame(step)})}
/* leaves the doorway at speed and slows toward the room without stopping */
const glideIn=u=>u*(1.7-.7*u);

async function enter(t){
 if(busy)return;busy=true;
 const d=door(t),href=d.href;setLight(t);light(-1);
 /* remembered for the way back (Back from the layer page plays this backwards, see leave()) */
 byDoor=true;try{sessionStorage.setItem('egz-door',t)}catch(e){}
 /* from the hero (a menu link, the address): bring the lobby into view first */
 await scrollPage(maxScroll());scrollTo({top:maxScroll(),behavior:'instant'});
 if(RM){location.href=href;return}
 html.classList.add('flying');parallaxReset();
 const g=geometry(d);tunnelFit(g);tunnelAt(0);
 d.classList.add('open');
 await wait(90);
 /* speeding up toward the door, so the threshold can take over in motion */
 world.style.transition=`transform ${640*SPEED}ms cubic-bezier(.5,0,.85,.5)`;world.style.transform=g.move;
 await wait(540);
 tunnel.classList.add('on');
 await travel(0,1,IN,glideIn);
 location.href=href;
}
/* ---------- the way back (Filip, 11 Dec 2026): Back from the page a door opened plays the way in backwards. The camera comes out of
   the room's light through the threshold, pulls back from the open door to the lobby, and the door swings shut.
   The door is kept in sessionStorage ('egz-door') and dropped when this page is left any other way. On a fresh load an inline script
   in the head covers the page with the threshold (html.door-back) until the flight is set up, so the hero never shows; from the
   browser's page cache the flight is still where it was. Under reduced motion the page simply opens on the lobby. ---------- */
let byDoor=false;
addEventListener('pagehide',()=>{if(!byDoor)try{sessionStorage.removeItem('egz-door')}catch(e){}byDoor=false});
const glideOut=u=>1-glideIn(1-u);
async function leave(t,fresh){
 busy=true;const d=door(t);
 if(fresh){
  html.classList.add('came-back'); /* door-logos.js: no switch-on flicker on the way back */
  setLight(t);light(-1);
  if(document.fonts)await document.fonts.ready;
  scrollTo({top:maxScroll(),behavior:'instant'});
  if(RM){html.classList.remove('door-back');busy=false;return}
  html.classList.add('flying');parallaxReset();
  [tunnel,lobby].forEach(n=>n.classList.add('snap'));
  const g=geometry(d);tunnelFit(g);tunnelAt(1);
  d.classList.add('open');world.style.transform=g.move;tunnel.classList.add('on');
  void world.offsetWidth;[tunnel,lobby].forEach(n=>n.classList.remove('snap'));html.classList.remove('door-back');
  await wait(140);
 }
 /* out of the room's light, slowly at first and faster toward the door */
 await travel(1,0,IN,glideOut);
 /* past the door's frame the lobby takes over: the camera pulls back and slows as the lobby comes into view */
 world.style.transition=`transform ${640*SPEED}ms cubic-bezier(.15,.5,.5,1)`;world.style.transform='';
 tunnel.classList.remove('on');
 await wait(600);
 /* the door swings shut; the lobby's words come back */
 d.classList.remove('open');html.classList.remove('flying');
 await wait(760);
 world.style.transition='';busy=false;
}
/* coming back with the browser's Back button from the page's cache: the way back from the open door; otherwise the lobby as it was */
addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 const open=$('.door.open');if(open&&!RM&&geo){leave(open.dataset.room,false);return}
 const lobby=$('#lobby');[tunnel,lobby].forEach(n=>n.classList.add('snap'));
 tunnel.classList.remove('on');$$('.door.open').forEach(d=>d.classList.remove('open'));html.classList.remove('flying');
 world.style.transition='';world.style.transform='';
 void tunnel.offsetWidth;[tunnel,lobby].forEach(n=>n.classList.remove('snap'));busy=false;
});

/* ---------- clicks: a door (or a #room link) goes in through that door; #top goes to the hero, #lobby to the doors ---------- */
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const d=e.target.closest('.door');
 if(d){e.preventDefault();enter(d.dataset.room);return}
 const a=e.target.closest('a[href^="#"]');if(!a)return;
 const h=a.getAttribute('href').slice(1);
 if(ROOMS.includes(h)){e.preventDefault();enter(h);return}
 if(h!==''&&h!=='top'&&h!=='lobby')return;
 e.preventDefault();scrollPage(h==='lobby'?maxScroll():0);
});

/* ---------- once the page has come to rest on the lobby (it cannot scroll further down), scrolling on looks at the doors one by one,
   the way the mouse does: each quarter of the scroll lights one door (01 to 04). STEP = wheel distance per door, about three notches
   of a mouse wheel; the first door needs a little more (REST), so a small nudge lights nothing. The wheel turn that brought the page
   down to the lobby lights nothing either (also a trackpad's glide): the doors answer the next turn, after a pause of PAUSE ms.
   On a phone a swipe up does the same. Scrolling back up is never held back: the doors go dark and the page scrolls up at once
   (holding it until the doors were dark made the page feel stuck on a phone, Filip, 9 Dec 2026). ---------- */
const DOORS=$$('.door'),STEP=320,REST=-.3,PAUSE=160;let sp=REST,wasAt=false,blocked=false,lastWheel=-1e9,ty=null;
function light(i){DOORS.forEach((d,k)=>d.classList.toggle('lit',k===i));if(i<0)sp=REST}
const canLight=()=>!(busy||html.classList.contains('flying')||!$('#con').hidden||!$('#sheet').hidden);
function scrollDoors(dy){
 sp=Math.max(REST,Math.min(3.999,sp+dy/STEP));DOORS.forEach((d,k)=>d.classList.toggle('lit',sp>=0&&k===Math.floor(sp)));
}
addEventListener('scroll',()=>{const at=atLobby();if(!at&&sp>REST)light(-1);if(at&&!wasAt)blocked=true;wasAt=at},{passive:true});
/* during the flight the page behind holds still (the threshold is fixed to the screen; the page is not locked with overflow:hidden,
   see vrata.css): a wheel turn or a swipe only moves the scroll area under it (the Ask console, the menu), and only while that area can still move that way */
const held=()=>html.classList.contains('flying');
function movesInside(el,dy){
 for(;el&&el!==document.body;el=el.parentElement){const o=getComputedStyle(el).overflowY;
  if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight+1)return dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0}
 return false;
}
const lobby=$('#lobby');
addEventListener('wheel',e=>{
 const gap=e.timeStamp-lastWheel;lastWheel=e.timeStamp;if(gap>PAUSE)blocked=false;
 if(e.ctrlKey)return;
 const dy=e.deltaY*(e.deltaMode===1?40:e.deltaMode===2?800:1);
 if(held()){if(!movesInside(e.target,dy))e.preventDefault();return}
 if(!canLight()||!atLobby()||e.target.closest('.mm'))return;
 if(dy<0){if(sp>REST)light(-1);return}
 if(!blocked)scrollDoors(dy);
},{passive:false});
addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{
 if(ty===null)return;const y=e.touches[0].clientY,dy=ty-y;ty=y;
 if(held()){if(e.cancelable&&!movesInside(e.target,dy))e.preventDefault();return}
 if(!canLight()||!atLobby()||!lobby.contains(e.target))return;
 if(dy<0){if(sp>REST)light(-1);return}
 scrollDoors(dy*1.6);
},{passive:false});
addEventListener('touchend',()=>{ty=null},{passive:true});
/* the mouse takes over: the lit door goes dark and the next scroll continues from the door under the mouse */
DOORS.forEach((d,k)=>d.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;light(-1);sp=k+.5}));

/* ---------- looking around: the vanishing point follows the mouse a little, so door frames, floor and walls shift in depth ---------- */
let mx=.5,my=.5,px=.5,py=.5,raf=0;
function parallaxReset(){px=mx=.5;py=my=.5;doorway.style.perspectiveOrigin=''}
function tick(){
 raf=0;if(html.classList.contains('flying'))return;
 px+=(mx-px)*.07;py+=(my-py)*.07;
 doorway.style.perspectiveOrigin=`${50+(px-.5)*14}% ${42+(py-.5)*9}%`;
 if(Math.abs(mx-px)>.002||Math.abs(my-py)>.002)raf=requestAnimationFrame(tick);
}
if(!RM)addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth;my=e.clientY/innerHeight;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});

/* back from a door's page on a fresh load (the head script set html.door-back): the way back through that door */
if(html.classList.contains('door-back')){let t=null;try{t=sessionStorage.getItem('egz-door')}catch(e){}
 if(ROOMS.includes(t))leave(t,true);else html.classList.remove('door-back')}
}
