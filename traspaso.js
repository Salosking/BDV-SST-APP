// =====================================================================
// PERFIL Y TRASPASO CON LA WEB
// Mientras no exista una base compartida, los datos van y vuelven en un archivo.
// Lo hecho en el teléfono viaja como operaciones con id propio: repetir el envío no duplica nada.
// =====================================================================
const nativo = () => !!window.Capacitor?.isNativePlatform?.(), plug = n => capacitorExports.registerPlugin(n);
const puedeCompartir = () => nativo() || (!window.APP.demo && !!navigator.canShare);
const aURL = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
const deURL = u => { const s = atob(u.slice(u.indexOf(',') + 1)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
// Devuelve true solo si el archivo salió de la app
async function compartir(blob, nom) {
  if (nativo()) { try { const { uri } = await plug('Filesystem').writeFile({ path: nom, data: (await aURL(blob)).split(',')[1], directory: 'CACHE' }); await plug('Share').share({ title: nom, files: [uri] }); return true; } catch (e) { if (/cancel/i.test(e.message)) return false; throw new Error('No se pudo compartir el archivo. Inténtalo de nuevo.'); } }
  const f = new File([blob], nom, { type: blob.type }); if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = nom; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000); return true;
}
const porEnviar = () => D.salida.filter(o => !o.enviado).length;
VISTAS.perfil = () => { const n = porEnviar(), p = persona(yo()); return { t: 'Tu perfil', h: `<div class="tarj">${ico('persona')}<div><b>${esc(usuario())}</b><small>${esc(frase(p?.posicion))}</small></div>${btn('Cambiar', llama('cambiarPersona'), 'chico')}</div>
  ${window.APP.demo || CFG.ejemplos ? panel('Datos de ejemplo', `<p>Esta versión trae personas, documentos y tareas ficticias. Lo que hagas queda solo en este teléfono.</p>${btn('Empezar de nuevo', llama('reiniciar'), 'ancho')}`) : ''}
  ${window.APP.demo ? panel('Cómo se conecta con la web', '<p>En la app instalada, aquí recibes el archivo preparado en la plataforma web y le envías de vuelta lo que hiciste en terreno.</p>') : panel('Recibir desde la web', `<p>${CFG.cargado ? `Datos del ${fchHora(CFG.cargado)}.` : 'Aún no has cargado datos de la empresa.'} Al recibir un archivo nuevo, se conserva lo que todavía no llega a la web.</p><label class="btn ancho">${ico('baja')}<span>Elegir archivo</span><input type="file" onchange="recibir(this)"></label>`) + (CFG.ejemplos ? '' : panel('Enviar a la web', `<p>${n ? `${plural(n, 'cambio')} sin enviar.` : D.salida.length ? 'Todo lo hecho en este teléfono ya se envió.' : 'No hay cambios por enviar.'}</p>${D.salida.length ? btn(n ? 'Preparar y enviar' : 'Enviar de nuevo', llama('enviarWeb'), 'pri ancho', 'enviar') : ''}<p class="ayuda">El archivo contiene datos personales. Envíalo solo por un canal de la empresa.</p>`))}
  ${CFG.rechazos?.length ? panel('La web no aceptó', `<ol class="segs">${CFG.rechazos.map(x => `<li><b>${esc(x.que)}</b><p>${esc(x.nota)}</p></li>`).join('')}</ol>${btn('Entendido', llama('limpiarRechazos'), 'ancho')}`) : ''}
  <p class="nota">La app no pide clave todavía: usa el bloqueo del teléfono. Versión ${window.APP.version}.</p>` }; };
async function limpiarRechazos() { CFG.rechazos = []; await guardarCfg(); pintar(); }
function cambiarPersona() { buscarPersona('¿Quién usa la app?', async n => { CFG.usuario = n; await guardarCfg(); if (actual().r[0] === 'entrada') pila = [{ r: ['inicio'], y: 0 }]; pintar(); scrollTo(0, 0); }); }

// ---------- enviar ----------
const archivosEn = x => { const l = []; (function r(o) { if (Array.isArray(o)) o.forEach(r); else if (o && typeof o === 'object') { if (typeof o.id === 'string' && o.id.startsWith('arc_') && o.nombre) l.push(o.id); else Object.values(o).forEach(r); } })(x); return l; };
async function armarEnvio() {
  const ops = []; for (const o of D.salida) { const datos = o.ref ? await Repo.uno(o.col, o.ref) : o.datos; if (!datos) continue; const { baseWeb, desdeMovil, ...d } = datos; ops.push({ id: o.id, at: o.at, por: o.por, tipo: o.tipo, ...(o.ref && baseWeb ? { base: baseWeb } : {}), datos: d }); }
  // Primero los documentos nuevos, luego lo que se hizo sobre ellos
  const orden = ['inspeccion', 'actividad', 'hallazgo', 'accion', 'seguimiento', 'ocurrencia']; ops.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo) || a.at.localeCompare(b.at));
  const arch = []; for (const id of new Set(archivosEn(ops))) { const a = await Repo.uno('archivos', id); if (a) { const { datos, blob, ...m } = a; arch.push({ ...m, blob: await aURL(blobDe(a)) }); } }
  return { formato: 'sst-movil', version: 1, tipo: 'cambios', id: nid('env'), fecha: new Date().toISOString(), por: yo(), operaciones: ops, archivos: arch, bitacora: (await Repo.todos('bitacora')).sort((a, b) => a.n - b.n) };
}
async function enviarWeb() { const van = new Set(D.salida.map(o => o.id)), marcas = Object.fromEntries(D.salida.map(o => [o.id, o.at])), p = await armarEnvio(); if (!await compartir(new Blob([JSON.stringify(p)], { type: 'application/json' }), `SST_telefono_${hoy()}.json`)) return; const t = new Date().toISOString(); for (const o of D.salida) if (van.has(o.id) && marcas[o.id] === o.at) { o.enviado = t; await Repo.poner('salida', o); } aviso('Archivo preparado. Ahora recíbelo en la plataforma web.'); pintar(); }

// ---------- recibir ----------
// Se guarda solo lo que la app usa. Si llega un respaldo completo de la web, salud y EPP se descartan.
function leerCarga(o) {
  const mal = m => { throw new Error(m); }, l = x => Array.isArray(x) ? x.filter(y => y && typeof y === 'object' && y.id) : [];
  if (o?.formato === 'sst-movil' && o.tipo === 'cambios') mal('Este archivo salió de un teléfono. Aquí se recibe el que prepara la plataforma web.');
  const resp = o?.formato === 'plataforma-sst'; if (!resp && !(o?.formato === 'sst-movil' && o.tipo === 'carga')) mal('Este archivo no es de la plataforma SST.'); if (o.version !== 1) mal('Este archivo es de una versión más nueva. Actualiza la app.');
  const s = o.sst || {}, per = resp ? o.epp?.personal || [] : o.personal; if (!Array.isArray(per) || !per.length) mal('El archivo no trae personas, así que no se puede usar.');
  const gen = resp ? l(s.config).find(c => c.id === 'general') || {} : o.config || {}, cs = resp ? (o.epp?.meta?.sucursales || []).map(x => x.nombre) : o.centros || [];
  const r = { documentos: l(s.documentos).filter(d => Array.isArray(d.versiones) && vigenteDe(d)).map(d => ({ ...d, versiones: d.versiones.filter(v => v.estado === 'vigente').map(({ editable, firmas, ...v }) => v) })), plantillas: l(s.plantillas).filter(p => Array.isArray(p.secciones)), inspecciones: l(s.inspecciones).filter(i => !i.eliminada && i.plantilla?.secciones), hallazgos: l(s.hallazgos), acciones: l(s.acciones).filter(a => a.origen), planes: l(s.planes), programas: l(s.programas), actividades: l(s.actividades).filter(a => Array.isArray(a.fechas) && Array.isArray(a.responsables)), eventos: l(s.eventos).map(({ id, folio }) => ({ id, folio })),
    personal: per.filter(p => p?.numero != null && p.nombreCompleto).map(({ numero, nombreCompleto, posicion, region, gerencia, departamento, unidad, baja }) => ({ id: String(numero), numero: String(numero), nombreCompleto, posicion, region, gerencia, departamento, unidad, baja })) };
  const usa = new Set(archivosEn([r.documentos, r.inspecciones, r.hallazgos, r.acciones, r.actividades, r.planes])); r.archivos = l(o.archivos).filter(a => usa.has(a.id) && typeof a.blob === 'string').map(({ blob, ...a }) => ({ ...a, datos: deURL(blob) }));
  for (const c of ['inspecciones', 'hallazgos', 'acciones', 'actividades']) r[c].forEach(x => { delete x.desdeMovil; delete x.baseWeb; });
  return { r, recibidas: new Map(l(o.recibidas).map(x => [x.id, x])), cfg: { diasAlerta: +gen.diasAlerta || 30, maestros: (gen.maestros || []).map(String), centros: cs, cargado: o.fecha } };
}
const queEs = o => { const x = o.ref ? porId(o.col, o.ref) : porId(o.tipo === 'seguimiento' ? 'acciones' : 'actividades', o.datos.accionId || o.datos.actividadId); return x?.plantilla?.nombre || x?.nombre || x?.descripcion || 'Un cambio'; };
// ¿La web ya tiene esta operación?
function llego(o, r) {
  if (o.ref) { const x = r[o.col].find(y => y.id === o.ref), m = porId(o.col, o.ref); return !!x && (!m || String(x.actualizado) >= String(m.actualizado) || (x.estado === 'cerrada' && o.tipo === 'inspeccion')); }
  if (o.tipo === 'seguimiento') { const a = r.acciones.find(x => x.id === o.datos.accionId); return !a || a.estado === 'cerrada' || !!a.seguimientos?.some(s => s.at === o.datos.seguimiento.at); }
  const f = r.actividades.find(x => x.id === o.datos.actividadId)?.fechas.find(x => x.id === o.datos.fechaId); return !f || f.estado === 'hecha' || (!o.datos.cambios.estado && (f.inspeccionId || null) === o.datos.cambios.inspeccionId);
}
async function aplicarCarga({ r, cfg, recibidas }) {
  const era = CFG.ejemplos, sal = era ? [] : D.salida, quedan = sal.filter(o => !recibidas.has(o.id) && !llego(o, r)), docs = [];
  // Lo que la web rechazó no se reintenta: se avisa el motivo y manda lo de la web
  CFG.rechazos = era ? [] : [...sal.filter(o => recibidas.get(o.id)?.ok === false).map(o => ({ at: o.at, que: queEs(o), nota: String(recibidas.get(o.id).nota || '') })), ...(CFG.rechazos || [])].slice(0, 20);
  if (!era) for (const i of await Repo.todos('inspecciones')) if (i.eliminada && i.desdeMovil) docs.push(['inspecciones', i]);
  for (const o of quedan.filter(o => o.ref)) { const x = await Repo.uno(o.col, o.ref); if (x) docs.push([o.col, x]); }
  for (const [c, x] of docs) { const i = r[c].findIndex(y => y.id === x.id); i < 0 ? r[c].push(x) : r[c][i] = x; }
  for (const o of quedan.filter(o => !o.ref)) { const d = o.datos;
    if (o.tipo === 'seguimiento') { const a = r.acciones.find(x => x.id === d.accionId), s = d.seguimiento; if (!a || a.seguimientos?.some(x => x.at === s.at)) continue; (a.seguimientos ||= []).push(s); if (d.nuevosRiesgos) Object.assign(a, { nuevosRiesgos: d.nuevosRiesgos, riesgoDetalle: d.riesgoDetalle }); if (s.lista) Object.assign(a, { estado: 'cerrada', cierre: s.fecha, resultado: s.texto, archivos: s.archivos }); }
    else { const f = r.actividades.find(x => x.id === d.actividadId)?.fechas.find(x => x.id === d.fechaId); if (f) Object.assign(f, d.cambios); } }
  // Las evidencias de lo que aún no llega a la web se conservan
  const ya = new Set(r.archivos.map(a => a.id)); for (const id of new Set(archivosEn([docs, quedan]))) if (!ya.has(id)) { const a = await Repo.uno('archivos', id); if (a) r.archivos.push(a); }
  const usu = r.personal.some(p => p.id === yo() && !p.baja) && !era ? yo() : '';
  await Repo.reemplazar({ ...r, config: [{ ...CFG, ...cfg, usuario: usu, ejemplos: false }], salida: quedan, ...(era ? { bitacora: [] } : {}) }); CFG.maestros = []; await leerTodo(); return quedan.length;
}
async function recibir(e) {
  const f = e.files[0]; e.value = ''; if (!f) return;
  try { let o; try { o = JSON.parse(await f.text()); } catch { throw new Error('No se pudo leer el archivo. Vuelve a descargarlo desde la plataforma web.'); } const c = leerCarga(o); o = null; const q = await aplicarCarga(c); pila = [{ r: ['inicio'], y: 0 }]; pintar(); scrollTo(0, 0); aviso(`Datos recibidos: ${plural(D.documentos.length, 'documento')} y ${plural(D.plantillas.length, 'plantilla')}.${q ? ` Se conservó lo que aún no llega a la web.` : ''}`); } catch (x) { console.error(x); aviso(x?.name === 'QuotaExceededError' ? 'No queda espacio en el teléfono para estos datos.' : x.message, 1); }
}
async function reiniciar() { await Repo.reemplazar(Object.fromEntries(TIENDAS.map(t => [t, []]))); CFG = { id: 'general', usuario: '', diasAlerta: 30, maestros: [], centros: [], cargado: '', ejemplos: false }; await leerTodo(); if (window.APP.demo) await cargarDemo(); pila = [{ r: ['inicio'], y: 0 }]; pintar(); scrollTo(0, 0); }
