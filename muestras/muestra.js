// Muestras para consultorios: enseñan el mensaje que llegaría, sin enviar nada.
(function () {
  const dia = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Mexico_City' });
  const n = String(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(dia));
  document.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('hoy', x.dataset.d.includes(n)));

  const caja = document.querySelector('.caja');
  const globo = caja.querySelector('[data-globo]');
  document.querySelectorAll('[data-msg]').forEach((b) => b.addEventListener('click', () => {
    globo.textContent = globo.dataset.base + b.dataset.msg;
    caja.style.removeProperty('--y');
    caja.showModal();
  }));
  caja.querySelector('[data-cerrar]').addEventListener('click', () => caja.close());
  caja.addEventListener('click', (e) => { if (e.target === caja) caja.close(); });

  // Cajón del celular: se cierra al arrastrarlo o con un tirón rápido hacia abajo.
  const asa = caja.querySelector('.asa');
  let y0 = null, t0 = 0;
  asa.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = e.timeStamp; asa.setPointerCapture(e.pointerId); caja.classList.add('mueve'); });
  asa.addEventListener('pointermove', (e) => { if (y0 !== null) caja.style.setProperty('--y', Math.max(0, e.clientY - y0) + 'px'); });
  const suelta = (e) => {
    if (y0 === null) return;
    const dy = e.clientY - y0, v = dy / Math.max(1, e.timeStamp - t0);
    y0 = null;
    caja.classList.remove('mueve');
    if (e.type === 'pointerup' && (dy > 110 || (dy > 12 && v > 0.4))) caja.close(); else caja.style.removeProperty('--y');
  };
  asa.addEventListener('pointerup', suelta);
  asa.addEventListener('pointercancel', suelta);
})();
