(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function bindPause(target,button){
 if(!target||!button)return;
 let paused=false;
 button.addEventListener('click',()=>{paused=!paused;target.dataset.paused=String(paused);button.textContent=paused?'Reproducir':'Pausar';button.setAttribute('aria-pressed',String(paused))});
}
document.querySelectorAll('.motion-ribbon').forEach(r=>bindPause(r,r.querySelector('.motion-pause')));
document.querySelectorAll('.motion-showcase,.dc-gal').forEach(s=>bindPause(s,s.querySelector('.motion-play')));
document.querySelectorAll('.beauty-hero-photo.motion-slideshow').forEach(s=>bindPause(s,s.querySelector('.beauty-hero-toggle')));
document.querySelectorAll('.motion-hero-slides.motion-slideshow').forEach(s=>{
 const button=document.createElement('button');button.className='motion-hero-control';button.type='button';button.setAttribute('aria-pressed','false');button.textContent='Pausar fotos';s.closest('.hero').append(button);bindPause(s,button);
});
if(!reduced.matches){
 const candidates=[...document.querySelectorAll('main > section:not(.hero):not(.beauty-hero):not(.facts):not(.beauty-facts):not(.tool):not(.motion-showcase) .section-head, main .beauty-person, main .beauty-service, main .services .service')];
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('motion-pending');observer.unobserve(e.target)}}),{threshold:.08});candidates.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('motion-reveal','motion-pending');observer.observe(el)}})}
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.querySelectorAll('.beauty-hero-photo,.beauty-service,.service,.cards .card').forEach(card=>{
  card.classList.add('motion-tilt');card.addEventListener('pointermove',ev=>{if(reduced.matches)return;const r=card.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;card.style.transform='perspective(1000px) rotateX('+(-y*7)+'deg) rotateY('+(x*9)+'deg) translateY(-3px)'});
  card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
 });
}
})();
