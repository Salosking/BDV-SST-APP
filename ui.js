// =====================================================================
// PANTALLAS, FORMULARIOS Y PIEZAS VISUALES
// =====================================================================
const TRAZOS = {
  inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', documentos: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', inspecciones: '<path d="M7 4h10v16H7zM10 4v2h4V4M9.5 12l2 2 3.5-4"/>', tareas: '<path d="M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M11.500 6.500H20M11.500 12.500H20M11.500 18.500H20"/>',
  accion: '<path d="M14.500 5.500a4 4 0 00-5 5L4 16v4h4l5.500-5.500a4 4 0 005-5L16 12l-3-1-1-3z"/>', actividad: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>', volver: '<path d="M15 5l-7 7 7 7"/>', sig: '<path d="M9 5l7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.300"/>', clip: '<path d="M19 11l-7.500 7.500a4 4 0 01-6-6L13 5a2.700 2.700 0 014 4l-7.500 7.500a1.300 1.300 0 01-2-2L14 8"/>', buscar: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', bad: '<path d="M12 5v8M12 18v.5"/>', warn: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.500l3 1.500"/>', info: '<path d="M5 12h14M13 6l6 6-6 6"/>', mut: '<path d="M6 12h12"/>', persona: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>', enviar: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>', baja: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>', pdf: '<path d="M13 3H6v18h12V8zM13 3v5h5M9 13h6M9 17h4"/>', compartir: '<path d="M12 15V3.500M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', barra: '<path d="M5 19L19 5"/>', alerta: '<path d="M12 4L2.800 20h18.400zM12 10v4.500M12 17v.3"/>', plazo: '<path d="M20 11V4H4v16h7M9 4v5h6V4"/><circle cx="17" cy="17" r="4.500"/><path d="M17 15v2.200l1.500 1"/>', atraso: '<circle cx="12" cy="12" r="8.500"/><path d="M6 18L18 6"/>', sinc: '<path d="M20 11a8 8 0 00-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0014.500 3.500L20 15M20 20v-5h-5"/>', alejar: '<path d="M6 12h12"/>', punta: '<path d="M12 5v14M6 13l6 6 6-6"/>' };
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n]}</svg>`;
const chip = (t, c = 'mut') => `<span class="chip c-${c}">${ico(c)}${esc(t)}</span>`; // ícono y texto: el estado no depende solo del color
// Las acciones van como data-ir / data-f con argumentos en JSON: los textos de los datos nunca se interpretan como código
const arg = a => esc(JSON.stringify(a)), irA = (...r) => `data-ir="${arg(r)}"`, llama = (f, ...a) => `data-f="${f}" data-a="${arg(a)}"`;
const btn = (t, at, cl = '', i = '') => `<button type="button" class="btn ${cl}" ${at}>${i ? ico(i) : ''}<span>${esc(t)}</span></button>`;
const vacio = (t, s, b = '') => `<div class="vacio"><h2>${esc(t)}</h2><p>${esc(s)}</p>${b}</div>`;
const panel = (t, c, acc = '') => `<section class="panel">${t ? `<header><h2>${esc(t)}</h2>${acc}</header>` : ''}${c}</section>`;
const datosHTML = l => `<dl class="datos">${l.filter(x => x[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const archivosHTML = l => l?.length ? `<div class="archivos">${l.map(a => `<button type="button" class="archivo" ${llama('verArchivo', a.id)}>${ico('clip')}<span>${esc(a.nombre)}</span></button>`).join('')}</div>` : '';
const segm = (v, k, l) => `<div class="segm" role="group">${l.map(([x, t]) => `<button type="button" aria-pressed="${F[v][k] === x}" ${llama('filtra', v, k, x)}>${esc(t)}</button>`).join('')}</div>`;
const filaP = p => `<button type="button" class="fila" ${irA(...p.ir)}><i class="tipo ${p.est[1]}">${ico({ accion: 'accion', actividad: 'actividad', inspeccion: 'inspecciones' }[p.k])}</i><span class="cuerpo"><b>${esc(p.t)}</b><small>${esc(p.s)}</small><span class="pie">${chip(p.est[0], p.est[1])}<small>${p.hecha ? fch(p.f) : cuando(p.f)}</small></span></span>${ico('sig')}</button>`;
function aviso(m, mal) { const e = $('#avisos'); e.innerHTML = `<p class="${mal ? 'mal' : ''}">${esc(m)}</p>`; clearTimeout(aviso.t); aviso.t = setTimeout(() => e.innerHTML = '', 4500); }

// ---------- navegación: una pila propia, igual en iPhone, Android y navegador ----------
const VISTAS = {}, F = { ini: {}, doc: { q: '', tipo: '' }, ins: { de: 'mias', est: 'abiertas' }, tar: { de: 'mias', est: 'hacer', k: '' } }, TABS = [['inicio', 'Inicio'], ['tareas', 'Tareas'], ['inspecciones', 'Inspecciones'], ['documentos', 'Documentos']];
let pila = [{ r: ['inicio'], y: 0 }];
const actual = () => pila.at(-1);
function ir(...r) { actual().y = scrollY; if (TABS.some(t => t[0] === r[0])) pila = r[0] === 'inicio' ? [{ r, y: 0 }] : [{ r: ['inicio'], y: 0 }, { r, y: 0 }]; else pila.push({ r, y: 0 }); pintar(); scrollTo(0, 0); $('#vista h1')?.focus({ preventScroll: true }); }
// Devuelve false cuando ya no hay a dónde volver (en Android, el botón Atrás minimiza la app)
function atras() { if (cerrarSuperior()) return true; if (pila.length < 2) return false; pila.pop(); pintar(); scrollTo(0, actual().y); return true; }
function filtra(v, k, x) { F[v][k] = x; pintar(); }
function pintar() {
  if (!yo() && actual().r[0] !== 'entrada') pila = [{ r: ['entrada'], y: 0 }];
  const [n, ...a] = actual().r, v = VISTAS[n](...a), tab = pila.map(p => p.r[0]).filter(x => TABS.some(t => t[0] === x)).at(-1), y = scrollY;
  document.body.dataset.vista = n;
  const punto = D.salida.some(o => !o.enviado) && !CFG.ejemplos ? '<i></i>' : '';
  $('#barra').hidden = n === 'entrada'; $('#barra').innerHTML = `${pila.length > 1 && !TABS.some(t => t[0] === n) ? `<button type="button" class="bt" aria-label="Volver" ${llama('atras')}>${ico('volver')}</button>` : ''}<h1 tabindex="-1">${v.logo ? LOGO_WEB : esc(v.t)}</h1>${v.anillo ? '<span id="prog"></span>' : v.logo ? `<button type="button" class="bt" aria-label="Buscar" ${llama('buscarTodo')}>${ico('buscar')}</button><button type="button" class="bt yo" aria-label="Enviar y recibir datos" ${irA('perfil')}>${ico('sinc')}${punto}</button>` : `<button type="button" class="yo" aria-label="Tu perfil y traspaso de datos" ${irA('perfil')}>${esc(usuario().split(' ').slice(0, 2).map(x => x[0]).join(''))}${punto}</button>`}`;
  $('#vista').onchange = $('#vista').oninput = null; $('#vista').innerHTML = v.h; $('#tabs').hidden = n === 'entrada' || !!v.fijo; $('#fijo').innerHTML = v.fijo || ''; $('#fijo').hidden = !v.fijo;
  const venc = pendientes().filter(p => p.est[1] === 'bad' && p.k !== 'inspeccion').length;
  const pest = TABS.map(([k, t]) => `<button type="button" ${k === tab ? 'aria-current="page"' : ''} ${irA(k)}>${ico(k)}<span>${t}</span>${k === 'tareas' && venc ? `<b aria-label="${plural(venc, 'vencida')}">${venc}</b>` : ''}</button>`);
  pest.splice(2, 0, `<button type="button" class="crear" aria-label="Crear" ${llama('menuCrear')}><i>${ico('mas')}</i></button>`); $('#tabs').innerHTML = pest.join('');
  scrollTo(0, y); v.luego?.();
}
addEventListener('click', async e => {
  const b = e.target.closest('[data-ir],[data-f]'); if (!b || b.disabled) return;
  if (b.dataset.ir) return ir(...JSON.parse(b.dataset.ir));
  b.disabled = true; try { await window[b.dataset.f](...JSON.parse(b.dataset.a), b); } catch (x) { console.error(x); aviso(x.message || 'No se pudo completar. Inténtalo de nuevo.', 1); } finally { b.disabled = false; }
});

// ---------- formularios en hoja completa ----------
// Tipos: texto, area (texto largo), numero, fecha, hora, lista, opciones (botones grandes), si, persona, personas, archivos, nota
let hojas = [];
function cerrarSuperior() {
  if (typeof lector !== 'undefined' && lector) { cerrarLector(); return true; } const h = hojas.at(-1); if (!h) return false;
  if (h.tocado && !h.avisado) { h.avisado = true; h.el.querySelector('.sale').hidden = false; h.el.querySelector('.sale button').focus(); return true; } quitarHoja(); return true;
}
function quitarHoja() { const h = hojas.pop(); h?.el.remove(); document.body.classList.toggle('con-hoja', !!hojas.length); h?.foco?.focus?.({ preventScroll: true }); }
function seguirHoja() { const h = hojas.at(-1); h.avisado = false; h.el.querySelector('.sale').hidden = true; }
function hoja(o) {
  const h = { ...o, val: { ...o.val }, foco: document.activeElement, el: document.createElement('section'), nuevos: {} };
  o.campos?.forEach(c => { if (h.val[c.k] === undefined) h.val[c.k] = c.def ?? (['personas', 'archivos'].includes(c.t) ? [] : c.t === 'si' ? false : ''); });
  h.el.className = 'hoja'; h.el.setAttribute('role', 'dialog'); h.el.setAttribute('aria-modal', 'true'); h.el.setAttribute('aria-label', o.titulo);
  h.el.innerHTML = `<header><button type="button" class="bt" aria-label="Cerrar" ${llama('atras')}>${ico('x')}</button><h2>${esc(o.titulo)}</h2></header><div class="sale" hidden><p>Si sales ahora, pierdes lo que escribiste.</p><div>${btn('Seguir aquí', llama('seguirHoja'), 'pri')}${btn('Salir', llama('quitarHoja'), 'rojo')}</div></div><div class="dentro">${o.sub ? `<p class="sub">${esc(o.sub)}</p>` : ''}<form novalidate>${(o.campos || []).map(c => `<div class="campo" data-c="${c.k}"></div>`).join('')}</form></div><footer>${btn(o.ok || 'Guardar', llama('enviarHoja'), 'pri')}</footer>`;
  h.el.querySelector('form').onsubmit = e => e.preventDefault(); hojas.push(h); document.body.append(h.el); document.body.classList.add('con-hoja'); (o.campos || []).forEach(c => pintarCampo(h, c)); h.el.querySelector('header .bt').focus(); return h;
}
function pintarCampo(h, c) {
  const d = h.el.querySelector(`[data-c="${c.k}"]`), v = h.val[c.k], id = 'c-' + c.k; d.hidden = !!(c.si && !c.si(h.val)); if (d.hidden) { d.innerHTML = ''; return; } let x;
  const op = typeof c.op === 'function' ? c.op(h.val) : c.op;
  if (c.t === 'nota') { d.innerHTML = `<p class="nota">${esc(typeof c.txt === 'function' ? c.txt(h.val) : c.txt)}</p>`; return; }
  if (c.t === 'area') x = `<textarea id="${id}" rows="${c.filas || 3}" placeholder="${esc(c.ph)}">${esc(v)}</textarea>`;
  else if (c.t === 'lista') x = `<select id="${id}"><option value="">${esc(c.vacio || 'Seleccionar')}</option>${op.map(([a, b]) => `<option value="${esc(a)}" ${String(v) === String(a) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  else if (c.t === 'opciones') x = `<div class="opciones" id="${id}" role="radiogroup" aria-label="${esc(c.l)}">${op.map(([a, b, s]) => `<button type="button" role="radio" aria-checked="${v === a}" ${llama('elegirOp', c.k, a)}><b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ''}</button>`).join('')}</div>`;
  else if (c.t === 'si') x = `<button type="button" class="conm" role="switch" aria-checked="${!!v}" id="${id}" ${llama('elegirOp', c.k, !v)}><span>${esc(c.l)}</span><i></i></button>`;
  else if (c.t === 'persona') x = `<button type="button" class="elige ${v ? '' : 'sin'}" id="${id}" ${llama('elegirPersona', c.k)}>${ico('persona')}<span>${v ? esc(nombre(v)) : 'Elegir persona'}</span>${ico('sig')}</button>`;
  else if (c.t === 'personas') x = `<div class="fichas">${v.map(n => `<button type="button" class="ficha" aria-label="Quitar a ${esc(nombre(n))}" ${llama('sacarPersona', c.k, n)}>${esc(nombre(n))}${ico('x')}</button>`).join('')}</div><button type="button" class="elige sin" id="${id}" ${llama('elegirPersona', c.k)}>${ico('mas')}<span>Agregar persona</span></button>`;
  else if (c.t === 'archivos') x = `<div class="fotos"><label class="btn">${ico('camara')}<span>Tomar foto</span><input type="file" accept="image/*" capture="environment"></label><label class="btn">${ico('clip')}<span>Adjuntar</span><input type="file" multiple accept="image/*,application/pdf"></label></div>${v.map((a, i) => `<div class="adj"><span>${esc(a.nombre)}</span><button type="button" class="bt" aria-label="Quitar ${esc(a.nombre)}" ${llama('sacarArchivo', c.k, i)}>${ico('x')}</button></div>`).join('')}`;
  else x = `<input id="${id}" type="${{ fecha: 'date', hora: 'time', numero: 'number' }[c.t] || 'text'}" value="${esc(v)}" placeholder="${esc(c.ph)}" ${c.sug ? `list="s-${c.k}"` : ''} autocomplete="off">${c.sug ? `<datalist id="s-${c.k}">${c.sug.map(s => `<option value="${esc(s)}">`).join('')}</datalist>` : ''}`;
  d.innerHTML = `${c.t === 'si' ? '' : `<label for="${id}">${esc(c.l)}${c.req ? '' : ' <small>opcional</small>'}</label>`}${x}${c.ay ? `<p class="ayuda">${esc(c.ay)}</p>` : ''}<p class="error" role="alert"></p>`;
  d.querySelectorAll('input:not([type=file]),textarea,select').forEach(e => e.addEventListener(e.tagName === 'SELECT' ? 'change' : 'input', () => { h.val[c.k] = e.value; h.tocado = true; d.querySelector('.error').textContent = ''; if (e.tagName === 'SELECT') cambio(h, c); }));
  d.querySelectorAll('input[type=file]').forEach(e => e.onchange = async () => { const l = [...e.files]; if (!l.length) return; h.sube = (h.sube || 0) + 1; h.tocado = true; try { for (const f of l) h.val[c.k] = [...h.val[c.k], await subirArchivo(f)]; } catch (x) { aviso(x.message, 1); } h.sube--; pintarCampo(h, c); });
}
// Al cambiar un dato se vuelven a mostrar solo los campos que dependen de otros
function cambio(h, c) { h.alCambiar?.(c.k, h.val); h.campos.filter(x => x !== c && (x.si || typeof x.op === 'function' || typeof x.txt === 'function')).forEach(x => pintarCampo(h, x)); }
const campoAct = k => { const h = hojas.at(-1); return [h, h.campos.find(c => c.k === k)]; };
function elegirOp(k, v) { const [h, c] = campoAct(k); h.val[k] = v; h.tocado = true; pintarCampo(h, c); cambio(h, c); $('#c-' + k + (c.t === 'opciones' ? ' [aria-checked=true]' : ''))?.focus({ preventScroll: true }); }
function sacarPersona(k, n) { const [h, c] = campoAct(k); h.val[k] = h.val[k].filter(x => x !== n); h.tocado = true; pintarCampo(h, c); }
function sacarArchivo(k, i) { const [h, c] = campoAct(k); h.val[k] = h.val[k].filter((_, j) => j !== i); pintarCampo(h, c); }
function elegirPersona(k) { const [h, c] = campoAct(k); buscarPersona(c.l, n => { h.val[k] = c.t === 'personas' ? [...new Set([...h.val[k], n])] : n; h.tocado = true; pintarCampo(h, c); }); }
function buscarPersona(t, fn) {
  const h = hoja({ titulo: t, campos: [] }), l = activas(); h.el.querySelector('footer').remove(); h.elegir = fn;
  h.el.querySelector('.dentro').innerHTML = `<div class="busca">${ico('buscar')}<input type="search" aria-label="Buscar por nombre o cargo" placeholder="Nombre o cargo" autocomplete="off"></div><div class="lista"></div>`;
  const inp = h.el.querySelector('input'), ver = () => { const r = l.filter(p => contiene(inp.value, p.nombreCompleto, p.posicion)); h.el.querySelector('.lista').innerHTML = r.slice(0, 60).map(p => `<button type="button" class="fila" ${llama('elegida', String(p.numero))}><span class="cuerpo"><b>${esc(titulo(p.nombreCompleto))}</b><small>${esc(frase(p.posicion))}</small></span></button>`).join('') + (r.length > 60 ? `<p class="nota">Hay ${r.length - 60} más. Escribe para acotar la búsqueda.</p>` : r.length ? '' : '<p class="nota">Nadie coincide con esa búsqueda.</p>'); };
  inp.oninput = ver; ver(); inp.focus();
}
function elegida(n) { const h = hojas.at(-1); quitarHoja(); return h.elegir(n); }
async function enviarHoja() {
  const h = hojas.at(-1); if (!h || h.enviando) return; if (h.sube) return aviso('Espera a que termine de guardarse la foto', 1); let malo = null;
  h.el.querySelectorAll('.error').forEach(e => e.textContent = ''); const error = (k, m) => { const e = h.el.querySelector(`[data-c="${k}"] .error`); if (e) e.textContent = m; malo ||= k; };
  const visibles = h.campos.filter(c => c.t !== 'nota' && !(c.si && !c.si(h.val)));
  for (const c of visibles) { const v = h.val[c.k]; if (typeof v === 'string') h.val[c.k] = v.trim(); if (c.req && (Array.isArray(v) ? !v.length : !String(v).trim())) error(c.k, 'Falta completar este dato.'); }
  if (!malo) { const r = h.validar?.(h.val); if (r) error(r[0], r[1]); }
  if (malo) { h.el.querySelector(`[data-c="${malo}"]`)?.scrollIntoView({ block: 'center' }); $('#c-' + malo)?.focus?.({ preventScroll: true }); return; }
  h.enviando = true; try { const v = Object.fromEntries(visibles.map(c => [c.k, h.val[c.k]])); await h.alGuardar(v); hojas = hojas.filter(x => x !== h); h.el.remove(); document.body.classList.toggle('con-hoja', !!hojas.length); pintar(); } catch (e) { console.error(e); h.enviando = false; aviso(e.message || 'No se pudo guardar', 1); }
}
addEventListener('keydown', e => { if (e.key === 'Escape') cerrarSuperior(); if (e.key === 'Tab' && hojas.length) { const l = [...hojas.at(-1).el.querySelectorAll('button,input,select,textarea')].filter(x => x.offsetParent); if (!l.length) return; if (e.shiftKey && document.activeElement === l[0]) { e.preventDefault(); l.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === l.at(-1)) { e.preventDefault(); l[0].focus(); } } });
