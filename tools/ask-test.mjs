// Tests for Ask Egzakta's site search (assets/js/ask.js on assets/js/ask-index.js).  Run:  node tools/ask-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/ask-index.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/ask.js'),'utf8'),ctx);
const A=ctx.window.EgzaktaAsk,I=ctx.window.ASK_INDEX;
// the prewritten questions, read from main.js so the test follows them
const QA=[...fs.readFileSync(path.join(ROOT,'assets/js/main.js'),'utf8').matchAll(/\{q:'((?:[^'\\]|\\.)*)'/g)].map(m=>({q:m[1].replace(/\\'/g,"'")}));

let fails=0;
const ok=(name,cond,info='')=>{console.log(`${cond?'PASS':'FAIL'}  ${name}${cond?'':'  -> '+info}`);if(!cond)fails++};
const urls=r=>r.src.map(s=>s.u);

ok('six prewritten questions read from main.js',QA.length===6,QA.length);

// a person and a fact the site does not give
let r=A.answer('koliko markovic ima godina',I,QA);
ok('age of Marković: site answer',r.kind==='site',r.kind);
ok('age of Marković: says the site does not say it',/does not say how old Marko Markovi/.test(r.text),r.text);
ok('age of Marković: says what the site does say (role)',/Managing Partner/.test(r.text),r.text);
ok('age of Marković: links the leadership page',urls(r).includes('en/about/leadership/index.html'),urls(r));
ok('age of Marković: no number given as an age',!/\b\d{2}\s*(years|godina)/.test(r.text),r.text);

// jumps while typing
let j=A.jumps('kvark',I);
ok('jump "kvark": KVARK page first',j[0]&&j[0].u==='en/what-we-do/kvark/index.html',JSON.stringify(j.slice(0,3)));
j=A.jumps('internship',I);
ok('jump "internship": Careers offered',j.some(x=>x.u==='en/careers/index.html'),JSON.stringify(j));
j=A.jumps('zaposlenje',I);
ok('jump "zaposlenje": Careers offered',j.some(x=>x.u==='en/careers/index.html'),JSON.stringify(j));
ok('jump "zaposlenje": Contact offered',j.some(x=>x.u==='en/contact/index.html'),JSON.stringify(j));
ok('jump "zaposlenje": only Careers and Contact',j.length===2,JSON.stringify(j));
j=A.jumps('internship',I);
ok('jump "internship": no unrelated case study',!j.some(x=>/aofi/.test(x.u)),JSON.stringify(j));
j=A.jumps('gde se nalazi kancelarija',I);
ok('jump "gde se nalazi kancelarija": Contact first',j[0]&&j[0].u==='en/contact/index.html',JSON.stringify(j));
j=A.jumps('Markovića',I);
ok('jump "Markovića" (inflected, with diacritics): Leadership offered',j.some(x=>x.u==='en/about/leadership/index.html'),JSON.stringify(j));
ok('jump on empty input: nothing',A.jumps('  ',I).length===0);

// prewritten answers still win when the question is one of them
r=A.answer('What is KVARK?',I,QA);
ok('"What is KVARK?": prewritten answer',r.kind==='qa'&&QA[r.i].q==='What is KVARK?',JSON.stringify(r));
r=A.answer('kvark',I,QA);
ok('"kvark" alone: prewritten KVARK answer',r.kind==='qa'&&QA[r.i].q==='What is KVARK?',JSON.stringify(r));

// nothing on the site
r=A.answer('asdfgh qwerty',I,QA);
ok('nonsense: kind none',r.kind==='none',r.kind+' '+r.text);
r=A.answer('recept za pizzu',I,QA);
ok('off-topic: kind none',r.kind==='none',r.kind+' '+r.text);

// ordinary site questions
r=A.answer('who are your clients in the public sector?',I,QA);
ok('public sector clients: site answer with a source',r.kind==='site'&&r.src.length>0,JSON.stringify(r).slice(0,300));
r=A.answer('koliko kosta kvark',I,QA);
ok('price question: answers without crashing, under 600 characters',typeof r.text==='string'&&r.text.length<=600,r.text&&r.text.length);
r=A.answer('Where are your offices?',I,QA);
ok('offices: mentions Belgrade',/Belgrade/.test(r.text),r.text);
r=A.answer('gde se nalazi kancelarija',I,QA);
ok('office in Serbian: the address from the Contact page',/Bulevar|Beograd/.test(r.text)&&urls(r).includes('en/contact/index.html'),r.text);
r=A.answer('adresa u novom sadu',I,QA);
ok('address "u Novom Sadu" (Serbian case): the Novi Sad office',/^Novi Sad, Serbia: Pu/.test(r.text),r.text);
r=A.answer('Where are your offices?',I,QA);
ok('offices in general: the head office first, then the other cities',/^Belgrade, Serbia: Bulevar Zorana Đinđića 125/.test(r.text)&&/also has offices in .*Dubai/.test(r.text),r.text);
r=A.answer('email za posao',I,QA);
ok('email for jobs: the careers address',/hr@egzakta/.test(r.text),r.text);
r=A.answer('koliko ljudi radi u egzakti',I,QA);
ok('how many people: a number from the site',/\d/.test(r.text),r.text);
r=A.answer('telefon',I,QA);
ok('phone: says plainly the site lists none, points to Contact',/does not list a phone number/.test(r.text)&&urls(r).includes('en/contact/index.html'),r.text);
r=A.answer('a'.repeat(3000)+' kvark '+'b c d '.repeat(400),I,QA);
ok('very long noisy input: no crash, short answer',typeof r.text==='string'&&r.text.length<=600,r.text&&r.text.length);

console.log(fails?`\n${fails} failed`:'\nall passed');
process.exit(fails?1:0);
