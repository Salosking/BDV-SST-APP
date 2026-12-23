// =====================================================================
// VISOR DOCUMENTAL: solo versiones vigentes, disponibles sin conexión
// Crear, revisar y aprobar documentos sigue siendo trabajo de la plataforma web.
// =====================================================================
const docsVig = () => D.documentos.filter(vigenteDe).sort((a, b) => a.codigo.localeCompare(b.codigo, 'es', { numeric: true }));
const filaDoc = d => { const v = vigenteDe(d); return `<button type="button" class="fila" ${v.pdf ? llama('leerDoc', d.id) : irA('documento', d.id)}><i class="tipo doc">${ico('documentos')}</i><span class="cuerpo"><b>${esc(d.titulo)}</b><small>${esc(d.codigo)}, versión ${esc(v.n)}</small><span class="pie">${chip(...estadoDoc(d))}<small>${esc(d.tipo)}</small></span></span>${ico('sig')}</button>`; };
VISTAS.documentos = () => {
  const l = docsVig(), tipos = [...new Set(l.map(d => d.tipo))].sort(); if (F.doc.tipo && !tipos.includes(F.doc.tipo)) F.doc.tipo = '';
  if (!l.length) return { t: 'Documentos', h: vacio('No hay documentos en este teléfono', 'Los documentos vigentes llegan con el archivo que se prepara en la plataforma web.', btn('Ir a traspaso de datos', irA('perfil'), 'pri')) };
  return { t: 'Documentos', h: `<div class="busca">${ico('buscar')}<input type="search" id="q-doc" aria-label="Buscar documentos" placeholder="Código, título o área" value="${esc(F.doc.q)}"></div>${tipos.length > 1 ? `<div class="filtros">${[['', 'Todos'], ...tipos.map(t => [t, t])].map(([k, t]) => `<button type="button" aria-pressed="${F.doc.tipo === k}" ${llama('filtra', 'doc', 'tipo', k)}>${esc(t)}</button>`).join('')}</div>` : ''}<div class="lista" id="l-doc"></div>`, luego() { const ver = () => { const r = l.filter(d => contiene(F.doc.q, d.codigo, d.titulo, d.proceso, rutaArea(d.area)) && (!F.doc.tipo || d.tipo === F.doc.tipo)); $('#l-doc').innerHTML = r.map(filaDoc).join('') || '<p class="nota">Ningún documento coincide con la búsqueda.</p>'; }; $('#q-doc').oninput = e => { F.doc.q = e.target.value; ver(); }; ver(); } };
};
VISTAS.documento = id => {
  const d = porId('documentos', id), v = d && vigenteDe(d); if (!v) return { t: 'Documento', h: vacio('Este documento ya no está vigente', 'Vuelve a la lista para ver los documentos actuales.') };
  return { t: d.codigo, h: `<div class="tit"><h2>${esc(d.titulo)}</h2>${chip(...estadoDoc(d))}</div>${v.pdf ? btn('Leer documento', llama('leerDoc', id), 'pri ancho', 'documentos') : '<p class="nota">Este documento no tiene un PDF para lectura.</p>'}${panel('Datos', datosHTML([['Tipo', esc(d.tipo)], ['Versión', esc(v.n)], ['Vigente desde', fch(v.desde)], ['Vigente hasta', d.proxima ? fch(d.proxima) : 'Sin vencimiento'], ['Área', esc(rutaArea(d.area))], ['Responsable', esc(nombre(d.responsable))], ['Aprobó', esc(nombre(v.aprueba))], ['Qué cambió', esc(v.cambios)], ['Requisitos', esc(d.clausulas)]]))}` };
};

// ---------- lector ----------
let lector = null;
async function leerDoc(id) { const d = porId('documentos', id), v = vigenteDe(d), e = estadoDoc(d); await abrirLector(d.titulo, `${d.codigo}, versión ${v.n}`, async () => { const a = await Repo.uno('archivos', v.pdf.id); if (!a) throw new Error('El archivo no viene en este teléfono. Pide un archivo de carga nuevo desde la plataforma web.'); return blobDe(a); }, { alerta: e[1] === 'bad' ? `La vigencia de este documento venció el ${fch(d.proxima)}. Confirma con el área de SST antes de usarlo.` : '', ficha: ['documento', id] }); }
async function verArchivo(id) {
  const a = await Repo.uno('archivos', id); if (!a) return aviso('Este archivo no está en el teléfono. Puedes verlo en la plataforma web.', 1); const b = blobDe(a);
  if (a.tipo === 'application/pdf') return abrirLector(a.nombre, '', async () => b); if (!/^image\//.test(a.tipo)) return aviso('Este tipo de archivo se abre en la plataforma web.', 1);
  const u = URL.createObjectURL(b), L = lector = { url: u }; armarLector(a.nombre, '', ''); $('#lec-h').innerHTML = `<img src="${u}" alt="${esc(a.nombre)}">`; $('#lec-z').hidden = true;
}
function armarLector(t, s, alerta, ficha, comp) {
  const c = $('#lector'); c.hidden = false; document.body.classList.add('con-hoja');
  c.innerHTML = `<header><button type="button" class="bt" aria-label="Cerrar el lector" ${llama('atras')}>${ico('x')}</button><div><b>${esc(t)}</b><small>${esc(s)}</small></div>${ficha ? `<button type="button" class="bt" aria-label="Ver datos del documento" ${llama('fichaDesdeLector', ...ficha)}>${ico('pdf')}</button>` : ''}${comp ? `<button type="button" class="bt" aria-label="Compartir" ${llama('compartirLector')}>${ico('compartir')}</button>` : ''}</header>${alerta ? `<p class="alerta">${ico('warn')}<span>${esc(alerta)}</span></p>` : ''}<div id="lec-h" tabindex="0"></div><div id="lec-z"><button type="button" aria-label="Alejar" ${llama('zoom', -.5)}>${ico('alejar')}</button><span id="lec-p" aria-live="polite">Abriendo…</span><button type="button" aria-label="Acercar" ${llama('zoom', .5)}>${ico('mas')}</button></div>`; c.querySelector('.bt').focus();
}
function fichaDesdeLector(...r) { cerrarLector(); ir(...r); }
async function compartirLector() { await compartir(lector.blob, lector.nombre); }
function cerrarLector() { if (!lector) return; lector.obs?.disconnect(); lector.tarea?.destroy(); if (lector.url) URL.revokeObjectURL(lector.url); lector = null; $('#lector').hidden = true; $('#lector').innerHTML = ''; document.body.classList.toggle('con-hoja', !!hojas.length); }
async function abrirLector(t, s, traer, { alerta, ficha, compartir: comp } = {}) {
  cerrarLector(); const L = lector = { z: 1, vez: 0 }; armarLector(t, s, alerta, ficha, comp);
  try {
    // El motor corre en la misma página: los procesos aparte fallan en algunas vistas web del teléfono
    await cargarJS('vendor/pdf.min.js'); await cargarJS('vendor/pdf.worker.min.js'); L.blob = await traer(); L.nombre = comp; const data = await L.blob.arrayBuffer(); if (lector !== L) return;
    L.tarea = pdfjsLib.getDocument({ data, isEvalSupported: false }); L.pdf = await L.tarea.promise; L.base = (await L.pdf.getPage(1)).getViewport({ scale: 1 }); if (lector !== L) return; armarHojas(); gestos(L);
    $('#lec-h').addEventListener('scroll', rotulo, { passive: true });
  } catch (e) { if (lector !== L) return; console.error(e); $('#lec-z').hidden = true; $('#lec-h').innerHTML = vacio('No se pudo mostrar el documento', e.name === 'PasswordException' ? 'El PDF está protegido con clave. Debe cargarse en la web una copia sin clave.' : e.name === 'InvalidPDFException' ? 'El archivo está dañado o no es un PDF.' : e.message); }
}
function rotulo() { const c = $('#lec-h'); if (!lector?.pdf || !c) return; const m = c.getBoundingClientRect().top + c.clientHeight / 3, h = [...c.querySelectorAll('.pag')].filter(x => x.getBoundingClientRect().top <= m).at(-1); lector.pag = h ? +h.dataset.n : 1; $('#lec-p').textContent = `Página ${lector.pag} de ${lector.pdf.numPages}`; }
function armarHojas() {
  const L = lector, c = $('#lec-h'), w = (Math.min(c.clientWidth, 1000) - 16) * L.z, al = w * L.base.height / L.base.width; L.obs?.disconnect();
  c.innerHTML = Array.from({ length: L.pdf.numPages }, (_, i) => `<div class="pag" data-n="${i + 1}" style="width:${w}px;height:${al}px" role="img" aria-label="Página ${i + 1}"></div>`).join('');
  // Solo se dibujan las páginas cercanas y las demás se liberan: iPhone limita la memoria para imágenes
  L.obs = new IntersectionObserver(es => es.forEach(async ({ target: h, isIntersecting }) => {
    if (!isIntersecting) { h.dib?.cancel(); h.vez = 0; const k = h.firstChild; if (k) { k.width = k.height = 0; k.remove(); } return; } if (h.vez) return; const vez = h.vez = ++L.vez;
    try { const p = await L.pdf.getPage(+h.dataset.n); if (lector !== L || h.vez !== vez) return; const b = p.getViewport({ scale: 1 }), e = w / b.width, dpr = Math.min(devicePixelRatio || 1, 3, Math.sqrt(8e6 / (b.width * b.height * e * e))), v = p.getViewport({ scale: e * dpr }), k = document.createElement('canvas'); k.width = v.width; k.height = v.height; h.style.height = b.height * e + 'px'; h.replaceChildren(k); h.dib = p.render({ canvasContext: k.getContext('2d'), viewport: v }); await h.dib.promise; const t = await p.getTextContent(); h.setAttribute('aria-label', `Página ${h.dataset.n}: ${t.items.map(i => i.str).join(' ').slice(0, 3000)}`); } catch (x) { if (x.name !== 'RenderingCancelledException' && lector === L) console.error(x); }
  }), { root: c, rootMargin: '500px' }); c.querySelectorAll('.pag').forEach(h => L.obs.observe(h)); rotulo();
}
// Mantiene fijo el punto que se está mirando al cambiar el tamaño
function zoom(d, _, x, y) { const L = lector, c = $('#lec-h'); if (!L?.pdf) return; x = typeof x === 'number' ? x : c.clientWidth / 2; y ??= c.clientHeight / 2; const z = Math.min(4, Math.max(1, L.z + d)), k = z / L.z; if (k === 1) return; const l = (c.scrollLeft + x) * k - x, t = (c.scrollTop + y) * k - y; L.z = z; armarHojas(); c.scrollLeft = l; c.scrollTop = t; rotulo(); }
function gestos(L) {
  const c = $('#lec-h'); let ini = 0, k = 1, cx = 0, cy = 0, ult = 0; const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  c.addEventListener('touchstart', e => { if (e.touches.length === 2) { ini = dist(e.touches); k = 1; const r = c.getBoundingClientRect(); cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left; cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top; } }, { passive: true });
  c.addEventListener('touchmove', e => { if (!ini || e.touches.length !== 2) return; e.preventDefault(); k = Math.min(4 / L.z, Math.max(1 / L.z, dist(e.touches) / ini)); c.querySelectorAll('.pag').forEach(p => { p.style.transformOrigin = `${c.scrollLeft + cx - p.offsetLeft}px ${c.scrollTop + cy - p.offsetTop}px`; p.style.transform = `scale(${k})`; }); }, { passive: false });
  c.addEventListener('touchend', e => { if (ini && e.touches.length < 2) { ini = 0; const d = L.z * k - L.z; c.querySelectorAll('.pag').forEach(p => p.style.transform = ''); if (Math.abs(d) > .02) zoom(d, 0, cx, cy); return; } if (e.touches.length || e.changedTouches.length > 1) return; const n = Date.now(), r = c.getBoundingClientRect(), t = e.changedTouches[0]; if (n - ult < 300) { e.preventDefault(); zoom(L.z > 1.1 ? 1 - L.z : 1.2, 0, t.clientX - r.left, t.clientY - r.top); ult = 0; } else ult = n; });
}
