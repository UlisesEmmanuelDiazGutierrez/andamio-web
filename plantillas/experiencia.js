(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.motion-ribbon').forEach(ribbon=>{
 const btn=ribbon.querySelector('button');let paused=false;
 const update=()=>{ribbon.dataset.paused=String(paused);btn.textContent=paused?'Reproducir':'Pausar';btn.setAttribute('aria-pressed',String(paused))};
 btn.addEventListener('click',()=>{paused=!paused;update()});update();
 const groups=[...ribbon.querySelectorAll('.motion-group')],originals=[...groups[0].children].map(x=>x.cloneNode(true));
 const fill=()=>{groups.forEach(group=>{group.replaceChildren(...originals.map(x=>x.cloneNode(true)));let copies=1;while(group.scrollWidth<ribbon.clientWidth&&copies<8){group.append(...originals.map(x=>x.cloneNode(true)));copies++}})};
 fill();if('ResizeObserver' in window)new ResizeObserver(fill).observe(ribbon);

});
document.querySelectorAll('.motion-showcase').forEach(section=>{
 const deck=section.querySelector('.motion-deck'),slides=[...deck.querySelectorAll('.motion-slide')],play=section.querySelector('.motion-play');
 if(slides.length<2)return;
 // Dos secuencias idénticas crean una vuelta continua, sin saltos ni gestos.
 const track=document.createElement('div');track.className='motion-gallery-track';
 const group=document.createElement('div');group.className='motion-gallery-group';
 slides.forEach(slide=>group.append(slide));
 const duplicate=group.cloneNode(true);duplicate.setAttribute('aria-hidden','true');duplicate.inert=true;
 track.append(group,duplicate);deck.append(track);deck.classList.add('motion-auto-loop');
 deck.removeAttribute('tabindex');
 section.querySelector('.motion-prev')?.remove();section.querySelector('.motion-next')?.remove();
 section.querySelector('.motion-progress')?.remove();
 track.style.setProperty('--gallery-duration',Math.max(12,slides.length*7)+'s');
 let paused=false;
 const update=()=>{section.dataset.paused=String(paused);play.textContent=paused?'Reproducir':'Pausar';play.setAttribute('aria-pressed',String(paused))};
 play.addEventListener('click',()=>{paused=!paused;update()});update();
});
document.querySelectorAll('.motion-hero-slides').forEach(stage=>{
 const slides=[...stage.querySelectorAll('img')];if(slides.length<2)return;
 const button=document.createElement('button');button.className='motion-hero-control';button.type='button';stage.closest('.hero').append(button);
 let n=0,paused=false;const update=()=>{slides.forEach((s,i)=>s.classList.toggle('is-active',i===n));button.textContent=paused?'Reproducir fotos':'Pausar fotos';button.setAttribute('aria-pressed',String(paused))};
 button.addEventListener('click',()=>{paused=!paused;update()});update();setInterval(()=>{if(!paused&&!reduced.matches&&!document.hidden){n=(n+1)%slides.length;update()}},3500);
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
(() => {
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.beauty-hero-photo').forEach(photo=>{
 const frames=[...photo.querySelectorAll('.beauty-hero-frame')],button=photo.querySelector('.beauty-hero-toggle');if(frames.length<2||!button)return;
 let n=0,paused=false;
 const update=()=>{frames.forEach((f,i)=>f.classList.toggle('is-active',i===n));button.textContent=paused?'Reproducir fotos':'Pausar fotos';button.setAttribute('aria-pressed',String(paused))};
 button.addEventListener('click',()=>{paused=!paused;update()});update();
 setInterval(()=>{if(!paused&&!reduced.matches&&!document.hidden){n=(n+1)%frames.length;update()}},3500)
});
})();
