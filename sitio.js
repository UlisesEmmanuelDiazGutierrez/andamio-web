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
  barra.classList.add('apartada');
  new IntersectionObserver(function (es) { barra.classList.toggle('apartada', es[0].isIntersecting); }).observe(heroe);
})();

// Portada: al escribir el nombre, el teléfono carga la demo con ese nombre
(function () {
  var form = document.getElementById('prueba'), tel = document.querySelector('[data-prueba-tel]');
  if (!form || !tel) return;
  var campo = form.elements.negocio, espera, marco;
  function nombre() { return campo.value.replace(/\s+/g, ' ').trim(); }
  function cargar() {
    var n = nombre();
    if (!n) return;
    if (marco && marco.contentDocument && marco.contentDocument.querySelector('[data-negocio]')) {
      marco.contentDocument.querySelectorAll('body [data-negocio]').forEach(function (e) { e.textContent = n; });
      return;
    }
    if (marco) return;
    marco = document.createElement('iframe');
    marco.title = 'Demo de gimnasio con el nombre de tu negocio';
    marco.tabIndex = -1;
    marco.src = form.action + '?paquete=completa&vista=1&negocio=' + encodeURIComponent(n);
    marco.addEventListener('load', function () { cargar(); tel.classList.add('viva'); });
    tel.append(marco);
  }
  campo.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(cargar, 350); });
})();
