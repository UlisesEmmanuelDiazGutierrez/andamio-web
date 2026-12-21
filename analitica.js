// ===== Google Analytics 4 (apagado hasta tener el ID) =====
// [PENDIENTE: ID de medición G-XXXXXXX] Pégalo en GA_ID y se enciende en todas las páginas del sitio nuevo y en las
// demos de nutriólogo y psicólogo. Vacío = no se carga nada ni se manda nada.
// Se carga después de la página (defer + al terminar de cargar), así que nunca frena el texto ni los botones.
// Eventos que registra:
//   clic_whatsapp      cada botón o enlace a WhatsApp, con giro y paquete
//   clic_la_quiero     botón "La quiero" / "Quiero esta página" de las demos, con giro
//   diagnostico_listo  al terminar el diagnóstico de 1 minuto, con giro y paquete recomendado
//   clic_cotizar       botón "Cotizar" del encabezado
// La CSP de cada página ya permite www.googletagmanager.com y *.google-analytics.com. El aviso de privacidad lo menciona.
(function () {
  var GA_ID = '';
  if (!GA_ID) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });

  function cargar() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') cargar(); else addEventListener('load', cargar);

  // Giro de la página: data-nicho (páginas de giro de Andamio) o data-giro (barra de las demos).
  function giroDe(el) {
    var barra = document.querySelector('.demo-bar[data-giro]');
    var cerca = el.closest('[data-giro]');
    return document.body.dataset.nicho || (barra && barra.dataset.giro) || (cerca && cerca.dataset.giro) || 'general';
  }
  function paqueteDe(el) {
    var card = el.closest('[data-paquete]');
    return card ? card.dataset.paquete : 'ninguno';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button');
    if (!a) return;
    if (a.matches('[data-quiero]')) { gtag('event', 'clic_la_quiero', { giro: giroDe(a) }); return; }
    if (a.matches('[data-evento="cotizar"]')) gtag('event', 'clic_cotizar', { pagina: location.pathname });
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') > -1 || a.hasAttribute('data-wa')) {
      gtag('event', 'clic_whatsapp', { giro: giroDe(a), paquete: paqueteDe(a), pagina: location.pathname });
    }
  }, true);

  // ventas.js avisa cuando alguien termina el diagnóstico.
  document.addEventListener('andamio:diagnostico', function (e) {
    var d = e.detail || {};
    gtag('event', 'diagnostico_listo', { giro: d.giro || 'otro', paquete: d.paquete || '' });
  });
})();
