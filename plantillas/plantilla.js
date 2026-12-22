// Arma los enlaces de WhatsApp y teléfono a partir de los datos del <body>,
// las herramientas propias de cada giro (pedido, reserva, cotizador...) y las animaciones.
// Para un cliente real cambia data-whatsapp, data-telefono y data-horario en el <body> de su plantilla.
// Los datos de cada herramienta vienen en el <script type="application/json"> de su sección.
(function () {
  const b = document.body;
  const WA = b.dataset.whatsapp || '523329192239';
  const TEL = b.dataset.telefono || '';
  const TZ = b.dataset.tz || 'America/Mexico_City';
  let HORARIO = null;
  try { HORARIO = JSON.parse(b.dataset.horario || 'null'); } catch { HORARIO = null; }
  const MENSAJE = document.querySelector('.demo-bar-2') ? b.dataset.waFijo : '';   // las demos con barra nueva mandan siempre el mismo mensaje
  const MOVIMIENTO = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(MENSAJE || a.dataset.wa)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('[data-tel]').forEach((a) => { a.href = `tel:${TEL}`; });
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---------- utilidades ----------
  const money = (n) => '$' + Math.round(n).toLocaleString('es-MX');
  let uid = 0;

  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      e.append(k.nodeType ? k : String(k));
    }
    return e;
  }

  function abrirWA(lineas) {
    const texto = b.dataset.waFijo || (Array.isArray(lineas) ? lineas.filter(Boolean).join('\n') : lineas);   // data-wa-fijo: la demo manda siempre el mismo mensaje
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  }

  // Vuelve a disparar una animación CSS (resultado que cambia, cantidad que sube)
  function pulso(nodo, clase) {
    if (!MOVIMIENTO || !nodo) return;
    nodo.classList.remove(clase);
    void nodo.offsetWidth;
    nodo.classList.add(clase);
  }

  // Hora del negocio (no la del visitante): día 0-6 y hora en decimales
  function ahora() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { dia, h: (+p.hour % 24) + (+p.minute) / 60 };
  }
  // Fecha de hoy en la zona del negocio, a medianoche local
  function hoyNegocio() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return new Date(+p.year, +p.month - 1, +p.day);
  }
  const hhmm = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fechaLarga = (f) => f.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

  // Próxima apertura a partir de un día y hora: { dentro: días, abre: hora }
  function proximaApertura(dia, h) {
    for (let i = 0; i < 8; i++) {
      const d = (dia + i) % 7, r = HORARIO && HORARIO[d];
      if (r && (i > 0 || h < r[0])) return { dentro: i, dia: d, abre: r[0], cierra: r[1] };
    }
    return null;
  }

  // Grupo de opciones (radio) con aspecto de botones
  function chips(label, opciones, valor, onChange) {
    const name = 'op' + (++uid);
    const g = el('div', { class: 'chips', role: 'radiogroup', 'aria-label': label });
    opciones.forEach((t, i) => {
      const id = `${name}-${i}`;
      const inp = el('input', { type: 'radio', name, id, value: i, checked: i === valor });
      inp.addEventListener('change', () => onChange(i));
      g.append(inp, el('label', { for: id }, t));
    });
    return g;
  }
  // Varias opciones a la vez (checkbox) con el mismo aspecto
  function chipsMulti(label, opciones, elegidos, onChange) {
    const name = 'mo' + (++uid);
    const g = el('div', { class: 'chips', role: 'group', 'aria-label': label });
    opciones.forEach((t, i) => {
      const id = `${name}-${i}`;
      const inp = el('input', { type: 'checkbox', id, value: i, checked: elegidos.has(i) });
      inp.addEventListener('change', () => { inp.checked ? elegidos.add(i) : elegidos.delete(i); onChange(); });
      g.append(inp, el('label', { for: id }, t));
    });
    return g;
  }

  const field = (label, control) => el('label', { class: 'field' }, el('span', {}, label), control);
  const grupo = (titulo, ...kids) => el('fieldset', { class: 'paso' }, el('legend', {}, titulo), kids);
  const fila = (k, v, cls) => el('div', { class: 'tot-row' + (cls ? ' ' + cls : '') }, el('span', {}, k), el('strong', {}, v));
  const select = (opts, onChange) => el('select', { onchange: (e) => onChange(+e.target.value) }, opts.map((o, i) => el('option', { value: i }, o)));
  const errorBox = () => el('p', { class: 'tool-error', role: 'alert' });
  const boton = (texto, onclick) => el('button', { type: 'button', class: 'btn btn-block', onclick }, texto);

  // ---------- Abierto ahora ----------
  function pintarEstado() {
    const cajas = document.querySelectorAll('[data-estado]');
    if (!HORARIO || !cajas.length) return;
    const { dia, h } = ahora();
    const r = HORARIO[dia];
    let estado, texto, titulo, detalle;
    if (r && h >= r[0] && h < r[1]) {
      estado = r[1] - h <= 1 ? 'pronto' : 'abierto';
      texto = estado === 'pronto' ? `Cierra pronto · a las ${hhmm(r[1])}` : `Abierto ahora · cierra a las ${hhmm(r[1])}`;
      titulo = estado === 'pronto' ? 'Cierra pronto' : 'Abierto ahora';
      detalle = `Hasta las ${hhmm(r[1])}`;
    } else {
      const p = proximaApertura(dia, h);
      estado = 'cerrado';
      texto = !p ? 'Cerrado' : p.dentro === 0 ? `Cerrado · abre hoy a las ${hhmm(p.abre)}`
        : p.dentro === 1 ? `Cerrado · abre mañana a las ${hhmm(p.abre)}` : `Cerrado · abre el ${NOMBRE_DIA[p.dia]} a las ${hhmm(p.abre)}`;
      titulo = 'Cerrado';
      detalle = !p ? '' : p.dentro === 0 ? `Abre hoy ${hhmm(p.abre)}` : p.dentro === 1 ? `Abre mañana ${hhmm(p.abre)}` : `Abre el ${NOMBRE_DIA[p.dia]} ${hhmm(p.abre)}`;
    }
    cajas.forEach((c) => {
      c.dataset.estado = estado;
      if (c.closest('.top')) {
        const lines = document.createElement('span');
        lines.className = 'estado-lineas';
        const label = document.createElement('strong');
        label.textContent = titulo;
        lines.append(label);
        if (detalle) {
          const time = document.createElement('span');
          time.textContent = detalle;
          lines.append(time);
        }
        c.replaceChildren(lines);
      } else {
        c.textContent = texto;
      }
      c.title = texto;
      c.hidden = false;
    });
  }
  pintarEstado();
  setInterval(pintarEstado, 60000);

  // ---------- Fecha del SAT (día 17; si cae en fin de semana, pasa al lunes) ----------
  function proximoPagoSAT() {
    const hoy = hoyNegocio();
    for (let m = 0; m < 3; m++) {
      const f = new Date(hoy.getFullYear(), hoy.getMonth() + m, 17);
      while (f.getDay() === 0 || f.getDay() === 6) f.setDate(f.getDate() + 1);
      if (f >= hoy) return { fecha: f, dias: Math.round((f - hoy) / 864e5) };
    }
    return null;
  }
  const textoSAT = (s) => (s.dias === 0 ? 'es hoy' : s.dias === 1 ? 'es mañana' : `faltan ${s.dias} días`);
  document.querySelectorAll('[data-sat]').forEach((badge) => {
    const s = proximoPagoSAT();
    if (s) badge.append(el('span', { class: 'sat' }, `Próximo pago mensual al SAT: ${fechaLarga(s.fecha)} (${textoSAT(s)}).`));
  });

  // Portada del restaurante: el guisado de hoy según el día de la semana del negocio
  document.querySelectorAll('[data-deldia]').forEach((n) => {
    try { const lista = JSON.parse(n.dataset.deldia); if (lista[ahora().dia]) n.textContent = lista[ahora().dia]; } catch { /* se queda el texto de respaldo */ }
  });

  // ---------- herramientas ----------
  const TOOLS = {

    // Restaurante: menú con cantidades, guisado del día, total y pedido por WhatsApp
    pedido(ui, d) {
      const items = d.categorias.flatMap((c) => c.items);
      items.forEach((it) => { it.q = 0; });
      let modo = 0, pago = 0;
      const hoy = ahora();
      const guisado = d.delDia ? d.delDia[hoy.dia] : '';
      const menu = el('div', { class: d.cartaVisual ? 'menu menu-visual' : 'menu' });
      if (guisado) menu.append(el('p', { class: 'del-dia' }, el('span', {}, 'Guisado de hoy'), el('strong', {}, guisado)));
      const grupos = [];
      const botones = [];
      if (d.cartaVisual) {
        const filtros = el('div', { class: 'fonda-filtros', role: 'group', 'aria-label': 'Filtrar la carta por categoría' });
        const estado = el('p', { class: 'fonda-solo-lectura', 'aria-live': 'polite' });
        ['Todo', ...d.categorias.map(c => c.nombre)].forEach((nombre, i) => {
          const filtro = el('button', { type: 'button', 'aria-pressed': i === 0 ? 'true' : 'false', onclick: () => {
            botones.forEach((btn, j) => btn.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
            grupos.forEach((grupo, j) => { grupo.hidden = i !== 0 && i !== j + 1; });
            estado.textContent = i === 0 ? 'Mostrando toda la carta.' : 'Mostrando: ' + nombre + '.';
          } }, nombre);
          botones.push(filtro);
          filtros.append(filtro);
        });
        menu.append(filtros, estado);
      }
      d.categorias.forEach((c, i) => {
        const titulo = el('h3', { class: 'menu-cat' }, c.nombre);
        const grupo = d.cartaVisual ? el('section', { class: 'fonda-categoria', 'aria-labelledby': 'fonda-cat-' + i }) : menu;
        titulo.id = 'fonda-cat-' + i;
        grupo.append(titulo);
        const parrilla = d.cartaVisual ? el('div', { class: 'fonda-parrilla' }) : grupo;
        if (d.cartaVisual) { grupo.append(parrilla); grupos.push(grupo); menu.append(grupo); }
        c.items.forEach((it) => {
          it.out = el('output', { class: 'qty', 'aria-live': 'polite', 'aria-label': 'Cantidad de ' + it.n }, '0');
          const desc = guisado && it.n === 'Comida corrida' ? it.d + ' Hoy: ' + guisado.toLowerCase() + '.' : it.d;
          const txt = el('div', { class: 'menu-txt' }, el('strong', {}, it.n), el('p', {}, desc));
          const price = el('span', { class: 'menu-price' }, money(it.p));
          const stepper = el('div', { class: 'stepper' },
            el('button', { type: 'button', 'aria-label': 'Quitar ' + it.n, onclick: () => cambiar(it, -1) }, '−'),
            it.out,
            el('button', { type: 'button', 'aria-label': 'Agregar ' + it.n, onclick: () => cambiar(it, 1) }, '+'));
          if (!d.cartaVisual) { parrilla.append(el('div', { class: 'menu-item' }, txt, price, stepper)); return; }
          const foto = it.foto && /^img\/[a-z0-9/.-]+\.webp$/.test(it.foto)
            ? el('img', { class: 'fonda-foto', src: it.foto, alt: '', width: 740, height: 460, loading: 'lazy', decoding: 'async' }) : null;
          parrilla.append(el('article', { class: 'menu-item fonda-platillo' }, foto,
            el('div', { class: 'fonda-contenido' }, txt, el('div', { class: 'fonda-precio-cantidad' }, price, stepper))));
        });
      });
      const lista = el('ul', { class: 'resumen-lista' });
      const totales = el('div', { class: 'totales' });
      const llegada = el('p', { class: 'tool-nota llegada' });
      const nombre = el('input', { type: 'text', autocomplete: 'name' });
      const dir = el('input', { type: 'text', autocomplete: 'street-address', placeholder: 'Calle, número y colonia' });
      const notas = el('input', { type: 'text', placeholder: 'Ej. sin cebolla, salsa aparte' });
      const dirField = field('Dirección de entrega', dir);
      const err = errorBox();
      const aside = el('aside', { class: 'resumen' },
        el('h3', {}, 'Tu pedido'), lista, totales, llegada,
        chips('Entrega', ['A domicilio', 'Paso a recoger'], 0, (i) => { modo = i; dirField.hidden = i === 1; pintar(); }),
        field('Tu nombre', nombre), dirField, field('Indicaciones (opcional)', notas),
        field('Forma de pago', select(d.pagos, (i) => { pago = i; })),
        err, boton('Enviar pedido por WhatsApp', enviar));
      const barraTxt = el('span');
      const barra = el('button', { type: 'button', class: 'pedido-barra', hidden: true, onclick: () => aside.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' }) }, barraTxt, el('strong', {}, 'Ver pedido'));
      ui.append(el('div', { class: 'pedido' }, menu, aside), barra);

      function cambiar(it, n) {
        it.q = Math.max(0, it.q + n);
        it.out.textContent = it.q;
        if (n > 0) pulso(it.out, 'sube');
        pintar();
        if (n > 0) pulso(barra, 'sube');
      }
      function calc() {
        const sub = items.reduce((s, i) => s + i.q * i.p, 0);
        const envio = modo === 0 && sub > 0 && sub < d.gratisDesde ? d.envio : 0;
        return { sub, envio, total: sub + envio };
      }
      function cuandoLlega() {
        if (!HORARIO) return '';
        const { dia, h } = ahora(); const r = HORARIO[dia];
        if (r && h >= r[0] && h + (d.eta || 40) / 60 <= r[1]) {
          const t = h + (modo === 0 ? (d.eta || 40) : 20) / 60;
          return modo === 0 ? `Si pides ahora, llega como a las ${hhmm(Math.ceil(t * 4) / 4)}.` : `Si pides ahora, estará listo como a las ${hhmm(Math.ceil(t * 4) / 4)}.`;
        }
        const p = proximaApertura(dia, h);
        return p ? `Ahora estamos cerrados: preparamos tu pedido ${p.dentro === 0 ? 'hoy' : p.dentro === 1 ? 'mañana' : 'el ' + NOMBRE_DIA[p.dia]} desde las ${hhmm(p.abre)}.` : '';
      }
      function pintar() {
        const elegidos = items.filter((i) => i.q);
        lista.replaceChildren(...(elegidos.length
          ? elegidos.map((i) => el('li', {}, `${i.q} × ${i.n}`, el('span', {}, money(i.q * i.p))))
          : [el('li', { class: 'vacio' }, 'Agrega platillos con el botón +')]));
        const t = calc();
        totales.replaceChildren(fila('Subtotal', money(t.sub)),
          modo === 0 ? fila('Envío', t.envio ? money(t.envio) : (t.sub ? 'Gratis' : '—')) : '',
          modo === 0 && t.sub && t.envio ? el('p', { class: 'tool-nota' }, `Te faltan ${money(d.gratisDesde - t.sub)} para el envío gratis.`) : '',
          fila('Total', money(t.total), 'total'));
        llegada.textContent = elegidos.length ? cuandoLlega() : '';
        err.textContent = '';
        const n = items.reduce((s, i) => s + i.q, 0);
        barra.hidden = !n;
        barraTxt.textContent = `${n} ${n === 1 ? 'platillo' : 'platillos'} · ${money(t.total)}`;
      }
      function enviar() {
        const t = calc();
        if (!t.sub) { err.textContent = 'Agrega al menos un platillo.'; return; }
        if (!nombre.value.trim()) { err.textContent = 'Escribe tu nombre.'; nombre.focus(); return; }
        if (modo === 0 && !dir.value.trim()) { err.textContent = 'Escribe la dirección de entrega.'; dir.focus(); return; }
        abrirWA(['Hola, quiero hacer un pedido:',
          ...items.filter((i) => i.q).map((i) => `• ${i.q} × ${i.n}: ${money(i.q * i.p)}`),
          `Total: ${money(t.total)}${t.envio ? ' (incluye envío)' : ''}`,
          notas.value.trim() ? `Indicaciones: ${notas.value.trim()}` : '',
          modo === 0 ? `Entregar en: ${dir.value.trim()}` : 'Paso a recogerlo',
          `Nombre: ${nombre.value.trim()}`, `Pago: ${d.pagos[pago]}`]);
      }
      pintar();
    },

    // Estética: servicio, persona, día y hora (con hora de término)
    reserva(ui, d) {
      let s = -1, p = 0, dia = -1, hora = -1;
      const equipo = d.equipo.map((x) => (Array.isArray(x) ? x : [x, '']));
      const dias = [];
      const hoy = hoyNegocio();
      for (let i = 0; dias.length < 10 && i < 20; i++) {
        const f = new Date(hoy); f.setDate(hoy.getDate() + i);
        if (!d.cerrado.includes(f.getDay())) dias.push(f);
      }
      const corto = (f) => f.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
      const horasBox = el('div');
      const resumen = el('div', { class: 'tool-resultado' });
      const nombre = el('input', { type: 'text', autocomplete: 'name' });
      const err = errorBox();

      function slots() {
        if (dia < 0) return [];
        const [a, c] = dias[dia].getDay() === 0 ? d.horario.domingo : d.horario.semana;
        const dur = s >= 0 ? d.servicios[s].m : 60;
        const out = [];
        for (let m = a * 60; m + dur <= c * 60; m += 30) out.push(m);
        if (dias[dia].getTime() === hoy.getTime()) { // hoy: solo horas que aún no pasan
          const min = ahora().h * 60 + 60;
          return out.filter((m) => m >= min);
        }
        return out;
      }
      const txt = (m) => hhmm(m / 60);
      function pintarHoras() {
        hora = -1;
        const hs = slots();
        horasBox.replaceChildren(dia < 0 ? el('p', { class: 'tool-nota' }, 'Primero elige un día.')
          : hs.length ? chips('Hora', hs.map(txt), -1, (i) => { hora = i; pintar(); })
            : el('p', { class: 'tool-nota' }, 'Ya no hay horarios para hoy. Elige otro día.'));
        pintar();
      }
      function pintar() {
        err.textContent = '';
        if (s < 0) { resumen.replaceChildren(el('span', { class: 'tool-nota' }, 'Elige un servicio para empezar.')); return; }
        const sv = d.servicios[s];
        const ini = hora >= 0 ? slots()[hora] : null;
        resumen.replaceChildren(
          el('span', { class: 'cifra' }, `${sv.desde ? 'desde ' : ''}${money(sv.p)}`),
          el('span', {}, el('strong', {}, sv.n), ` · ${sv.m} min · con ${equipo[p][0] === 'Sin preferencia' ? 'quien esté libre' : equipo[p][0]}`),
          dia >= 0 ? el('span', {}, fechaLarga(dias[dia]) + (ini != null ? `, de ${txt(ini)} a ${txt(ini + sv.m)}` : '')) : '');
      }
      ui.append(el('div', { class: 'reserva' },
        grupo('1. Servicio', chips('Servicio', d.servicios.map((x) => [x.n, el('small', {}, `${x.m} min · ${x.desde ? 'desde ' : ''}${money(x.p)}`)]), -1, (i) => { s = i; pintarHoras(); })),
        grupo('2. ¿Con quién?', chips('Persona', equipo.map(([n, e]) => [n, e ? el('small', {}, e) : '']), 0, (i) => { p = i; pintar(); })),
        grupo('3. Día', chips('Día', dias.map((f) => (f.getTime() === hoy.getTime() ? 'Hoy' : corto(f))), -1, (i) => { dia = i; pintarHoras(); })),
        grupo('4. Hora', horasBox),
        el('div', { class: 'tool-cierre' }, resumen, field('Tu nombre', nombre), err,
          boton('Reservar por WhatsApp', () => {
            if (s < 0 || dia < 0 || hora < 0) { err.textContent = 'Elige servicio, día y hora.'; return; }
            if (!nombre.value.trim()) { err.textContent = 'Escribe tu nombre.'; nombre.focus(); return; }
            const ini = slots()[hora];
            abrirWA([`Hola, quiero reservar: ${d.servicios[s].n}`, `Día: ${fechaLarga(dias[dia])}`, `Hora: ${txt(ini)} a ${txt(ini + d.servicios[s].m)}`,
              `Con: ${equipo[p][0]}`, `Nombre: ${nombre.value.trim()}`]);
          }),
          el('p', { class: 'tool-nota' }, 'Te confirmamos por WhatsApp que el horario sigue libre.'))));
      pintarHoras();
    },

    // Taller: síntoma → servicio, precio por tipo de auto y hora de entrega
    cotizador(ui, d) {
      let v = 0, s = -1;
      const auto = el('input', { type: 'text', placeholder: 'Ej. Nissan Versa 2018' });
      const res = el('div', { class: 'tool-resultado grande' });
      const err = errorBox();
      const servBox = el('div');
      const r50 = (n) => Math.round(n / 50) * 50;
      function precio() {
        const sv = d.servicios[s];
        if (sv.fijo) return money(sv.p);
        const f = d.vehiculos[v].f;
        return `${money(r50(sv.p * f))} a ${money(r50(sv.p * f * 1.2))}`;
      }
      function entrega() {
        if (!HORARIO) return '';
        const horas = d.servicios[s].h || 2;
        const { dia, h } = ahora(); const r = HORARIO[dia];
        if (r && h >= r[0] && h + horas <= r[1]) return `Si lo traes ahora, te lo entregamos hoy como a las ${hhmm(Math.ceil((h + horas) * 2) / 2)}.`;
        const p = proximaApertura(dia, h);
        if (!p) return '';
        const cuando = p.dentro === 0 ? 'hoy' : p.dentro === 1 ? 'mañana' : 'el ' + NOMBRE_DIA[p.dia];
        return p.abre + horas <= p.cierra ? `Si lo traes ${cuando} a las ${hhmm(p.abre)}, está listo a las ${hhmm(p.abre + horas)}.` : `Trabajo de más de un día: te damos fecha al revisarlo.`;
      }
      function pintarServicios() {
        servBox.replaceChildren(chips('Servicio', d.servicios.map((x) => x.n), s, (i) => { s = i; pintar(); }));
      }
      function pintar() {
        err.textContent = '';
        if (s < 0) { res.replaceChildren(el('span', { class: 'tool-nota' }, 'Elige un servicio o dinos qué le notas a tu auto.')); return; }
        res.replaceChildren(el('span', { class: 'cifra' }, precio()),
          el('span', {}, `${d.servicios[s].n} · ${d.vehiculos[v].n}`),
          el('span', { class: 'garantia' }, d.servicios[s].g),
          el('span', { class: 'entrega' }, entrega()));
      }
      const sintomas = d.sintomas ? grupo('¿Qué le notas? (opcional)', chips('Síntoma', d.sintomas.map((x) => x.n), -1, (i) => { s = d.sintomas[i].s; pintarServicios(); pintar(); })) : '';
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          sintomas,
          grupo('Servicio', servBox),
          grupo('Tipo de auto', chips('Tipo de auto', d.vehiculos.map((x) => x.n), 0, (i) => { v = i; pintar(); })),
          field('Marca, modelo y año (opcional)', auto)),
        el('div', { class: 'tool-cierre ticket' }, el('p', { class: 'tool-label' }, 'Precio estimado'), res, err,
          boton('Agendar con este precio', () => {
            if (s < 0) { err.textContent = 'Elige un servicio.'; return; }
            abrirWA([`Hola, quiero agendar: ${d.servicios[s].n}`, `Auto: ${auto.value.trim() || d.vehiculos[v].n}`, `Precio estimado en su página: ${precio()}`]);
          }),
          el('p', { class: 'tool-nota' }, 'El precio final te lo confirmamos antes de empezar, con fotos de lo que encontremos.'))));
      pintarServicios();
      pintar();
    },

    // Dental: uno o varios tratamientos y su mensualidad
    financiamiento(ui, d) {
      const elegidos = new Set([3]);
      let pl = 2;
      const res = el('div', { class: 'tool-resultado grande' });
      function pintar() {
        const trs = [...elegidos].sort((a, b) => a - b).map((i) => d.tratamientos[i]);
        const total = trs.reduce((s, t) => s + t.p, 0);
        const n = d.plazos[pl];
        const nombres = trs.map((t) => t.n).join(', ');
        if (!trs.length) { res.replaceChildren(el('span', { class: 'tool-nota' }, 'Elige al menos un tratamiento.')); return; }
        if (n === 1) {
          res.replaceChildren(el('span', { class: 'cifra' }, money(total)), el('span', {}, `${nombres}, de contado.`));
        } else if (total < d.minimo) {
          res.replaceChildren(el('span', { class: 'cifra' }, money(total)), el('span', {}, `${nombres}. Los meses sin intereses aplican desde ${money(d.minimo)}; agrega otro tratamiento o paga de contado.`));
        } else {
          res.replaceChildren(el('span', { class: 'cifra' }, money(total / n), el('small', {}, ' al mes')),
            el('span', {}, `${n} meses sin intereses · total ${money(total)}`), el('span', {}, nombres));
        }
      }
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          grupo('Tratamientos (puedes elegir varios)', chipsMulti('Tratamientos', d.tratamientos.map((x) => [x.n, el('small', {}, money(x.p))]), elegidos, pintar)),
          grupo('Plazo', chips('Plazo', d.plazos.map((n) => (n === 1 ? 'Contado' : `${n} meses`)), pl, (i) => { pl = i; pintar(); }))),
        el('div', { class: 'tool-cierre' }, el('p', { class: 'tool-label' }, 'Pagarías'), res,
          boton('Agendar mi valoración', () => {
            const n = d.plazos[pl];
            const nombres = [...elegidos].map((i) => d.tratamientos[i].n).join(', ') || 'una revisión';
            abrirWA([`Hola, quiero agendar una valoración para: ${nombres}`, n > 1 ? `Me interesa pagarlo a ${n} meses.` : '']);
          }),
          el('p', { class: 'tool-nota' }, d.nota))));
      pintar();
    },

    // Constructora: rango de presupuesto, duración y pagos por avance
    estimador(ui, d) {
      let o = 0, a = 1;
      const m2 = el('input', { type: 'number', min: 1, max: 2000, step: 1, value: d.obras[0].m2, inputmode: 'numeric' });
      const res = el('div', { class: 'tool-resultado grande' });
      const redondear = (n) => (n >= 20000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100);
      function calc() {
        const ob = d.obras[o]; const m = Math.max(1, Math.round(+m2.value || 0));
        const total = ob.p[a] * m;
        return { lo: redondear(total * 0.9), hi: redondear(total * 1.15), dur: Math.ceil(ob.base + m / ob.por), u: ob.u, m };
      }
      function pintar() {
        const c = calc();
        const pagos = d.pagos ? el('dl', { class: 'pagos' }, d.pagos.map(([k, pct]) => el('div', {}, el('dt', {}, `${k} · ${pct}%`),
          el('dd', {}, `${money(redondear(c.lo * pct / 100))} a ${money(redondear(c.hi * pct / 100))}`)))) : '';
        res.replaceChildren(el('span', { class: 'cifra' }, `${money(c.lo)} a ${money(c.hi)}`),
          el('span', {}, `${d.obras[o].n} de ${c.m} m², acabado ${d.acabados[a].toLowerCase()} · unas ${c.dur} ${c.u} de obra`),
          d.pagos ? el('span', { class: 'tool-label' }, 'Pagas conforme avanza la obra') : '', pagos);
      }
      m2.addEventListener('input', pintar);
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          grupo('Tipo de obra', chips('Tipo de obra', d.obras.map((x) => x.n), 0, (i) => { o = i; m2.value = d.obras[i].m2; pintar(); })),
          field('Metros cuadrados aproximados', m2),
          grupo('Acabados', chips('Acabados', d.acabados, a, (i) => { a = i; pintar(); }))),
        el('div', { class: 'tool-cierre' }, el('p', { class: 'tool-label' }, 'Rango estimado'), res,
          boton('Pedir visita sin costo', () => {
            const c = calc();
            abrirWA(['Hola, quiero una visita para presupuesto.', `Obra: ${d.obras[o].n}, ${c.m} m², acabado ${d.acabados[a].toLowerCase()}.`, `Rango que vi en su página: ${money(c.lo)} a ${money(c.hi)}.`]);
          }),
          el('p', { class: 'tool-nota' }, 'Incluye material y mano de obra. Es un rango de referencia: el presupuesto cerrado te lo damos por escrito después de medir.'))));
      pintar();
    },

    // Salón de eventos: tipo de evento, invitados y paquete -> rango de precio y mensaje para apartar la fecha
    evento(ui, d) {
      let t = 0, p = 1;
      const inv = el('input', { type: 'number', min: 10, max: 1000, step: 5, value: d.tipos[0].inv, inputmode: 'numeric' });
      const res = el('div', { class: 'tool-resultado grande' });
      const r500 = (n) => Math.round(n / 500) * 500;
      function calc() {
        const ti = d.tipos[t];
        const n = Math.min(ti.max, Math.max(ti.min, Math.round(+inv.value || 0)));
        const base = ti.renta + ti.pp[p] * n;
        return { n, lo: r500(base * 0.92), hi: r500(base * 1.08), pp: ti.pp[p], ti };
      }
      function pintar() {
        const c = calc();
        res.replaceChildren(el('span', { class: 'cifra' }, `${money(c.lo)} a ${money(c.hi)}`),
          el('span', {}, `${c.ti.n} para ${c.n} invitados · paquete ${d.paquetes[p].toLowerCase()}`),
          el('span', { class: 'tool-label' }, `Desde ${money(c.pp)} por persona, más la renta del salón`),
          el('span', { class: 'garantia' }, d.notas[p]));
      }
      inv.addEventListener('input', pintar);
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          grupo('Tipo de evento', chips('Tipo de evento', d.tipos.map((x) => x.n), 0, (i) => { t = i; inv.value = d.tipos[i].inv; pintar(); })),
          field('Invitados aproximados', inv),
          grupo('Paquete', chips('Paquete', d.paquetes, p, (i) => { p = i; pintar(); }))),
        el('div', { class: 'tool-cierre' }, el('p', { class: 'tool-label' }, 'Rango estimado'), res,
          boton('Preguntar por mi fecha', () => {
            const c = calc();
            abrirWA(['Hola, quiero cotizar un evento.', `Evento: ${c.ti.n}, ${c.n} invitados, paquete ${d.paquetes[p].toLowerCase()}.`, `Rango que vi en su página: ${money(c.lo)} a ${money(c.hi)}.`, 'Fecha que tengo en mente: ']);
          }),
          el('p', { class: 'tool-nota' }, `Para ${d.tipos[t].n.toLowerCase()} aceptamos de ${d.tipos[t].min} a ${d.tipos[t].max} invitados. La cotización cerrada, con la renta exacta de tu fecha, te la damos por escrito.`))));
      pintar();
    },

    // Constructora: comparador del plano a la obra terminada
    obra(ui, d) {
      const src = `img/${d.foto}.webp`;
      const rango = el('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': `Comparar ${d.antes.toLowerCase()} y ${d.despues.toLowerCase()}` });
      const caja = el('div', { class: 'comparador', style: '--x:50%' },
        el('img', { src, alt: d.alt, loading: 'lazy', decoding: 'async' }),
        el('div', { class: 'comparador-plano', 'aria-hidden': 'true' }, el('img', { src, alt: '', loading: 'lazy', decoding: 'async' })),
        el('span', { class: 'comparador-tag izq', 'aria-hidden': 'true' }, d.antes),
        el('span', { class: 'comparador-tag der', 'aria-hidden': 'true' }, d.despues),
        el('span', { class: 'comparador-linea', 'aria-hidden': 'true' }), rango);
      rango.addEventListener('input', () => { caja.style.setProperty('--x', rango.value + '%'); });
      ui.append(caja, el('p', { class: 'tool-nota' }, 'Imagen ilustrativa.'));
    },

    // Inmobiliaria: mensualidad de crédito
    credito(ui, d) {
      let e = 1, pl = 2;
      const precio = el('input', { type: 'number', min: 100000, step: 50000, value: d.precio, inputmode: 'numeric', id: 'credito-precio' });
      const res = el('div', { class: 'tool-resultado grande' });
      function pintar() {
        const P = Math.max(0, +precio.value || 0);
        const enganche = P * d.enganches[e] / 100;
        const C = P - enganche; const r = d.tasa / 100 / 12; const n = d.plazos[pl] * 12;
        const mens = C > 0 ? C * r / (1 - Math.pow(1 + r, -n)) : 0;
        res.replaceChildren(el('span', { class: 'cifra' }, money(mens), el('small', {}, ' al mes')),
          el('span', {}, `Enganche de ${money(enganche)} · crédito de ${money(C)} a ${d.plazos[pl]} años`),
          el('span', {}, `Ingreso familiar sugerido: ${money(mens / 0.3)} al mes`));
      }
      precio.addEventListener('input', pintar);
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          field('Precio de la propiedad', precio),
          grupo('Enganche', chips('Enganche', d.enganches.map((x) => `${x}%`), e, (i) => { e = i; pintar(); })),
          grupo('Plazo', chips('Plazo', d.plazos.map((x) => `${x} años`), pl, (i) => { pl = i; pintar(); }))),
        el('div', { class: 'tool-cierre' }, el('p', { class: 'tool-label' }, 'Mensualidad estimada'), res,
          boton('Quiero precalificar', () => abrirWA(['Hola, quiero precalificar para un crédito.', `Propiedad de ${money(+precio.value || 0)}, enganche de ${d.enganches[e]}%, a ${d.plazos[pl]} años.`])),
          el('p', { class: 'tool-nota' }, d.nota))));
      pintar();
      // "Calcular mensualidad" en cada propiedad lleva su precio a la calculadora
      document.querySelectorAll('[data-credito]').forEach((btn) => btn.addEventListener('click', () => {
        precio.value = btn.dataset.credito;
        pintar();
        ui.closest('section').scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' });
        precio.focus({ preventScroll: true });
      }));
    },

    // Inmobiliaria: captar vendedores
    valuacion(ui, d) {
      let op = 0, ti = 0;
      const zona = el('input', { type: 'text', placeholder: 'Colonia o fraccionamiento' });
      const m2 = el('input', { type: 'number', min: 1, inputmode: 'numeric' });
      const rec = el('input', { type: 'number', min: 0, max: 20, inputmode: 'numeric' });
      const nombre = el('input', { type: 'text', autocomplete: 'name' });
      const err = errorBox();
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {},
          grupo('¿Qué quieres hacer?', chips('Operación', d.operaciones, 0, (i) => { op = i; })),
          grupo('Tipo de propiedad', chips('Tipo', d.tipos, 0, (i) => { ti = i; })),
          el('div', { class: 'campos' }, field('Zona', zona), field('Construcción (m²)', m2), field('Recámaras', rec))),
        el('div', { class: 'tool-cierre' },
          el('p', { class: 'tool-label' }, 'Qué recibes'),
          el('ul', { class: 'mini-checks' }, el('li', {}, 'Valuación con precios reales de la zona'), el('li', {}, 'Fotos profesionales y promoción en portales'), el('li', {}, 'Reporte de visitas y ofertas cada semana')),
          field('Tu nombre', nombre), err,
          boton('Pedir valuación sin costo', () => {
            if (!zona.value.trim()) { err.textContent = 'Escribe la zona de tu propiedad.'; zona.focus(); return; }
            if (!nombre.value.trim()) { err.textContent = 'Escribe tu nombre.'; nombre.focus(); return; }
            abrirWA([`Hola, quiero ${d.operaciones[op].toLowerCase()} mi propiedad y me interesa la valuación sin costo.`,
              `Tipo: ${d.tipos[ti]}`, `Zona: ${zona.value.trim()}`, m2.value ? `Construcción: ${m2.value} m²` : '', rec.value ? `Recámaras: ${rec.value}` : '', `Nombre: ${nombre.value.trim()}`]);
          }))));
    },

    // Despacho: plan recomendado según tres respuestas y la siguiente fecha con el SAT
    diagnostico(ui, d) {
      const r = d.preguntas.map(() => -1);
      const res = el('div', { class: 'tool-resultado' });
      const err = errorBox();
      function pintar() {
        err.textContent = '';
        const faltan = r.filter((x) => x < 0).length;
        if (faltan) { res.replaceChildren(el('span', { class: 'tool-nota' }, faltan === 1 ? 'Te falta 1 respuesta.' : `Te faltan ${faltan} respuestas.`)); return; }
        const plan = d.planes[r[0]][r[1]];
        const sat = r[0] > 0 ? proximoPagoSAT() : null;
        res.replaceChildren(
          el('span', { class: 'tool-label' }, 'Te recomendamos'),
          el('span', { class: 'cifra' }, plan.n), el('span', {}, `${plan.p}. ${d.nota}`),
          r[2] > 0 ? el('span', { class: 'alerta' }, 'Antes revisamos tu situación con el SAT para cotizar la regularización. La primera asesoría no tiene costo.') : '',
          el('span', { class: 'tool-label' }, 'Tus fechas clave'),
          el('ul', { class: 'mini-checks' }, d.fechas[r[0]].map((f) => el('li', {}, f))),
          sat ? el('span', { class: 'proxima' }, `Tu próximo pago: ${fechaLarga(sat.fecha)} (${textoSAT(sat)}).`) : '');
      }
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {}, d.preguntas.map((p, qi) => grupo(p.q, chips(p.q, p.o, -1, (i) => { r[qi] = i; pintar(); })))),
        el('div', { class: 'tool-cierre' }, res, err,
          boton('Agendar asesoría sin costo', () => {
            if (r.includes(-1)) { err.textContent = 'Responde las tres preguntas.'; return; }
            abrirWA(['Hola, quiero agendar la asesoría sin costo.', ...d.preguntas.map((p, i) => `${p.q} ${p.o[r[i]]}`), `Plan sugerido en su página: ${d.planes[r[0]][r[1]].n}`]);
          }))));
      pintar();
    },

    // Academia: grupos abiertos con filtros
    grupos(ui, d) {
      let para = 0, curso = 0;
      const lista = el('div', { class: 'grupos' });
      function pintar() {
        const gs = d.grupos.filter((g) => (para === 0 || g.para.includes(para - 1)) && (curso === 0 || g.c === d.cursos[curso - 1]));
        lista.replaceChildren(...(gs.length ? gs.map((g, i) => el('article', { class: 'grupo', style: `--i:${i}` },
          el('div', {}, el('h3', {}, g.n), el('p', {}, `${g.dias}, ${g.h}`), el('p', { class: 'meta' }, `Inicia: ${g.ini} · ${g.p}`)),
          el('span', { class: 'lugares' + (g.lug <= 4 ? ' pocos' : '') }, g.lug <= 4 ? `Quedan ${g.lug} lugares` : `${g.lug} lugares`),
          el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => abrirWA([`Hola, quiero apartar un lugar en: ${g.n}`, `${g.dias}, ${g.h}. Inicia: ${g.ini}.`]) }, 'Apartar lugar')))
          : [el('div', { class: 'vacio' }, el('p', {}, 'No hay un grupo abierto con esos filtros.'),
              el('button', { type: 'button', class: 'btn btn-ghost', onclick: () => abrirWA(`Hola, me interesa ${curso ? d.cursos[curso - 1] : 'un curso'}${para ? ' para ' + d.para[para - 1].toLowerCase() : ''}. ¿Me avisan cuando abra un grupo?`) }, 'Avísame cuando abra uno'))]));
        pulso(lista, 'entra');
      }
      ui.append(el('div', { class: 'filtros' },
        grupo('¿Para quién?', chips('Para quién', ['Todos', ...d.para], 0, (i) => { para = i; pintar(); })),
        grupo('Curso', chips('Curso', ['Todos', ...d.cursos], 0, (i) => { curso = i; pintar(); }))), lista);
      pintar();
    },

    // Academia: test rápido de nivel de inglés
    nivel(ui, d) {
      const r = d.preguntas.map(() => -1);
      const res = el('div', { class: 'tool-resultado' });
      const err = errorBox();
      function pintar() {
        err.textContent = '';
        const faltan = r.filter((x) => x < 0).length;
        if (faltan) { res.replaceChildren(el('span', { class: 'tool-nota' }, faltan === 1 ? 'Te falta 1 respuesta.' : `Te faltan ${faltan} respuestas.`)); return; }
        const puntos = r.reduce((s, x) => s + x, 0);
        const n = d.niveles[puntos <= 1 ? 0 : puntos <= 3 ? 1 : 2];
        res.replaceChildren(el('span', { class: 'tool-label' }, 'Empezarías en'), el('span', { class: 'cifra' }, n.n), el('span', {}, n.d));
      }
      const nivelActual = () => { const p = r.reduce((s, x) => s + x, 0); return d.niveles[p <= 1 ? 0 : p <= 3 ? 1 : 2].n; };
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {}, d.preguntas.map((p, qi) => grupo(p.q, chips(p.q, p.o, -1, (i) => { r[qi] = i; pintar(); })))),
        el('div', { class: 'tool-cierre' }, res, err,
          boton('Apartar clase muestra', () => {
            if (r.includes(-1)) { err.textContent = 'Responde las tres preguntas.'; return; }
            abrirWA([`Hola, quiero una clase muestra de inglés.`, `Según su test, empezaría en ${nivelActual()}.`]);
          }))));
      pintar();
    },

    // Gimnasio: qué plan conviene según los días que vienes
    plan(ui, d) {
      let dias = 2;
      const barras = el('div', { class: 'barras' });
      const res = el('div', { class: 'tool-resultado' });
      function opciones() {
        const visitas = d.dias[dias] * 52 / 12;
        return [{ n: 'Visita', mes: visitas * d.visita }, ...d.planes.map((p) => ({ n: p.n, mes: p.p / p.m }))]
          .map((o) => ({ ...o, porVisita: o.mes / visitas }));
      }
      function pintar() {
        const ops = opciones();
        const max = Math.max(...ops.map((o) => o.mes));
        const mejor = ops.reduce((a, o) => (o.mes < a.mes ? o : a));
        barras.replaceChildren(...ops.map((o) => el('div', { class: 'barra' + (o === mejor ? ' mejor' : '') },
          el('span', { class: 'barra-n' }, o.n),
          el('span', { class: 'barra-pista' }, el('i', { style: `transform:scaleX(${(o.mes / max).toFixed(3)})` })),
          el('span', { class: 'barra-v' }, `${money(o.mes)} al mes · ${money(o.porVisita)} por visita`))));
        res.replaceChildren(el('span', { class: 'tool-label' }, 'Te conviene'), el('span', { class: 'cifra' }, mejor.n),
          el('span', {}, mejor.n === 'Visita' ? 'Vienes poco: paga solo los días que entrenes.' : `Te sale en ${money(mejor.porVisita)} por visita. Si apenas empiezas, el Mensual no te amarra.`));
      }
      ui.append(el('div', { class: 'tool-dos' },
        el('div', {}, grupo('¿Cuántos días a la semana?', chips('Días por semana', d.dias.map((n) => (n === 6 ? '6 o más' : `${n}`)), dias, (i) => { dias = i; pintar(); })), barras),
        el('div', { class: 'tool-cierre' }, res,
          boton('Quiero mi clase gratis', () => abrirWA(`Hola, quiero mi clase gratis. Pienso ir ${d.dias[dias]} días a la semana.`)))));
      pintar();
    },

    // Gimnasio: horario semanal; tocar una clase la aparta. Resalta el día de hoy.
    horario(ui, d) {
      const tipos = [...new Set(Object.values(d.clases))];
      let filtro = 0, sel = null;
      const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const hoy = ahora();
      const diaHoy = DIAS[hoy.dia];
      const aHora = (t) => { const [a, m] = t.split(':'); return +a + (+m) / 60; };
      const siguiente = d.horas.find((h) => d.clases[`${diaHoy} ${h}`] && aHora(h) > hoy.h);
      const tabla = el('table', { class: 'horario' });
      const res = el('p', { class: 'tool-resultado' });
      const err = errorBox();
      const cuando = (k) => { const [dia, h] = k.split(' '); return `${dia} a las ${h}`; };
      function pintar() {
        tabla.replaceChildren(
          el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Hora'), d.dias.map((x) => el('th', { scope: 'col', class: x === diaHoy ? 'hoy' : null }, x === diaHoy ? `${x} · hoy` : x)))),
          el('tbody', {}, d.horas.map((h) => el('tr', {}, el('th', { scope: 'row' }, h), d.dias.map((dia) => {
            const k = `${dia} ${h}`; const c = d.clases[k];
            if (!c || (filtro && c !== tipos[filtro - 1])) return el('td', { class: dia === diaHoy ? 'hoy' : null });
            return el('td', { class: dia === diaHoy ? 'hoy' : null }, el('button', { type: 'button', class: 'clase c' + tipos.indexOf(c), 'aria-pressed': sel === k ? 'true' : 'false', 'aria-label': `${c}, ${cuando(k)}`, onclick: () => { sel = k; pintar(); } }, c));
          })))));
        res.textContent = sel ? `Elegiste ${d.clases[sel]}, ${cuando(sel)}.`
          : siguiente ? `Próxima clase hoy: ${d.clases[`${diaHoy} ${siguiente}`]} a las ${siguiente}. Toca una clase para apartarla.` : 'Toca una clase en la tabla.';
        err.textContent = '';
      }
      ui.append(chips('Tipo de clase', ['Todas', ...tipos], 0, (i) => { filtro = i; pintar(); }),
        el('div', { class: 'tabla-scroll' }, tabla),
        el('div', { class: 'tool-cierre horizontal' }, res, err,
          boton('Apartar mi clase gratis', () => {
            if (!sel) { err.textContent = 'Elige una clase en la tabla.'; return; }
            abrirWA(`Hola, quiero mi clase gratis de ${d.clases[sel]}, ${cuando(sel)}.`);
          })));
      pintar();
    },
  };

  document.querySelectorAll('[data-tool]').forEach((sec) => {
    const fn = TOOLS[sec.dataset.tool];
    const datos = sec.querySelector('script[type="application/json"]');
    const ui = sec.querySelector('.tool-ui');
    if (!fn || !datos || !ui) return;
    ui.replaceChildren();
    fn(ui, JSON.parse(datos.textContent));
  });

  // Cuando el resultado de una herramienta cambia, un desenfoque breve une el estado viejo con el nuevo
  // y la cifra principal cuenta desde el valor anterior hasta el nuevo.
  const CIFRA = /\$\s?(\d[\d,]*)/;
  function textoCifra(res) {
    const c = res.querySelector('.cifra');
    if (!c) return null;
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (CIFRA.test(n.data)) return n;
    return null;
  }
  function contar(res) {
    const tn = textoCifra(res);
    if (!tn) return;
    const m = tn.data.match(CIFRA), nuevo = +m[1].replace(/,/g, '');
    const antes = +res.dataset.ultimo || 0;
    res.dataset.ultimo = nuevo;
    if (!antes || antes === nuevo || !MOVIMIENTO) return;
    const dur = 420, t0 = performance.now(), plantilla = tn.data.replace(m[0], '\u0000');
    res.ignorarHasta = t0 + dur + 80;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      tn.data = plantilla.replace('\u0000', money(antes + (nuevo - antes) * e));
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  const obs = new MutationObserver((ms) => {
    const tocados = new Set(ms.map((m) => m.target.closest?.('.tool-resultado') || m.target.parentElement?.closest('.tool-resultado')).filter(Boolean));
    tocados.forEach((res) => {
      if (res.ignorarHasta && performance.now() < res.ignorarHasta) return;
      if (MOVIMIENTO) pulso(res, 'cambia');
      contar(res);
    });
  });
  document.querySelectorAll('.tool-resultado').forEach((r) => {
    const tn = textoCifra(r);
    if (tn) r.dataset.ultimo = +tn.data.match(CIFRA)[1].replace(/,/g, '');
    obs.observe(r, { childList: true, characterData: true, subtree: true });
  });

  // ---------- Cabecera: se compacta al bajar y marca la sección que estás viendo ----------
  const top = document.querySelector('.top');
  if (top) {
    const marcaScroll = () => top.classList.toggle('bajando', scrollY > 24);
    marcaScroll();
    addEventListener('scroll', marcaScroll, { passive: true });
    const enlaces = [...document.querySelectorAll('.top nav a[href^="#"]')];
    const objetivos = enlaces.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    if (objetivos.length && 'IntersectionObserver' in window) {
      const visibles = new Map();
      const io2 = new IntersectionObserver((es) => {
        es.forEach((en) => visibles.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let mejor = '', max = 0;
        objetivos.forEach((o) => { const r = visibles.get(o.id) || 0; if (r > max) { max = r; mejor = o.id; } });
        enlaces.forEach((a) => { if (a.getAttribute('href') === '#' + mejor) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      }, { rootMargin: '-30% 0px -50% 0px', threshold: [0, .25, .5, .75, 1] });
      objetivos.forEach((o) => io2.observe(o));
    }
  }

  // Pestañas simples (calendario de vacunas)
  document.querySelectorAll('[data-tabs]').forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      box.dispatchEvent(new Event('cambio-especie'));
    }));
  });

  // Veterinaria: próxima vacuna según la fecha de nacimiento
  document.querySelectorAll('[data-vac]').forEach((box) => {
    const datos = box.querySelector('script[type="application/json"]');
    if (!datos) return;
    const especies = JSON.parse(datos.textContent);
    const h0 = hoyNegocio(), iso = `${h0.getFullYear()}-${String(h0.getMonth() + 1).padStart(2, '0')}-${String(h0.getDate()).padStart(2, '0')}`;
    const nac = el('input', { type: 'date', max: iso });
    const res = el('div', { class: 'tool-resultado' }, el('span', { class: 'tool-nota' }, 'Escribe su fecha de nacimiento y te decimos qué vacuna sigue.'));
    const especie = () => Math.max(0, [...box.querySelectorAll('[role="tab"]')].findIndex((t) => t.getAttribute('aria-selected') === 'true'));
    function pintar() {
      if (!nac.value) return;
      const e = especies[especie()];
      const [a, m, dd] = nac.value.split('-').map(Number);
      const f0 = new Date(a, m - 1, dd), hoy = hoyNegocio();
      const sem = (hoy - f0) / (7 * 864e5);
      if (sem < 0) { res.replaceChildren(el('span', { class: 'tool-error' }, 'La fecha no puede ser después de hoy.')); return; }
      let i = e.sem.findIndex((s) => s >= sem);
      let fecha;
      if (i >= 0) { fecha = new Date(f0); fecha.setDate(f0.getDate() + e.sem[i] * 7); }
      else { // ya pasó el primer año: refuerzo en su próximo aniversario
        i = e.sem.length - 1; fecha = new Date(f0);
        while (fecha < hoy) fecha.setFullYear(fecha.getFullYear() + 1);
      }
      const edad = sem < 16 ? `${Math.floor(sem)} semanas` : sem < 104 ? `${Math.floor(sem / 4.345)} meses` : `${Math.floor(sem / 52.18)} años`;
      res.replaceChildren(el('span', { class: 'tool-label' }, `Tu ${e.n.toLowerCase()} tiene ${edad}. Le toca:`),
        el('span', { class: 'cifra' }, e.filas[i][1]), el('span', {}, `Alrededor del ${fechaLarga(fecha)}.`),
        el('span', { class: 'tool-nota' }, 'Si le falta alguna dosis anterior, en la consulta lo ponemos al día.'));
    }
    nac.addEventListener('input', pintar);
    box.addEventListener('cambio-especie', pintar);
    box.querySelector('.tool-nota').before(el('div', { class: 'vac-calc' }, field('Fecha de nacimiento de tu mascota', nac), res));
  });

  // Inmobiliaria: buscador del hero + filtro venta / renta en las propiedades
  document.querySelectorAll('[data-filtro]').forEach((sec) => {
    const cards = [...sec.querySelectorAll('[data-op]')];
    const valores = [null, 'venta', 'renta'];
    const est = { op: 0, max: 0 };
    const vacio = el('p', { class: 'filtro-vacio', hidden: true }, 'No hay propiedades de ejemplo con ese presupuesto. ',
      el('a', { href: `https://wa.me/${WA}?text=${encodeURIComponent(MENSAJE || 'Hola, busco una propiedad. ¿Me mandan opciones?')}`, target: '_blank', rel: 'noopener' }, 'Pídenos más opciones por WhatsApp'));
    function aplicar() {
      let n = 0;
      cards.forEach((card) => {
        const ok = (valores[est.op] === null || card.dataset.op === valores[est.op]) && (!est.max || +card.dataset.precio <= est.max);
        card.hidden = !ok; n += ok;
      });
      vacio.hidden = n > 0;
    }
    const c = chips('Filtrar propiedades', ['Todas', 'En venta', 'En renta'], 0, (i) => { est.op = i; aplicar(); });
    c.classList.add('filtro-props');
    c.setAttribute('data-extra', '');   // en la básica no hay filtro: se ven todas las propiedades
    sec.querySelector('.cards').before(c);
    sec.querySelector('.cards').after(vacio);
    document.querySelectorAll('[data-buscador]').forEach((f) => f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      est.op = Math.max(0, valores.indexOf(f.op.value || null));
      est.max = +f.max.value || 0;
      const radio = c.querySelectorAll('input')[est.op];
      if (radio) radio.checked = true;
      aplicar();
      sec.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' });
    }));
  });

  // ---------- Entradas al hacer scroll: una por bloque, con escalonado corto ----------
  if (MOVIMIENTO && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('con-movimiento');
    const bloques = document.querySelectorAll('main > section:not(.hero):not(.facts) .section-head, .services, .cards, .checks, .steps, .tool-ui, .visit .wrap > *, .faq details, .cta .wrap, .dc-trats, .dc-doc-grid, .dc-mosaico, .dc-res-lista, .dc-ba');
    bloques.forEach((blq) => {
      blq.classList.add('rv');
      [...blq.children].forEach((h, i) => h.style.setProperty('--i', i));
    });
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visto');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    bloques.forEach((blq) => io.observe(blq));
  }
})();

// ---- Antes y después: el rango mueve la línea y recorta la foto «antes» ----
document.querySelectorAll('.dc-ba').forEach((box) => {
  const r = box.querySelector('.dc-ba-rango');
  if (r) r.addEventListener('input', () => box.style.setProperty('--pos', r.value + '%'));
});

// ---- Contadores: [data-count] cuenta de 0 al valor al entrar en pantalla (el HTML ya trae el valor final) ----
(function () {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length || !matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, fin = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, pre = el.dataset.prefix || '', dur = 900;
    const texto = (v) => pre + (el.dataset.sep ? v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec));
    let t0 = null;
    const paso = (t) => {
      if (t0 === null) t0 = t;                           // el reloj del primer cuadro: así el progreso nunca es negativo
      const k = Math.min(1, Math.max(0, (t - t0) / dur));
      el.textContent = texto(fin * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(paso); else el.textContent = texto(fin);
    };
    el.textContent = texto(0);
    requestAnimationFrame(paso);
  }), { threshold: 0.6 });
  els.forEach((e) => io.observe(e));
})();

// ---- Demo personalizada: ?negocio=Nombre (o ?nombre=) pone ese nombre; ?tema= cambia la paleta ----
// Los colores de la paleta se aplican en el <head> de cada plantilla.
(function () {
  const q = new URLSearchParams(location.search);
  let n = (q.get('negocio') || q.get('nombre') || '').replace(/\s+/g, ' ').trim();
  const barra = document.querySelector('.demo-bar-2');
  if (barra) barra.dataset.original = document.querySelector('[data-negocio]')?.textContent || '';
  if (!n) return;
  if (n.length > 50) n = n.slice(0, 50).replace(/\s+\S*$/, '');
  const viejo = document.querySelector('[data-negocio]')?.textContent || '';
  document.querySelectorAll('[data-negocio]').forEach((e) => { e.textContent = n; });
  if (viejo) document.title = document.title.replace(viejo, n);
  document.documentElement.dataset.negocio = n;
})();

// ---- Básica o completa: ?paquete=basica|completa|pro. Solo en las demos que marcan sus secciones extra ----
// ?vista=1 quita la barra: la usa la portada del sitio para enseñar la demo dentro de un teléfono.
(function () {
  const panel = document.querySelector('.demo-bar-2');
  if (!panel) return;
  const raiz = document.documentElement, q = new URLSearchParams(location.search);
  const pedido = q.get('paquete');
  const paquete = pedido === 'basica' ? 'basica' : 'completa';
  raiz.dataset.paquete = paquete;
  if (q.get('vista') === '1') { panel.hidden = true; raiz.dataset.vista = '1'; }

  const enlaces = [...panel.querySelectorAll('[data-paq]')];
  const direccion = (cambios) => {
    const u = new URL(location.href);
    u.hash = '';
    Object.entries(cambios).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
    return u;
  };
  // La de $14,900 abre en lo que solo trae esa versión: su herramienta
  const extra = document.querySelector('main section.tool[data-extra][id]') || document.querySelector('main section[data-extra][id]');
  const poner = () => enlaces.forEach((a) => { a.href = direccion({ paquete: a.dataset.paq }).href + (a.dataset.paq === 'completa' && extra ? `#${extra.id}` : ''); });
  if (paquete === 'completa' && extra && location.hash === `#${extra.id}`) addEventListener('load', () => extra.scrollIntoView());
  enlaces.forEach((a) => a.toggleAttribute('aria-current', a.dataset.paq === paquete));
  enlaces.forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
  poner();
  const actual = panel.querySelector('[data-paq-actual]');
  if (actual && paquete === 'basica') actual.textContent = `la básica, ${enlaces[0].textContent.replace(/^[^$]*/, '')}`;

  if (pedido === 'pro' && !panel.hidden) {
    const p = document.createElement('p');
    p.className = 'db-pro';
    p.setAttribute('role', 'note');
    p.textContent = 'Esta es la demo de la completa. La Pro agrega agenda en línea y todavía no tiene demo.';
    panel.after(p);
  }

  // En la básica se ocultan las secciones extra; lo que apuntaba a ellas abre WhatsApp o desaparece
  if (paquete === 'basica') {
    document.querySelectorAll('[data-extra]').forEach((s) => { s.hidden = true; });
    document.querySelectorAll('[data-basica]').forEach((p) => { p.textContent = p.dataset.basica; });   // textos que prometían la herramienta
    document.querySelectorAll('body > header a[href^="#"], main a[href^="#"], body > footer a[href^="#"]').forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)?.closest('[data-extra]')) return;
      if (!a.classList.contains('btn')) { a.hidden = true; return; }
      a.textContent = 'Escribir por WhatsApp';
      a.href = `https://wa.me/${document.body.dataset.whatsapp}?text=${encodeURIComponent(document.body.dataset.waFijo || 'Hola, quiero informes.')}`;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  // Nombre del negocio: se escribe en la barra y cambia la demo al momento
  const form = panel.querySelector('[data-nombre]'), campo = form?.elements.negocio;
  const marcas = [...document.querySelectorAll('[data-negocio]')].filter((n) => n !== raiz);
  if (campo) {
    const inicial = panel.dataset.original || '';
    campo.value = raiz.dataset.negocio || '';
    campo.addEventListener('input', () => {
      const v = campo.value.replace(/\s+/g, ' ').trim();
      marcas.forEach((n) => { n.textContent = v || inicial || n.textContent; });
      if (v) raiz.dataset.negocio = v; else delete raiz.dataset.negocio;
      history.replaceState(history.state, '', direccion({ negocio: v, nombre: '' }));
      poner();
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); campo.blur(); scrollTo({ top: 0 }); });
  }

  // El botón flotante se quita mientras se ve una tabla que taparía
  const tabla = document.querySelector('[data-sin-flotante]'), flotante = document.querySelector('.wa-float');
  if (tabla && flotante && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => flotante.classList.toggle('apartado', e.isIntersecting)).observe(tabla);
  }
})();

// ---- Panel de Andamio (solo en las demos): volver, probar la herramienta, colores y "la quiero" ----
// Todo aquí depende de que el panel exista.
(function () {
  const panel = document.querySelector('.demo-bar');
  if (!panel) return;
  const raiz = document.documentElement;
  const giro = panel.dataset.giro || '';
  const negocio = raiz.dataset.negocio || '';
  const NOMBRES = { sobrio: 'Sobrio', calido: 'Cálido', fresco: 'Fresco', moderno: 'Moderno' };
  let temas = {};
  try { temas = JSON.parse(panel.dataset.temas || '{}'); } catch (e) { temas = {}; }

  // Textos: si la demo trae el nombre del prospecto, el panel habla de su página
  const titulo = panel.querySelector('[data-demo-titulo]');
  const avisoLargo = panel.querySelector('[data-demo-aviso-largo]');
  if (negocio) {
    if (titulo) titulo.textContent = `Así se vería ${negocio}`;
    if (avisoLargo) avisoLargo.textContent = `Así se vería la página de ${negocio}. Los precios, los horarios y la dirección son de ejemplo: los cambiamos por los tuyos.`;
  }

  // El regreso usa el enlace fijo al catálogo, también en accesos directos.

  // "La quiero": WhatsApp de Andamio con el giro (y el nombre, si lo hay)
  const wa = panel.dataset.andamioWa;
  const temaActual = () => NOMBRES[raiz.dataset.tema] || '';
  const mensaje = () => {
    if (panel.classList.contains('demo-bar-2')) return document.body.dataset.waFijo;
    const t = temaActual();
    return `Hola, vi la demo de ${giro}${negocio ? ` con el nombre ${negocio}` : ''}${t ? ` y la paleta ${t}` : ''}. Quiero una página así para mi negocio.`;
  };
  panel.querySelectorAll('[data-quiero]').forEach((a) => {
    if (!wa) return;
    a.target = '_blank';
    a.rel = 'noopener';
    const poner = () => { a.href = `https://wa.me/${wa}?text=${encodeURIComponent(mensaje())}`; };
    poner();
    a.addEventListener('pointerdown', poner);
    a.addEventListener('focus', poner);
  });

  // Colores: aplica la paleta al momento y la deja en la dirección para que sobreviva a recargar
  const VARS = ['--brand', '--brand-ink', '--accent', '--bg', '--ink', '--soft'];
  const radios = [...panel.querySelectorAll('input[data-tema]')];
  const marcar = (k) => radios.forEach((r) => { r.checked = r.value === k; });
  marcar(temas[raiz.dataset.tema] ? raiz.dataset.tema : '');
  radios.forEach((r) => r.addEventListener('change', () => {
    const k = r.value, t = temas[k];
    VARS.forEach((v) => raiz.style.removeProperty(v));
    if (t) { Object.keys(t).forEach((v) => raiz.style.setProperty(v, t[v])); raiz.dataset.tema = k; }
    else delete raiz.dataset.tema;
    marcar(k);
    const url = new URL(location.href);
    if (t) url.searchParams.set('tema', k); else url.searchParams.delete('tema');
    history.replaceState(history.state, '', url);
  }));

  // Hoja "Sobre esta demo"
  const hoja = panel.querySelector('.db-hoja');
  const abrir = panel.querySelector('[data-hoja]');
  if (hoja && typeof hoja.showModal === 'function') {
    abrir?.addEventListener('click', () => hoja.showModal());
    hoja.querySelector('[data-cerrar]')?.addEventListener('click', () => hoja.close());
    hoja.addEventListener('click', (ev) => { if (ev.target === hoja) hoja.close(); });
  } else if (abrir) {
    abrir.hidden = true;
  }

  // Probar la herramienta: lleva a la primera herramienta del giro
  const herramienta = document.querySelector('main section.tool[data-extra][id]') || document.querySelector('main section.tool[id]');
  if (herramienta && raiz.dataset.paquete !== 'basica') {
    panel.querySelectorAll('[data-probar]').forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => {
        if (hoja?.open) hoja.close();
        const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
        herramienta.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
        const foco = herramienta.querySelector('button, input, select, a[href]');
        foco?.focus({ preventScroll: true });
      });
    });
  }
})();

// ---- Vista previa ----
// Solo escucha mensajes de una ventana padre del mismo origen; si no la hay, no hace nada.
// Recibe { tipo: 'estudio', ops: [...] } y aplica cada operación con textContent o variables CSS,
// nunca con HTML.
(function () {
  if (window.parent === window) return;
  const HREF_OK = /^(https:\/\/wa\.me\/|tel:|mailto:|https:\/\/www\.google\.com\/maps\/)/;
  function aplicar(doc, ops) {
    for (const op of ops) {
      const nodos = op.sel ? doc.querySelectorAll(op.sel) : [];
      if (op.t === 'texto') nodos.forEach((n) => { n.textContent = op.v; });
      else if (op.t === 'ocultar') nodos.forEach((n) => { n.hidden = !!op.v; });
      else if (op.t === 'href' && HREF_OK.test(op.v)) nodos.forEach((n) => { n.setAttribute('href', op.v); });
      else if (op.t === 'msg') nodos.forEach((n) => { n.dataset.wa = op.v; });
      else if (op.t === 'wa') nodos.forEach((n) => { n.setAttribute('href', `https://wa.me/${op.v}?text=${encodeURIComponent(n.dataset.wa || '')}`); });
      else if (op.t === 'dato' && /^(whatsapp|telefono|horario)$/.test(op.k)) doc.body.dataset[op.k] = op.v;
      else if (op.t === 'var' && /^--[a-z-]+$/.test(op.k)) doc.documentElement.style.setProperty(op.k, op.v);
      else if (op.t === 'filas') nodos.forEach((tb) => { tb.replaceChildren(...op.v.map(([a, b]) => { const tr = doc.createElement('tr'); for (const c of [a, b]) { const td = doc.createElement('td'); td.textContent = c; tr.append(td); } return tr; })); });
      else if (op.t === 'titulo') doc.title = op.v;
      else if (op.t === 'correo') {
        let a = doc.querySelector('.foot a.estudio-correo');
        if (!op.v) { a?.remove(); continue; }
        const pie = doc.querySelector('.foot .foot-contacto') || doc.querySelector('.foot .wrap');
        if (!a && pie) { a = doc.createElement('a'); a.className = 'estudio-correo'; pie.append(a); }
        if (a) { a.textContent = op.v; a.setAttribute('href', 'mailto:' + op.v); }
      }
    }
  }
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent) return;
    const d = e.data;
    if (!d || d.tipo !== 'estudio' || !Array.isArray(d.ops)) return;
    aplicar(document, d.ops);
  });
  window.parent.postMessage({ tipo: 'estudio-listo' }, location.origin);
})();

// Temporada: [data-hasta] se oculta desde esa fecha y [data-desde] aparece desde esa fecha (hora de CDMX).
(function () {
  var hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  document.querySelectorAll('[data-hasta]').forEach(function (el) { if (hoy >= el.dataset.hasta) el.hidden = true; });
  document.querySelectorAll('[data-desde]').forEach(function (el) { if (hoy >= el.dataset.desde) el.hidden = false; });
})();
