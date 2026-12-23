// =====================================================================
// DATOS DEL TELÉFONO
// `Repo` es la única puerta al almacenamiento: para conectar una base compartida se reemplaza ese objeto.
// Lo hecho en el teléfono queda además en `salida` (cola de operaciones) y en `bitacora` (solo se agrega).
// =====================================================================
const COLS = ['documentos', 'plantillas', 'inspecciones', 'hallazgos', 'acciones', 'planes', 'programas', 'actividades', 'eventos', 'personal', 'config'];
const TIENDAS = [...COLS, 'archivos', 'salida', 'bitacora'];
const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
const Repo = {
  db: null, mem: null,
  async abrir() {
    try {
      this.db = await new Promise((ok, mal) => { const r = indexedDB.open(window.APP.demo ? 'sst_movil_demo' : 'sst_movil', 1); r.onupgradeneeded = () => TIENDAS.forEach(t => r.result.createObjectStore(t, { keyPath: 'id' })); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
    } catch (e) {
      // Con datos reales no se sigue: la persona creería guardado algo que se pierde al cerrar
      if (!window.APP.demo) throw e; this.mem = Object.fromEntries(TIENDAS.map(t => [t, new Map()]));
    }
  },
  _t(t, m) { return this.db.transaction(t, m).objectStore(t); },
  async todos(t) { return this.mem ? [...this.mem[t].values()].map(x => structuredClone(x)) : pedir(this._t(t, 'readonly').getAll()); },
  async uno(t, id) { return this.mem ? structuredClone(this.mem[t].get(id)) : pedir(this._t(t, 'readonly').get(id)); },
  async poner(t, x) { if (this.mem) this.mem[t].set(x.id, structuredClone(x)); else await pedir(this._t(t, 'readwrite').put(x)); },
  async quitar(t, id) { if (this.mem) this.mem[t].delete(id); else await pedir(this._t(t, 'readwrite').delete(id)); },
  // Todo o nada: si la carga falla a la mitad, el teléfono conserva lo anterior
  async reemplazar(porTienda) {
    if (this.mem) { for (const [t, l] of Object.entries(porTienda)) this.mem[t] = new Map(l.map(x => [x.id, structuredClone(x)])); return; }
    const tx = this.db.transaction(Object.keys(porTienda), 'readwrite'), fin = new Promise((ok, mal) => { tx.oncomplete = ok; tx.onabort = tx.onerror = () => mal(tx.error || new Error('No se pudo guardar')); });
    for (const [t, l] of Object.entries(porTienda)) { const s = tx.objectStore(t); s.clear(); l.forEach(x => s.put(x)); } await fin;
  }
};
const D = { inspEliminadas: [] }, porId = (c, id) => D[c].find(x => x.id === id);
let CFG = { id: 'general', usuario: '', diasAlerta: 30, maestros: [], centros: [], cargado: '', ejemplos: false };
async function leerTodo() {
  for (const c of COLS) D[c] = await Repo.todos(c); D.salida = await Repo.todos('salida');
  CFG = { ...CFG, ...(D.config.find(c => c.id === 'general') || {}) }; D.inspecciones = D.inspecciones.filter(i => !i.eliminada); mapaP = null; arbol = null;
}
const guardarCfg = () => Repo.poner('config', CFG);

// ---------- identificadores ----------
// Sin conexión no se puede pedir el correlativo: el teléfono usa uno provisional que no choca y la web asigna el definitivo
function idUnico() { const A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', d = new Date(); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('') + '-' + [...crypto.getRandomValues(new Uint8Array(4))].map(n => A[n % A.length]).join(''); }

// ---------- guardar con trazabilidad ----------
const TIPO_OP = { inspecciones: 'inspeccion', hallazgos: 'hallazgo', acciones: 'accion', actividades: 'actividad' };
let cola = Promise.resolve();
const enCola = f => { const r = cola.then(f); cola = r.catch(() => { }); return r; };
async function guardar(c, doc, accion, op) {
  const t = new Date().toISOString(), antes = accion && doc.id ? await Repo.uno(c, doc.id) : null;
  doc.id ||= nid(c.slice(0, 3)); if (!doc.creado) { doc.creado = t; doc.creadoPor = usuario(); doc.desdeMovil = true; } else if (!doc.desdeMovil) doc.baseWeb ||= doc.actualizado; // con esto la web detecta si alguien lo cambió allá entre medio
  doc.actualizado = t;
  if (accion) (doc.historial ||= []).push({ at: t, por: usuario(), accion: accion + ', desde la app' });
  await Repo.poner(c, doc); const i = D[c].findIndex(x => x.id === doc.id); i < 0 ? D[c].push(doc) : D[c][i] = doc;
  if (op !== false) await encolar(op || { tipo: TIPO_OP[c], ref: doc.id, col: c });
  if (accion) await anotar(c, doc, accion, antes);
  return doc;
}
// Un documento completo ocupa un solo lugar en la cola mientras no se haya enviado
async function encolar(op) { const ya = op.ref && D.salida.find(o => o.ref === op.ref && !o.enviado); if (ya) { ya.at = new Date().toISOString(); return Repo.poner('salida', ya); } const o = { id: nid('op'), at: new Date().toISOString(), por: CFG.usuario, ...op }; D.salida.push(o); await Repo.poner('salida', o); }
async function sha256(datos) { try { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', datos))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch { return null; } }
// Bitácora encadenada: cada línea incluye la huella de la anterior, así se nota si alguien la altera
const anotar = (entidad, doc, accion, antes) => enCola(async () => {
  const l = await Repo.todos('bitacora'), ult = l.sort((a, b) => a.n - b.n).at(-1), diff = {};
  for (const k of new Set([...Object.keys(antes || {}), ...Object.keys(doc)])) if (!['historial', 'actualizado'].includes(k) && JSON.stringify(antes?.[k]) !== JSON.stringify(doc[k])) diff[k] = antes ? [antes[k] ?? null, doc[k] ?? null] : [null, doc[k]];
  const x = { n: (ult?.n || 0) + 1, at: new Date().toISOString(), actor: CFG.usuario, entidad, entidadId: doc.id, accion, diff: structuredClone(diff), previo: ult?.hash || '' };
  x.hash = await sha256(new TextEncoder().encode(JSON.stringify(x))); x.id = 'b' + String(x.n).padStart(8, '0'); await Repo.poner('bitacora', x);
});

// ---------- archivos ----------
// Las fotos se reducen a 1600 px: una inspección con 20 fotos del teléfono pesaría cerca de 100 MB
async function achicar(f) {
  if (!/^image\//.test(f.type)) return f; const u = URL.createObjectURL(f);
  try { const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); return b ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f; } catch { return f; } finally { URL.revokeObjectURL(u); }
}
async function subirArchivo(f0) {
  const f = await achicar(f0), datos = await f.arrayBuffer(), m = { id: nid('arc'), nombre: f.name, tam: f.size, tipo: f.type, sha256: await sha256(datos) };
  try { await Repo.poner('archivos', { ...m, datos, fecha: new Date().toISOString() }); } catch (e) { throw new Error(e?.name === 'QuotaExceededError' ? 'No queda espacio en el teléfono para guardar el archivo.' : 'No se pudo guardar el archivo. Vuelve a elegirlo.'); } return m;
}
const blobDe = a => a.datos ? new Blob([a.datos], { type: a.tipo }) : a.blob;

// ---------- personas y organización ----------
let mapaP = null, arbol = null;
const persona = n => (mapaP ||= new Map(D.personal.map(p => [String(p.numero), p]))).get(String(n));
const nombre = n => { const p = persona(n); return p ? titulo(p.nombreCompleto) : n ? 'Persona no encontrada' : 'Sin asignar'; };
const yo = () => String(CFG.usuario || ''), usuario = () => yo() ? nombre(yo()) : 'Sin identificar', esMaestro = () => !!yo() && (CFG.maestros || []).map(String).includes(yo());
const activas = () => D.personal.filter(p => !p.baja).sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'));
const nivelesDe = p => { const g = p.gerencia || 'Sin gerencia', d = p.departamento && p.departamento !== g ? p.departamento : null, u = p.unidad && p.unidad !== g && p.unidad !== p.departamento ? p.unidad : null; return [g, d, u].filter(Boolean); };
const rutaArea = id => !id ? 'Área sin asignar' : id === 'raiz' ? 'Toda la organización' : id.split('|').map(frase).join(' / '), nombreArea = id => !id || id === 'raiz' ? rutaArea(id) : frase(id.split('|').at(-1));
function areas() { if (!arbol) { const s = new Set(); activas().forEach(p => nivelesDe(p).forEach((_, i, a) => s.add(a.slice(0, i + 1).join('|')))); arbol = [...s].sort((a, b) => a.localeCompare(b, 'es')); } return [['raiz', 'Toda la organización'], ...arbol.map(id => [id, '\u00a0\u00a0\u00a0'.repeat(id.split('|').length - 1) + nombreArea(id)])]; }
const cuelga = (id, de) => id !== de && (de === 'raiz' || id.startsWith(de + '|'));
const correspondeA = (p, a) => !a || a === 'raiz' || !p.areas?.length || p.areas.some(x => x === 'raiz' || x === a || cuelga(a, x) || cuelga(x, a));
const NOMBRE_REGION = { BIOBIO: 'Biobío', VALPARAISO: 'Valparaíso', MAULE: 'Maule', "O'HIGGINS": "O'Higgins", COQUIMBO: 'Coquimbo', 'ÑUBLE': 'Ñuble' };
const region = r => NOMBRE_REGION[r] || r;
const centros = () => CFG.centros?.length ? CFG.centros : [...new Set(D.personal.map(p => p.region).filter(Boolean).map(region))].sort();

// ---------- reglas compartidas con la web ----------
const OPC_DEF = { C: 'Cumple', NC: 'Incumple', SV: 'Sin verificar', NA: 'No aplica', usaNA: true }, OPC_ANTES = { C: 'Cumple', NC: 'No cumple', NA: 'No aplica', usaNA: true };
const opcDe = p => ({ ...OPC_DEF, ...p?.opciones }), opcInsp = i => i.plantilla.opciones || OPC_ANTES, clavesOpc = o => ['C', 'NC', 'SV', 'NA'].filter(k => o[k] && (k !== 'NA' || o.usaNA));
const puntos = p => p.secciones.flatMap(s => s.items);
function resultado(i) { const r = Object.values(i.respuestas || {}), n = k => r.filter(x => x.r === k).length, c = n('C'), nc = n('NC'), na = n('NA'), sv = n('SV'); return { c, nc, na, sv, resp: c + nc + na + sv, total: puntos(i.plantilla).length, pct: pct(c, c + nc) }; }
const vencidoExtra = (i, c) => c.t === 'vence' && i.extra?.[c.id] && i.extra[c.id] < i.fecha;
const valorExtra = (i, c) => { const v = i.extra?.[c.id]; return !v ? '' : ['date', 'vence'].includes(c.t) ? fch(v) + (vencidoExtra(i, c) ? ' (vencida)' : '') : v; };
const JERARQUIA = [['1', 'Eliminación'], ['2', 'Sustitución'], ['3', 'Control de ingeniería'], ['4', 'Control administrativo'], ['5', 'EPP']], jer = k => JERARQUIA.find(j => j[0] === String(k))?.[1] || '—';
const FREC = { unica: 'Una vez', semanal: 'Cada semana', mensual: 'Cada mes', bimestral: 'Cada 2 meses', trimestral: 'Cada 3 meses', semestral: 'Cada 6 meses', anual: 'Cada año' }, MES_FREC = { mensual: 1, bimestral: 2, trimestral: 3, semestral: 6, anual: 12 };
function fechasDe(frec, ini, fin) { const l = []; let i = 0, f = ini; while (f <= fin && l.length < 60) { l.push({ id: nid('o'), fecha: f, estado: 'pendiente' }); if (frec === 'unica') break; i++; f = frec === 'semanal' ? sumarDias(ini, 7 * i) : sumarMeses(ini, MES_FREC[frec] * i); } return l; }
const accionesDe = (t, id) => D.acciones.filter(a => a.origen.tipo === t && a.origen.id === id);
const origenDe = a => porId({ hallazgo: 'hallazgos', evento: 'eventos', plan: 'planes' }[a.origen.tipo], a.origen.id);
const numHal = h => h.tipo === 'No conformidad' && h.nc ? h.nc : h.folio;
const origenTxt = a => { const o = origenDe(a), t = { evento: 'Investigación', plan: 'Plan de acción', hallazgo: o?.tipo === 'No conformidad' ? 'No conformidad' : 'Corrección' }[a.origen.tipo]; return `${t}${o ? ' ' + (a.origen.tipo === 'hallazgo' ? numHal(o) : o.folio || '') : ''}`.trim(); };
const esMiaAcc = a => [a.responsable, ...(a.apoyo || [])].map(String).includes(yo()), esMiaAct = a => a.responsables.map(String).includes(yo());
const vigenteDe = d => d.retirado ? null : d.versiones.find(v => v.estado === 'vigente');
function estadoDoc(d) { const x = d.proxima ? difDias(hoy(), d.proxima) : 9999; return x < 0 ? ['Vencido', 'bad'] : x <= CFG.diasAlerta ? ['Por vencer', 'warn'] : ['Vigente', 'ok']; }
const estInsp = i => i.estado === 'cerrada' ? ['Cerrada', 'ok'] : i.previa ? ['En corrección', 'warn'] : i.fecha < hoy() ? ['Atrasada', 'bad'] : i.estado === 'curso' ? ['En curso', 'info'] : ['Programada', 'mut'];
const estAcc = a => a.estado === 'cerrada' ? ['Implementada', 'ok'] : a.plazo < hoy() ? ['Vencida', 'bad'] : a.seguimientos?.length ? ['En implementación', 'info'] : ['Abierta', 'warn'];
const estOc = o => o.estado === 'hecha' ? ['Realizada', 'ok'] : o.fecha < hoy() ? ['Atrasada', 'bad'] : ['Programada', 'mut'];
// Todo lo que alguien tiene por hacer, en un mismo formato
function pendientes(todas) {
  const l = [], mio = x => todas || x, lim = sumarDias(hoy(), 45);
  D.acciones.forEach(a => a.estado !== 'cerrada' && mio(esMiaAcc(a)) && l.push({ k: 'accion', f: a.plazo, t: a.descripcion, s: origenTxt(a), quien: a.responsable, est: estAcc(a), ir: ['accion', a.id] }));
  D.actividades.forEach(a => mio(esMiaAct(a)) && a.fechas.forEach(o => o.estado !== 'hecha' && o.fecha <= lim && !porId('inspecciones', o.inspeccionId) && l.push({ k: 'actividad', f: o.fecha, t: a.nombre, s: porId('programas', a.programaId)?.nombre || 'Actividad', quien: a.responsables[0], est: estOc(o), ir: ['actividad', a.id, o.id] })));
  D.inspecciones.forEach(i => i.estado !== 'cerrada' && mio(String(i.inspector) === yo()) && l.push({ k: 'inspeccion', f: i.fecha, t: i.plantilla.nombre, s: [i.centro, i.lugar].filter(Boolean).join(', '), quien: i.inspector, est: estInsp(i), ir: ['inspeccion', i.id] }));
  return l.sort((a, b) => a.f.localeCompare(b.f));
}
