// ===== Precios y diagnóstico =====
// Precios en pesos mexicanos, sin IVA. Con factura se suma el 16%.

// Precio de fundador. Al llegar tomados a 5 (o con activo en false) todo el sitio muestra solo el precio normal.
// OJO: tomados solo sube (y los lugares libres bajan) cuando un cliente PAGA SU ANTICIPO. Ni pláticas ni cotizaciones cuentan.
// Al cambiarlo, actualiza también la fecha y vuelve a generar el sitio y los PDF: todo lo demás lee esta línea.
const FUNDADOR = { activo: true, lugares: 5, tomados: 0, fecha: '22 de diciembre de 2026' };
const PRECIOS = {
  Basica: { pagina: 5900, fundador: 4900 },     // con FUNDADOR.activo se cobra el de fundador
  Completa: { pagina: 14900, hasta: 24900 },    // el precio final depende de secciones y funciones
};
const IVA = 0.16;                // se suma solo si el cliente pide factura
let conFactura = false;          // lo cambia el interruptor #iva-toggle
const conIva = (n) => (conFactura ? Math.round(n * (1 + IVA)) : n);
const PRESENCIA = 1500;
const POLIZA = 2500;             // al mes, pagada por adelantado
const HORA_CAMBIOS = 450;        // cambios que se salen de lo que cubre la póliza
const NOMBRES = { Basica: 'página básica', Completa: 'página completa', Presencia: 'póliza Presencia Digital', Poliza: 'póliza Crecimiento Digital', Medida: 'tienda o app a la medida',
  Pro: 'página Pro', PolBasica: 'póliza Básica', Crecimiento: 'póliza Crecimiento Digital' };

// ===== Sitio con <html data-sitio="2">: tres paquetes y tres mantenimientos =====
const V2 = {
  Completa: 14900,
  Pro: 25000,
  PolBasica: 450,
  Presencia: 1500,
  Crecimiento: 3000,
  mesesAnual: 10,      // pago anual: 12 meses al precio de 10
};
const NOMBRES_V2 = { Basica: 'página básica', Completa: 'página completa', Pro: 'página Pro', Medida: 'tienda o app a la medida',
  PolBasica: 'mantenimiento En línea', Presencia: 'mantenimiento Al día', Crecimiento: 'mantenimiento con Promoción' };
const TITULOS_V2 = { Basica: 'Básica: que te encuentren', Completa: 'Completa: que te pidan por WhatsApp', Pro: 'Pro: que aparten solos' };
const MENSUALES_V2 = ['PolBasica', 'Presencia', 'Crecimiento'];
// Cada paquete sugiere un solo mantenimiento.
const SUGERIDA = { Basica: 'PolBasica', Completa: 'Presencia', Pro: 'Crecimiento' };
// Meses de mantenimiento que ya van incluidos en el precio de la página.
const MES_INCLUIDO = { PolBasica: 0, Presencia: 1, Crecimiento: 0 };
const precioPaqueteV2 = (p) => (p === 'Basica' ? precioBasica() : V2[p]);
const mesesCobradosV2 = (p) => 12 - MES_INCLUIDO[SUGERIDA[p]];
// Único cálculo del total del primer año: página + meses del mantenimiento sugerido.
const totalAnoV2 = (p) => precioPaqueteV2(p) + V2[SUGERIDA[p]] * mesesCobradosV2(p);

const fmt = (v) => '$' + v.toLocaleString('es-MX', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pesos = (n) => fmt(n);
const pesos2 = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fundadorVigente = () => FUNDADOR.activo && !(FUNDADOR.tomados >= FUNDADOR.lugares) && Boolean(PRECIOS.Basica.fundador);
const nombreDe = (p) => (sitioNuevo() ? NOMBRES_V2[p] : NOMBRES[p]);
const precioBasica = () => (fundadorVigente() ? PRECIOS.Basica.fundador : PRECIOS.Basica.pagina);
const ahorroFundador = () => PRECIOS.Basica.pagina - PRECIOS.Basica.fundador;
const sitioNuevo = () => document.documentElement.dataset.sitio === '2';

// Total del primer año: página + 12 meses de póliza. El primer mes de Presencia va incluido en la página (se cobran 11).
function totalPrimerAno(clave) {
  if (clave.includes(':')) return pesos(totalCon(...clave.split(':')));   // paquete:mantenimiento
  if (!clave.includes('+')) return pesos(conIva(totalAnoV2(clave)));   // sitio nuevo: paquete con su póliza sugerida
  const [pagina, poliza] = clave.split('+');
  const meses = poliza === 'Presencia' ? PRESENCIA * 11 : POLIZA * 12;
  if (pagina === 'Basica') return pesos(conIva(precioBasica() + meses));
  return `${pesos(conIva(PRECIOS.Completa.pagina + meses))} a ${pesos(conIva(PRECIOS.Completa.hasta + meses))}`;
}

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  });
  kids.flat().forEach((k) => k != null && e.append(k));
  return e;
}

// Lo que se ve como precio en cada tarjeta y en el resultado del diagnóstico.
// Debajo del precio va, en chico, si lleva IVA o no (depende del interruptor).
const notaIva = () => el('p', { class: 'price-iva' }, conFactura ? 'IVA incluido (16%)' : '+16% IVA si necesitas factura');
// Sitio nuevo: primero lo que pagas para empezar y luego los dos totales, sin y con factura, al mismo tamaño.
function bloquePrecioV2(paquete) {
  const mensual = MENSUALES_V2.includes(paquete);
  const n = precioPaqueteV2(paquete);
  const conF = pesos(Math.round(n * (1 + IVA)));
  const total = el('p', { class: 'price price-doble' }, el('span', {}, `${pesos(n)}${mensual ? ' al mes' : ''}`), ' · ', el('span', {}, `con factura ${conF}`));
  if (mensual) return [total];
  const mitad = pesos(n / 2);
  const partes = [el('p', { class: 'pago-inicial' }, `Empiezas con ${mitad} y pagas ${mitad} al entregar.`), total];
  if (paquete === 'Basica' && fundadorVigente()) {
    partes.push(el('p', { class: 'price-note' }, `Precio de fundador para nuestros primeros ${FUNDADOR.lugares} clientes. A partir del ${FUNDADOR.lugares + 1}, ${pesos(PRECIOS.Basica.pagina)}. A cambio, nos dejas mostrar tu página como ejemplo.`));
    if (textoQuedan()) partes.push(el('p', { class: 'price-note quedan' }, textoQuedan()));
  }
  return partes;
}
const lugaresLibres = () => FUNDADOR.lugares - FUNDADOR.tomados;
const textoQuedan = () => (fundadorVigente() && FUNDADOR.tomados != null && FUNDADOR.fecha
  ? `${lugaresLibres() === 1 ? 'Queda 1 lugar' : `Quedan ${lugaresLibres()} lugares`} de ${FUNDADOR.lugares}, al ${FUNDADOR.fecha}.` : '');
// Tarjeta del sitio (cajas .caja-total): el total en grande y lo demás en chico. aviso: lugares de fundador, solo en la tarjeta de la Básica.
function bloqueTotal(paquete, aviso) {
  const mensual = MENSUALES_V2.includes(paquete);
  const n = precioPaqueteV2(paquete);
  const conF = pesos(Math.round(n * (1 + IVA)));
  const partes = [
    el('p', { class: 'precio-total' }, pesos(n), mensual ? el('small', {}, ' al mes') : null),
    el('p', { class: 'precio-chico' }, `${mensual ? '' : `Empiezas con ${pesos(n / 2)} y pagas ${pesos(n / 2)} al entregar. `}Con factura, ${conF}${mensual ? ' al mes' : ''}.`),
  ];
  if (paquete === 'Basica' && fundadorVigente()) {
    partes.push(el('p', { class: 'precio-chico' }, `Precio de fundador para nuestros primeros ${FUNDADOR.lugares} clientes. A partir del ${FUNDADOR.lugares + 1}, ${pesos(PRECIOS.Basica.pagina)}. A cambio, nos dejas mostrar tu página como ejemplo.`));
    if (aviso && textoQuedan()) {
      const puntos = Array.from({ length: FUNDADOR.lugares }, (_, i) => el('i', { class: i < FUNDADOR.tomados ? 'tomado' : null }));
      partes.push(el('p', { class: 'quedan-lugares' }, el('span', { class: 'lugares-puntos', 'aria-hidden': 'true' }, puntos), el('span', {}, textoQuedan())));
    }
  }
  return partes;
}
// Total del primer año: página + 12 meses de mantenimiento (Al día trae un mes incluido en la completa).
const totalCon = (p, m) => precioPaqueteV2(p) + V2[m] * (12 - (p === 'Completa' ? MES_INCLUIDO[m] : 0));
const textoPrimerAno = (p) => {
  const base = `${pesos(totalCon(p, 'PolBasica'))} con mantenimiento En línea`;
  if (p === 'Completa') return `${base} o ${pesos(totalCon(p, 'Presencia'))} con Al día (el primer mes de Al día va incluido).`;
  if (p === 'Pro') return `${base} o ${pesos(totalCon(p, 'Crecimiento'))} con Promoción.`;
  return `${base}.`;
};
const textoMantenimiento = (p) => `Mantenimiento opcional: ${pesos(V2[SUGERIDA[p]])} al mes. Con él, tu primer año suma ${pesos(totalAnoV2(p))}.`;

function bloquePrecio(paquete) {
  if (sitioNuevo() && paquete !== 'Medida') return bloquePrecioV2(paquete);
  if (paquete === 'Basica') {
    const p = PRECIOS.Basica;
    if (!fundadorVigente()) return [el('p', { class: 'price' }, pesos(conIva(p.pagina))), notaIva()];
    return [
      el('p', { class: 'price price-fund' },
        el('s', { class: 'price-old' }, el('span', { class: 'sr-only' }, 'antes '), pesos(conIva(p.pagina))), ' ',
        el('strong', { class: 'price-now' }, el('span', { class: 'sr-only' }, 'ahora '), pesos(conIva(p.fundador)))),
      notaIva(),
      el('p', { class: 'price-note' }, `Precio de fundador para nuestros primeros ${FUNDADOR.lugares} clientes`),
    ];
  }
  if (paquete === 'Completa') {
    const c = PRECIOS.Completa;
    return [
      el('p', { class: 'price price-range' }, pesos(conIva(c.pagina)), el('span', { class: 'unit' }, ' a '), pesos(conIva(c.hasta))),
      notaIva(),
      el('p', { class: 'price-note' }, 'Según las secciones y funciones que lleve'),
    ];
  }
  if (paquete === 'Poliza' || paquete === 'Presencia') {
    return [el('p', { class: 'price' }, pesos(conIva(paquete === 'Presencia' ? PRESENCIA : POLIZA)), ' ', el('span', { class: 'unit' }, 'al mes')), notaIva()];
  }
  return [el('p', { class: 'price price-quote' }, 'Cotización personalizada')];
}

// Una línea con el precio, para los mensajes de WhatsApp.
function resumenPrecio(paquete) {
  if (sitioNuevo() && paquete !== 'Basica' && V2[paquete] != null) return `${pesos(V2[paquete])}${MENSUALES_V2.includes(paquete) ? ' al mes' : ''}`;
  if (sitioNuevo() && paquete === 'Basica') return `${pesos(precioPaqueteV2('Basica'))}${fundadorVigente() ? ', precio de fundador' : ''}`;
  if (paquete === 'Basica') return fundadorVigente() ? `${pesos(conIva(PRECIOS.Basica.fundador))} (precio de fundador)` : pesos(conIva(PRECIOS.Basica.pagina));
  if (paquete === 'Completa') return `de ${pesos(conIva(PRECIOS.Completa.pagina))} a ${pesos(conIva(PRECIOS.Completa.hasta))}`;
  if (paquete === 'Poliza' || paquete === 'Presencia') return `${pesos(conIva(paquete === 'Presencia' ? PRESENCIA : POLIZA))} al mes`;
  return 'cotización personalizada';
}

// El mensaje dice con qué precio se quedó el cliente: con factura (IVA incluido) o sin factura.
const textoFactura = () => (conFactura ? 'Precio con factura (IVA incluido).' : 'Precio sin factura.');

function mensajePaquete(paquete) {
  if (paquete === 'Medida') return 'Hola, quiero cotizar una tienda en línea o una app a la medida.';
  if (sitioNuevo()) return `Hola, me interesa ${MENSUALES_V2.includes(paquete) ? 'el' : 'la'} ${NOMBRES_V2[paquete]}: ${resumenPrecio(paquete)}.`;
  const que = `la ${NOMBRES[paquete]}`;
  return `Hola, me interesa ${que}: ${resumenPrecio(paquete)}. ${textoFactura()}`;
}

// ---- Tarjetas de precios ----
function pintarPrecios() {
  const wa = typeof CONTACTO !== 'undefined' ? CONTACTO.whatsapp : '';
  document.querySelectorAll('[data-paquete]').forEach((card) => {
    const paquete = card.dataset.paquete;
    const caja = card.querySelector('.price-box');
    if (!caja || !NOMBRES[paquete]) return;
    caja.replaceChildren(...(caja.classList.contains('caja-total') && paquete !== 'Medida' ? bloqueTotal(paquete, true) : bloquePrecio(paquete)));
    // el botón manda por WhatsApp lo mismo que el cliente está viendo
    const btn = card.querySelector('[data-wa]');
    const nicho = document.body.dataset.nicho;   // páginas por giro: la póliza y los paquetes dicen para quién son
    const texto = mensajePaquete(paquete) + (nicho ? ` Es para ${nicho}.` : '');
    if (btn) btn.href = `https://wa.me/${wa}?text=${encodeURIComponent(texto)}`;
  });
  // el sello de oferta vive solo mientras haya lugares de fundador
  document.querySelectorAll('.sello').forEach((s) => {
    if (!fundadorVigente()) { s.remove(); return; }
    s.querySelectorAll('[data-sello-monto]').forEach((t) => { t.textContent = `-${pesos(ahorroFundador())}`; });
  });
  document.querySelectorAll('[data-fundador]').forEach((n) => { n.hidden = !fundadorVigente(); });
  document.querySelectorAll('[data-mantenimiento]').forEach((n) => { n.textContent = textoMantenimiento(n.dataset.mantenimiento); });
  document.querySelectorAll('[data-primer-ano]').forEach((n) => { n.textContent = textoPrimerAno(n.dataset.primerAno); });
  document.querySelectorAll('[data-quedan]').forEach((n) => { n.textContent = textoQuedan(); n.hidden = !textoQuedan(); });
  document.querySelectorAll('[data-precio-basica]').forEach((n) => { n.textContent = pesos(conIva(precioBasica())); });
  document.querySelectorAll('[data-precio-lista]').forEach((n) => { n.textContent = pesos(conIva(PRECIOS.Basica.pagina)); });
  document.querySelectorAll('[data-precio-presencia]').forEach((n) => { n.textContent = pesos(conIva(PRESENCIA)); });
  document.querySelectorAll('[data-precio-poliza]').forEach((n) => { n.textContent = pesos(conIva(POLIZA)); });
  document.querySelectorAll('[data-precio-completa]').forEach((n) => { n.textContent = `${pesos(conIva(PRECIOS.Completa.pagina))} a ${pesos(conIva(PRECIOS.Completa.hasta))}`; });
  document.querySelectorAll('[data-iva-leyenda]').forEach((n) => {
    n.textContent = conFactura ? 'Los precios de abajo ya incluyen el 16% de IVA.' : 'Si necesitas factura, se suma el 16% de IVA.';
  });
  document.querySelectorAll('[data-total-ano]').forEach((n) => { n.textContent = totalPrimerAno(n.dataset.totalAno); });
  // Sitio nuevo: precio suelto, meses cobrados del primer año y pago anual de cada mantenimiento.
  document.querySelectorAll('[data-precio-v2]').forEach((n) => { n.textContent = pesos(conIva(precioPaqueteV2(n.dataset.precioV2))); });
  document.querySelectorAll('[data-meses-ano]').forEach((n) => {
    const p = n.dataset.mesesAno, m = mesesCobradosV2(p);
    n.textContent = m === 12 ? '12 meses' : `${m} meses (el primero va incluido)`;
  });
  document.querySelectorAll('[data-anual]').forEach((n) => { n.textContent = pesos(conIva(V2[n.dataset.anual] * V2.mesesAnual)); });
  document.querySelectorAll('[data-meses-anual]').forEach((n) => { n.textContent = V2.mesesAnual; });
  document.querySelectorAll('[data-pie-iva]').forEach((n) => { n.textContent = conFactura ? 'IVA incluido' : '+16% IVA si necesitas factura'; });
  pintarResultado();
}

// ---- Registro de prospectos (opcional). Vacía = no se guarda ni se envía nada. ----
const REGISTRO_URL = '';

// Envía el diagnóstico a tu hoja de Google sin frenar al visitante: si falla, no pasa nada.
function registrarProspecto(datos) {
  if (!REGISTRO_URL) return;
  try {
    fetch(REGISTRO_URL, {
      method: 'POST',
      mode: 'no-cors',               // Apps Script no responde con CORS; no necesitamos leer la respuesta
      keepalive: true,               // termina de enviarse aunque se abra WhatsApp
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...datos, fecha: new Date().toISOString(), pagina: location.pathname }),
    }).catch(() => {});
  } catch { /* sin conexión o navegador viejo: se ignora */ }
}

// ---- Calculadora "¿Cuánto te cuesta no aparecer?" ----
// Solo usa los números que escribe el visitante; no se guarda ni se envía nada.
function prepararCalculadora() {
  const f = document.getElementById('calc-perdida');
  if (!f) return;
  const total = f.querySelector('[data-perdida]');
  const recupera = f.querySelector('[data-recupera]');
  const num = (name) => Math.max(0, Math.round(Number(f.elements[name].value) || 0));
  const pintar = () => {
    const ticket = num('ticket');
    const clientes = num('clientes');
    total.textContent = pesos(ticket * clientes * 12);
    const unico = conIva(precioBasica());
    if (!ticket) {
      recupera.textContent = 'Escribe cuánto te deja un cliente para ver en cuánto tiempo se paga tu página.';
      return;
    }
    const n = Math.ceil(unico / ticket);
    recupera.textContent = `La página básica cuesta ${pesos(unico)}${fundadorVigente() ? ' (precio de fundador)' : ''}: con ${n} ${n === 1 ? 'cliente nuevo' : 'clientes nuevos'} en todo el año, ya se pagó.`;
  };
  f.addEventListener('input', pintar);
  f.addEventListener('submit', (e) => e.preventDefault());
  pintar();
}
prepararCalculadora();


// ---- Interruptor «Ver precios con factura (IVA incluido)» ----
function prepararIVA() {
  const t = document.getElementById('iva-toggle');
  if (!t) return;
  t.addEventListener('change', () => { conFactura = t.checked; pintarPrecios(); prepararCalcPacientes.pintar?.(); document.getElementById('calc-perdida')?.dispatchEvent(new Event('input')); });
}

// ---- Formulario de factura (modal): arma un mensaje de WhatsApp. La página no guarda nada. ----
const REGIMENES = { 601: 'General de Ley Personas Morales', 603: 'Personas Morales con Fines no Lucrativos', 605: 'Sueldos y Salarios', 606: 'Arrendamiento', 612: 'Personas Físicas con Actividades Empresariales y Profesionales', 621: 'Incorporación Fiscal', 626: 'RESICO' };
const USOS_CFDI = { G03: 'Gastos en general', I04: 'Equipo de cómputo y accesorios', S01: 'Sin efectos fiscales' };
function prepararFactura() {
  const dlg = document.getElementById('factura');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const f = dlg.querySelector('form');
  const aviso = dlg.querySelector('[data-factura-error]');
  document.querySelectorAll('[data-abrir-factura]').forEach((b) => b.addEventListener('click', () => { aviso.textContent = ''; dlg.showModal(); }));
  dlg.querySelectorAll('[data-cerrar-factura]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });   // clic fuera de la tarjeta
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => f.elements[n].value.trim();
    const rfc = v('rfc').toUpperCase().replace(/\s+/g, '');
    const cp = v('cp');
    const mal = [];
    if (!/^[A-ZÑ&0-9]{12,13}$/.test(rfc)) mal.push(['rfc', 'El RFC lleva 12 o 13 caracteres, sin espacios.']);
    if (!/^\d{5}$/.test(cp)) mal.push(['cp', 'El código postal lleva 5 números.']);
    f.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
    if (mal.length) {
      mal.forEach(([n]) => f.elements[n].setAttribute('aria-invalid', 'true'));
      aviso.textContent = mal.map((m) => m[1]).join(' ');
      f.elements[mal[0][0]].focus();
      return;
    }
    aviso.textContent = '';
    const texto = [
      'Hola, necesito factura. Estos son mis datos:',
      `• RFC: ${rfc}`,
      `• Razón social: ${v('razon')}`,
      `• Régimen fiscal: ${v('regimen')} ${REGIMENES[v('regimen')] || ''}`.trim(),
      `• Código postal: ${cp}`,
      `• Uso de CFDI: ${v('uso')} ${USOS_CFDI[v('uso')] || ''}`.trim(),
      `• Correo: ${v('correo')}`,
      'Te mando mi Constancia de Situación Fiscal en PDF por aquí.',
    ].join('\n');
    const wa = typeof CONTACTO !== 'undefined' ? CONTACTO.whatsapp : '523329192239';
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    dlg.close();
    f.reset();
  });
}

// Gimnasio: 21 mensualidades son 2 socios si se quedan los 12 meses.
function sociosDe(unidad, mensualidades) {
  if (unidad !== 'mensualidad') return '';
  const n = Math.ceil(mensualidades / 12);
  return ` (${n.toLocaleString('es-MX')} ${n === 1 ? 'socio' : 'socios'}, si se ${n === 1 ? 'queda' : 'quedan'} los 12 meses)`;
}

// ---- Calculadora de las páginas de giro: ¿cuántas ventas pagan tu página? ----
function prepararCalcPacientes() {
  const f = document.getElementById('calc-pacientes');
  if (!f) return;
  const out = f.querySelector('[data-pacientes]');
  const pintar = () => {
    const consulta = Math.max(0, Number(f.elements.consulta.value) || 0);
    const precio = conIva(precioBasica());
    if (f.dataset.unidad) {
      if (!Number.isFinite(consulta) || consulta < 0.01) {
        out.textContent = sitioNuevo() ? `Escribe tu ganancia promedio y te decimos cuántas ${f.dataset.unidades} pagan tu página.` : 'Escribe tu ganancia promedio para estimar cuántas transacciones necesitas.';
        return;
      }
      // Sitio nuevo: arranca con la básica y su mantenimiento; se puede cambiar a la completa.
      if (sitioNuevo()) {
        const p = f.elements.plan && f.elements.plan.value === 'Completa' ? 'Completa' : 'Basica';
        const anual = totalAnoV2(p);
        const m = Math.ceil(anual / consulta);
        out.textContent = `Con una ganancia de ${pesos(consulta)} por ${f.dataset.unidad}, necesitas ${m.toLocaleString('es-MX')} ${m === 1 ? f.dataset.unidad : f.dataset.unidades} en todo el año${sociosDe(f.dataset.unidad, m)} para cubrir ${pesos(anual)}: la ${NOMBRES_V2[p]} más ${mesesCobradosV2(p)} meses de ${NOMBRES_V2[SUGERIDA[p]]}${MES_INCLUIDO[SUGERIDA[p]] ? ' (el primero va incluido)' : ''}.`;
        return;
      }
      if ('conPoliza' in f.dataset) {
        const anual = conIva(precioBasica() + PRESENCIA * 11);
        const m = Math.ceil(anual / consulta);
        out.textContent = `Con una ganancia de ${pesos(consulta)} por ${f.dataset.unidad}, necesitas aproximadamente ${m.toLocaleString('es-MX')} ${m === 1 ? f.dataset.unidad : f.dataset.unidades} en todo el año para cubrir ${pesos(anual)}: la página básica más 11 meses de Presencia Digital (el primero va incluido).`;
        return;
      }
      const n = Math.ceil(precio / consulta);
      const unidad = n === 1 ? f.dataset.unidad : f.dataset.unidades;
      out.textContent = `Con una ganancia de ${pesos(consulta)} por ${f.dataset.unidad}, necesitas aproximadamente ${n.toLocaleString('es-MX')} ${unidad} para cubrir ${pesos(precio)} del desarrollo básico. No incluye la póliza.`;
      return;
    }
    if (!consulta) { out.textContent = 'Escribe cuánto cobras por una consulta y te decimos cuántos pacientes nuevos pagan tu página.'; return; }
    const n = Math.ceil(precio / consulta);
    out.textContent = `Tu página cuesta ${pesos(precio)}. Con ${n} ${n === 1 ? 'paciente nuevo' : 'pacientes nuevos'} que paguen ${pesos(consulta)} de consulta, ya se pagó.`;
  };
  f.addEventListener('input', pintar);
  f.addEventListener('submit', (e) => e.preventDefault());
  prepararCalcPacientes.pintar = pintar;
  pintar();
}

// ---- Diagnóstico ----
// Paletas de la demo.
const TEMAS = { sobrio: 'Sobrio', calido: 'Cálido', fresco: 'Fresco', moderno: 'Moderno' };
// Demos que ya distinguen entre la básica y la completa con ?paquete=.
const CON_PAQUETE = new Set(['consultorio-dental', 'inmobiliaria', 'despacho-contable', 'constructora', 'academia', 'veterinaria', 'taller-mecanico', 'gimnasio', 'nutriologo', 'psicologo', 'salon-eventos']);
const GIROS = {
  'consultorio-dental': ['Consultorio dental', 'Completa', 'Calculadora de meses sin intereses por tratamiento'],
  inmobiliaria: ['Inmobiliaria', 'Completa', 'Filtro de venta o renta, calculadora de crédito y captación de vendedores'],
  'despacho-contable': ['Despacho contable o legal', 'Completa', 'Diagnóstico que recomienda un plan y muestra las fechas del SAT'],
  constructora: ['Construcción y remodelación', 'Completa', 'Calculadora de obra con rango de precio'],
  academia: ['Escuela o academia', 'Completa', 'Buscador de grupos con lugares disponibles'],
  veterinaria: ['Veterinaria', 'Completa', 'Bloque de urgencias y calendario de vacunas'],
  'taller-mecanico': ['Taller mecánico', 'Basica', 'Cotizador por servicio y tipo de auto'],
  gimnasio: ['Gimnasio', 'Basica', 'Horario de clases con clase de prueba gratis'],
  nutriologo: ['Nutriólogo', 'Completa', 'Elección de servicio y modalidad que abre WhatsApp con la cita armada'],
  psicologo: ['Psicólogo', 'Completa', 'Elección de tipo de sesión, modalidad y horario que abre WhatsApp'],
  "estetica": ["Estética integral", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "barberia": ["Barbería", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "unas": ["Estudio de uñas", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "pestanas": ["Pestañas y cejas", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "cabello": ["Cortes y peinados", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "coloracion": ["Tintes y coloración", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "extensiones-cabello": ["Extensiones de cabello", "Basica", "Catálogo de servicios y agenda por especialidad"],
  "maquillaje": ["Maquillaje y peinado", "Basica", "Catálogo de servicios y agenda por especialidad"],
  restaurante: ['Restaurante o fonda', 'Basica', 'Carta con pedido en línea y total con envío'],
  'salon-eventos': ['Salón de eventos', 'Completa', 'Cotizador por tipo de evento, invitados y paquete'],
  // "Otro negocio": el visitante escribe su giro y llega en el mensaje de WhatsApp.
  otro: ['Otro negocio', 'Completa', 'La herramienta que mejor le quede a tu giro', 'plantillas/'],
};

function recomendar(giro, objetivo) {
  // Sitio nuevo: la herramienta del giro siempre va en la completa; agenda o reservas en línea, en la Pro.
  if (sitioNuevo()) {
    if (objetivo === 'vender') return 'Medida';
    if (objetivo === 'catalogo') return 'Pro';
    if (objetivo === 'herramienta') return 'Completa';
    return 'Basica';
  }
  if (objetivo === 'vender') return 'Medida';
  if (objetivo === 'catalogo') return 'Completa';
  if (objetivo === 'herramienta') return GIROS[giro][1];
  return 'Basica';
}

const diag = document.getElementById('diag');
const ESPECIALIDADES = new Set(["estetica", "unas", "pestanas", "cabello", "coloracion", "extensiones-cabello", "maquillaje"]);
let paso = 1;
let resultado = null;

function valor(name) {
  const f = diag.elements[name];
  return f ? (f.value || '').trim() : '';
}

function actualizarEspecialidades() {
  const f = diag.querySelector('#diag-especialidades');
  const belleza = valor('giro') === 'estetica';
  f.hidden = !belleza; f.disabled = !belleza;
  if (!belleza) f.querySelectorAll('input').forEach(i => {i.checked = false;});
}
function actualizarOtro() {
  const f = diag.querySelector('#diag-otro');
  if (!f) return;
  const otro = valor('giro') === 'otro';
  f.hidden = !otro; f.disabled = !otro;
}
function giroElegido() { return valor('giro') === 'estetica' ? valor('especialidad') : valor('giro'); }

function mostrarPaso(n, enfocar = true) {
  actualizarEspecialidades();
  actualizarOtro();
  paso = n;
  const pasos = diag.querySelectorAll('.diag-step');
  pasos.forEach((f) => { f.hidden = Number(f.dataset.step) !== n; });
  diag.querySelector('.diag-progress i').style.width = `${(n / pasos.length) * 100}%`;
  diag.querySelector('.diag-count').textContent = `Paso ${n} de ${pasos.length}`;
  diag.querySelector('[data-diag="atras"]').hidden = n === 1;
  diag.querySelector('[data-diag="siguiente"]').textContent = n === pasos.length ? 'Ver mi recomendación' : 'Siguiente';
  diag.querySelector('.diag-error').textContent = '';
  if (enfocar) diag.querySelector(`.diag-step[data-step="${n}"] input`)?.focus({ preventScroll: true });
}

const ERRORES = {
  1: 'Elige el tipo de negocio que más se parezca al tuyo.',
  2: 'Elige lo que más necesitas que haga tu página.',
  3: 'Escribe el nombre de tu negocio para armar tu demo.',
};
const CAMPO = { 1: 'giro', 2: 'objetivo', 3: 'negocio' };

function pintarResultado() {
  if (!resultado || !diag) return;
  const { giro, objetivo, negocio, tema } = resultado;
  const paquete = recomendar(giro, objetivo);
  const [nombreBase, , herramienta] = GIROS[giro];
  const nombreGiro = giro === 'otro' && resultado.otroGiro ? resultado.otroGiro : nombreBase;
  // Giros sin demo todavía (4.º dato de GIROS): el botón lleva a su página de venta.
  const sinDemo = GIROS[giro][3];
  const demo = sinDemo || `plantillas/${giro}?negocio=${encodeURIComponent(negocio)}${TEMAS[tema] ? `&tema=${tema}` : ''}${sitioNuevo() && CON_PAQUETE.has(giro) ? `&paquete=${{ Basica: 'basica', Pro: 'pro' }[paquete] || 'completa'}` : ''}`;
  const resumen = [
    'Hola, hice el diagnóstico en su página:',
    `• Negocio: ${negocio} (${nombreGiro})`,
    `• Paquete recomendado: ${nombreDe(paquete)} (${resumenPrecio(paquete)})`,
    ...(TEMAS[tema] ? [`• Colores que me gustaron: ${TEMAS[tema]}`] : []),
    'Me gustaría platicarlo.',
  ].join('\n');
  const wa = typeof CONTACTO !== 'undefined' ? CONTACTO.whatsapp : '';
  const extra = sitioNuevo()
    ? (paquete === 'Completa' ? ' Además, varias secciones y la herramienta de tu giro.' : paquete === 'Pro' ? ' Además, varias secciones, la herramienta de tu giro y agenda o reservas en línea.' : '')
    : (paquete === 'Completa' ? ' Además, varias secciones, más contenido y funciones como agenda o reservas en línea.' : '');
  // En la básica no va la herramienta del giro: solo lo esencial.
  const trae = sitioNuevo() && paquete === 'Basica' ? 'servicios con precio' : herramienta.charAt(0).toLowerCase() + herramienta.slice(1);

  const datos = { negocio, giro: nombreGiro, objetivo, paquete: nombreDe(paquete), tema: TEMAS[tema] || 'original' };
  const caja = diag.querySelector('.diag-result');
  caja.replaceChildren(...[
    el('p', { class: 'diag-kicker' }, `Para ${negocio}`),
    el('h4', {}, paquete === 'Medida' ? 'Te conviene una cotización a la medida' : `Te conviene la ${sitioNuevo() ? TITULOS_V2[paquete] : NOMBRES[paquete]}`),
    el('p', {}, paquete === 'Medida'
      ? 'Una tienda con carrito y pagos en línea, o una app, se cotiza según lo que necesites. Te respondemos con un precio cerrado antes de empezar.'
      : `Tu página trae ${trae}, botón de WhatsApp, mapa y horarios.${extra}`),
    ...(SUGERIDA[paquete] ? bloqueTotal(paquete, false) : bloquePrecio(paquete)),
    SUGERIDA[paquete] ? el('p', { class: 'primer-ano-linea' }, el('b', {}, 'Primer año, sin factura: '), textoPrimerAno(paquete)) : null,
    paquete === 'Pro' ? el('p', { class: 'precio-chico' }, 'La Pro todavía no tiene demo en línea: abrimos la de la completa y te explicamos la agenda en una llamada de 20 minutos.') : null,
    el('div', { class: 'diag-actions' },
      el('a', { class: 'btn', href: demo, onclick: () => registrarProspecto({ ...datos, accion: 'demo' }) }, giro === 'otro' ? 'Ver todos los giros' : sinDemo ? `Ver la página para ${nombreGiro.toLowerCase()}s` : paquete === 'Pro' ? 'Ver la demo de la completa' : 'Ver mi demo'),
      el('a', { class: 'btn btn-ghost', href: `https://wa.me/${wa}?text=${encodeURIComponent(resumen)}`, target: '_blank', rel: 'noopener', onclick: () => registrarProspecto({ ...datos, accion: 'whatsapp' }) }, 'Enviarles esto por WhatsApp'),
      el('button', { type: 'button', class: 'diag-again', onclick: reiniciar }, 'Hacer el diagnóstico otra vez'),
    ),
  ].filter(Boolean));
}

function reiniciar() {
  resultado = null;
  diag.reset();
  diag.classList.remove('done');
  diag.querySelector('.diag-result').hidden = true;
  diag.querySelector('.diag-nav').hidden = false;
  mostrarPaso(1);
}

if (diag) {
  diag.classList.add('js');
  mostrarPaso(1, false);

  diag.addEventListener('change', (e) => {
    if (e.target.name === 'giro') { actualizarEspecialidades(); actualizarOtro(); }
    diag.querySelector('.diag-error').textContent = '';
  });

  diag.querySelector('[data-diag="atras"]').addEventListener('click', () => mostrarPaso(Math.max(1, paso - 1)));

  diag.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valor(CAMPO[paso])) {
      diag.querySelector('.diag-error').textContent = ERRORES[paso];
      diag.querySelector(`.diag-step[data-step="${paso}"] input`)?.focus();
      return;
    }
    if (paso === 1 && valor('giro') === 'otro' && !valor('otro_giro')) {
      diag.querySelector('.diag-error').textContent = 'Escribe qué tipo de negocio tienes.';
      diag.querySelector('#diag-otro input')?.focus(); return;
    }
    if (paso === 1 && (!GIROS[giroElegido()] || (valor('giro') === 'estetica' && !ESPECIALIDADES.has(valor('especialidad'))))) {
      diag.querySelector('.diag-error').textContent = 'Selecciona una especialidad de estética.';
      diag.querySelector('#diag-especialidades input')?.focus(); return;
    }
    if (paso < 3) { mostrarPaso(paso + 1); return; }
    resultado = {
      giro: giroElegido(), objetivo: valor('objetivo'),
      negocio: valor('negocio').replace(/\s+/g, ' ').slice(0, 50),
      otroGiro: valor('giro') === 'otro' ? valor('otro_giro').replace(/\s+/g, ' ').slice(0, 40) : '',
      tema: valor('tema'),
    };
    diag.querySelectorAll('.diag-step').forEach((f) => { f.hidden = true; });
    diag.querySelector('.diag-nav').hidden = true;
    diag.querySelector('.diag-count').textContent = 'Listo';
    diag.querySelector('.diag-error').textContent = '';
    diag.classList.add('done');
    const caja = diag.querySelector('.diag-result');
    caja.hidden = false;
    pintarResultado();
    registrarProspecto({ ...resultado, tema: TEMAS[resultado.tema] || 'original', accion: 'diagnostico' });
    document.dispatchEvent(new CustomEvent('andamio:diagnostico', { detail: { giro: resultado.giro, paquete: recomendar(resultado.giro, resultado.objetivo) } }));   // analitica.js
    caja.focus({ preventScroll: true });
    caja.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}

pintarPrecios();
prepararIVA();
prepararFactura();
prepararCalcPacientes();

// ===== Animaciones: contadores, aparición escalonada y mapa =====
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mapa = document.querySelector('.mx-map');
  if (quieto || !('IntersectionObserver' in window)) { mapa?.classList.add('in'); return; }
  document.documentElement.classList.add('js-anim');
  // el sello de oferta da un pequeño giro al aparecer
  const sello = document.querySelector('.sello');
  if (sello) new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); o.disconnect(); } }), { threshold: 0.6 }).observe(sello);

  const abajo = (e) => e.getBoundingClientRect().top > innerHeight;
  const contar = (el) => {
    const fin = Number(el.dataset.count), suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1100;
    const paso = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  const io = new IntersectionObserver((entradas) => {
    entradas.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      if (target.dataset.count) { contar(target); return; }
      target.classList.add('in');
      // al terminar, quita las clases para no pisar el efecto 3D de las tarjetas de precio
      if (target.classList.contains('reveal')) {
        const i = Number(target.style.getPropertyValue('--i')) || 0;
        setTimeout(() => target.classList.remove('reveal', 'in'), 750 + i * 70);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  ['.tpl-list > li', '.plans > .plan', '.steps > li', '.promises > li', '.stats > li'].forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!abajo(el)) return;
      el.classList.add('reveal');
      el.style.setProperty('--i', i % 6);
      io.observe(el);
    });
  });
  document.querySelectorAll('[data-count]').forEach((el) => {
    if (!abajo(el)) return;
    el.textContent = '0' + (el.dataset.suffix || '');
    io.observe(el);
  });
  if (mapa) io.observe(mapa);

  // El andamio del contacto se arma al llegar
  document.querySelectorAll('.andamio-tubos path').forEach((p, k) => p.style.setProperty('--k', k));
  document.querySelectorAll('.contact').forEach((el) => {
    if (!abajo(el)) return;
    el.classList.add('armar');
    io.observe(el);
  });
})();

// Temporada: [data-hasta] se oculta desde esa fecha y [data-desde] aparece desde esa fecha (hora de CDMX).
(function () {
  var hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  // Título de temporada: un solo H1 que cambia a data-despues en la fecha data-cambia
  document.querySelectorAll('[data-cambia]').forEach(function (el) { if (hoy >= el.dataset.cambia) el.textContent = el.dataset.despues; });
  document.querySelectorAll('[data-hasta]').forEach(function (el) { if (hoy >= el.dataset.hasta) el.hidden = true; });
  document.querySelectorAll('[data-desde]').forEach(function (el) { if (hoy >= el.dataset.desde) el.hidden = false; });
})();

// Fecha de entrega: N días hábiles desde mañana, sin fines de semana ni días de descanso obligatorio.
(function () {
  var FESTIVOS = ['2026-12-25', '2027-01-01', '2027-02-01', '2027-03-15', '2027-05-01', '2027-09-16', '2027-11-15', '2027-12-25'];
  var iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' });
  var bonita = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  document.querySelectorAll('[data-entrega]').forEach(function (el) {
    var n = parseInt(el.dataset.entrega, 10) || 7;
    var d = new Date(iso.format(new Date()) + 'T12:00:00Z');
    while (n > 0) {
      d.setUTCDate(d.getUTCDate() + 1);
      var dia = d.getUTCDay(), clave = d.toISOString().slice(0, 10);
      if (dia !== 0 && dia !== 6 && FESTIVOS.indexOf(clave) < 0) n--;
    }
    el.textContent = 'el ' + bonita.format(d);
  });
})();
