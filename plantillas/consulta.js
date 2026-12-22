// Herramienta de las demos de nutriólogo y psicólogo (la cargan plantillas/nutriologo.html y plantillas/psicologo.html).
// El visitante elige servicio, modalidad y (si aplica) horario; se arma el mensaje y se abre WhatsApp del consultorio.
// No pide ni manda datos de salud ni el motivo de consulta: solo lo que eligió en los botones.
// Datos que lee: <form data-consulta data-saludo="..."> con radios name="servicio" (data-precio), "modalidad" y "horario".
(function () {
  const form = document.querySelector('form[data-consulta]');
  if (!form) return;
  const WA = document.body.dataset.whatsapp || '523329192239';
  const salida = form.querySelector('[data-resumen]');
  const boton = form.querySelector('[data-enviar]');
  const elegido = (n) => form.querySelector(`input[name="${n}"]:checked`);
  const grupos = [...new Set([...form.querySelectorAll('input[type="radio"]')].map((i) => i.name))];

  function mensaje() {
    const s = elegido('servicio'), m = elegido('modalidad'), h = elegido('horario');
    const partes = [form.dataset.saludo || 'Hola, quiero agendar una cita.'];
    if (s) partes.push(`Servicio: ${s.value}${s.dataset.precio ? ` (${s.dataset.precio})` : ''}.`);
    if (m) partes.push(`Modalidad: ${m.value}.`);
    if (h) partes.push(`Horario que me acomoda: ${h.value}.`);
    partes.push('¿Qué día tienen disponible?');
    return partes.join(' ');
  }

  function pintar() {
    const faltan = grupos.filter((g) => !elegido(g));
    if (faltan.length) {
      salida.textContent = 'Elige una opción de cada grupo y te armamos el mensaje.';
      boton.setAttribute('aria-disabled', 'true');
      boton.removeAttribute('href');
      return;
    }
    salida.textContent = mensaje();
    boton.removeAttribute('aria-disabled');
    boton.href = `https://wa.me/${WA}?text=${encodeURIComponent(document.body.dataset.waFijo || mensaje())}`;
  }

  form.addEventListener('change', pintar);
  form.addEventListener('submit', (e) => e.preventDefault());
  boton.addEventListener('click', (e) => {
    if (boton.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      const g = grupos.find((x) => !elegido(x));
      form.querySelector(`input[name="${g}"]`)?.focus();
    }
  });
  pintar();
})();
