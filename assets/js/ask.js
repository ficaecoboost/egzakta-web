/* Ask Egzakta, version 1 (Filip, 11 Dec 2026): answers from the site's own text, with no AI and no network, so it also works when
   the site is opened from disk. The text is in assets/js/ask-index.js (built by tools/ask-index.mjs from the pages).
   It reads Serbian and English questions, with or without diacritics, finds the passages, pages and people that match, and answers
   with the site's own sentences and links to their pages. When the question asks for a fact the site does not give (an age, a phone
   number, an email, a price, an address, a date), it says so first, then what the site does say. It never guesses about people.
   jumps() offers pages to go to while you type ("kvark" -> KVARK, "zaposlenje" -> Careers and Contact).
   Later (version 3) KVARK can write the answer from what this search finds. Tests: node tools/ask-test.mjs */
(function(){
'use strict';
const STOP=new Set(('a an the is are was were be been am do does did of to in on at for and or with by from as it its this that these those what which who whom whose how why when where can could should would will '+
 'i you we they he she me my your our their us them about into than then there here so if not no yes please tell show give get know want need have has had any some all more most just also very '+
 'sta sto koji koja koje kojeg kojem kojoj kako koliko gde gdje kada zasto da li je su sam si smo ste bi biti bio bila bilo ima imate imamo imaju imas nema nemate i u na za se od o po sa iz ili ali '+
 'mi vi ja ti on ona ono oni me te mu joj nam vam ih moj tvoj nas vas njen njegov njihov to taj ta ovo ovaj ova ove onaj kod do pri kroz bez ko kog kome ce cu ces hocu zelim mogu moze molim reci recite '+
 /* everyday Serbian verbs that say nothing about the subject */
 'nalazi nalazite nalaze nalazimo postoji postoje radi radite rade radimo treba trebam trebamo znati znam znate kazi kazite pokazi objasni objasnite naci pronaci dobiti imati jel jesu jeste').split(' '));
/* Serbian (and a few English) words the site does not use, mapped to the site's own words; a word matches when it starts with the key */
const SYN=[
 [/^(godin|starost|stari$|stara$|staro$|old$)/,['age','years','old']],
 [/^(cen[aeiu]|cijen|kost|kosta|plat|placa|budzet|pricing)/,['price','cost','fee','eur','pricing']],
 [/^(kontakt|javi|pozov|poziv|sastan|razgovor)/,['contact','conversation','meeting','book']],
 [/^(posao|posla|poslu|zaposl|karijer|praks|internship|intern$|interns|stazir|konkurs|oglas|job$|jobs|hiring|vacanc|work for|career)/,['careers','career','jobs','contact']],
 [/^uslug/,['services','service']],
 [/^proizvod/,['products','product']],
 [/^bank/,['bank','banks','banking','financial']],
 [/^osigur/,['insurance']],
 [/^(drzav|javn|ministar|uprav|opstin)/,['public','government','ministry','sector','administration']],
 [/^(zdravst|bolnic)/,['healthcare','health']],
 [/^(energ|struj|elektro)/,['energy','utilities']],
 [/^telekom/,['telecom','telecommunications']],
 [/^podat/,['data']],
 [/^(bezbed|sigurn|zastit)/,['security','secure','protection']],
 [/^(sertifik|certifik|iso$)/,['certificates','certifications','certification','iso']],
 [/^(klijent|kupc|referenc|musterij)/,['clients','customers','references']],
 [/^(vest|novost|blog|clan|tekst)/,['insights','news','press','articles']],
 [/^(adres|kancelar|lokacij|sedist|ured)/,['office','offices','address','location','contact']],
 [/^beograd/,['belgrade']],
 [/^(telefon|mobil|broj)/,['phone','telephone']],
 [/^(mejl|mail|email|posta$)/,['email']],
 [/^(osnivac|osnovan|osnovao|osnivanj)/,['founder','founders','founded','founding']],
 [/^(direktor|rukovod|menadz|vlasni|sef|gazd|vodi)/,['leadership','partner','director','managing']],
 [/^(zakon|regulat|propis|uskla|regulativ)/,['act','regulation','compliance','gdpr','nis2']],
 [/^oblak/,['cloud']],
 [/^(server|hardver|racunar)/,['server','servers','hardware','gpu']],
 [/^(obuk|trening|edukac)/,['training','academy']],
 [/^strategij/,['strategy']],
 [/^(savetov|konsalt|konsult)/,['consulting']],
 [/^resenj/,['solutions']],
 [/^infrastruktur/,['infrastructure']],
 [/^(vestack|inteligenc)/,['ai']],
 [/^ponud/,['offer','offers']],
 [/^(partner)/,['partners','partner']],
 /* "zaposleni" are employees ("zaposlenje" is a job, above) */
 [/^(zaposleni$|zaposlenih|ljud|tim$|timu|tima)/,['people','team','experts']]
];
const norm=s=>String(s||'').toLowerCase().replace(/đ/g,'dj').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9€%+]+/g,' ').trim();
const tokens=s=>norm(s).split(' ').filter(w=>w&&!STOP.has(w)&&(w.length>1||/\d/.test(w)));
const cp=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i};
/* two words count as the same when equal, or (5+ letters) when they differ only in the last few letters: Markovic, Markovica, Markovicu */
const same=(a,b)=>a===b||(a.length>=5&&b.length>=5&&cp(a,b)>=Math.max(5,Math.max(a.length,b.length)-3));

/* the question's words, and the site words they stand for (weight 1 for the question's own words, .7 for the mapped ones) */
function terms(q){
 const base=tokens(String(q).slice(0,600)).slice(0,24),m=new Map(),src=new Map();
 base.forEach(t=>{m.set(t,1);src.set(t,t)});
 base.forEach(t=>{for(const[re,ex]of SYN)if(re.test(t))ex.forEach(e=>{if(!m.has(e)){m.set(e,.7);src.set(e,t)}})});
 return{base,m,src};
}

function prep(I){
 if(I._p)return I._p;
 const post=new Map(),df=new Map(),docs=I.parts.map((x,i)=>{
  const pg=I.pages[x.p],tf=new Map(),body=tokens(x.x),head=tokens(x.h+' '+pg.t);
  body.forEach(t=>tf.set(t,(tf.get(t)||0)+1));head.forEach(t=>tf.set(t,(tf.get(t)||0)+.6));
  tf.forEach((v,t)=>{df.set(t,(df.get(t)||0)+1);(post.get(t)||post.set(t,[]).get(t)).push([i,v])});
  /* a short label or a list of names without a sentence answers little: it ranks lower */
  return{len:body.length+head.length*.6,q:(x.x.length<50?.55:1)*(/[.!?]/.test(x.x)?1:.65)};
 });
 const avg=docs.reduce((a,d)=>a+d.len,0)/Math.max(1,docs.length);
 const pages=I.pages.map(pg=>({t:new Set(tokens(pg.t)),h:new Set(tokens(pg.h)),s:new Set(tokens(pg.u.replace(/index\.html$/,'').replace(/[\/-]/g,' '))),d:new Set(tokens(pg.d)),
  last:norm((pg.u.replace(/\/?index\.html$/,'').split('/').pop()||'').replace(/-/g,' '))}));
 const people=I.people.map(p=>({...p,nt:tokens(p.n)}));
 return I._p={docs,post,df,avg,N:docs.length,vocab:[...df.keys()],pages,people,cache:new Map()};
}
function variants(q,P){
 if(P.cache.has(q))return P.cache.get(q);
 const out=P.df.has(q)?[q]:[];
 if(q.length>=5)for(const t of P.vocab)if(t!==q&&same(q,t))out.push(t);
 P.cache.set(q,out);return out;
}

/* passages ranked by BM25, then by how many of the question's words they cover */
function rank(P,T){
 const k1=1.2,b=.75,sc=new Map(),cov=new Map();
 for(const[q,w]of T.m){
  for(const t of variants(q,P)){
   const df=P.df.get(t),idf=Math.log(1+(P.N-df+.5)/(df+.5)),wt=(t===q?w:w*.85)*idf;
   for(const[i,tf]of P.post.get(t)){const d=P.docs[i];sc.set(i,(sc.get(i)||0)+wt*tf*(k1+1)/(tf+k1*(1-b+b*d.len/P.avg)));(cov.get(i)||cov.set(i,new Set()).get(i)).add(T.src.get(q))}
  }
 }
 const n=Math.max(1,T.base.length);
 return[...sc].map(([i,s])=>({i,s:s*P.docs[i].q*(.4+.6*cov.get(i).size/n),c:cov.get(i).size})).sort((a,b)=>b.s-a.s);
}

/* the people the question names: by surname, or by first and last name */
function whoIs(P,T){
 return P.people.filter(p=>{const last=p.nt[p.nt.length-1],first=p.nt[0];return T.base.some(t=>same(t,last))||(T.base.some(t=>same(t,first))&&T.base.some(t=>same(t,last)))});
}

/* facts a question can ask for; if the passages found do not hold one, the answer says so first */
const INTENTS=[
 {k:'age',re:/\b(how old|age|godin\w*|starost|star[aio]?)\b/,fact:/\b(\d{1,3}|ten|twenty|thirty|fifteen)\+?\s+years\b|\bsince (19|20)\d\d\b|\bfounded\b/i,
  gap:n=>n?`The site does not say how old ${n} is.`:'The site does not say how old that is.'},
 {k:'phone',re:/\b(phone|telephone|telefon\w*|mobil\w*|pozov\w*|call)\b/,fact:/\+\d[\d\s()\/-]{7,}\d/,gap:n=>`The site does not list a phone number${n?` for ${n}`:''}.`},
 {k:'email',re:/\b(e ?mail|mejl\w*|mail\w*)\b/,fact:/[a-z0-9._-]+@[a-z0-9-]+\.[a-z]{2,}/i,gap:n=>`The site does not list an email address${n?` for ${n}`:''}.`},
 {k:'price',re:/\b(price\w*|cost\w*|how much|cen[aeiu]\w*|kost\w*|eur\w*|budzet\w*|plat\w*)\b/,fact:/€|\beur\b|\d[\d.,]*\s?(eur|euro)/i,gap:()=>'The site does not give a price for that.'},
 {k:'address',re:/\b(address|adres\w*|located|lokacij\w*|sedist\w*|kancelarij\w*|offices?)\b/,fact:/\b(belgrade|novi sad|ljubljana|amsterdam|dubai|street|ulica|bulevar)\b/i,gap:n=>`The site does not give an address${n?` for ${n}`:''}.`},
 {k:'date',re:/\b(when|kada|founded|osnovan\w*|since)\b/,fact:/\b(19|20)\d\d\b/,gap:()=>'The site does not give a date for that.'}
];

const sentences=x=>x.split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/);
/* how many of the question's words (or the site words they stand for) a sentence holds */
function hits(s,T,P){const w=new Set(tokens(s));let n=0;for(const q of T.m.keys())for(const v of variants(q,P))if(w.has(v)){n++;break}return n}
/* the one or two sentences of a passage that carry the most of the question's words, at most `max` characters */
function excerpt(x,T,P,max){
 const ss=sentences(x),hit=s=>hits(s,T,P);
 let bi=0,bh=-1;ss.forEach((s,i)=>{const h=hit(s);if(h>bh){bh=h;bi=i}});
 let out=ss[bi];if(ss[bi+1]&&(out+' '+ss[bi+1]).length<=max)out+=' '+ss[bi+1];
 if(out.length>max)out=out.slice(0,max).replace(/\s+\S*$/,'')+'…';
 return out;
}
/* a role line continues the sentence in lower case, unless it starts with a name (Egzakta, KVARK, EU...) */
const lc=s=>!s||/^(Egzakta|KVARK|LM|TubeIQ|IBM|EU|AI|IT)\b/.test(s)||/^[A-Z]{2}/.test(s)?s:s[0].toLowerCase()+s.slice(1);
const page=(I,p)=>({t:I.pages[p].t,u:I.pages[p].u});

/* pages to jump to while typing: by title, address, heading and description, and the page of a person the question names */
function jumps(q,I,n=4){
 const T=terms(q);if(!T.base.length)return[];
 const P=prep(I),has=(set,t)=>{if(set.has(t))return true;for(const x of set)if(same(x,t)||(t.length>=3&&x.startsWith(t)))return true;return false};
 /* each word of the question counts once, by the best of the site words it stands for ("kancelarija": office, offices, contact...) */
 const sc=P.pages.map((pg,i)=>{const best=new Map();for(const[t,w]of T.m){let s=0;for(const[set,k]of[[pg.t,3],[pg.s,2.5],[pg.h,1.5],[pg.d,1]])if(has(set,t))s+=k*w;const b=T.src.get(t);if(s>(best.get(b)||0))best.set(b,s)}
  let s=0;for(const v of best.values())s+=v;return[s,i]});
 for(const p of whoIs(P,T))sc[p.p][0]+=4;
 /* the page whose own address is the word ("kvark" -> en/what-we-do/kvark/, "careers" -> en/careers/) comes first */
 const whole=T.base.join(' ');P.pages.forEach((pg,i)=>{if(pg.last&&pg.last===whole)sc[i][0]+=4});
 /* an address, a phone or an email: Contact is where the site keeps them */
 const nq=norm(q);if(INTENTS.some(x=>/^(phone|email|address)$/.test(x.k)&&x.re.test(nq))){const c=I.pages.findIndex(pg=>pg.u==='en/contact/index.html');if(c>=0)sc[c][0]+=4}
 /* only the pages that fit nearly as well as the best one: a page that shares one loose word is not offered */
 const top=Math.max(...sc.map(x=>x[0]));
 return sc.filter(x=>x[0]>=Math.max(2,top*.45)).sort((a,b)=>b[0]-a[0]||I.pages[a[1]].u.length-I.pages[b[1]].u.length).slice(0,n).map(x=>page(I,x[1]));
}

/* the answer: one of the prewritten ones when the question is one of them; otherwise from the site; or a plain "not on the site" */
function answer(q,I,qa=[]){
 const T=terms(q),P=prep(I);
 const none=()=>({kind:'none',text:'I could not find anything about that on this site. Try one of the questions above, or book a conversation and a partner will answer you.',src:[{t:'Book a conversation',u:'en/contact/index.html'}]});
 if(!T.base.length)return none();
 for(let i=0;i<qa.length;i++){const k=tokens(qa[i].q);if(!k.length)continue;
  const a=k.filter(t=>T.base.some(b=>same(b,t))).length/k.length,b=T.base.filter(t=>k.some(x=>same(x,t))).length/T.base.length;
  if(a>=.6&&b>=.6)return{kind:'qa',i,text:'',src:[]}}
 const nq=norm(q),intent=INTENTS.find(x=>x.re.test(nq)),who=whoIs(P,T)[0];
 const ranked=rank(P,T),need=Math.ceil(T.base.length*.6);
 /* "how many" / "koliko": a passage with a number in it answers best */
 if(/\b(koliko|how many|how much|broj)\b/.test(nq)){ranked.forEach(r=>{if(/\d/.test(I.parts[r.i].x))r.s*=1.8});ranked.sort((a,b)=>b.s-a.s)}
 /* a person: their role from the people cards, and one more line about them from elsewhere on the site */
 if(who){
  const name=who.n,src=[page(I,who.p)];
  let body=`${name} is ${who.r||'part of the team'} at Egzakta${who.x?`, responsible for ${lc(who.x).replace(/\.$/,'')}`:''}.`;
  const sur=who.nt[who.nt.length-1],more=ranked.find(r=>{const x=I.parts[r.i].x;return x.length>=60&&/[.!?]/.test(x)&&!/\bmin read\b/.test(x)&&norm(x).split(' ').some(w=>same(w,sur))&&!x.includes(who.x||'\u0000')&&I.parts[r.i].p!==who.p});
  if(more){body+=' '+excerpt(I.parts[more.i].x,{m:new Map([[sur,1]])},P,240);const pg=page(I,I.parts[more.i].p);if(!src.some(s=>s.u===pg.u))src.push(pg)}
  const gap=intent&&intent.k!=='address'?intent.gap(name):'';
  return{kind:'site',gap,text:(gap?gap+' What it says about '+name+': ':'')+body,src};
 }
 /* a phone number, an email or an address: the Contact and About pages first; if they do not hold it either, say so and point there */
 if(intent&&/^(phone|email|address)$/.test(intent.k)){
  /* the sentence that holds the fact and the most of the question's subject (an email "for jobs" is the careers one),
     from the passages about the subject, the Contact page and the About page */
  const contact=I.pages.findIndex(pg=>pg.u==='en/contact/index.html'),about=I.pages.findIndex(pg=>pg.u==='en/about/index.html');
  const cands=[...ranked.slice(0,25).map(r=>I.parts[r.i]),...I.parts.filter(x=>x.p===contact||x.p===about)];
  let best=null;cands.forEach(x=>sentences(x.x).forEach(s=>{if(!intent.fact.test(s))return;const h=hits(s,T,P);if(!best||h>best.h)best={s,p:x.p,h,h2:x.h}}));
  /* offices: the one in the city the question names, otherwise the head office (the first one the Contact page lists) */
  if(intent.k==='address'&&contact>=0){const offs=I.parts.filter(x=>x.p===contact&&x.h&&/office/i.test(x.h)&&intent.fact.test(x.x));
   /* a city matches in Serbian cases too ("u Novom Sadu", "u Beogradu"): every word of its name starts like a word of the question */
   const qw=[...T.m.keys()],cityIn=c=>norm(c).split(' ').every(w=>qw.some(t=>same(w,t)||(w.length>=3&&t.startsWith(w.slice(0,3))&&Math.abs(t.length-w.length)<=2)));
   if(offs.length){const named=offs.find(x=>cityIn(x.x.split(',')[0]));const o=named||offs[0];best={s:o.x,p:contact,h:9,h2:o.h}}}
  if(best){
   let s=best.s;if(s.length>300)s=s.slice(0,300).replace(/\s+\S*$/,'')+'…';
   /* an office: the other offices the Contact page lists, by city */
   if(intent.k==='address'&&best.p===contact&&best.h2){const city=x=>x.split(',')[0].trim(),own=city(s);
    s=s.replace(/^([^,]{2,30}, (?:Serbia|Slovenia|Netherlands|the Netherlands|United Arab Emirates|UAE|Bosnia and Herzegovina|Croatia|Montenegro|North Macedonia)) (?=\S)/,'$1: ');
    const others=[...new Set(I.parts.filter(x=>x.p===contact&&x.h===best.h2).map(x=>city(x.x)))].filter(c=>c&&c!==own&&c.length<30);
    if(others.length)s+=` Egzakta also has offices in ${others.length>1?others.slice(0,-1).join(', ')+' and '+others[others.length-1]:others[0]}.`}
   return{kind:'site',gap:'',text:s,src:[page(I,best.p)]};
  }
  const c=I.pages.findIndex(pg=>pg.u==='en/contact/index.html'),lead=c>=0?(I.parts.find(x=>x.p===c&&x.x.length>=60)||{}).x:'';
  return{kind:'site',gap:intent.gap(''),text:intent.gap('')+(lead?' What it says on the Contact page: '+excerpt(lead,{m:new Map()},P,240):''),src:c>=0?[page(I,c)]:[]};
 }
 const top=ranked.filter(r=>r.c>=need);
 if(!top.length||top[0].s<1.2)return none();
 const used=[],seen=new Set(),said=new Set();let len=0;
 for(const r of top){const p=I.parts[r.i].p;if(seen.has(p))continue;const ex=excerpt(I.parts[r.i].x,T,P,260);if(said.has(ex))continue;if(len&&len+ex.length>480)break;used.push({p,ex});seen.add(p);said.add(ex);len+=ex.length+1;if(used.length>=2)break}
 const body=used.map(u=>u.ex).join(' ');
 const gap=intent&&!intent.fact.test(body)?intent.gap(''):'';
 return{kind:'site',gap,text:((gap?gap+' What it says: ':'')+body).slice(0,600),src:used.map(u=>page(I,u.p))};
}

window.EgzaktaAsk={norm,tokens,jumps,answer};
})();
