// Andamio Estudio: menú de celular del sitio nuevo. Lo cargan index, precios, nosotros, preguntas, 404 y aviso.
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
