const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('vm');
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);}
const pages=walk('departments').filter(p=>p.endsWith('.html')&&fs.readFileSync(p,'utf8').includes('data-carousel'));
assert.equal(pages.length,15);
for(const p of pages){const html=fs.readFileSync(p,'utf8');assert(html.includes('photo-carousel home-gallery department-gallery') || html.includes('department-review.css'),p);assert(html.includes('carousel-count'),p);assert(html.includes('department-gallery.css?v=2') || html.includes('department-review.css'),p);assert(!html.includes('carousel-dots'),p);for(const m of html.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^\"]*)?"/g)){if(!/^(https?:|mailto:)/.test(m[1]))assert(fs.existsSync(path.resolve(path.dirname(p),m[1])),`${p}: ${m[1]}`);}}
function el(){return {events:{},addEventListener(k,f){this.events[k]=f;},attributes:{},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];}};}
const slides=[el(),el()],counter=el(),prev=el(),next=el(),viewport=el(),carousel=el();carousel.querySelectorAll=s=>s==='.carousel-slide'?slides:[];carousel.querySelector=s=>({'.carousel-count':counter,'[data-prev]':prev,'[data-next]':next,'.carousel-viewport':viewport}[s]);
let isHome=false, reduced=false, finish;
carousel.matches=()=>isHome;
const motion={get matches(){return reduced;},addEventListener(){}};
vm.runInNewContext(fs.readFileSync('assets/app.js','utf8'),{matchMedia:()=>motion,setTimeout:f=>(finish=f,1),clearTimeout:()=>{finish=null;},document:{querySelector:()=>null,querySelectorAll:s=>s==='[data-carousel]'?[carousel]:[]}});
next.events.click();assert.equal(counter.textContent,'2 / 2');assert(slides[0].hidden);next.events.click();assert.equal(counter.textContent,'1 / 2');prev.events.click();assert.equal(counter.textContent,'2 / 2');carousel.events.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(counter.textContent,'1 / 2');viewport.events.pointerdown({pointerType:'touch',clientX:100,clientY:20,pointerId:1});viewport.events.pointerup({clientX:20,clientY:23,pointerId:1});assert.equal(counter.textContent,'2 / 2');viewport.events.pointerdown({pointerType:'touch',clientX:100,clientY:20,pointerId:1});viewport.events.pointerup({clientX:95,clientY:150,pointerId:1});assert.equal(counter.textContent,'2 / 2');
console.log('PASS: 15 gallery pages, local assets, accessible controls; adapter next/prev/wrap, keyboard, horizontal swipe and vertical-scroll non-navigation.');

const setup=()=>vm.runInNewContext(fs.readFileSync('assets/app.js','utf8'),{matchMedia:()=>motion,setTimeout:f=>(finish=f,1),clearTimeout:()=>{finish=null;},document:{querySelector:()=>null,querySelectorAll:s=>s==='[data-carousel]'?[carousel]:[]}});
isHome=true;setup();next.events.click();
assert.equal(slides[0].hidden,false);
assert.equal(slides[1].hidden,false);
assert.equal(slides[0].attributes['aria-hidden'],'true');
assert.ok(Object.hasOwn(slides[1].attributes,'data-dissolve-in'));
assert.equal(counter.textContent,'2 / 2');
finish();
assert.equal(slides[0].hidden,true);
assert.equal(slides[1].hidden,false);
assert.ok(!Object.hasOwn(slides[1].attributes,'data-dissolve-in'));
reduced=true;prev.events.click();
assert.equal(slides[0].hidden,false);assert.equal(slides[1].hidden,true);assert.equal(finish,null);
console.log('PASS: home keeps both photos visible during dissolve, hides outgoing from accessibility tree, settles, and switches instantly with reduced motion.');
