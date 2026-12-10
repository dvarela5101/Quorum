{
const { crearTareasOperativas, crearObras, crearSolicitudes, fechaEnPalabras, TIPOS, CATEGORIAS } = Quorum;
const ADMIN = 'adm-gloria';
const CONJUNTOS = [
  { id: 'altos', nombre: 'Altos del Río', administradorId: ADMIN },
  { id: 'arboleda', nombre: 'La Arboleda', administradorId: ADMIN },
  { id: 'portal', nombre: 'Portal del Bosque', administradorId: ADMIN },
];
const nombreConjunto = (id) => CONJUNTOS.find((c) => c.id === id)?.nombre ?? id;

// Reloj simulado: la demo puede adelantar el tiempo para ver vencer los plazos.
let ms = 0;
const reloj = { ahora: () => new Date(ms) };
const fijar = (iso) => { ms = new Date(iso + '-05:00').getTime(); };

const tareas = crearTareasOperativas({
  reloj, conjuntos: CONJUNTOS,
  proveedoresFijos: [
    { conjuntoId: 'altos', categoria: 'eléctrico', proveedor: { nombre: 'Hernán, electricista', telefono: '3104567890' } },
    { conjuntoId: 'altos', categoria: 'plomería', proveedor: { nombre: 'Plomería Ríos', telefono: '3157778899' } },
    { conjuntoId: 'arboleda', categoria: 'bomba', proveedor: { nombre: 'Bombas del Valle', telefono: '3201112233' } },
    { conjuntoId: 'portal', categoria: 'ascensor', proveedor: { nombre: 'Ascensores Cali', telefono: '6023334455' } },
  ],
});
const obras = crearObras({ reloj, conjuntos: CONJUNTOS });
const solicitudes = crearSolicitudes({ reloj, conjuntos: CONJUNTOS });

const bandeja = []; // lo que Quorum deja listo para enviar o avisa a Gloria
const nombreDe = (para) => {
  if (!String(para).startsWith('+')) return para;
  for (const t of tareas.tareasDe(ADMIN)) {
    if (t.proveedor?.telefono === para) return t.proveedor.nombre;
    const r = t.reportes.find((x) => x.reportante.telefono === para); if (r) return r.reportante.nombre;
  }
  return para;
};
const anotar = (tipo, para, texto) => bandeja.unshift({ cuando: ms, tipo, para: nombreDe(para), texto });
const revisar = () => {
  for (const g of tareas.revisarPlazos()) {
    g.recordatorios.forEach((r) => anotar('whatsapp', r.para, r.texto));
    g.avisos.forEach((a) => anotar('aviso', 'Gloria', a.texto));
    g.preguntas.forEach((p) => anotar('whatsapp', p.para, p.texto));
    g.cierres.forEach((c) => anotar('aviso', 'Gloria', c.texto));
  }
};
const yaAvisadas = new Set();
const revisarSolicitudes = () => {
  for (const r of solicitudes.recordatoriosDe(ADMIN)) {
    const k = r.solicitudId + r.texto;
    if (!yaAvisadas.has(k)) { yaAvisadas.add(k); anotar('aviso', 'Gloria', r.texto); }
  }
};

// ---------- Datos de ejemplo, creados con la lógica real ----------
fijar('2026-11-20T09:00:00');
const salon = obras.registrarObra(ADMIN, 'altos', { nombre: 'Remodelación del salón social', proveedor: { nombre: 'Obras Martínez', telefono: '3187654321' }, valorAprobado: 18000000, fechaEntrega: '2026-12-20', aprobadoPor: 'Consejo, acta 11' });
for (const h of [['Demolición', '2026-11-28'], ['Pisos y enchapes', '2026-12-05'], ['Pintura y entrega', '2026-12-18']]) obras.agregarHito(ADMIN, salon.id, { nombre: h[0], fechaMeta: h[1] });
const terraza = obras.registrarObra(ADMIN, 'arboleda', { nombre: 'Impermeabilización de la terraza, Torre 2', proveedor: { nombre: 'Techos Seguros', telefono: '3009876543' }, valorAprobado: 9500000, fechaEntrega: '2026-12-07', aprobadoPor: 'Asamblea 2026' });
for (const h of [['Limpieza de la placa', '2026-11-25'], ['Manto y sellado', '2026-12-03']]) obras.agregarHito(ADMIN, terraza.id, { nombre: h[0], fechaMeta: h[1] });
const luces = obras.registrarObra(ADMIN, 'portal', { nombre: 'Luces nuevas en el parqueadero', proveedor: { nombre: 'Eléctricos JR', telefono: '3112223344' }, valorAprobado: 4200000, fechaEntrega: '2027-01-15' });
for (const h of [['Compra de materiales', '2026-12-15'], ['Instalación', '2027-01-10']]) obras.agregarHito(ADMIN, luces.id, { nombre: h[0], fechaMeta: h[1] });
fijar('2026-11-28T16:00:00');
obras.marcarHito(ADMIN, salon.id, obras.obrasDe(ADMIN, 'altos')[0].hitos[0].id);
obras.registrarCobro(ADMIN, salon.id, { monto: 6000000, fecha: '2026-11-28' });
obras.marcarHito(ADMIN, terraza.id, obras.obrasDe(ADMIN, 'arboleda')[0].hitos[0].id);
obras.registrarCobro(ADMIN, terraza.id, { monto: 4750000, fecha: '2026-11-28' });

fijar('2026-12-01T10:00:00');
solicitudes.registrarSolicitud(ADMIN, 'altos', { tipo: 'Petición', residente: { nombre: 'Jorge Castaño', telefono: '3165550101', torre: '1', apartamento: '204' }, descripcion: 'Pide copia del acta de la última asamblea.' });
fijar('2026-12-05T08:00:00');
const ascensor = tareas.recibirReporte({ conjuntoId: 'portal', zona: 'Ascensor Torre 1', categoria: 'ascensor', descripcion: 'La puerta del ascensor no cierra', reportante: { nombre: 'Pedro Lozano', telefono: '3176660202' } }).tarea;
tareas.asignar(ADMIN, ascensor.id);
tareas.programar(ADMIN, ascensor.id, '2026-12-06');
fijar('2026-12-06T15:00:00');
tareas.marcarHecha(ADMIN, ascensor.id, 'foto-ascensor.jpg');
fijar('2026-12-07T10:00:00');
solicitudes.registrarSolicitud(ADMIN, 'altos', { tipo: 'Queja o reclamo', residente: { nombre: 'Marta Ruiz', telefono: '3123334455', torre: '2', apartamento: '301' }, descripcion: 'Ruido del local 4 hasta la 1 de la mañana, varios fines de semana.' });
fijar('2026-12-08T08:00:00');
const bombillo = tareas.recibirReporte({ conjuntoId: 'altos', zona: 'Torre 3, pasillo piso 5', categoria: 'eléctrico', descripcion: 'Bombillo dañado, el pasillo queda oscuro', reportante: { nombre: 'Luz Gómez', telefono: '3001234567' } }).tarea;
anotar('whatsapp', 'Hernán, electricista', tareas.asignar(ADMIN, bombillo.id).mensaje.texto);
fijar('2026-12-09T08:30:00'); revisar();
fijar('2026-12-09T09:00:00');
const bomba = tareas.recibirReporte({ conjuntoId: 'arboleda', zona: 'Cuarto de bombas', categoria: 'bomba', descripcion: 'La bomba de agua suena muy duro', reportante: { nombre: 'Celador Arboleda', telefono: '3019998877' } }).tarea;
anotar('whatsapp', 'Bombas del Valle', tareas.asignar(ADMIN, bomba.id).mensaje.texto);
tareas.programar(ADMIN, bomba.id, '2026-12-11');
fijar('2026-12-09T14:00:00');
const fuga = tareas.recibirReporte({ conjuntoId: 'altos', zona: 'Portería', categoria: 'plomería', descripcion: 'Fuga en el lavamanos del baño', reportante: { nombre: 'Portero Altos', telefono: '3145556677' } }).tarea;
tareas.asignar(ADMIN, fuga.id); tareas.programar(ADMIN, fuga.id, '2026-12-09');
fijar('2026-12-09T17:00:00');
tareas.marcarHecha(ADMIN, fuga.id, 'foto-lavamanos.jpg').preguntas.forEach((p) => anotar('whatsapp', p.para, p.texto));
fijar('2026-12-10T08:00:00');
solicitudes.registrarSolicitud(ADMIN, 'arboleda', { tipo: 'Reparación', residente: { nombre: 'Ana Restrepo', telefono: '3189990011', torre: '4', apartamento: '502' }, descripcion: 'Filtración en el techo del baño cuando llueve.' });
fijar('2026-12-10T09:00:00'); revisar(); revisarSolicitudes();

// ---------- Utilidades de pantalla ----------
const ICONOS = __ICONOS__;
const ic = (n, t = 22) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n]}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ETQ = { rojo: 'triangle-alert', amarillo: 'clock', verde: 'check', neutra: 'users' };
const etiqueta = (color, texto) => `<span class="q-etiqueta ${color}">${ic(ETQ[color], 20)} ${esc(texto)}</span>`;
const plata = (n) => '$' + Math.round(n).toLocaleString('es-CO');
const hoy = () => new Date(ms - 5 * 3600000).toISOString().slice(0, 10);
const enPalabras = (f) => fechaEnPalabras(f, Number(hoy().slice(0, 4)));
const horaCali = (t) => new Date(t).toLocaleString('es-CO', { timeZone: 'America/Bogota', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const sumarDias = (f, d) => { const x = new Date(f + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };

const PASOS = ['Reportada', 'Asignada', 'Programada', 'Hecha', 'Cerrada'];
const colorTarea = (t) => t.motivosRojo.length ? 'rojo' : t.estado === 'Cerrada' ? 'verde' : t.estado === 'Reportada' ? 'amarillo' : null;
const textoTarea = (t) => t.motivosRojo.length ? ({ 'sin respuesta': 'Proveedor sin responder', 'no llegó': 'El proveedor no llegó', 'no quedó bien': 'No quedó bien' }[t.motivosRojo[0]]) : t.estado === 'Cerrada' ? 'Cerrada' : t.estado === 'Reportada' ? 'Sin proveedor' : null;
const colorSolicitud = (s) => s.estado === 'Respondida' ? 'verde' : s.vencida ? 'rojo' : s.fechaRespuesta <= sumarDias(hoy(), 2) ? 'amarillo' : null;
const textoSolicitud = (s) => s.estado === 'Respondida' ? 'Respondida' : s.vencida ? 'Vencida' : s.fechaRespuesta <= sumarDias(hoy(), 2) ? 'Vence pronto' : 'A tiempo';

function resumen(conjuntoId) {
  const ts = tareas.tareasDe(ADMIN, conjuntoId).filter((t) => t.estado !== 'Cerrada');
  const os = obras.obrasDe(ADMIN, conjuntoId).filter((o) => o.estado === 'En curso' && o.color);
  const ss = solicitudes.solicitudesDe(ADMIN, conjuntoId).filter((s) => s.estado !== 'Respondida');
  const rojo = ts.some((t) => t.motivosRojo.length) || os.some((o) => o.color === 'Rojo') || ss.some((s) => s.vencida);
  const pendientes = ts.length + os.length + ss.length;
  return { pendientes, estado: rojo ? 'rojo' : pendientes ? 'amarillo' : 'verde' };
}

function loPrimero() {
  const t = tareas.tareasDe(ADMIN).find((x) => x.motivosRojo.length);
  if (t) return { texto: `${t.descripcion} — ${t.zona}, ${nombreConjunto(t.conjuntoId)}`, ir: 'danos' };
  const o = obras.obrasDe(ADMIN).find((x) => x.color === 'Rojo');
  if (o) return { texto: `${o.nombre} pasó la fecha de entrega — ${nombreConjunto(o.conjuntoId)}`, ir: 'obras' };
  const s = solicitudes.solicitudesDe(ADMIN).find((x) => x.vencida && x.estado !== 'Respondida');
  if (s) return { texto: `Responder a ${s.residente.nombre}: ${s.tipo.toLowerCase()} ${s.numero}`, ir: 'solicitudes' };
  return null;
}

// ---------- Pantallas ----------
const V = {};
V.inicio = () => {
  const p = loPrimero();
  const primero = p ? `<section><h2 class="q-subtitulo">Lo primero de hoy</h2><div class="q-tarjeta q-primero">${etiqueta('rojo', 'Urgente')}<p>${esc(p.texto)}</p><div><a class="q-boton principal" href="#${p.ir}">Ver y resolver</a></div></div></section>`
    : `<section><h2 class="q-subtitulo">Lo primero de hoy</h2><div class="q-tarjeta"><p style="margin:0">Nada urgente. Todo va al día.</p></div></section>`;
  const conj = CONJUNTOS.map((c) => {
    const r = resumen(c.id);
    const txt = { rojo: 'Hay algo vencido', amarillo: 'Pendientes a tiempo', verde: 'Al día' }[r.estado];
    return `<li class="q-tarjeta q-conjunto"><div><div class="q-numero">${r.pendientes}</div><div class="q-numero-txt" style="text-align:center">pendientes</div></div><h3>${esc(c.nombre)}</h3>${etiqueta(r.estado, txt)}</li>`;
  }).join('');
  const msgs = bandeja.slice(0, 6).map((m) => `<li class="q-tarjeta q-msg"><div class="q-fila"><strong>${m.tipo === 'aviso' ? ic('triangle-alert', 20) + ' Aviso para usted' : ic('message-circle', 20) + ' WhatsApp listo para ' + esc(m.para)}</strong><span class="q-nota">${esc(horaCali(m.cuando))}</span></div><p>${esc(m.texto)}</p></li>`).join('');
  return `${primero}<h2 class="q-subtitulo">Tus conjuntos</h2><ul class="q-lista">${conj}</ul>
    <h2 class="q-subtitulo">Mensajes y avisos de Quorum</h2><p class="q-nota">Quorum los deja escritos; en esta demo no se envía nada por WhatsApp.</p><ul class="q-lista">${msgs || '<li class="q-nota">Todavía no hay mensajes.</li>'}</ul>`;
};

V.danos = () => {
  const lista = tareas.tareasDe(ADMIN).sort((a, b) => (b.motivosRojo.length - a.motivosRojo.length) || PASOS.indexOf(a.estado) - PASOS.indexOf(b.estado));
  const tarjetas = lista.map((t) => {
    const color = colorTarea(t);
    const pasos = PASOS.map((p) => `<li class="${PASOS.indexOf(p) <= PASOS.indexOf(t.estado) ? 'hecho' : ''}">${p}</li>`).join('');
    let acciones = '';
    if (t.estado === 'Reportada' || (t.estado === 'Asignada' && t.motivosRojo.includes('sin respuesta'))) acciones += `<button class="q-boton principal" data-a="asignar" data-id="${t.id}">${ic('send')} ${t.estado === 'Reportada' ? 'Avisar al proveedor' : 'Volver a escribirle'}</button>`;
    if (t.estado === 'Asignada' || t.estado === 'Programada') acciones += `<form class="q-fecha" data-a="programar" data-id="${t.id}"><label>Fecha de visita <input type="date" name="f" min="${hoy()}" value="${t.fechaVisita ?? sumarDias(hoy(), 1)}" required></label><button class="q-boton secundario chico">${t.estado === 'Programada' ? 'Cambiar fecha' : 'Guardar fecha'}</button></form>`;
    if (t.estado === 'Programada') acciones += `<button class="q-boton principal" data-a="hecha" data-id="${t.id}">${ic('camera')} Ya lo arreglaron (con foto)</button>`;
    if (t.estado === 'Hecha') {
      const r = t.reportes[0].reportante;
      acciones += `<p class="q-nota" style="margin:0">Le preguntamos a ${esc(r.nombre)} si quedó bien. Si nadie dice que no en 48 horas, se cierra sola. Simule su respuesta:</p><div class="q-fila" style="justify-content:flex-start"><button class="q-boton secundario chico" data-a="si" data-id="${t.id}">Responde «sí»</button><button class="q-boton secundario chico" data-a="no" data-id="${t.id}">Responde «no quedó bien»</button></div>`;
    }
    return `<li class="q-tarjeta"><div class="q-fila"><h3>${esc(t.descripcion)}</h3>${color ? etiqueta(color, textoTarea(t)) : ''}</div>
      <p class="q-nota" style="margin:.25rem 0 0">${esc(nombreConjunto(t.conjuntoId))} · ${esc(t.zona)} · lo reportó ${esc(t.reportes.map((r) => r.reportante.nombre).join(', '))}${t.proveedor ? ' · proveedor: ' + esc(t.proveedor.nombre) : ''}${t.fechaVisita ? ' · visita ' + esc(enPalabras(t.fechaVisita)) : ''}</p>
      <ol class="q-pasos">${pasos}</ol><div class="q-acciones">${acciones}</div></li>`;
  }).join('');
  const opc = (arr) => arr.map((x) => `<option>${esc(x)}</option>`).join('');
  return `<p class="q-nota">Cada daño que llega por WhatsApp se vuelve una tarea con dueño y plazo.</p><ul class="q-lista">${tarjetas}</ul>
  <details class="q-tarjeta q-simular"><summary>${ic('message-circle')} Simular un daño que llega por WhatsApp</summary>
  <form data-a="reporte" class="q-form">
    <label>Conjunto <select name="c">${CONJUNTOS.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
    <label>Qué pasó <input name="d" required value="Se fue la luz en la portería"></label>
    <label>Dónde <input name="z" required value="Portería"></label>
    <label>Tipo de daño <select name="k">${opc(CATEGORIAS)}</select></label>
    <label>Quién escribe <input name="n" required value="Rosa Mejía"></label>
    <label>Su celular <input name="t" required inputmode="tel" value="3105551212"></label>
    <button class="q-boton principal">Llega el mensaje</button></form></details>`;
};

V.obras = () => {
  const lista = obras.obrasDe(ADMIN).sort((a, b) => ({ Rojo: 0, Amarillo: 1 }[a.color] ?? 2) - ({ Rojo: 0, Amarillo: 1 }[b.color] ?? 2));
  return `<ul class="q-lista">${lista.map((o) => {
    const listos = o.hitos.filter((h) => h.listo).length;
    const pct = o.hitos.length ? Math.round((listos / o.hitos.length) * 100) : 0;
    const et = o.estado === 'Terminada' ? etiqueta('verde', 'Terminada') : o.color === 'Rojo' ? etiqueta('rojo', 'Pasó la entrega') : o.color === 'Amarillo' ? etiqueta('amarillo', 'Hito atrasado') : etiqueta('verde', 'Al día');
    const hitos = o.hitos.map((h) => `<li><label class="q-hito"><input type="checkbox" data-a="hito" data-id="${o.id}" data-h="${h.id}" ${h.listo ? 'checked' : ''} ${o.estado !== 'En curso' ? 'disabled' : ''}> <span>${esc(h.nombre)}</span>${h.fechaMeta ? `<span class="q-nota">meta ${esc(enPalabras(h.fechaMeta))}</span>` : ''}</label></li>`).join('');
    return `<li class="q-tarjeta"><div class="q-fila"><h3>${esc(o.nombre)}</h3>${et}</div>
      <p class="q-nota" style="margin:.25rem 0 0">${esc(nombreConjunto(o.conjuntoId))} · ${esc(o.proveedor.nombre)} · entrega ${esc(enPalabras(o.fechaEntrega))}</p>
      ${o.motivosColor.length ? `<p style="margin:.5rem 0 0">Por qué: ${esc(o.motivosColor.join('; '))}</p>` : ''}
      <div class="q-barra" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance de la obra"><span style="width:${pct}%"></span></div>
      <p class="q-nota" style="margin:0">Obra hecha: ${listos} de ${o.hitos.length} hitos</p>
      <ul class="q-hitos">${hitos}</ul>
      <div class="q-cifras"><div><span class="q-nota">Aprobado</span><strong class="q-monto">${plata(o.valorAprobado)}</strong></div><div><span class="q-nota">Pagado</span><strong class="q-monto">${plata(o.cobrado)}</strong></div><div><span class="q-nota">Falta</span><strong class="q-monto">${plata(o.porCobrar)}</strong></div></div>
      ${o.estado === 'En curso' ? `<div class="q-acciones"><form class="q-fecha" data-a="cobro" data-id="${o.id}"><label>Registrar un pago <input name="m" inputmode="numeric" placeholder="Ej: 2000000" required></label><button class="q-boton secundario chico">Guardar pago</button></form><button class="q-boton secundario" data-a="terminar" data-id="${o.id}">${ic('check')} Marcar terminada</button></div>` : ''}</li>`;
  }).join('')}</ul>`;
};

V.solicitudes = () => {
  const lista = solicitudes.solicitudesDe(ADMIN).sort((a, b) => (a.estado === 'Respondida') - (b.estado === 'Respondida') || a.fechaRespuesta.localeCompare(b.fechaRespuesta));
  return `<p class="q-nota">La ley da un plazo para responder. Quorum cuenta solo los días hábiles, con festivos de Colombia.</p><ul class="q-lista">${lista.map((s) => {
    const c = colorSolicitud(s);
    let acciones = '';
    if (s.estado === 'Recibida') acciones += `<button class="q-boton secundario chico" data-a="tramite" data-id="${s.id}">Ya estoy en eso</button>`;
    if (s.estado !== 'Respondida') acciones += `<form class="q-form" data-a="responder" data-id="${s.id}"><label>Respuesta para ${esc(s.residente.nombre)} <textarea name="r" required rows="3"></textarea></label><button class="q-boton principal">${ic('send')} Responder</button></form>`;
    return `<li class="q-tarjeta"><div class="q-fila"><h3>${esc(s.tipo)} de ${esc(s.residente.nombre)}</h3>${c ? etiqueta(c, textoSolicitud(s)) : ''}</div>
      <p class="q-nota" style="margin:.25rem 0 0">${esc(nombreConjunto(s.conjuntoId))} · Torre ${esc(s.residente.torre)}, apto ${esc(s.residente.apartamento)} · radicado ${esc(s.numero)} · ${esc(s.estado)}</p>
      <div class="q-cita">${esc(s.descripcion)}</div>
      <p style="margin:0">${s.estado === 'Respondida' ? 'Respondida.' : `Hay que responder a más tardar <strong>${esc(enPalabras(s.fechaRespuesta))}</strong>.`}</p>
      ${s.respuesta ? `<p class="q-nota">Respuesta: ${esc(s.respuesta.texto)}</p>` : ''}
      <div class="q-acciones">${acciones}</div></li>`;
  }).join('')}</ul>
  <details class="q-tarjeta q-simular"><summary>${ic('message-circle')} Simular una solicitud que llega por WhatsApp</summary>
  <form data-a="solicitud" class="q-form">
    <label>Conjunto <select name="c">${CONJUNTOS.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
    <label>Tipo <select name="k">${TIPOS.map((x) => `<option>${esc(x)}</option>`).join('')}</select></label>
    <label>Qué pide <input name="d" required value="Que poden los árboles del sendero"></label>
    <label>Quién escribe <input name="n" required value="Camilo Vélez"></label>
    <label>Torre <input name="to" value="5"></label><label>Apartamento <input name="ap" value="101"></label>
    <label>Su celular <input name="t" required inputmode="tel" value="3176543210"></label>
    <button class="q-boton principal">Llega el mensaje</button></form></details>`;
};

const TITULOS = { inicio: 'Buenos días, Gloria', danos: 'Daños', obras: 'Obras', solicitudes: 'Solicitudes' };
const main = document.getElementById('principal');
const reloJ = document.getElementById('reloj');
let aviso = null, avisoT = null;
function avisar(texto, error = false) {
  const el = document.getElementById('aviso');
  el.textContent = texto; el.className = 'q-aviso' + (error ? ' error' : ''); el.hidden = false;
  clearTimeout(avisoT); avisoT = setTimeout(() => { el.hidden = true; }, 6000);
}
function pintar() {
  const v = V[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
  document.querySelectorAll('.q-menu a').forEach((a) => a.toggleAttribute('data-activo', a.getAttribute('href') === '#' + v));
  document.title = (v === 'inicio' ? 'Inicio' : TITULOS[v]) + ' — Quorum (demo)';
  main.innerHTML = `<header class="q-cabecera"><h1 class="q-titulo">${TITULOS[v]}</h1></header>` + V[v]();
  reloJ.textContent = horaCali(ms);
}
function hacer(fn, ok) {
  try { const r = fn(); revisar(); revisarSolicitudes(); pintar(); if (ok) avisar(typeof ok === 'function' ? ok(r) : ok); }
  catch (e) { avisar(e.message === 'no encontrado' ? 'No se encontró.' : e.message, true); }
}
const buscarTarea = (id) => tareas.tareasDe(ADMIN).find((t) => t.id === id);

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-a]'); if (!b || b.tagName === 'FORM' || b.tagName === 'INPUT') return;
  const id = b.dataset.id, a = b.dataset.a;
  if (a === 'asignar') hacer(() => { const r = tareas.asignar(ADMIN, id); anotar('whatsapp', r.tarea.proveedor.nombre, r.mensaje.texto); return r; }, (r) => `Mensaje listo para ${r.tarea.proveedor.nombre}`);
  if (a === 'hecha') hacer(() => { const r = tareas.marcarHecha(ADMIN, id, 'foto-del-arreglo.jpg'); r.preguntas.forEach((p) => anotar('whatsapp', p.para, p.texto)); return r; }, 'Marcada como hecha. Le preguntamos al vecino si quedó bien.');
  if (a === 'si' || a === 'no') hacer(() => { const t = buscarTarea(id); const r = tareas.responderArreglo(t.conjuntoId, id, t.reportes[0].reportante.telefono, a === 'si', a === 'no' ? { comentario: 'Sigue igual' } : undefined); if (r.aviso) anotar('aviso', 'Gloria', r.aviso.texto); }, a === 'si' ? 'El vecino dijo que quedó bien.' : 'Volvió a rojo: hay que hablar con el proveedor.');
  if (a === 'terminar') hacer(() => obras.marcarTerminada(ADMIN, id), 'Obra terminada.');
  if (a === 'tramite') hacer(() => solicitudes.ponerEnTramite(ADMIN, id), 'Quedó en trámite.');
  if (a === 'dia') hacer(() => { ms += 86400000; }, () => 'Pasó un día: ' + horaCali(ms));
  if (a === 'horas') hacer(() => { ms += 3 * 3600000; }, () => 'Pasaron 3 horas: ' + horaCali(ms));
});
document.addEventListener('change', (ev) => {
  const c = ev.target; if (c.dataset.a !== 'hito') return;
  hacer(() => c.checked ? obras.marcarHito(ADMIN, c.dataset.id, c.dataset.h) : obras.desmarcarHito(ADMIN, c.dataset.id, c.dataset.h), c.checked ? 'Hito listo.' : 'Hito desmarcado.');
});
document.addEventListener('submit', (ev) => {
  const f = ev.target; ev.preventDefault();
  const d = Object.fromEntries(new FormData(f)); const id = f.dataset.id;
  if (f.dataset.a === 'programar') hacer(() => tareas.programar(ADMIN, id, d.f), 'Fecha de visita guardada.');
  if (f.dataset.a === 'cobro') hacer(() => obras.registrarCobro(ADMIN, id, { monto: Number(String(d.m).replace(/\D/g, '')), fecha: hoy() }), 'Pago registrado.');
  if (f.dataset.a === 'responder') hacer(() => { const s = solicitudes.responder(ADMIN, id, d.r); if (s.respuesta) anotar('whatsapp', s.residente.nombre, s.respuesta.texto); }, 'Respuesta lista para enviar.');
  if (f.dataset.a === 'reporte') hacer(() => tareas.recibirReporte({ conjuntoId: d.c, zona: d.z, categoria: d.k, descripcion: d.d, reportante: { nombre: d.n, telefono: d.t } }), (r) => r.esNueva ? 'Llegó un daño nuevo.' : 'Ya existía: se sumó al mismo daño.');
  if (f.dataset.a === 'solicitud') hacer(() => { const s = solicitudes.registrarSolicitud(ADMIN, d.c, { tipo: d.k, descripcion: d.d, residente: { nombre: d.n, telefono: d.t, torre: d.to, apartamento: d.ap } }); anotar('whatsapp', s.residente.nombre, s.acuse.texto); return s; }, (s) => `Radicado ${s.numero}. Respuesta a más tardar ${enPalabras(s.fechaRespuesta)}.`);
});
document.getElementById('tema').addEventListener('click', () => {
  const h = document.documentElement; const actual = h.dataset.tema ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro');
  h.dataset.tema = actual === 'claro' ? 'oscuro' : 'claro';
});
document.querySelectorAll('[data-ic]').forEach((e) => { e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic, +e.dataset.t || 24)); });
addEventListener('hashchange', () => { pintar(); scrollTo(0, 0); });
pintar();
}
