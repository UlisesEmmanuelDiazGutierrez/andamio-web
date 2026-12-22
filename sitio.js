// Andamio Estudio: menú de celular, barra fija de WhatsApp y demo de la portada. Lo cargan las páginas del sitio, no las demos.
(function () {
  var boton = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  if (!boton || !menu) return;
  function cerrar() { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); }
  boton.addEventListener('click', function () {
    var abrir = boton.getAttribute('aria-expanded') !== 'true';
    menu.classList.toggle('abierto', abrir);
    boton.setAttribute('aria-expanded', String(abrir));
    if (abrir) menu.querySelector('a').focus();
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') { cerrar(); boton.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', function (m) { if (m.matches) cerrar(); });
})();

// La barra fija de WhatsApp (celular) se quita mientras se ve el botón de la portada
(function () {
  var heroe = document.querySelector('[data-heroe]'), barra = document.querySelector('.dp-fija');
  if (!heroe || !barra || !('IntersectionObserver' in window)) return;
  barra.style.transition = 'none';   // al abrir ya está fuera, sin verse pasar
  barra.classList.add('apartada');
  setTimeout(function () { barra.style.transition = ''; }, 300);
  new IntersectionObserver(function (es) { barra.classList.toggle('apartada', es[0].isIntersecting); }).observe(heroe);
})();

// Portada: se elige el giro y se escribe el nombre; el teléfono enseña esa demo con ese nombre
(function () {
  var form = document.getElementById('prueba'), tel = document.querySelector('[data-prueba-tel]');
  if (!form || !tel) return;
  var campo = form.elements.negocio, giro = form.elements.giro, foto = tel.querySelector('img');
  var nota = document.querySelector('[data-prueba-nombre]'), espera, marco, marcoGiro;
  var EJEMPLOS = { gimnasio: 'Gimnasio Zapopan', nutriologo: 'Nutrición Providencia', 'consultorio-dental': 'Dental Chapalita', psicologo: 'Consultorio Americana',
    veterinaria: 'Veterinaria Huellas', estetica: 'Estética Lupita', barberia: 'Barbería Don Memo', unas: 'Uñas by Karla', pestanas: 'Pestañas Mariana',
    cabello: 'Salón Andares', coloracion: 'Color Studio', 'extensiones-cabello': 'Extensiones Sofía', maquillaje: 'Maquillaje Regina', restaurante: 'Tacos Don Beto',
    'salon-eventos': 'Jardín Los Arcos', academia: 'Academia Tapatía', inmobiliaria: 'Casas Minerva', 'despacho-contable': 'Despacho Ramírez',
    constructora: 'Construcciones Díaz', 'taller-mecanico': 'Taller El Güero' };
  function nombre() { return campo.value.replace(/\s+/g, ' ').trim(); }
  function quitarMarco() { if (marco) marco.remove(); marco = null; tel.classList.remove('viva'); }
  function cargar() {
    var n = nombre();
    if (!n) { quitarMarco(); return; }
    if (marco && marcoGiro === giro.value) {
      if (marco.contentDocument) marco.contentDocument.querySelectorAll('body [data-negocio]').forEach(function (e) { e.textContent = n; });
      return;
    }
    quitarMarco();
    var nuevo = document.createElement('iframe');
    marco = nuevo; marcoGiro = giro.value;
    nuevo.title = 'Demo con el nombre de tu negocio';
    nuevo.tabIndex = -1;
    nuevo.src = form.action + '?paquete=completa&vista=1&negocio=' + encodeURIComponent(n);
    nuevo.addEventListener('load', function () { if (marco !== nuevo) return; var barra = nuevo.contentDocument && nuevo.contentDocument.querySelector('.demo-bar'); if (barra) barra.hidden = true; cargar(); tel.classList.add('viva'); });
    tel.append(nuevo);
  }
  function elegir() {
    var g = giro.value, texto = giro.options[giro.selectedIndex].text;
    form.action = 'plantillas/' + g;
    campo.placeholder = 'Ej. ' + (EJEMPLOS[g] || 'Tu negocio');
    foto.src = 'plantillas/img/capturas/' + g + '-celular.webp?v=2';
    foto.alt = 'Demo de página para ' + texto.toLowerCase() + ' vista en un celular';
    if (nota) nota.textContent = 'Demo de ' + texto.toLowerCase() + '.';
    cargar();
  }
  giro.addEventListener('change', elegir);
  campo.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(cargar, 350); });
  // Al volver con "atrás", el navegador puede traer otro giro ya elegido
  addEventListener('pageshow', function () { if (giro.value !== 'gimnasio' || nombre()) elegir(); });
})();

// Prueba "¿apareces tú o tu competencia?": abre Google con lo que escribió el visitante
document.querySelectorAll('[data-busca]').forEach(function (form) {
  var campo = form.elements.q, ir = form.querySelector('[data-busca-ir]'), eco = form.querySelector('[data-busca-eco]');
  function pintar() {
    var q = campo.value.trim();
    ir.href = 'https://www.google.com/search?q=' + encodeURIComponent(q || campo.defaultValue);
    if (eco) eco.textContent = q || campo.defaultValue;
  }
  campo.addEventListener('input', pintar);
  form.addEventListener('submit', function (e) { e.preventDefault(); pintar(); ir.click(); });
  pintar();
});

// Secciones que se abren (Precios): un enlace con ancla abre la suya
(function () {
  function abrir() {
    var id = decodeURIComponent(location.hash.slice(1)), destino = id && document.getElementById(id), caja = destino && destino.closest('details');
    if (!caja || caja.open) return;
    caja.open = true;
    destino.scrollIntoView();
  }
  addEventListener('hashchange', abrir);
  abrir();
})();
