// Muestras para consultorios: los botones de cita enseñan el mensaje que llegaría, sin enviar nada.
(function () {
  const caja = document.querySelector('.caja');
  if (!caja || !caja.showModal) return;
  document.querySelectorAll('[data-cita]').forEach((b) => b.addEventListener('click', () => caja.showModal()));
  caja.querySelector('[data-cerrar]').addEventListener('click', () => caja.close());
  caja.addEventListener('click', (e) => { if (e.target === caja) caja.close(); });
})();
