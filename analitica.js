// ===== Google Analytics 4 =====
// Sin ID no se carga ni se manda nada. El ID se pone en la configuración del sitio.
// Se carga después de la página (defer + al terminar de cargar), así que nunca frena el texto ni los botones.
// Eventos que registra:
//   clic_whatsapp      cada botón o enlace a WhatsApp, con giro y paquete
//   clic_la_quiero     botón "La quiero" / "Quiero esta página" de las demos, con giro
//   diagnostico_listo  al terminar el diagnóstico de 1 minuto, con giro y paquete recomendado
//   clic_cotizar       botón "Cotizar" del encabezado
// La CSP de cada página ya permite www.googletagmanager.com y *.google-analytics.com. El aviso de privacidad lo menciona.
(function () {
  if (/[?&]vista=1/.test(location.search)) return;   // la demo incrustada en el inicio no cuenta como visita

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;   // las pruebas en la computadora tampoco

  // Cloudflare Web Analytics: visitas, sin cookies.
  var CF_TOKEN = 'a15b742cc542480a85bcc8b276520f83';
  if (CF_TOKEN) {
    var cf = document.createElement('script');
    cf.defer = true;
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(cf);
  }

  var GA_ID = 'G-ZP61P07GT3';
  if (!GA_ID) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });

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
