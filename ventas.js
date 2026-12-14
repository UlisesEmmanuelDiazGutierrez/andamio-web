// ===== Precios y diagnóstico =====
// Va aparte de main.js para que, si algo de la escena 3D falla, el diagnóstico y los precios sigan funcionando.

// Precios finales en pesos (no se suma IVA: aún no se emiten facturas).
// La página se paga de contado o a 12 meses; el primer año incluye dominio, hosting y SSL.
// El mantenimiento es opcional. Cámbialos aquí y se actualizan las tarjetas y el diagnóstico;
// las cifras escritas a mano en index.html (#mantenimiento, héroe, fundador, extras) se cambian aparte.
const PRECIOS = {
  Presencia: { pagina: 5900, entrada: 1500, mes: 370 },   // 1,500 + 12 × 370 = 5,940
  Negocio: { pagina: 14900, entrada: 3500, mes: 960 },    // 3,500 + 12 × 960 = 15,020
  Tienda: { pagina: 29900 },                              // solo de contado: 50% y 50%
};
const PLAZO = 12;
const MANTENIMIENTO = { Básico: 290, Completo: 790 };     // opcional, al mes
const HORA_CAMBIOS = 450;        // cambios fuera del mantenimiento Completo

const estado = { pago: 'mensual' };

const fmt = (v) => '$' + v.toLocaleString('es-MX', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pesos = (n) => fmt(n);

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

// Desglose de un paquete según cómo se paga la página
function desglose(paquete, pago) {
  const p = PRECIOS[paquete];
  const despues = ['Desde el mes 13', `Mantenimiento opcional, desde ${pesos(MANTENIMIENTO.Básico)} al mes`];
  if (pago === 'mensual' && p.mes) {
    const total = p.entrada + p.mes * PLAZO;
    return {
      pago: 'mensual',
      grande: pesos(p.mes), unidad: `al mes, ${PLAZO} meses`,
      dia: `Menos de ${pesos(Math.ceil(p.mes / 30.4))} al día`,
      otra: `o ${pesos(p.pagina)} de contado`,
      filas: [
        ['Hoy pagas', `${pesos(p.entrada)} de entrada`],
        [`${PLAZO} pagos`, `${pesos(p.mes)} al mes, desde que se publica`],
        ['Total', `${pesos(total)} (${pesos(total - p.pagina)} más que de contado)`],
        ['Primer año', 'Dominio, hosting y SSL incluidos'],
        despues,
      ],
      wa: `${paquete} a ${PLAZO} meses: ${pesos(p.entrada)} de entrada y ${PLAZO} pagos de ${pesos(p.mes)}`,
    };
  }
  const mitad = p.pagina / 2;
  return {
    pago: 'unico',
    grande: pesos(p.pagina), unidad: 'de contado',
    otra: p.mes ? `o ${pesos(p.entrada)} de entrada y ${PLAZO} pagos de ${pesos(p.mes)}` : null,
    soloUnico: pago === 'mensual' && !p.mes,
    filas: [
      ['Hoy pagas', `${pesos(mitad)} (50%)`],
      ['Al publicar', `${pesos(mitad)} (50%)`],
      ['Primer año', 'Dominio, hosting y SSL incluidos'],
      despues,
    ],
    wa: `${paquete} de contado: ${pesos(p.pagina)}`,
  };
}

// Bloque de precio que comparten las tarjetas y el resultado del diagnóstico
function bloquePrecio(d) {
  return [
    d.soloUnico ? el('p', { class: 'price-flag' }, 'Solo de contado') : null,
    el('p', { class: 'price' }, d.grande, ' ', el('span', { class: 'unit' }, d.unidad)),
    d.dia ? el('p', { class: 'price-day' }, d.dia) : null,
    el('dl', { class: 'pay-rows' }, d.filas.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
    d.otra ? el('p', { class: 'price-other' }, d.otra) : null,
  ].filter(Boolean);
}

// ---- Tarjetas de precios ----
function pintarPrecios() {
  const wa = typeof CONTACTO !== 'undefined' ? CONTACTO.whatsapp : '';
  document.querySelectorAll('[data-paquete]').forEach((card) => {
    const caja = card.querySelector('.price-box');
    if (!caja) return;
    const d = desglose(card.dataset.paquete, estado.pago);
    caja.replaceChildren(...bloquePrecio(d));
    // el botón manda por WhatsApp exactamente lo que el cliente está viendo
    const btn = card.querySelector('[data-wa]');
    if (btn) btn.href = `https://wa.me/${wa}?text=${encodeURIComponent(`Hola, me interesa el paquete ${d.wa}.`)}`;
  });
  const nota = document.querySelector('.pay-note');
  if (nota) {
    nota.textContent = estado.pago === 'mensual'
      ? `Pagas la entrada para empezar y el primero de ${PLAZO} pagos cuando tu página se publica.`
      : 'Pagas la mitad para empezar y la otra mitad cuando apruebas la versión final, antes de publicar.';
  }
  pintarResultado();
}

function prepararSwitches() {
  const box = document.querySelector('.pay-switches');
  if (!box) return;
  box.hidden = false;
  box.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('change', () => {
      if (inp.name === 'ver-pago') estado.pago = inp.value;
      pintarPrecios();
    });
  });
}

// ---- Registro de prospectos (opcional) ----
// Pega aquí la URL de tu Google Apps Script (instrucciones en docs/registro-prospectos.gs).
// Vacía = no se registra nada y todo sigue funcionando igual.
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
    const unico = PRECIOS.Presencia.pagina;
    if (!ticket) {
      recupera.textContent = 'Escribe cuánto te deja un cliente para ver en cuánto tiempo se paga tu página.';
      return;
    }
    const n = Math.ceil(unico / ticket);
    recupera.textContent = `Presencia cuesta ${pesos(unico)} de contado, con el primer año de dominio y hosting: con ${n} ${n === 1 ? 'cliente nuevo' : 'clientes nuevos'} en todo el año, ya se pagó.`;
  };
  f.addEventListener('input', pintar);
  f.addEventListener('submit', (e) => e.preventDefault());
  pintar();
}
prepararCalculadora();

// ---- Diagnóstico ----
// Paletas de la demo: mismos nombres que TEMAS en herramientas/generar_plantillas.py.
const TEMAS = { sobrio: 'Sobrio', calido: 'Cálido', fresco: 'Fresco', moderno: 'Moderno' };
// Mismo orden que las tarjetas de #plantillas: primero los giros con mayor disposición de pago (docs/AUDITORIA_ESTRATEGICA.md).
const GIROS = {
  'consultorio-dental': ['Consultorio dental', 'Negocio', 'Calculadora de meses sin intereses por tratamiento'],
  inmobiliaria: ['Inmobiliaria', 'Negocio', 'Filtro de venta o renta, calculadora de crédito y captación de vendedores'],
  'despacho-contable': ['Despacho contable o legal', 'Negocio', 'Diagnóstico que recomienda un plan y muestra las fechas del SAT'],
  constructora: ['Construcción y remodelación', 'Negocio', 'Calculadora de obra con rango de precio'],
  academia: ['Escuela o academia', 'Negocio', 'Buscador de grupos con lugares disponibles'],
  veterinaria: ['Veterinaria', 'Negocio', 'Bloque de urgencias y calendario de vacunas'],
  'taller-mecanico': ['Taller mecánico', 'Presencia', 'Cotizador por servicio y tipo de auto'],
  gimnasio: ['Gimnasio', 'Presencia', 'Horario de clases con clase de prueba gratis'],
  'estetica-barberia': ['Estética o barbería', 'Presencia', 'Reserva de servicio, persona, día y hora'],
  restaurante: ['Restaurante o fonda', 'Presencia', 'Carta con pedido en línea y total con envío'],
};

function recomendar(giro, objetivo) {
  if (objetivo === 'vender') return 'Tienda';
  if (objetivo === 'catalogo') return 'Negocio';
  if (objetivo === 'herramienta') return GIROS[giro][1];
  return 'Presencia';
}

const diag = document.getElementById('diag');
let paso = 1;
let resultado = null;

function valor(name) {
  const f = diag.elements[name];
  return f ? (f.value || '').trim() : '';
}

function mostrarPaso(n, enfocar = true) {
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
  3: 'Elige cómo prefieres pagar.',
  4: 'Escribe el nombre de tu negocio para armar tu demo.',
};
const CAMPO = { 1: 'giro', 2: 'objetivo', 3: 'pago', 4: 'negocio' };

function pintarResultado() {
  if (!resultado || !diag) return;
  const { giro, objetivo, pago, negocio, tema } = resultado;
  const paquete = recomendar(giro, objetivo);
  const pagoReal = pago === 'mensual' && !PRECIOS[paquete].mes ? 'unico' : pago;
  const d = desglose(paquete, pagoReal);
  const [nombreGiro, , herramienta] = GIROS[giro];
  const demo = `plantillas/${giro}.html?negocio=${encodeURIComponent(negocio)}${TEMAS[tema] ? `&tema=${tema}` : ''}`;
  const resumen = [
    'Hola, hice el diagnóstico en su página:',
    `• Negocio: ${negocio} (${nombreGiro})`,
    `• Paquete recomendado: ${paquete}, ${pagoReal === 'mensual' ? `a ${PLAZO} meses` : 'de contado'}`,
    ...(TEMAS[tema] ? [`• Colores que me gustaron: ${TEMAS[tema]}`] : []),
    ...d.filas.slice(0, 2).map(([k, v]) => `• ${k}: ${v}`),
    'Me gustaría platicarlo.',
  ].join('\n');
  const wa = typeof CONTACTO !== 'undefined' ? CONTACTO.whatsapp : '';
  const extra = paquete === 'Tienda'
    ? ' Además, cobras en línea con tarjeta y OXXO por Mercado Pago o Stripe.'
    : paquete === 'Negocio' ? ' Además, varias páginas, un catálogo que tú actualizas y SEO para salir en Google.' : '';

  const datos = { negocio, giro: nombreGiro, objetivo, pago: pagoReal, paquete, tema: TEMAS[tema] || 'original' };
  const caja = diag.querySelector('.diag-result');
  caja.replaceChildren(...[
    el('p', { class: 'diag-kicker' }, `Para ${negocio}`),
    el('h4', {}, `Te conviene el paquete ${paquete}`),
    el('p', {}, `Tu página trae ${herramienta.charAt(0).toLowerCase() + herramienta.slice(1)}, botón de WhatsApp, mapa y horarios.${extra}`),
    ...bloquePrecio(d).filter((n) => !n.classList.contains('price-other') && !n.classList.contains('price-flag')),
    pago === 'mensual' && pagoReal === 'unico' ? el('p', { class: 'price-other' }, 'Tienda solo se contrata de contado.') : null,
    el('div', { class: 'diag-actions' },
      el('a', { class: 'btn', href: demo, target: '_blank', rel: 'noopener', onclick: () => registrarProspecto({ ...datos, accion: 'demo' }) }, 'Ver mi demo'),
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

  // al elegir una opción en los pasos 1 a 3, avanza solo
  diag.addEventListener('change', (e) => {
    if (e.target.type !== 'radio' || paso >= 4) return;
    const desde = paso;
    setTimeout(() => { if (paso === desde) mostrarPaso(desde + 1); }, 180);
  });

  diag.querySelector('[data-diag="atras"]').addEventListener('click', () => mostrarPaso(Math.max(1, paso - 1)));

  diag.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valor(CAMPO[paso])) {
      diag.querySelector('.diag-error').textContent = ERRORES[paso];
      diag.querySelector(`.diag-step[data-step="${paso}"] input`)?.focus();
      return;
    }
    if (paso < 4) { mostrarPaso(paso + 1); return; }
    resultado = {
      giro: valor('giro'), objetivo: valor('objetivo'), pago: valor('pago'),
      negocio: valor('negocio').replace(/\s+/g, ' ').slice(0, 50),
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
    caja.focus({ preventScroll: true });
    caja.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}

prepararSwitches();
pintarPrecios();

// ===== Animaciones: contadores, aparición escalonada y mapa =====
(function () {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mapa = document.querySelector('.mx-map');
  if (quieto || !('IntersectionObserver' in window)) { mapa?.classList.add('in'); return; }
  document.documentElement.classList.add('js-anim');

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
