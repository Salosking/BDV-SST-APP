// =====================================================================
// INICIO: en plazo y atrasadas, con tarjetas de lo pendiente
// =====================================================================
const MODULO = { hallazgo: 'Correcciones', plan: 'Planes de acción', evento: 'Investigación' }, NOM_K = { accion: 'Acción correctiva', actividad: 'Actividad', inspeccion: 'Inspección' };
function tarjeta(p) {
  const [, id] = p.ir, mal = p.est[1] === 'bad'; let lugar, cod, det = '', mod;
  if (p.k === 'accion') { const a = porId('acciones', id), o = origenDe(a); lugar = o?.centro || 'Centro sin indicar'; cod = a.folio; det = o?.descripcion ? `${origenTxt(a)}: ${o.descripcion}` : origenTxt(a); mod = MODULO[a.origen.tipo]; }
  else if (p.k === 'actividad') { const a = porId('actividades', id); lugar = a.centro || 'Todos los centros'; det = p.s; mod = 'Programas'; }
  else { const i = porId('inspecciones', id), r = resultado(i); lugar = nombreArea(i.area); cod = i.folio; det = p.s + (r.resp ? `. ${r.resp} de ${r.total} respondidos` : ''); mod = 'Inspecciones'; }
  return `<button type="button" class="tarjeta" ${irA(...p.ir)}><span class="cab"><i>${ico({ accion: 'accion', actividad: 'actividad', inspeccion: 'inspecciones' }[p.k])}</i><span class="k">${NOM_K[p.k]}</span><span class="${mal ? 'mal' : 'bien'}">${ico(mal ? 'alerta' : 'warn')}</span></span><span class="lug"><small>${esc(lugar)}</small>${cod ? `<small>${esc(cod)}</small>` : ''}</span><b>${esc(p.t)}</b>${det ? `<span class="det">${esc(det)}</span>` : ''}<span class="base"><span class="${mal ? 'mal' : ''}">${ico('actividad')}<span>${fch(p.f)}${difDias(hoy(), p.f) <= 14 ? `<small>${esc(cuando(p.f))}</small>` : ''}</span></span><b>${mod}</b></span></button>`;
}
VISTAS.inicio = () => {
  const l = pendientes(), mal = l.filter(p => p.est[1] === 'bad'), bien = l.filter(p => p.est[1] !== 'bad'), ver = F.ini.ver || (mal.length ? 'mal' : 'bien'), m = ver === 'mal' ? mal : bien, n = porEnviar(), max = F.ini.mas ? m.length : 6;
  const caja = (k, x, t, i) => `<button type="button" class="caja" aria-pressed="${ver === k}" ${llama('verInicio', k)}>${ico(i)}<b>${x.length}</b><span>${t}</span><i class="tira"><i style="width:${pct(x.length, l.length) || 0}%"></i></i><small>${x.length} de ${l.length}</small></button>`;
  return { t: 'Inicio', logo: 1, h: `<section class="saludo"><button type="button" class="quien" ${irA('perfil')}><span class="grande">${esc(usuario())}</span><span>${esc(frase(persona(yo())?.posicion))}</span></button></section><div class="cajas">${caja('bien', bien, 'En plazo', 'plazo')}${caja('mal', mal, 'Atrasadas', 'atraso')}</div>
    ${n && !CFG.ejemplos ? `<button type="button" class="fila envio" ${irA('perfil')}><i class="tipo info">${ico('enviar')}</i><span class="cuerpo"><b>${plural(n, 'cambio')} por enviar a la web</b></span>${ico('sig')}</button>` : ''}
    <h2 class="sec">${ver === 'mal' ? 'Atrasadas' : 'En plazo'}</h2>${m.length ? m.slice(0, max).map(tarjeta).join('') + (m.length > max ? btn(`Ver las ${m.length}`, llama('masInicio'), 'ancho') : '') : vacio(ver === 'mal' ? 'No tienes tareas atrasadas' : 'No tienes tareas en plazo', ver === 'mal' ? 'Todo lo pendiente está dentro de su fecha.' : 'Cuando te asignen una acción, actividad o inspección, aparecerá aquí.')}
    ${CFG.ejemplos ? '<p class="nota">Personas, documentos y tareas de ejemplo.</p>' : ''}` };
};
function verInicio(k) { F.ini = { ver: k }; pintar(); $('.caja[aria-pressed=true]')?.focus({ preventScroll: true }); }
function masInicio() { F.ini.mas = true; pintar(); }

// ---------- crear y buscar ----------
function menuCrear() {
  const h = hoja({ titulo: 'Crear', campos: [] }); h.el.classList.add('menu'); h.el.querySelector('footer').remove();
  h.el.querySelector('.dentro').innerHTML = [['formInspeccion', 'inspecciones', 'Generar inspección', 'Desde una plantilla vigente'], ['formActividad', 'actividad', 'Nueva actividad', 'Con responsables y fecha']].map(([f, i, t, s]) => `<button type="button" class="fila" ${llama('crear', f)}><i class="tipo">${ico(i)}</i><span class="cuerpo"><b>${t}</b><small>${s}</small></span>${ico('sig')}</button>`).join('');
  h.el.onclick = e => { if (e.target === h.el) quitarHoja(); };
}
function crear(f) { quitarHoja(); window[f](); }
function buscarTodo() {
  const h = hoja({ titulo: 'Buscar', campos: [] }); h.el.querySelector('footer').remove();
  h.el.querySelector('.dentro').innerHTML = `<div class="busca">${ico('buscar')}<input type="search" aria-label="Buscar tareas, inspecciones y documentos" placeholder="Tarea, número, documento" autocomplete="off"></div><div class="lista"></div>`;
  const l = [...pendientes(true).filter(p => p.k !== 'inspeccion').map(p => ({ i: p.k, t: p.t, s: [p.k === 'accion' && porId('acciones', p.ir[1]).folio, p.s, p.quien && nombre(p.quien)].filter(Boolean).join(', '), ir: p.ir })), ...D.acciones.filter(a => a.estado === 'cerrada').map(a => ({ i: 'accion', t: a.descripcion, s: `${a.folio}, cerrada`, ir: ['accion', a.id] })), ...D.inspecciones.map(i => ({ i: 'inspecciones', t: i.plantilla.nombre, s: [i.folio, estInsp(i)[0].toLowerCase(), i.lugar, fch(i.fecha)].filter(Boolean).join(', '), ir: ['inspeccion', i.id] })), ...D.documentos.filter(vigenteDe).map(d => ({ i: 'documentos', t: d.titulo, s: d.codigo, ir: ['documento', d.id] }))];
  const inp = h.el.querySelector('input'), caja = h.el.querySelector('.lista'), ver = () => { const q = inp.value.trim(), r = q ? l.filter(x => contiene(q, x.t, x.s)) : []; caja.innerHTML = !q ? '<p class="nota">Escribe parte del nombre o del número.</p>' : r.length ? r.slice(0, 40).map(x => `<button type="button" class="fila" ${llama('abrirHallado', ...x.ir)}><i class="tipo">${ico(x.i)}</i><span class="cuerpo"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span></button>`).join('') + (r.length > 40 ? `<p class="nota">Hay ${r.length - 40} más. Escribe para acotar la búsqueda.</p>` : '') : '<p class="nota">Nada coincide con esa búsqueda.</p>'; };
  inp.oninput = ver; ver(); inp.focus();
}
function abrirHallado(...r) { quitarHoja(); ir(...r.filter(x => typeof x === 'string')); }
