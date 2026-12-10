{
const { crearTareasOperativas, crearObras, crearSolicitudes, fechaEnPalabras, TIPOS, CATEGORIAS } = Quorum;
const ADMIN = 'adm-gloria';
const CONJUNTOS = [
  { id: 'altos', nombre: 'Altos del Río', administradorId: ADMIN },
  { id: 'arboleda', nombre: 'La Arboleda', administradorId: ADMIN },
  { id: 'portal', nombre: 'Portal del Bosque', administradorId: ADMIN },
  { id: 'samanes', nombre: 'Los Samanes', administradorId: ADMIN },
  { id: 'ceibas', nombre: 'Torres de las Ceibas', administradorId: ADMIN },
  { id: 'mirador', nombre: 'Mirador de Pance', administradorId: ADMIN },
  { id: 'guaduales', nombre: 'Los Guaduales', administradorId: ADMIN },
];
const nombreConjunto = (id) => CONJUNTOS.find((c) => c.id === id)?.nombre ?? id;

const PROVEEDORES = [];
const fijo = (c, cat, nombre, tel) => PROVEEDORES.push({ conjuntoId: c, categoria: cat, proveedor: { nombre, telefono: tel } });
for (const c of CONJUNTOS.map((x) => x.id)) {
  fijo(c, 'eléctrico', c === 'altos' ? 'Hernán, electricista' : 'Eléctricos JR', c === 'altos' ? '3104567890' : '3112223344');
  fijo(c, 'plomería', 'Plomería Ríos', '3157778899');
  fijo(c, 'ascensor', 'Ascensores Cali', '6023334455');
  fijo(c, 'bomba', 'Bombas del Valle', '3201112233');
  fijo(c, 'planta', 'Plantas y Energía', '3109990000');
}
const tieneFijo = (c, cat) => PROVEEDORES.some((p) => p.conjuntoId === c && p.categoria === cat);
const sumarDiasCali = (f, d) => { const x = new Date(f.slice(0, 10) + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10) + 'T18:00'; };
// Reloj simulado: la demo puede adelantar el tiempo para ver vencer los plazos.
let ms = 0;
const reloj = { ahora: () => new Date(ms) };
const fijar = (iso) => { ms = new Date(iso + '-05:00').getTime(); };

const tareas = crearTareasOperativas({
  reloj, conjuntos: CONJUNTOS,
  proveedoresFijos: PROVEEDORES,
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
// Cada evento corre con el reloj en su fecha (hora de Cali), en orden.
const ev = [];
const en = (iso, fn) => ev.push([iso, fn]);
const ids = {};
const t = (k) => ids[k].id;

// Daños: [clave, fecha, conjunto, zona, categoría, descripción, quien, celular]
const DANOS = [
  ['sifon', '2026-11-28T07:40', 'altos', 'Cuarto de basuras, Torre 1', 'plomería', 'Sifón tapado, sale mal olor', 'Portero Altos', '3145556677'],
  ['humedad', '2026-12-01T09:10', 'ceibas', 'Torre 2, apto 1203', 'plomería', 'Humedad en el techo del baño', 'Óscar Benítez', '3204448811'],
  ['camaraB', '2026-12-03T10:00', 'samanes', 'Ascensor Torre B', 'ascensor', 'El ascensor se detiene entre los pisos 7 y 8', 'Lucía Cárdenas', '3008712345'],
  ['tomas', '2026-12-04T08:20', 'guaduales', 'Gimnasio', 'eléctrico', 'Los tomas del gimnasio no tienen corriente', 'Andrés Polanco', '3159081234'],
  ['ascensorP', '2026-12-05T08:00', 'portal', 'Ascensor Torre 1', 'ascensor', 'La puerta del ascensor no cierra', 'Pedro Lozano', '3176660202'],
  ['aire', '2026-12-07T11:00', 'samanes', 'Salón social', 'eléctrico', 'El aire acondicionado no enfría', 'Administración Samanes', '3012223344'],
  ['bombillo', '2026-12-08T08:00', 'altos', 'Torre 3, pasillo piso 5', 'eléctrico', 'Bombillo dañado, el pasillo queda oscuro', 'Luz Gómez', '3001234567'],
  ['bomba', '2026-12-09T09:00', 'arboleda', 'Cuarto de bombas', 'bomba', 'La bomba de agua suena muy duro', 'Celador Arboleda', '3019998877'],
  ['camara', '2026-12-09T09:30', 'mirador', 'Portería', 'seguridad', 'La cámara de la entrada no graba', 'Portero Mirador', '3138887766'],
  ['fuga', '2026-12-09T10:00', 'altos', 'Portería', 'plomería', 'Fuga en el lavamanos del baño', 'Portero Altos', '3145556677'],
  ['presion', '2026-12-09T11:00', 'portal', 'Torre 3, pisos altos', 'bomba', 'Baja presión del agua en los pisos 10 a 12', 'Fabio Arango', '3162227788'],
  ['boton', '2026-12-09T15:00', 'mirador', 'Ascensor Torre 1', 'ascensor', 'El botón del piso 4 no funciona', 'Sandra Muñoz', '3117776655'],
  ['planta', '2026-12-09T18:00', 'ceibas', 'Cuarto de la planta eléctrica', 'planta', 'La planta no arrancó en el corte de luz', 'Celador Ceibas', '3026665544'],
  ['planta2', '2026-12-09T19:30', 'ceibas', 'cuarto de la planta eléctrica', 'planta', 'Anoche no prendió la planta, quedamos a oscuras', 'Gloria Patiño', '3185554433'],
  ['piscina', '2026-12-10T06:50', 'samanes', 'Piscina', 'aseo', 'Hojas y mugre en la piscina', 'Hernando Ruiz', '3043332211'],
  ['lampara', '2026-12-10T07:30', 'arboleda', 'Parqueadero sótano', 'eléctrico', 'Una lámpara parpadea toda la noche', 'Camila Ortiz', '3051119988'],
  ['rama', '2026-12-10T08:15', 'altos', 'Sendero de zonas verdes', 'otro', 'Rama grande a punto de caer sobre el sendero', 'Jaime Escobar', '3196664422'],
];
for (const [k, f, c, z, cat, d, n, tel] of DANOS) en(f, () => {
  const r = tareas.recibirReporte({ conjuntoId: c, zona: z, categoria: cat, descripcion: d, reportante: { nombre: n, telefono: tel } });
  ids[k] = r.tarea;
});
const pasos = {
  sifon: [['2026-11-28T08:00', 'a'], ['2026-11-28T10:00', 'p', '2026-11-29'], ['2026-11-29T15:00', 'h']],
  humedad: [['2026-12-01T10:00', 'a'], ['2026-12-01T14:00', 'p', '2026-12-02'], ['2026-12-02T16:00', 'h'], ['2026-12-03T08:00', 'no', 'Óscar Benítez', '3204448811', 'Sigue la mancha y gotea']],
  camaraB: [['2026-12-03T10:30', 'a'], ['2026-12-03T16:00', 'p', '2026-12-07']],
  tomas: [['2026-12-04T09:00', 'a'], ['2026-12-04T11:00', 'p', '2026-12-05'], ['2026-12-05T12:00', 'h'], ['2026-12-05T20:00', 'si', 'Andrés Polanco', '3159081234']],
  ascensorP: [['2026-12-05T08:30', 'a'], ['2026-12-05T10:00', 'p', '2026-12-06'], ['2026-12-06T15:00', 'h']],
  aire: [['2026-12-07T11:30', 'a'], ['2026-12-07T17:00', 'p', '2026-12-12']],
  bombillo: [['2026-12-08T08:05', 'a']],
  bomba: [['2026-12-09T09:05', 'a'], ['2026-12-09T12:00', 'p', '2026-12-11']],
  fuga: [['2026-12-09T10:10', 'a'], ['2026-12-09T11:00', 'p', '2026-12-09'], ['2026-12-09T17:00', 'h']],
  presion: [['2026-12-09T11:30', 'a'], ['2026-12-09T16:00', 'p', '2026-12-14']],
  boton: [['2026-12-09T15:10', 'a']],
  planta: [['2026-12-09T18:10', 'a']],
};
for (const [k, lista] of Object.entries(pasos)) for (const [f, op, x, y, z] of lista) en(f, () => {
  if (op === 'a') { const r = tareas.asignar(ADMIN, t(k)); anotar('whatsapp', r.tarea.proveedor.nombre, r.mensaje.texto); }
  if (op === 'p') tareas.programar(ADMIN, t(k), x);
  if (op === 'h') tareas.marcarHecha(ADMIN, t(k), 'foto.jpg').preguntas.forEach((q) => anotar('whatsapp', q.para, q.texto));
  if (op === 'si' || op === 'no') { const r = tareas.responderArreglo(ids[k].conjuntoId, t(k), y, op === 'si', { comentario: z, nombre: x }); if (r.aviso) anotar('aviso', 'Gloria', r.aviso.texto); }
});

// Obras: se registran el 15 de octubre y avanzan después.
const OBRAS = [
  { k: 'salon', c: 'altos', n: 'Remodelación del salón social', p: ['Obras Martínez', '3187654321'], v: 18000000, e: '2026-12-20', a: 'Consejo, acta 11',
    h: [['Demolición', '2026-11-28', '2026-11-27'], ['Pisos y enchapes', '2026-12-05'], ['Pintura y entrega', '2026-12-18']],
    co: [[6000000, '2026-11-28']], ad: [[1200000, '2026-12-04', 'Tubería rota que apareció bajo el piso']] },
  { k: 'terraza', c: 'arboleda', n: 'Impermeabilización de la terraza, Torre 2', p: ['Techos Seguros', '3009876543'], v: 9500000, e: '2026-12-07', a: 'Asamblea 2026',
    h: [['Limpieza de la placa', '2026-11-25', '2026-11-24'], ['Manto y sellado', '2026-12-03']],
    co: [[4750000, '2026-11-28'], [4750000, '2026-11-28', 'anular']] },
  { k: 'luces', c: 'portal', n: 'Luces nuevas en el parqueadero', p: ['Eléctricos JR', '3112223344'], v: 4200000, e: '2027-01-15',
    h: [['Compra de materiales', '2026-12-15'], ['Instalación', '2027-01-10']], co: [] },
  { k: 'fachada', c: 'samanes', n: 'Pintura de fachada, Torres A y B', p: ['Pinturas del Pacífico', '3168889900'], v: 42000000, e: '2027-02-28', a: 'Asamblea extraordinaria',
    h: [['Andamios y lavado', '2026-11-20', '2026-11-18'], ['Torre A', '2026-12-20'], ['Torre B', '2027-02-15']],
    co: [[12600000, '2026-11-05'], [8000000, '2026-12-01']], ad: [[2500000, '2026-11-25', 'Resanar grietas en la Torre A', true], [3000000, '2026-12-02', 'Pintar barandas, no estaba en el contrato', false]] },
  { k: 'motor', c: 'ceibas', n: 'Cambio del motor del ascensor, Torre 1', p: ['Ascensores Cali', '6023334455'], v: 27000000, e: '2026-12-15', a: 'Consejo, acta 7',
    h: [['Pedido del motor', '2026-11-15', '2026-11-14'], ['Instalación', '2026-12-08'], ['Certificación', '2026-12-14']],
    co: [[13500000, '2026-11-15']] },
  { k: 'cancha', c: 'mirador', n: 'Arreglo de la cancha múltiple', p: ['Deportes y Pisos SAS', '3127771122'], v: 8000000, e: '2026-12-01',
    h: [['Demarcación vieja retirada', '2026-11-10', '2026-11-09'], ['Piso nuevo', '2026-11-25', '2026-11-26'], ['Aros y mallas', '2026-11-30']],
    co: [[4000000, '2026-11-12']], ad: [[600000, '2026-11-27', 'Cambio de una malla rota']] },
  { k: 'tanque', c: 'altos', n: 'Impermeabilización del tanque de agua', p: ['Techos Seguros', '3009876543'], v: 6300000, e: '2026-11-30', a: 'Consejo, acta 10',
    h: [['Vaciado y lavado', '2026-11-05', '2026-11-04'], ['Recubrimiento', '2026-11-20', '2026-11-19']],
    co: [[3150000, '2026-10-20'], [3150000, '2026-11-25']], fin: '2026-11-25T17:00' },
  { k: 'parque', c: 'portal', n: 'Cerramiento del parque infantil', p: ['Mallas y Cercas', '3174445566'], v: 11500000, e: '2027-01-30',
    h: [['Postes', '2026-12-04', '2026-12-03'], ['Malla', '2026-12-22'], ['Puerta con seguro', '2027-01-20']],
    co: [[5750000, '2026-12-01']], ad: [[850000, '2026-12-08', 'Diez metros más de malla para cerrar la esquina']] },
];
en('2026-10-15T09:00', () => {
  for (const o of OBRAS) {
    ids[o.k] = obras.registrarObra(ADMIN, o.c, { nombre: o.n, proveedor: { nombre: o.p[0], telefono: o.p[1] }, valorAprobado: o.v, fechaEntrega: o.e, aprobadoPor: o.a });
    for (const [n, meta] of o.h) obras.agregarHito(ADMIN, t(o.k), { nombre: n, fechaMeta: meta });
  }
});
for (const o of OBRAS) {
  o.h.forEach(([, , listo], i) => listo && en(listo + 'T16:00', () => obras.marcarHito(ADMIN, t(o.k), obras.obrasDe(ADMIN, o.c).find((x) => x.id === t(o.k)).hitos[i].id)));
  for (const [m, f, anular] of o.co) en(f + 'T17:00', () => {
    const r = obras.registrarCobro(ADMIN, t(o.k), { monto: m, fecha: f });
    if (anular) obras.anularCobro(ADMIN, t(o.k), r.cobros.at(-1).id);
  });
  for (const [m, f, motivo, aprobado] of o.ad ?? []) en(f + 'T10:00', () => {
    const r = obras.registrarCobroAdicional(ADMIN, t(o.k), { monto: m, fecha: f, motivo });
    if (aprobado !== undefined) obras.resolverCobroAdicional(ADMIN, t(o.k), r.cobrosAdicionales.at(-1).id, aprobado);
  });
  if (o.fin) en(o.fin, () => obras.marcarTerminada(ADMIN, t(o.k)));
}

// Solicitudes: Los Samanes da 5 días hábiles; hay residentes prioritarios.
en('2026-10-01T08:00', () => {
  solicitudes.configurarPlazo(ADMIN, 'samanes', 5);
  solicitudes.marcarPrioritario(ADMIN, 'portal', '3109876501');
  solicitudes.marcarPrioritario(ADMIN, 'ceibas', '3201239876');
  solicitudes.marcarPrioritario(ADMIN, 'altos', '3138765432');
});
// [fecha, conjunto, tipo, quien, celular, torre, apto, descripción, en trámite?, respuesta?]
const SOLICITUDES = [
  ['2026-11-25T09:00', 'guaduales', 'Petición', 'Rubén Lasso', '3006543210', '2', '402', 'Pide el reglamento de propiedad horizontal en PDF.', '2026-11-26T10:00', 'Le enviamos el reglamento a su WhatsApp.'],
  ['2026-11-30T11:00', 'arboleda', 'Sugerencia', 'Valentina Mora', '3045678901', '1', '105', 'Poner un bicicletero junto a la portería.', null, 'Gracias, lo llevamos al consejo de diciembre.'],
  ['2026-12-01T10:00', 'altos', 'Petición', 'Jorge Castaño', '3165550101', '1', '204', 'Pide copia del acta de la última asamblea.'],
  ['2026-12-02T15:00', 'portal', 'Convivencia', 'Patricia Ossa', '3157894561', '3', '701', 'Un vecino pasea el perro sin bozal por las zonas comunes.', '2026-12-02T16:00', 'Hablamos con el propietario del perro y le recordamos el reglamento.'],
  ['2026-12-03T08:30', 'ceibas', 'Petición', 'Mauricio Lenis', '3112345670', '1', '802', 'Necesita el paz y salvo para vender el apartamento.', '2026-12-04T11:00'],
  ['2026-12-04T16:00', 'samanes', 'Queja o reclamo', 'Diana Velasco', '3023456789', 'B', '1104', 'Le cobraron parqueadero de visitantes a su mamá.'],
  ['2026-12-07T10:00', 'altos', 'Queja o reclamo', 'Marta Ruiz', '3123334455', '2', '301', 'Ruido del local 4 hasta la 1 de la mañana, varios fines de semana.'],
  ['2026-12-08T09:00', 'mirador', 'Queja o reclamo', 'Felipe Rentería', '3134567892', '3', '203', 'Basura acumulada en el shut de la Torre 3 desde el domingo.', '2026-12-09T08:00'],
  ['2026-12-09T08:00', 'portal', 'Petición', 'Carmen Viveros', '3109876501', '2', '101', 'Pide una rampa en la entrada de la Torre 2; usa caminador.'],
  ['2026-12-09T10:00', 'samanes', 'Reparación', 'Esteban Gil', '3056781234', 'A', '305', 'La puerta del parqueadero se queda abierta.'],
  ['2026-12-09T14:00', 'altos', 'Sugerencia', 'Natalia Quintero', '3147891234', '4', '902', 'Abrir el gimnasio hasta las 10 de la noche.'],
  ['2026-12-10T07:00', 'ceibas', 'Reparación', 'Rosalba Díaz', '3201239876', '2', '102', 'Las barandas de la escalera están sueltas; anda en silla de ruedas.'],
  ['2026-12-10T08:00', 'arboleda', 'Reparación', 'Ana Restrepo', '3189990011', '4', '502', 'Filtración en el techo del baño cuando llueve.'],
  ['2026-12-10T08:30', 'portal', 'Convivencia', 'Germán Ocampo', '3178901234', '1', '804', 'Fiestas en el 803 hasta las 3 de la mañana.'],
];
for (const [f, c, tipo, n, tel, to, ap, d, tramite, resp] of SOLICITUDES) {
  en(f, () => { const s = solicitudes.registrarSolicitud(ADMIN, c, { tipo, residente: { nombre: n, telefono: tel, torre: to, apartamento: ap }, descripcion: d }); ids[f + c] = s; anotar('whatsapp', n, s.acuse.texto); });
  if (tramite) en(tramite, () => solicitudes.ponerEnTramite(ADMIN, ids[f + c].id));
  if (resp) en(sumarDiasCali(f, 1), () => { const s = solicitudes.responder(ADMIN, ids[f + c].id, resp); if (s.respuesta) anotar('whatsapp', n, s.respuesta.texto); });
}

ev.sort((a, b) => a[0].localeCompare(b[0]));
for (const [f, fn] of ev) { fijar(f.length === 16 ? f + ':00' : f); fn(); revisar(); }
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
let filtro = '';
const filtrar = (x) => !filtro || x.conjuntoId === filtro;
const selectorConjunto = () => `<label class="q-filtro">Ver <select data-filtro>${['<option value="">Todos los conjuntos</option>', ...CONJUNTOS.map((c) => `<option value="${c.id}" ${c.id === filtro ? 'selected' : ''}>${esc(c.nombre)}</option>`)].join('')}</select></label>`;
V.inicio = () => {
  const p = loPrimero();
  const primero = p ? `<section><h2 class="q-subtitulo">Lo primero de hoy</h2><div class="q-tarjeta q-primero">${etiqueta('rojo', 'Urgente')}<p>${esc(p.texto)}</p><div><a class="q-boton principal" href="#${p.ir}">Ver y resolver</a></div></div></section>`
    : `<section><h2 class="q-subtitulo">Lo primero de hoy</h2><div class="q-tarjeta"><p style="margin:0">Nada urgente. Todo va al día.</p></div></section>`;
  const conj = CONJUNTOS.map((c) => {
    const r = resumen(c.id);
    const txt = { rojo: 'Hay algo vencido', amarillo: 'Pendientes a tiempo', verde: 'Al día' }[r.estado];
    return `<li class="q-tarjeta q-conjunto"><div><div class="q-numero">${r.pendientes}</div><div class="q-numero-txt" style="text-align:center">pendientes</div></div><h3>${esc(c.nombre)}</h3>${etiqueta(r.estado, txt)}</li>`;
  }).join('');
  const msgs = bandeja.slice(0, 10).map((m) => `<li class="q-tarjeta q-msg"><div class="q-fila"><strong>${m.tipo === 'aviso' ? ic('triangle-alert', 20) + ' Aviso para usted' : ic('message-circle', 20) + ' WhatsApp listo para ' + esc(m.para)}</strong><span class="q-nota">${esc(horaCali(m.cuando))}</span></div><p>${esc(m.texto)}</p></li>`).join('');
  return `${primero}<h2 class="q-subtitulo">Tus conjuntos</h2><ul class="q-lista">${conj}</ul>
    <h2 class="q-subtitulo">Mensajes y avisos de Quorum</h2><p class="q-nota">Quorum los deja escritos; en esta demo no se envía nada por WhatsApp.</p><ul class="q-lista">${msgs || '<li class="q-nota">Todavía no hay mensajes.</li>'}</ul>`;
};

V.danos = () => {
  const lista = tareas.tareasDe(ADMIN).filter(filtrar).sort((a, b) => (b.motivosRojo.length - a.motivosRojo.length) || PASOS.indexOf(a.estado) - PASOS.indexOf(b.estado));
  const tarjetas = lista.map((t) => {
    const color = colorTarea(t);
    const pasos = PASOS.map((p) => `<li class="${PASOS.indexOf(p) <= PASOS.indexOf(t.estado) ? 'hecho' : ''}">${p}</li>`).join('');
    let acciones = '';
    if (t.estado === 'Reportada' && !tieneFijo(t.conjuntoId, t.categoria)) acciones += `<p class="q-nota" style="margin:0;width:100%">Este tipo de daño no tiene proveedor fijo en el conjunto. Escoja a quién escribirle:</p><form class="q-fecha" data-a="otro" data-id="${t.id}"><label>Nombre <input name="n" required placeholder="Ej: Jardines El Edén"></label><label>Celular <input name="t" required inputmode="tel" placeholder="Ej: 3101234567"></label><button class="q-boton principal chico">${ic('send')} Escribirle</button></form>`;
    else if (t.estado === 'Reportada' || (t.estado === 'Asignada' && t.motivosRojo.includes('sin respuesta'))) acciones += `<button class="q-boton principal" data-a="asignar" data-id="${t.id}">${ic('send')} ${t.estado === 'Reportada' ? 'Avisar al proveedor' : 'Volver a escribirle'}</button>`;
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
  return `${selectorConjunto()}<p class="q-nota">Cada daño que llega por WhatsApp se vuelve una tarea con dueño y plazo.</p><ul class="q-lista">${tarjetas}</ul>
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
  const lista = obras.obrasDe(ADMIN).filter(filtrar).sort((a, b) => ({ Rojo: 0, Amarillo: 1 }[a.color] ?? 2) - ({ Rojo: 0, Amarillo: 1 }[b.color] ?? 2));
  return `${selectorConjunto()}<ul class="q-lista">${lista.map((o) => {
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
      ${o.cobros.length ? `<details class="q-detalle"><summary>Pagos registrados (${o.cobros.length})</summary><ul>${o.cobros.map((c) => `<li class="${c.estado === 'Anulado' ? 'q-anulado' : ''}"><span class="q-monto">${plata(c.monto)}</span> el ${esc(enPalabras(c.fecha))}${c.estado === 'Anulado' ? ' · anulado' : ''}</li>`).join('')}</ul></details>` : ''}
      ${o.cobrosAdicionales.length ? `<div class="q-adicionales"><p style="margin:.75rem 0 .25rem"><strong>Cobros adicionales</strong></p><ul>${o.cobrosAdicionales.map((a) => `<li><div class="q-fila"><span>${esc(a.motivo)} · <span class="q-monto">${plata(a.monto)}</span></span>${a.estado === 'Pendiente' ? etiqueta('amarillo', 'Por decidir') : a.estado === 'Aprobado' ? etiqueta('verde', 'Aprobado') : etiqueta('neutra', 'Rechazado')}</div>${a.estado === 'Pendiente' ? `<div class="q-fila" style="justify-content:flex-start;margin-top:.5rem"><button class="q-boton principal chico" data-a="aprobar" data-id="${o.id}" data-c="${a.id}">Aprobar</button><button class="q-boton secundario chico" data-a="rechazar" data-id="${o.id}" data-c="${a.id}">Rechazar</button></div>` : ''}</li>`).join('')}</ul></div>` : ''}
      ${o.estado === 'En curso' ? `<div class="q-acciones"><form class="q-fecha" data-a="cobro" data-id="${o.id}"><label>Registrar un pago <input name="m" inputmode="numeric" placeholder="Ej: 2000000" required></label><button class="q-boton secundario chico">Guardar pago</button></form><button class="q-boton secundario" data-a="terminar" data-id="${o.id}">${ic('check')} Marcar terminada</button></div>` : ''}</li>`;
  }).join('')}</ul>`;
};

V.solicitudes = () => {
  const lista = solicitudes.solicitudesDe(ADMIN).filter(filtrar).sort((a, b) => (a.estado === 'Respondida') - (b.estado === 'Respondida') || a.fechaRespuesta.localeCompare(b.fechaRespuesta));
  return `${selectorConjunto()}<p class="q-nota">La ley da un plazo para responder. Quorum cuenta solo los días hábiles, con festivos de Colombia.</p><ul class="q-lista">${lista.map((s) => {
    const c = colorSolicitud(s);
    let acciones = '';
    if (s.estado === 'Recibida') acciones += `<button class="q-boton secundario chico" data-a="tramite" data-id="${s.id}">Ya estoy en eso</button>`;
    if (s.estado !== 'Respondida') acciones += `<form class="q-form" data-a="responder" data-id="${s.id}"><label>Respuesta para ${esc(s.residente.nombre)} <textarea name="r" required rows="3"></textarea></label><button class="q-boton principal">${ic('send')} Responder</button></form>`;
    return `<li class="q-tarjeta"><div class="q-fila"><h3>${esc(s.tipo)} de ${esc(s.residente.nombre)}</h3><span class="q-fila">${s.prioritaria ? etiqueta('neutra', 'Prioritaria') : ''}${c ? etiqueta(c, textoSolicitud(s)) : ''}</span></div>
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
  if (a === 'aprobar' || a === 'rechazar') hacer(() => obras.resolverCobroAdicional(ADMIN, id, b.dataset.c, a === 'aprobar'), a === 'aprobar' ? 'Adicional aprobado: sube el valor de la obra.' : 'Adicional rechazado.');
  if (a === 'terminar') hacer(() => obras.marcarTerminada(ADMIN, id), 'Obra terminada.');
  if (a === 'tramite') hacer(() => solicitudes.ponerEnTramite(ADMIN, id), 'Quedó en trámite.');
  if (a === 'dia') hacer(() => { ms += 86400000; }, () => 'Pasó un día: ' + horaCali(ms));
  if (a === 'horas') hacer(() => { ms += 3 * 3600000; }, () => 'Pasaron 3 horas: ' + horaCali(ms));
});
document.addEventListener('change', (ev) => {
  const c = ev.target;
  if (c.matches('[data-filtro]')) { filtro = c.value; pintar(); return; } if (c.dataset.a !== 'hito') return;
  hacer(() => c.checked ? obras.marcarHito(ADMIN, c.dataset.id, c.dataset.h) : obras.desmarcarHito(ADMIN, c.dataset.id, c.dataset.h), c.checked ? 'Hito listo.' : 'Hito desmarcado.');
});
document.addEventListener('submit', (ev) => {
  const f = ev.target; ev.preventDefault();
  const d = Object.fromEntries(new FormData(f)); const id = f.dataset.id;
  if (f.dataset.a === 'otro') hacer(() => { const r = tareas.asignar(ADMIN, id, { nombre: d.n, telefono: d.t }); anotar('whatsapp', r.tarea.proveedor.nombre, r.mensaje.texto); return r; }, (r) => `Mensaje listo para ${r.tarea.proveedor.nombre}`);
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
