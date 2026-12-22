// ===== Marca y contacto: única fuente para todo el sitio =====
const CONTACTO = {
  marca: 'Andamio Estudio',
  whatsapp: '523329192239',         // lada de país + número, sin espacios ni +
  ciudad: 'Guadalajara, Jalisco',
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Enlaces de WhatsApp ----
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Navegación: marca la sección en la que estás ----
const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
const navSecciones = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const linkPrecios = document.querySelector('.nav-precios');
if ('IntersectionObserver' in window && navSecciones.length) {
  const nuevo = document.documentElement.dataset.sitio === '2';
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      // En el sitio nuevo la marca se quita al salir de la sección
      if (nuevo && !e.isIntersecting) { navLinks.forEach((a) => { if (a.getAttribute('href') === '#' + e.target.id) a.removeAttribute('aria-current'); }); return; }
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
      navLinks.forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
      if (e.target.id === 'paquetes') linkPrecios?.classList.add('seen');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  navSecciones.forEach((sec) => io.observe(sec));
  // Antes de la primera sección enlazada (hero, problema) no se marca nada
  const primera = navSecciones.reduce((a, b) => (a.offsetTop < b.offsetTop ? a : b));
  addEventListener('scroll', () => { if (scrollY + innerHeight * 0.45 < primera.offsetTop) navLinks.forEach((a) => a.removeAttribute('aria-current')); }, { passive: true });
}

// ---- Borde de la barra al hacer scroll ----
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });

// ---- Inclinación 3D de los paquetes (solo con mouse) ----
if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add('tilting');
      card.style.setProperty('--ry', `${x * 10}deg`);
      card.style.setProperty('--rx', `${-y * 8}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('tilting');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  });
}
