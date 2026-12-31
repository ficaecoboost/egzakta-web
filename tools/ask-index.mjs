// Builds the index Ask Egzakta searches (assets/js/ask-index.js) from the site's own pages.
// Run after changing page text:  node tools/ask-index.mjs
// What goes in: each page's title, h1, description and the text blocks of its <main> (with the nearest h2 and card title),
// and the people cards (.person: name, role, one line). The index is a .js file, not JSON, so it also loads when the site
// is opened from disk (file://). Left out: prototypes/, old versions (*-v1.html) and index-vrata.html (it repeats the home page).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'assets','js','ask-index.js');
const SKIP_DIRS=new Set(['prototypes','tools','assets','node_modules','.git']);
const SKIP_FILES=/(^|[\\/])(index-(?:vrata|preporuka)\.html|[^\\/]*-v\d\.html)$/;

function walk(dir,out=[]){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const p=path.join(dir,e.name);
    /* skipped folders only at the top (tools/ holds scripts; en/tools/ holds pages) */
    if(e.isDirectory()){if(!(dir===ROOT&&SKIP_DIRS.has(e.name)))walk(p,out)}
    else if(e.name.endsWith('.html')&&!SKIP_FILES.test(p))out.push(p);
  }
  return out;
}

const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—',hellip:'…',middot:'·',euro:'€',copy:'©',trade:'™',reg:'®',times:'×'};
const decode=s=>s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):+e.slice(1)):(ENT[e.toLowerCase()]??m));
const clean=s=>decode(s).replace(/[→↗↓↵]/g,' ').replace(/\s+/g,' ').trim();
const strip=s=>clean(s.replace(/<[^>]+>/g,' '));

const BLOCK=new Set(['p','li','dt','dd','td','th','tr','blockquote','figcaption','h1','h2','h3','h4','h5','div','article','section','ul','ol','dl','table','header','figure','aside','form','nav','details','summary','br','small','span']);
const INLINE_GAP=new Set(['b','strong','em','i','a','small','span','sup','sub','abbr','code','kbd']);
const SKIP=new Set(['script','style','svg','video','audio','noscript','template','button','select','canvas','iframe','picture','nav','form','small']);
/* also left out: rows of buttons, breadcrumbs, labels and other controls, by class
/* (whole class names, so "tag-line" stays), and anything hidden from screen readers: app mock-ups and decoration;
/* ins-all: the Insights hub's list of every article (each article page already gives its title) */
const SKIP_CLASS=/\baria-hidden="true"|\bclass="(?:[^"]*\s)?(acts|crumbs|btn|pause|kbd|sr-only|demo-ctrl|tabs|app|chips|chip|kicker|room-tag|room-no|ins-all)(?:\s[^"]*)?"/;
const VOID=new Set(['img','br','hr','input','meta','link','source','wbr','area','col','track','embed','param']);

function parts(main){
  const out=[];let buf='',h2='',h3='',skip=0,mode='';
  const flush=()=>{const t=clean(buf);buf='';
    if(mode==='h2'){h2=t;h3='';mode='';return}
    if(mode==='h3'||mode==='h4'){h3=t;mode='';return}
    /* a passage needs 25 characters, or a number with a word ("200+ experts", "12 industries") */
    if(t.length>=25||(/\d/.test(t)&&/[a-z]{3}/i.test(t)&&t.length>=8)){out.push({h:h2,x:h3&&!t.startsWith(h3)?`${h3}: ${t}`:t});h3=''}};
  const re=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;let m;
  while((m=re.exec(main))){
    if(m[4]!==undefined){if(!skip)buf+=m[4];continue}
    if(!m[2])continue;
    const close=m[1]==='/',tag=m[2].toLowerCase(),self=/\/\s*$/.test(m[3])||VOID.has(tag);
    /* skipping: count open and closed elements until the skipped one closes */
    if(skip){if(!self)skip+=close?-1:1;continue}
    /* a skipped label inside a line (<small>, <span class="chip">) does not cut the line in two */
    if(!close&&!self&&(SKIP.has(tag)||SKIP_CLASS.test(m[3]))){if(tag!=='small'&&tag!=='span'&&tag!=='a')flush();else buf+=' ';skip=1;continue}
    if(tag==='h2'||tag==='h3'||tag==='h4'){if(!close){flush();mode=tag}else flush();continue}
    // a <span>/<small>/<b> that closes right before another tag is usually a label of its own ("200+" then "experts"): keep a space
    if(INLINE_GAP.has(tag)&&close){buf+=' ';if(tag!=='span'&&tag!=='small')continue}
    if(BLOCK.has(tag)&&(tag!=='span'&&tag!=='small'))flush();
  }
  flush();
  return out;
}

function people(html,p){
  const out=[];
  for(const m of html.matchAll(/<div class="person">([\s\S]*?)<\/div>/g)){
    const c=m[1],n=strip((c.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)||[])[1]||''),r=strip((c.match(/<p class="role">([\s\S]*?)<\/p>/)||[])[1]||''),x=strip((c.match(/<p class="what">([\s\S]*?)<\/p>/)||[])[1]||'');
    if(n)out.push({n,r,x,p});
  }
  return out;
}

const files=walk(ROOT).sort((a,b)=>a.split(path.sep).length-b.split(path.sep).length||a.localeCompare(b));
const idx={pages:[],parts:[],people:[]};
const seenPeople=new Map();
for(const f of files){
  const html=fs.readFileSync(f,'utf8'),u=path.relative(ROOT,f).split(path.sep).join('/');
  const t=strip((html.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||'').replace(/\s*\|\s*Egzakta\s*$/,'');
  const h=strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1]||'');
  const d=clean((html.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'');
  const main=(html.match(/<main[^>]*>([\s\S]*?)<\/main>/)||[])[1]||'';
  const p=idx.pages.length;idx.pages.push({u,t,h,d});
  /* articles from tools/insights-gen.mjs: title and description only. Their full text (old press pieces) made the index
     five times larger and outranked the site's own facts ("how many people" answered from a 2021 article). */
  if(html.includes('Generated by tools/insights-gen.mjs'))continue;
  const seen=new Set();
  for(const x of parts(main)){if(seen.has(x.x))continue;seen.add(x.x);idx.parts.push({p,h:x.h,x:x.x})}
  // a person keeps the card with a role; the leadership page comes first in the order above when depths tie
  for(const x of people(main,p)){const k=x.n.toLowerCase();const old=seenPeople.get(k);if(!old||(!old.r&&x.r)||(/leadership/.test(u)&&!/leadership/.test(idx.pages[old.p].u)))seenPeople.set(k,x)}
}
idx.people=[...seenPeople.values()];
const js=`/* Ask Egzakta: the site's own text, built by tools/ask-index.mjs on ${new Date().toISOString().slice(0,10)} (${idx.pages.length} pages). Do not edit by hand: change the pages and run the script again. */\nwindow.ASK_INDEX=${JSON.stringify(idx)};\n`;
fs.writeFileSync(OUT,js,'utf8');
console.log(`pages ${idx.pages.length}, parts ${idx.parts.length}, people ${idx.people.length}, ${Math.round(Buffer.byteLength(js)/1024)} KB -> ${path.relative(ROOT,OUT)}`);
