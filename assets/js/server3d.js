/* Prototype: 3D liquid-cooled workstation that assembles as the visitor scrolls (prototypes/server.html).
   Three.js is loaded from a CDN (see the import map in server.html). If WebGL or the CDN is not available,
   the flat SVG version (server.js) takes over.

   Tuning:
   PARTS below lists every piece with T = [start, end] share of the scroll and FROM = where it flies in from.
   STEP_AT = where each of the 7 steps in the left column begins. POWER = where the machine switches on.
   SMOOTH = how quickly the model follows the scroll (higher = snappier). */
(async()=>{
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const holder=$('#rig3d');

function fallback(){holder.remove();$('#rig').hidden=false;const s=document.createElement('script');s.src='../assets/js/server.js';document.body.appendChild(s)}

let THREE,RoomEnvironment,EffectComposer,RenderPass,UnrealBloomPass,OutputPass,RoundedBoxGeometry;
try{
  const probe=document.createElement('canvas');if(!(probe.getContext('webgl2')||probe.getContext('webgl')))throw 0;
  THREE=await import('three');
  ({RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js'));
  ({EffectComposer}=await import('three/addons/postprocessing/EffectComposer.js'));
  ({RenderPass}=await import('three/addons/postprocessing/RenderPass.js'));
  ({UnrealBloomPass}=await import('three/addons/postprocessing/UnrealBloomPass.js'));
  ({OutputPass}=await import('three/addons/postprocessing/OutputPass.js'));
  ({RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js'));
}catch(e){fallback();return}

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const STEP_AT=[0,.1,.22,.36,.6,.7,.9],POWER=.9,SMOOTH=.12;
const CAPS=[
 'The board goes in first: processor socket, memory and the slots for everything else.',
 'The GPUs that run your models, each with its own water block.',
 'A water block on the processor, a radiator with fans on the side.',
 'A closed liquid loop inside the chassis, with no external coolant distribution unit.',
 'The frame holds it together as one machine.',
 'The armour closes it, in Egzakta colours.',
 'Powered on. LM TEK liquid-cooled AI servers, built in Slovenia, for a standard server room.'];

/* ---------- renderer, scene, camera ---------- */
const mobile=innerWidth<900;
const NOBLOOM=new URLSearchParams(location.search).has('nobloom'); /* server.html?nobloom renders without the glow pass */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:1.75));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
holder.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x020c1c);
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
const camera=new THREE.PerspectiveCamera(30,1,.1,100);
const LOOK=V(0,2.25,0);

/* the glow pass renders into its own buffer; samples:4 keeps edges smooth (without it they look pixelated) */
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}));
composer.addPass(new RenderPass(scene,camera));
/* threshold above 1 so only the emissive parts (LEDs, liquid) glow, not white metal in bright light */
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.4,.45,1.6);composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0xbcd7ff,0x020c1c,.35));
const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(4,7,6);scene.add(key);
const rim=new THREE.DirectionalLight(0x62dbf2,1.1);rim.position.set(-5,3,-4);scene.add(rim);
const inner=new THREE.PointLight(0x62dbf2,0,6,1.6);inner.position.set(0,2.6,.2);scene.add(inner);
const innerB=new THREE.PointLight(0x322dcc,0,6,1.6);innerB.position.set(-.7,1.3,.4);scene.add(innerB);
const under=new THREE.PointLight(0x62dbf2,0,5,1.8);under.position.set(0,.15,.6);scene.add(under);

/* ---------- canvas textures ---------- */
function tex(w,h,draw,color=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const pcbTex=tex(512,640,(g,w,h)=>{g.fillStyle='#0a1628';g.fillRect(0,0,w,h);g.strokeStyle='#17335a';g.lineWidth=3;
  for(let i=0;i<46;i++){g.beginPath();let x=(i*97)%w,y=(i*53)%h;g.moveTo(x,y);for(let k=0;k<4;k++){if(k%2)x+=((i*31+k*17)%140)-70;else y+=((i*43+k*29)%160)-80;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='#1b3b66';for(let i=0;i<60;i++)g.fillRect((i*71)%w,(i*113)%h,6,6);
  g.fillStyle='#2a4a75';g.font='600 22px monospace';g.fillText('EGZAKTA  AI-01',30,h-30)});
const finTex=tex(256,256,(g,w,h)=>{g.fillStyle='#0c1a2e';g.fillRect(0,0,w,h);g.fillStyle='#1f3a60';for(let x=0;x<w;x+=6)g.fillRect(x,0,2,h)});
const meshTex=tex(256,256,(g,w,h)=>{g.fillStyle='#0b1524';g.fillRect(0,0,w,h);g.fillStyle='#22406a';for(let y=8;y<h;y+=14)for(let x=8+(y/14%2)*7;x<w;x+=14){g.beginPath();g.arc(x,y,4,0,7);g.fill()}});
const rgbTex=tex(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#62dbf2');gr.addColorStop(1,'#322dcc');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const chanTex=tex(512,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#62dbf2';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(30,30);for(let x=30;x<w-30;x+=60){g.lineTo(x,30);g.lineTo(x,98);g.lineTo(x+30,98);g.lineTo(x+30,30)}g.stroke();g.strokeStyle='#ffffff';g.lineWidth=3;g.stroke()});
const swirlTex=tex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#62dbf2';g.lineWidth=10;g.beginPath();for(let a=0;a<12.5;a+=.05){const r=10+a*8;g.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}g.stroke()});
const flowTex=tex(256,8,(g,w,h)=>{g.fillStyle='#62dbf2';g.fillRect(0,0,w,h);g.fillStyle='#ffffff';for(let x=0;x<w;x+=64)g.fillRect(x,0,18,h)});
flowTex.wrapS=THREE.RepeatWrapping;flowTex.repeat.set(6,1);
const glowTex=tex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(98,219,242,.9)');gr.addColorStop(.45,'rgba(50,45,204,.35)');gr.addColorStop(1,'rgba(50,45,204,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const eTex=tex(256,212,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.scale(w/100.21,h/83.51);g.beginPath();[[83.51,0],[45.93,0],[45.93,16.7],[83.51,16.7],[83.51,33.41],[16.7,33.41],[16.7,16.7],[37.58,16.7],[37.58,0],[0,0],[0,83.51],[75.16,83.51],[75.16,66.81],[16.7,66.81],[16.7,50.11],[83.51,50.11],[83.51,83.51],[100.21,83.51],[100.21,0]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()});

/* ---------- materials ---------- */
const M={
  white:new THREE.MeshPhysicalMaterial({color:0xe8eef6,roughness:.42,metalness:.05,clearcoat:.3,clearcoatRoughness:.4}),
  dark:new THREE.MeshStandardMaterial({color:0x0e1a2c,roughness:.5,metalness:.6}),
  chrome:new THREE.MeshStandardMaterial({color:0xf2f6fb,roughness:.12,metalness:1}),
  pcb:new THREE.MeshStandardMaterial({map:pcbTex,roughness:.55,metalness:.25}),
  fin:new THREE.MeshStandardMaterial({map:finTex,roughness:.6,metalness:.5}),
  mesh:new THREE.MeshStandardMaterial({map:meshTex,roughness:.5,metalness:.6}),
  acrylic:new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:1,roughness:.06,thickness:.25,ior:1.45,metalness:0,transparent:true}),
  glass:new THREE.MeshPhysicalMaterial({color:0xcfe6ff,transmission:1,roughness:.02,thickness:.06,ior:1.5,transparent:true,opacity:.9}),
  armor:new THREE.MeshPhysicalMaterial({color:0x0a1d3f,roughness:.5,metalness:.25,clearcoat:.55,clearcoatRoughness:.25,side:THREE.DoubleSide}),
  armorIn:new THREE.MeshPhysicalMaterial({color:0xdfe8f3,roughness:.45,metalness:.05,side:THREE.DoubleSide}),
};
/* glowing materials: base intensity when powered, and a floor when off */
const glows=[];
function glow(opt,on,off=0){const m=new THREE.MeshStandardMaterial({color:0x000000,roughness:.4,...opt});m.emissiveIntensity=off;glows.push({m,on,off});return m}
const G={
  rgb:glow({emissive:0xffffff,emissiveMap:rgbTex},3.2,.15),
  led:glow({emissive:0x62dbf2},4,.05),
  ledW:glow({emissive:0xffffff},2.6,.05),
  ring:glow({emissive:0x62dbf2},3.5,.1),
  chan:glow({emissive:0xffffff,emissiveMap:chanTex},2.6,.25),
  swirl:glow({emissive:0xffffff,emissiveMap:swirlTex},2.8,.25),
  liquid:glow({emissive:0xffffff,emissiveMap:flowTex,color:0x0a2a40},2.2,.55),
  logo:glow({emissive:0xffffff,emissiveMap:eTex,transparent:true,alphaMap:eTex},1.6,.25),
};

/* ---------- helpers ---------- */
const root=new THREE.Group();scene.add(root);
const box=(w,h,d,m,r=.02)=>new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m);
const cyl=(r,h,m,seg=40)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),m);
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
function rounded(pts,r){const path=new THREE.CurvePath();let prev=pts[0].clone();
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1];const rr=Math.min(r,a.distanceTo(b)/2,b.distanceTo(c)/2);
    const p1=b.clone().addScaledVector(b.clone().sub(a).normalize(),-rr),p2=b.clone().addScaledVector(c.clone().sub(b).normalize(),rr);
    if(prev.distanceTo(p1)>1e-4)path.add(new THREE.LineCurve3(prev,p1));path.add(new THREE.QuadraticBezierCurve3(p1,b.clone(),p2));prev=p2}
  path.add(new THREE.LineCurve3(prev,pts[pts.length-1]));return path}

/* every assembled piece: obj, T range, FROM offset [x,y,z, rotX,rotY,rotZ] */
const PARTS=[];
function part(obj,T,FROM){obj.userData.home={p:obj.position.clone(),r:obj.rotation.clone()};PARTS.push({obj,T,F:FROM});root.add(obj);return obj}

/* ---------- 01 motherboard (with RAM) ---------- */
{const g=new THREE.Group();
 g.add(at(box(1.75,2.3,.06,M.pcb,.015),-.25,2.85,-.85));
 g.add(at(box(.5,.5,.05,M.dark,.01),-.35,3.45,-.8));
 for(let i=0;i<4;i++){g.add(at(box(.05,.9,.2,M.dark,.01),.22+i*.1,3.3,-.72));g.add(at(new THREE.Mesh(new THREE.BoxGeometry(.035,.86,.02),G.rgb),.22+i*.1,3.3,-.61))}
 g.add(at(box(1.5,.06,.12,M.dark,.01),-.3,2.3,-.78));g.add(at(box(1.5,.06,.12,M.dark,.01),-.3,1.85,-.78));
 part(g,[.0,.12],[-5,1.5,-2, 0,.9,0])}

/* ---------- 02 GPUs with acrylic water blocks ---------- */
function gpu(y){const g=new THREE.Group();
 g.add(at(box(1.62,.5,.12,M.dark,.03),-.25,y,-.66));
 g.add(at(box(1.45,.38,.07,M.acrylic,.03),-.27,y,-.57));
 const ch=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.3),G.chan);at(ch,-.27,y,-.585);g.add(ch);
 g.add(at(box(.12,.5,.14,M.chrome,.02),.6,y,-.63));
 return g}
part(gpu(2.42),[.1,.2],[5,.4,1, 0,-.6,0]);
part(gpu(1.88),[.13,.24],[5,-.4,1, 0,-.6,0]);

/* ---------- 03 coolers: CPU block, radiator, fans, PSU ---------- */
{const g=new THREE.Group();
 const c=cyl(.27,.14,M.acrylic,48);c.rotation.x=Math.PI/2;at(c,-.35,3.45,-.72);g.add(c);
 const d=new THREE.Mesh(new THREE.CircleGeometry(.22,48),G.swirl);at(d,-.35,3.45,-.645);g.add(d);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.27,.02,12,48),M.chrome);at(ring,-.35,3.45,-.64);g.add(ring);
 part(g,[.22,.31],[0,3.5,1, 1.2,0,0])}
const fans=[];
{const g=new THREE.Group();
 g.add(at(box(.5,2.05,.26,M.fin,.03),.95,2.9,-.72));
 for(const y of[3.55,2.9,2.25]){const f=new THREE.Group();at(f,.95,y,-.55);
  const frame=new THREE.Mesh(new THREE.TorusGeometry(.215,.03,12,48),M.dark);f.add(frame);
  const lr=new THREE.Mesh(new THREE.TorusGeometry(.2,.008,8,64),G.ring);lr.position.z=.03;f.add(lr);
  const spin=new THREE.Group();f.add(spin);
  for(let k=0;k<7;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.16,.055,.008),M.white);const piv=new THREE.Group();piv.rotation.z=k*Math.PI*2/7;b.position.x=.1;b.rotation.x=.45;piv.add(b);spin.add(piv)}
  const hub=cyl(.05,.05,M.chrome,24);hub.rotation.x=Math.PI/2;spin.add(hub);
  fans.push(spin);g.add(f)}
 part(g,[.24,.34],[4,0,0, 0,-.8,0])}
{const g=new THREE.Group();
 g.add(at(box(1.35,.55,1.05,M.dark,.04),-.45,.65,-.2));
 const front=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.42),M.mesh);at(front,-.45,.65,.33);g.add(front);
 const logo=new THREE.Mesh(new THREE.PlaneGeometry(.17,.14),G.logo);at(logo,.08,.86,.335);g.add(logo);
 part(g,[.27,.36],[-4,-1.5,2, 0,.7,0])}

/* ---------- 04 liquid loop ---------- */
let resLiquid;
{const g=new THREE.Group();
 g.add(at(cyl(.18,1.02,M.acrylic,48),.85,1.0,.1));
 resLiquid=cyl(.15,.96,G.liquid,40);at(resLiquid,.85,.52,.1);resLiquid.geometry.translate(0,.48,0);resLiquid.scale.y=.001;g.add(resLiquid);
 g.add(at(cyl(.2,.08,M.chrome,48),.85,1.52,.1));g.add(at(cyl(.2,.08,M.chrome,48),.85,.48,.1));
 part(g,[.36,.43],[0,-3,2, 0,0,.4])}
const ROUTES=[
 [V(.79,1.56,.1),V(.79,2.0,.1),V(.79,2.0,-.42),V(.6,2.0,-.42)],
 [V(-1.06,1.88,-.5),V(-1.16,1.88,-.5),V(-1.16,2.42,-.5),V(-1.06,2.42,-.5)],
 [V(-.35,2.67,-.5),V(-.35,3.05,-.5),V(-.35,3.05,-.66),V(-.35,3.18,-.66)],
 [V(-.35,3.72,-.66),V(-.35,3.95,-.66),V(-.35,3.95,-.45),V(.95,3.95,-.45),V(.95,3.95,-.62)],
 [V(.95,1.87,-.62),V(.95,1.76,-.62),V(.95,1.76,.1),V(.91,1.76,.1),V(.91,1.56,.1)]];
const tubes=[],liquids=[];
ROUTES.forEach((pts,i)=>{
 const path=rounded(pts,.1);
 const outer=new THREE.Mesh(new THREE.TubeGeometry(path,140,.05,16,false),M.acrylic);
 const liq=new THREE.Mesh(new THREE.TubeGeometry(path,140,.032,12,false),G.liquid);liq.geometry.setDrawRange(0,0);
 outer.geometry.setDrawRange(0,0);
 const g=new THREE.Group();g.add(outer,liq);
 for(const p of[pts[0],pts[pts.length-1]]){const f=new THREE.Mesh(new THREE.SphereGeometry(.065,20,14),M.chrome);f.position.copy(p);g.add(f)}
 root.add(g);
 tubes.push({mesh:outer,T:[.4+i*.02,.48+i*.02]});liquids.push({mesh:liq,T:[.48+i*.02,.58+i*.02]});
});

/* ---------- 05 chassis (white open frame) ---------- */
{const g=new THREE.Group(),t=.09,X=1.25,Z=1.02,Y0=.32,Y1=4.3;
 for(const x of[-X,X])for(const z of[-Z,Z])g.add(at(box(t,Y1-Y0,t,M.white,.03),x,(Y0+Y1)/2,z));
 for(const y of[Y0,Y1,1.32]){g.add(at(box(2*X+t,t,t,M.white,.03),0,y,-Z));g.add(at(box(2*X+t,t,t,M.white,.03),0,y,Z));g.add(at(box(t,t,2*Z,M.white,.03),-X,y,0));g.add(at(box(t,t,2*Z,M.white,.03),X,y,0))}
 g.add(at(box(2*X+.3,.14,2*Z+.3,M.white,.06),0,.2,0));
 part(g,[.6,.71],[0,5,0, 0,.5,0])}

/* ---------- 06 armour: twisted blades around the frame ---------- */
function blade(o){
 const N=110,C0=[],C1=[],C2=[],C3=[],edge=[];
 for(let i=0;i<=N;i++){const s=i/N,th=o.a0+(o.a1-o.a0)*s,y=o.y0+(o.y1-o.y0)*s;
  const swell=1+.1*Math.sin(Math.PI*s),rx=o.rx*swell,rz=o.rz*swell;
  const C=V(rx*Math.cos(th),y,rz*Math.sin(th));
  const n=V(Math.cos(th)/rx,0,Math.sin(th)/rz).normalize();
  const dth=o.a1-o.a0,T=V(-rx*Math.sin(th)*dth,o.y1-o.y0,rz*Math.cos(th)*dth).normalize();
  const W=new THREE.Vector3().crossVectors(n,T).normalize();
  const w=o.w*Math.pow(Math.sin(Math.PI*s),.55)+.015,h=.035;
  C0.push(C.clone().addScaledVector(W,w).addScaledVector(n,h));C1.push(C.clone().addScaledVector(W,-w).addScaledVector(n,h));
  C2.push(C.clone().addScaledVector(W,-w).addScaledVector(n,-h));C3.push(C.clone().addScaledVector(W,w).addScaledVector(n,-h));
  edge.push(C.clone().addScaledVector(W,w+.01).addScaledVector(n,.02))}
 const pos=[],idx=[],geo=new THREE.BufferGeometry();let groupStart=0;
 function strip(A,B,mat){const base=pos.length/3;for(let i=0;i<=N;i++){pos.push(A[i].x,A[i].y,A[i].z,B[i].x,B[i].y,B[i].z)}
  const start=idx.length;for(let i=0;i<N;i++){const a=base+i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}geo.addGroup(start,idx.length-start,mat)}
 strip(C0,C1,0);strip(C3,C2,1);strip(C0,C3,0);strip(C1,C2,0);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 const g=new THREE.Group();g.add(new THREE.Mesh(geo,[M.armor,M.armorIn]));
 g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),200,.013,8,false),o.white?G.ledW:G.led));
 return g}
const BLADES=[
 {a0:3.6,a1:6.9,y0:.15,y1:4.75,w:.42,rx:1.62,rz:1.38,T:[.7,.8],F:[-6,3,2, 0,1.4,0]},
 {a0:2.2,a1:5.2,y0:.05,y1:3.9,w:.22,rx:1.66,rz:1.42,T:[.73,.83],F:[6,-2,2, 0,-1.4,0],white:true},
 {a0:.7,a1:3.6,y0:1.3,y1:4.85,w:.72,rx:1.6,rz:1.36,T:[.76,.86],F:[5,5,-1, 0,-1,0]},
 {a0:4.4,a1:7.4,y0:.1,y1:2.6,w:.5,rx:1.64,rz:1.4,T:[.79,.89],F:[-5,-3,3, 0,1.2,0]}];
for(const b of BLADES)part(blade(b),b.T,b.F);

/* ---------- glass plate and under glow ---------- */
root.add(at(box(5.2,.06,3.8,M.glass,.02),0,-.03,0));
const pool=new THREE.Mesh(new THREE.PlaneGeometry(6,4.5),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));
pool.rotation.x=-Math.PI/2;pool.position.y=-.07;root.add(pool);

/* ---------- layout ---------- */
function size(){const w=holder.clientWidth,h=holder.clientHeight;renderer.setSize(w,h,false);composer.setSize(w,h);bloom.resolution.set(w/2,h/2);camera.aspect=w/h;camera.fov=w/h<.8?40:30;camera.updateProjectionMatrix();dirty=true}

/* ---------- state per scroll position ---------- */
const build=$('#build'),bar=$('#bar'),cap=$('#cap'),steps=[...document.querySelectorAll('#steps li')],pb=$('#srvPause');
let prog=0,target=0,power=0,stepNow=-1,dirty=true,paused=false,visible=true,mx=0,my=0;
function apply(p){
 for(const{obj,T,F}of PARTS){const e=ease(clamp((p-T[0])/(T[1]-T[0]))),r=1-e,h=obj.userData.home;
  obj.visible=e>.001;obj.position.set(h.p.x+F[0]*r,h.p.y+F[1]*r,h.p.z+F[2]*r);obj.rotation.set(h.r.x+F[3]*r,h.r.y+F[4]*r,h.r.z+F[5]*r)}
 for(const{mesh,T}of tubes){const e=clamp((p-T[0])/(T[1]-T[0]));mesh.geometry.setDrawRange(0,Math.floor(e*mesh.geometry.index.count/6)*6);mesh.parent.visible=e>0}
 for(const{mesh,T}of liquids){const e=clamp((p-T[0])/(T[1]-T[0]));mesh.geometry.setDrawRange(0,Math.floor(e*mesh.geometry.index.count/6)*6)}
 resLiquid.scale.y=Math.max(.001,ease(clamp((p-.5)/.1)));
 bar.style.transform=`scaleX(${p})`;
 let s=0;STEP_AT.forEach((a,i)=>{if(p>=a)s=i});
 if(s!==stepNow){stepNow=s;steps.forEach((li,i)=>{li.classList.toggle('now',i===s);li.classList.toggle('done',i<s)});cap.textContent=CAPS[s]}
 pb.hidden=!(p>=POWER)||RM;
}
function progress(){const r=build.getBoundingClientRect(),span=r.height-innerHeight;return clamp(-r.top/span)}

/* ---------- frame loop ---------- */
const clock=new THREE.Clock();let t=0;
function tick(){
 if(!visible){requestAnimationFrame(tick);return}
 const dt=Math.min(clock.getDelta(),.05);
 const moving=Math.abs(target-prog)>.0003;
 if(moving){prog+=(target-prog)*SMOOTH;apply(prog);dirty=true}else if(prog!==target){prog=target;apply(prog);dirty=true}
 const want=prog>=POWER?1:0;
 if(Math.abs(want-power)>.001){power+=(want-power)*Math.min(1,dt*2.2);dirty=true}else power=want;
 const live=power>.01&&!paused&&!RM;
 if(live){t+=dt;dirty=true}
 if(dirty){
  for(const{m,on,off}of glows)m.emissiveIntensity=off+(on-off)*power;
  inner.intensity=power*3.5;innerB.intensity=power*2.5;under.intensity=power*3;pool.material.opacity=power*.7;
  bloom.strength=.2+power*.45;
  fans.forEach((f,i)=>f.rotation.z-=dt*power*(live?9+i:0));
  flowTex.offset.x-=live?dt*.35:0;
  /* camera: swings from a side view to three-quarters as the build progresses, breathes a little when powered */
  const az=.95-prog*.55+(live?Math.sin(t*.25)*.08:0)+mx*.08,el=.32-prog*.06+my*.04,R=mobile?15:12.5;
  camera.position.set(LOOK.x+Math.sin(az)*R*Math.cos(el),LOOK.y+Math.sin(el)*R,LOOK.z+Math.cos(az)*R*Math.cos(el));camera.lookAt(LOOK);
  if(NOBLOOM)renderer.render(scene,camera);else composer.render();dirty=live;
 }
 requestAnimationFrame(tick);
}

/* ---------- start ---------- */
$('#rig').hidden=true;
size();addEventListener('resize',size);
const fixed=new URLSearchParams(location.search).get('p');
if(fixed!==null){prog=target=clamp(parseFloat(fixed)||0);build.style.height='100svh';$('.srv-intro').hidden=true;power=prog>=POWER?1:0}
else if(RM){prog=target=1;power=1}
else{prog=target=progress();addEventListener('scroll',()=>{target=progress()},{passive:true})}
apply(prog);
holder.addEventListener('pointermove',e=>{const r=holder.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;dirty=true});
pb.onclick=()=>{paused=!paused;pb.textContent=paused?'Play':'Pause';dirty=true};
new IntersectionObserver(es=>{visible=es[0].isIntersecting;clock.getDelta();dirty=true}).observe(holder);
holder.classList.add('ready');
requestAnimationFrame(tick);
})();
