const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');toggle.focus()}})}
const filters=document.querySelectorAll('[data-filter]');
filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;document.querySelectorAll('[data-category]').forEach(card=>{card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter;if(!card.hidden)count++});const output=document.querySelector('#news-count');if(output)output.textContent=`Показано материалов: ${count}`;}));

// Independent, non-autoplay photo galleries. Keyboard and touch remain local.
document.querySelectorAll('[data-carousel]').forEach(carousel=>{
 const slides=Array.from(carousel.querySelectorAll('.carousel-slide'));
 const dots=Array.from(carousel.querySelectorAll('[data-slide]'));
 const counter=carousel.querySelector('.carousel-count');
 if(!slides.length)return;
 let current=0;
 let dissolveTimer;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const isHome=carousel.matches('.home-page .home-gallery');
 function settle(){
  clearTimeout(dissolveTimer);
  slides.forEach((slide,i)=>{
   slide.hidden=i!==current;
   slide.removeAttribute('data-dissolve-in');
   slide.removeAttribute('data-dissolve-out');
   slide.removeAttribute('aria-hidden');
  });
 }
 function show(index){
  const target=(index+slides.length)%slides.length;
  if(target===current)return;
  settle();
  const outgoing=slides[current];
  current=target;
  const incoming=slides[current];
  if(isHome&&!motion.matches){
   outgoing.setAttribute('data-dissolve-out','');
   outgoing.setAttribute('aria-hidden','true');
   incoming.setAttribute('data-dissolve-in','');
   incoming.hidden=false;
   // Eager loading plus keeping the previous frame avoids flashing the canvas.
   dissolveTimer=setTimeout(settle,560);
  }else{
   settle();
  }
  dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===current)));
  if(counter)counter.textContent=`${current+1} / ${slides.length}`;
 }
 carousel.querySelector('[data-prev]').addEventListener('click',()=>show(current-1));
 carousel.querySelector('[data-next]').addEventListener('click',()=>show(current+1));
 dots.forEach(dot=>dot.addEventListener('click',()=>show(Number(dot.dataset.slide))));
 carousel.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();show(current+(event.key==='ArrowRight'?1:-1));
  }
 });
 if(isHome)motion.addEventListener('change',settle);
 const viewport=carousel.querySelector('.carousel-viewport');
 let start=null;
 viewport.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'){
   start={x:event.clientX,y:event.clientY,id:event.pointerId};
   try{viewport.setPointerCapture?.(event.pointerId)}catch{}
  }
 });
 viewport.addEventListener('pointerup',event=>{
  if(!start||event.pointerId!==start.id)return;
  const dx=event.clientX-start.x,dy=event.clientY-start.y;start=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));
 });
 viewport.addEventListener('pointercancel',()=>{start=null});
});

// The home gallery alone rotates; it pauses for reading, focus, mouse hover,
 // hidden tabs and reduced motion. A manual pause survives hover/focus changes.
document.querySelectorAll('[data-carousel][data-autoplay]').forEach(gallery => {
 const next = gallery.querySelector('[data-next]');
 if (!next || gallery.querySelectorAll('.carousel-slide').length < 2) return;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 let manual = false, hovering = false, timer;
 function refresh() {
  clearInterval(timer);
  const status = gallery.querySelector('.carousel-count');
  const rotating = !manual && !motion.matches && !document.hidden && !hovering && !gallery.matches(':focus-within');
  status?.setAttribute('aria-live', rotating ? 'off' : 'polite');
  if (rotating) timer = setInterval(() => next.click(), Math.max(3000, Number(gallery.dataset.autoplay) || 8500));
 }
 gallery.addEventListener('keydown', event => {
  if (event.target === gallery && event.key === ' ' && !event.repeat) {
   event.preventDefault();
   manual = !manual;
   refresh();
  }
 });
 gallery.addEventListener('pointerenter', event => { if(event.pointerType === 'mouse') { hovering = true; refresh(); } });
 gallery.addEventListener('pointerleave', event => { if(event.pointerType === 'mouse') { hovering = false; refresh(); } });
 gallery.addEventListener('focusin', refresh);
 gallery.addEventListener('focusout', () => setTimeout(refresh, 0));
 document.addEventListener('visibilitychange', refresh);
 motion.addEventListener('change', refresh);
 refresh();
});
