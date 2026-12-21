// ===== Marca y contacto: única fuente para todo el sitio =====
// Los textos con data-fill="marca|ciudad" se llenan desde aquí. El equipo y sus roles están en la sección #nosotros de index.html.
// Si cambias la marca o el WhatsApp, cámbialos también en: <head> y <noscript> de index.html,
// y en MARCA / WHATSAPP de herramientas/generar_plantillas.py (luego regenera las plantillas).
// Correo de Andamio: cámbialo solo aquí (los enlaces «correo» y «Mandar un correo» se arman con esta constante).
// [PENDIENTE: correo de Andamio Estudio] Las páginas del sitio nuevo ya no muestran correo; este valor solo lo usan las páginas de Perla y la de dentistas.
const CORREO_ANDAMIO = 'emmanuel.udiaz@gmail.com';
const CONTACTO = {
  marca: 'Andamio Estudio',          // marca decidida por el equipo (20/12/2026)
  whatsapp: '523329192239',         // lada de país + número, sin espacios ni +
  correo: CORREO_ANDAMIO,
  ciudad: 'Guadalajara, Jalisco',
};

// ===== Testimonios: solo reseñas reales, con permiso del cliente =====
// La sección "Lo que dicen..." aparece cuando hay al menos uno. Ejemplo de formato:
// { texto: 'Lo que dijo el cliente.', nombre: 'Nombre Apellido', negocio: 'Nombre del negocio', url: 'https://...' }
const TESTIMONIOS = [];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Enlaces de WhatsApp y correo ----
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-correo], #mail-link').forEach((a) => {
  a.href = `mailto:${CONTACTO.correo}?subject=${encodeURIComponent('Cotización de página web')}`;
});
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Marca y ciudad ----
document.querySelectorAll('[data-fill]').forEach((el) => { if (CONTACTO[el.dataset.fill]) el.textContent = CONTACTO[el.dataset.fill]; });

const isWebUrl = (u) => /^https?:\/\//i.test(u || '');

// ---- Demos: se ven 6 giros y un botón muestra los otros 4 (sin JS se ven los 10) ----
const masGiros = document.querySelectorAll('.tpl-more');
const verGiros = document.getElementById('ver-giros');
if (masGiros.length && verGiros) {
  masGiros.forEach((li) => { li.hidden = true; });
  verGiros.closest('.tpl-all').hidden = false;
  verGiros.addEventListener('click', () => {
    masGiros.forEach((li) => { li.hidden = false; });
    verGiros.setAttribute('aria-expanded', 'true');
    verGiros.closest('.tpl-all').hidden = true;
    masGiros[0].querySelector('a').focus({ preventScroll: true });
  });
}

// ---- Testimonios ----
if (TESTIMONIOS.length && document.querySelector('.review-list')) {   // la sección #opiniones se quitó; si se vuelve a poner, esto la llena
  const list = document.querySelector('.review-list');
  TESTIMONIOS.forEach((t) => {
    const fig = document.createElement('figure');
    fig.className = 'review';
    const q = document.createElement('blockquote');
    q.textContent = t.texto;
    const cap = document.createElement('figcaption');
    const who = document.createElement('strong');
    who.textContent = t.nombre;
    cap.append(who, document.createElement('br'));
    if (isWebUrl(t.url)) {
      const a = document.createElement('a');
      a.href = t.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t.negocio;
      cap.append(a);
    } else {
      cap.append(t.negocio || '');
    }
    fig.append(q, cap);
    list.append(fig);
  });
  const sec = document.getElementById('opiniones');
  if (sec) sec.hidden = false;
}

// ---- Ejemplos por paquete: los botones de cada plan filtran las demos ----
const tplItems = [...document.querySelectorAll('.tpl[data-paquetes]')];
const tplFiltro = document.querySelector('.tpl-filter');
const tplTodo = document.querySelector('.tpl-all');
function filtrarDemos(paquete) {
  tplItems.forEach((li) => { li.hidden = paquete ? !li.dataset.paquetes.split(' ').includes(paquete) : li.classList.contains('tpl-more') && verGiros?.getAttribute('aria-expanded') !== 'true'; });
  if (!tplFiltro) return;
  tplFiltro.hidden = !paquete;
  if (tplTodo) tplTodo.hidden = !!paquete || verGiros?.getAttribute('aria-expanded') === 'true';
  if (paquete) {
    const n = tplItems.filter((li) => !li.hidden).length;
    tplFiltro.querySelector('span').textContent = `${n} ejemplos de giros que suelen elegir la página ${paquete === 'Basica' ? 'básica' : 'completa'}.`;
  }
}
document.querySelectorAll('.plan-demos[href="#plantillas"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  filtrarDemos(a.dataset.filtro);
  const destino = tplFiltro && !tplFiltro.hidden ? tplFiltro : document.getElementById('plantillas');
  scrollTo({ top: destino.getBoundingClientRect().top + scrollY - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#plantillas');
  tplItems.filter((li) => !li.hidden).forEach((li) => { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); });
  setTimeout(() => tplFiltro?.querySelector('button').focus({ preventScroll: true }), reduceMotion ? 0 : 600);
}));
document.getElementById('tpl-todos')?.addEventListener('click', () => {
  if (verGiros) verGiros.setAttribute('aria-expanded', 'true');
  filtrarDemos(null);
  tplItems.forEach((li) => { li.hidden = false; });
});

// ---- Navegación: marca la sección en la que estás ----
const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
const navSecciones = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const linkPrecios = document.querySelector('.nav-precios');
if ('IntersectionObserver' in window && navSecciones.length) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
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

// ===== Escena 3D del hero: una página separada en capas =====
const canvas = document.getElementById('stack3d');

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

// Sitio nuevo: la escena es decorativa. En celular (menos de 800 px) o con "reducir movimiento" se queda la imagen fija
// (.stage-fallback) y three.js no se descarga. En escritorio carga cuando la página ya terminó, para no frenar el texto.
const escenaPermitida = !document.documentElement.dataset.sitio || (innerWidth >= 800 && !reduceMotion);
if (canvas && (!hasWebGL() || !escenaPermitida)) {
  document.documentElement.classList.add('no-webgl');
} else if (canvas) {
  const arrancar = () => import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
    .then((THREE) => startScene(THREE))
    .catch(() => document.documentElement.classList.add('no-webgl'));
  const despues = () => ('requestIdleCallback' in window ? requestIdleCallback(arrancar, { timeout: 2500 }) : setTimeout(arrancar, 600));
  if (document.readyState === 'complete') despues(); else addEventListener('load', despues, { once: true });
}

const C = {
  ink: '#141B3D', soft: '#4A5378', cobalt: '#2F4BFF', signal: '#FFC93C',
  line: '#CDD2E0', block: '#DDE1EC', paper: '#EEF0F5',
};
const W = 1024, H = 760, TOP = 64; // la franja superior lleva la etiqueta de la capa

function tab(ctx, n, text, color = C.ink) {
  ctx.font = '600 30px "Hanken Grotesk", sans-serif';
  const w = ctx.measureText(text).width + 92;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(0, 0, w, 48, 24); ctx.fill();
  ctx.fillStyle = color === C.signal ? C.ink : '#fff';
  ctx.beginPath(); ctx.arc(26, 24, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color === C.signal ? C.signal : color;
  ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center'; ctx.fillText(n, 26, 31);
  ctx.textAlign = 'left';
  ctx.fillStyle = color === C.signal ? C.ink : '#fff';
  ctx.font = '600 26px "Hanken Grotesk", sans-serif';
  ctx.fillText(text, 52, 33);
}

// La misma maqueta de página dibujada en cada capa, cada vez más terminada
const L = { pad: 44, head: 70 };
function layout() {
  const x0 = L.pad, y0 = TOP + L.pad, w = W - L.pad * 2;
  return {
    header: [x0, y0, w, 56],
    title: [x0, y0 + 110, 440, 150],
    img: [x0 + 480, y0 + 100, w - 480, 260],
    cta: [x0, y0 + 300, 260, 60],
    cards: [0, 1, 2].map((i) => [x0 + i * ((w - 40) / 3 + 20), y0 + 400, (w - 40) / 3, 210]),
  };
}

function drawEstructura(ctx) {
  const P = layout();
  ctx.fillStyle = 'rgba(47,75,255,0.10)';
  ctx.beginPath(); ctx.roundRect(4, TOP, W - 8, H - TOP - 4, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(47,75,255,0.18)'; ctx.lineWidth = 2;
  for (let x = 4; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, TOP + 4); ctx.lineTo(x, H - 8); ctx.stroke(); }
  for (let y = TOP; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(W - 8, y); ctx.stroke(); }
  ctx.strokeStyle = C.cobalt; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
  ctx.beginPath(); ctx.roundRect(4, TOP, W - 8, H - TOP - 4, 26); ctx.stroke();
  ctx.lineWidth = 3;
  [P.header, P.title, P.img, P.cta, ...P.cards].forEach((r) => { ctx.beginPath(); ctx.roundRect(...r, 10); ctx.stroke(); });
  ctx.setLineDash([]);
  const [ix, iy, iw, ih] = P.img; // cruz de "aquí va imagen"
  ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw, iy + ih); ctx.moveTo(ix + iw, iy); ctx.lineTo(ix, iy + ih); ctx.stroke();
  tab(ctx, '1', 'Estructura', C.cobalt);
}

function drawDiseno(ctx) {
  const P = layout();
  ctx.fillStyle = 'rgba(255,255,255,0.93)';
  ctx.beginPath(); ctx.roundRect(4, TOP, W - 8, H - TOP - 4, 26); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = C.block;
  ctx.beginPath(); ctx.roundRect(P.header[0], P.header[1] + 14, 160, 28, 14); ctx.fill();
  [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.roundRect(W - L.pad - 330 + i * 115, P.header[1] + 20, 90, 16, 8); ctx.fill(); });
  const [tx, ty] = P.title;
  [420, 380, 300].forEach((w, i) => { ctx.beginPath(); ctx.roundRect(tx, ty + i * 50, w, 34, 10); ctx.fill(); });
  ctx.beginPath(); ctx.roundRect(...P.img, 18); ctx.fill();
  ctx.fillStyle = '#B9C0DD'; ctx.beginPath(); ctx.roundRect(...P.cta, 30); ctx.fill();
  ctx.fillStyle = C.block;
  P.cards.forEach((r) => { ctx.beginPath(); ctx.roundRect(...r, 16); ctx.fill(); });
  tab(ctx, '2', 'Diseño', C.soft);
}

function drawContenido(ctx) {
  const P = layout();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(4, TOP, W - 8, H - TOP - 4, 26); ctx.fill();
  const [hx, hy] = P.header;
  ctx.fillStyle = C.ink; ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
  ctx.fillText('La Espiga', hx, hy + 40);
  ctx.font = '500 22px "Hanken Grotesk", sans-serif'; ctx.fillStyle = C.soft;
  ['Pan', 'Pasteles', 'Pedidos'].forEach((t, i) => ctx.fillText(t, W - L.pad - 330 + i * 115, hy + 36));
  const [tx, ty] = P.title;
  ctx.fillStyle = C.ink; ctx.font = '800 52px "Bricolage Grotesque", sans-serif';
  ['Pan recién', 'horneado, todos', 'los días.'].forEach((t, i) => ctx.fillText(t, tx, ty + 44 + i * 54));
  // imagen: hogaza ilustrada
  const [ix, iy, iw, ih] = P.img;
  ctx.fillStyle = C.signal; ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 18); ctx.fill();
  ctx.fillStyle = '#C9822E'; ctx.beginPath(); ctx.ellipse(ix + iw / 2, iy + ih / 2 + 20, 150, 78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#F4D38A'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  [-60, 0, 60].forEach((d) => { ctx.beginPath(); ctx.moveTo(ix + iw / 2 + d - 22, iy + ih / 2 - 10); ctx.lineTo(ix + iw / 2 + d + 22, iy + ih / 2 + 40); ctx.stroke(); });
  const [cx, cy, cw, ch] = P.cta;
  ctx.fillStyle = C.cobalt; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 30); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 24px "Hanken Grotesk", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Pedir por WhatsApp', cx + cw / 2, cy + 39); ctx.textAlign = 'left';
  const cards = [['Conchas', '$14'], ['Pastel de 3 leches', '$420'], ['Bolillo', '$4']];
  P.cards.forEach(([x, y, w, h], i) => {
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.fillStyle = ['#F2B8C6', '#FFE6A8', '#E9C9A0'][i]; ctx.beginPath(); ctx.roundRect(x + 16, y + 16, w - 32, 110, 12); ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '600 24px "Hanken Grotesk", sans-serif'; ctx.fillText(cards[i][0], x + 18, y + 162);
    ctx.fillStyle = C.cobalt; ctx.font = '800 26px "Bricolage Grotesque", sans-serif'; ctx.fillText(cards[i][1], x + 18, y + 194);
  });
  tab(ctx, '3', 'Contenido', C.ink);
}

function drawEnLinea(ctx) {
  // marco del navegador: el cuerpo queda transparente y deja ver el contenido
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(4, TOP - 46, W - 8, H - TOP + 42, 28); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.roundRect(4, TOP - 46, W - 8, 60, [28, 28, 0, 0]); ctx.fill();
  ['#FF6B5E', C.signal, '#3DD68C'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(40 + i * 30, TOP - 16, 9, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#2A3366'; ctx.beginPath(); ctx.roundRect(150, TOP - 34, 420, 36, 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '500 22px "Hanken Grotesk", sans-serif'; ctx.fillText('laespiga.mx', 176, TOP - 9);
  ctx.fillStyle = '#3DD68C'; ctx.beginPath(); ctx.arc(W - 170, TOP - 16, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 22px "Hanken Grotesk", sans-serif'; ctx.fillText('4 · En línea', W - 150, TOP - 8);
}

function makeTexture(THREE, draw) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

async function startScene(THREE) {
  // Espera las fuentes para que el texto de las capas se dibuje con la tipografía correcta
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const group = new THREE.Group();
  scene.add(group);

  const aspect = W / H, pw = 4.6, ph = pw / aspect;
  const draws = [drawEstructura, drawDiseno, drawContenido, drawEnLinea];
  const layers = draws.map((d, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: makeTexture(THREE, d), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    mesh.renderOrder = i;
    group.add(mesh);
    return mesh;
  });

  // sombra suave bajo la pila
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sctx = sc.getContext('2d');
  const g = sctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(20,27,61,0.28)'); g.addColorStop(1, 'rgba(20,27,61,0)');
  sctx.fillStyle = g; sctx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.position.set(0, -2.45, -0.5); shadow.rotation.x = -Math.PI / 2.4; shadow.renderOrder = -1;
  scene.add(shadow);

  let narrow = false;
  let fitZoom = 0;
  const corner = new THREE.Vector3();
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = w < 500;
    camera.position.z = 12;
    camera.updateMatrixWorld(true);
    fitZoom = 0;
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Fit the four moving planes to the frame at every angle, including during assembly.
  function fitScene() {
    group.updateMatrixWorld(true);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    let maxX = 0, maxY = 0;
    for (const layer of layers) {
      for (const x of [-pw / 2, pw / 2]) for (const y of [-ph / 2, ph / 2]) {
        corner.set(x, y, 0).applyMatrix4(layer.matrixWorld).project(camera);
        maxX = Math.max(maxX, Math.abs(corner.x));
        maxY = Math.max(maxY, Math.abs(corner.y));
      }
    }
    const next = Math.min(.9 / maxX, .78 / maxY, 2.2);
    fitZoom = !fitZoom || next < fitZoom ? next : fitZoom + (next - fitZoom) * .12;
    camera.zoom = fitZoom;
    camera.updateProjectionMatrix();
  }

  // interacción
  const target = { x: 0, y: 0 };
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const center = (v) => Math.max(-.5, Math.min(.5, v - .5));
    if (!r.width || !r.height) return;
    target.y = center((e.clientX - r.left) / r.width) * .55;
    target.x = center((e.clientY - r.top) / r.height) * .32;
  });
  hero.addEventListener('pointerleave', () => { target.x = target.y = 0; });

  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const start = performance.now();
  const INTRO = reduceMotion ? 0 : 1800;
  let rot = { x: 0, y: 0 };
  let visible = true;
  let running = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) requestAnimationFrame(tick); }).observe(canvas);

  function tick(now) {
    running = true;
    const t = INTRO ? Math.min((now - start) / INTRO, 1) : 1;
    const k = ease(t);
    // la página llega desarmada y se arma; con scroll se vuelve a abrir
    const scrollSpread = reduceMotion ? 0 : Math.min(scrollY / 500, 1) * .65;
    const spread = 1.25 + (1 - k) * 2.4 + scrollSpread;

    rot.x += (target.x - rot.x) * 0.06;
    rot.y += (target.y - rot.y) * 0.06;
    const float = reduceMotion ? 0 : Math.sin(now / 1400) * 0.06;
    group.rotation.set(0.22 + rot.x, (narrow ? -0.6 : -0.78) + rot.y + (1 - k) * 0.5, 0.04);
    group.position.y = 0.15 + float;

    layers.forEach((m, i) => {
      m.position.z = (i - 1.5) * spread;
      m.position.y = i * 0.04 * spread;
      const appear = INTRO ? Math.min(Math.max((t - i * 0.12) / 0.4, 0), 1) : 1;
      m.material.opacity = appear;
    });

    fitScene();
    renderer.render(scene, camera);
    document.documentElement.classList.add('scene-ready');
    if (visible && (!reduceMotion || t < 1)) requestAnimationFrame(tick);
    else running = false;
  }
  requestAnimationFrame(tick);

  if (reduceMotion) {
    // sin animación continua: vuelve a dibujar solo cuando algo cambia
    const once = () => requestAnimationFrame(tick);
    addEventListener('scroll', once, { passive: true });
    hero.addEventListener('pointermove', once);
    addEventListener('resize', once);
  }
}


