// =====================================================================
// PDF DE INSPECCIÓN: carta, Lato y colores de Biodiversa
// Sirve para la inspección cerrada y para la lista en blanco
// =====================================================================
const PDFC = { azul: [33, 115, 186], hondo: [23, 86, 143], verde: [75, 192, 34], tinta: [38, 43, 48], gris: [92, 97, 102], linea: [218, 225, 231], suave: [244, 247, 250],
  C: [[27, 127, 75], [229, 243, 234]], NC: [[179, 38, 30], [252, 234, 232]], SV: [[138, 90, 0], [253, 243, 220]], NA: [[92, 97, 102], [238, 240, 242]] };
const MX = 14, AN = 215.9 - MX * 2, FIN = 262; // márgenes, ancho útil y límite inferior de la hoja carta
function hojaPDF() {
  const d = new jspdf.jsPDF({ format: 'letter', compress: true });
  for (const [e, k] of [['normal', 'regular'], ['bold', 'bold']]) { d.addFileToVFS(`lato-${k}.ttf`, LATO[k]); d.addFont(`lato-${k}.ttf`, 'Lato', e); }
  const t = { d, y: 0,
    f(tam, neg, col = PDFC.tinta) { d.setFont('Lato', neg ? 'bold' : 'normal').setFontSize(tam).setTextColor(...col); return t; },
    corta: (x, an, tam, neg) => { t.f(tam, neg); return d.splitTextToSize(String(x ?? ''), an); },
    cabe(alto) { if (t.y + alto > FIN) { d.addPage(); t.y = 26; } },
    titulo(x, sub) { t.cabe(48); t.f(12, 1, PDFC.hondo); d.text(x, MX, t.y + 4); if (sub) { t.f(8.5, 0, PDFC.gris); d.text(sub, MX + AN, t.y + 4, { align: 'right' }); } t.y += 8; },
    caja(x, y, w, h, fondo, r = 2.5) { d.setFillColor(...fondo).roundedRect(x, y, w, h, r, r, 'F'); } };
  return t;
}
// Íconos dibujados: el estado se entiende también impreso en blanco y negro
function iconoPDF(d, k, x, y, r = 1.7) {
  const [c] = PDFC[k]; d.setFillColor(...c).circle(x, y, r, 'F'); d.setDrawColor(255).setLineWidth(r * .24).setLineCap('round');
  if (k === 'C') d.line(x - r * .45, y + r * .05, x - r * .1, y + r * .4).line(x - r * .1, y + r * .4, x + r * .5, y - r * .35);
  else if (k === 'NC') d.line(x - r * .38, y - r * .38, x + r * .38, y + r * .38).line(x - r * .38, y + r * .38, x + r * .38, y - r * .38);
  else if (k === 'SV') { d.line(x, y - r * .5, x, y + r * .1); d.setFillColor(255).circle(x, y + r * .48, r * .15, 'F'); }
  else d.line(x - r * .42, y, x + r * .42, y);
}
function encabezadoPDF(t, nom, der, sub) {
  const { d } = t; d.addImage(LOGO_PDF, 'PNG', MX, 11, 50, 7.4); t.f(10, 1); d.text(der[0], MX + AN, 14, { align: 'right' }); t.f(8.5, 0, PDFC.gris); d.text(der[1], MX + AN, 18.4, { align: 'right' });
  d.setFillColor(...PDFC.azul).rect(MX, 22.5, AN - 30, .9, 'F'); d.setFillColor(...PDFC.verde).rect(MX + AN - 30, 22.5, 30, .9, 'F');
  const l = t.corta(nom, AN, 18, 1); t.f(18, 1); d.text(l, MX, 33); t.y = 33 + (l.length - 1) * 7.6; if (sub) { const z = t.corta(sub, AN, 9.5); t.f(9.5, 0, PDFC.gris); d.text(z, MX, t.y + 5.5); t.y += 1.5 + z.length * 4.2; } t.y += 6;
}
// Datos en tres columnas; en la lista en blanco quedan líneas para escribir
function datosPDF(t, pares, blanco) {
  const { d } = t, w = AN / 3, celdas = pares.map(([k, v, ancho]) => { const n = ancho ? 3 : 1; return { k, n, l: blanco ? [] : t.corta(v || '—', w * n - 9, 9.5, 1) }; }), filas = []; let u = 3;
  for (const c of celdas) { if (u + c.n > 3) { filas.push([]); u = 0; } filas.at(-1).push({ ...c, u }); u += c.n; }
  for (const f of filas) { const h = blanco ? 13 : 7.5 + Math.max(...f.map(c => c.l.length)) * 4.2; t.cabe(h + 1); t.caja(MX, t.y, AN, h, PDFC.suave, 1.8);
    f.forEach(c => { const x = MX + c.u * w + 4; t.f(7.8, 0, PDFC.gris); d.text(c.k, x, t.y + 4.4); if (blanco) d.setDrawColor(150, 160, 170).setLineWidth(.2).line(x, t.y + 10.8, x + w * c.n - 8, t.y + 10.8); else { t.f(9.5, 1); d.text(c.l, x, t.y + 8.8); } }); t.y += h + 1.2; }
  t.y += 5;
}
// Tabla de puntos: el punto y su guía van en una misma celda con distinto peso
function tablaPuntos(t, filas, cols, dibuja, anchos) {
  const { d } = t, wp = anchos[1] - 5;
  const alto = filas.map(f => { const a = t.corta(f.q.texto + (f.q.critico ? '  (crítico)' : ''), wp, 9, 1), b = f.guia ? t.corta(f.guia, wp, 8) : []; return { a, b, h: 4.6 + a.length * 3.9 + (b.length ? .8 + b.length * 3.4 : 0) }; });
  d.autoTable({ startY: t.y, head: [cols], body: filas.map(f => f.celdas), theme: 'plain', margin: { left: MX, right: MX, top: 26, bottom: 279.4 - FIN }, rowPageBreak: 'avoid', tableWidth: AN,
    styles: { font: 'Lato', fontSize: 8.5, cellPadding: { top: 2.3, bottom: 2.3, left: 2.5, right: 2.5 }, textColor: PDFC.tinta, lineColor: PDFC.linea, lineWidth: { bottom: .2 }, valign: 'top' },
    headStyles: { fillColor: PDFC.azul, textColor: 255, fontStyle: 'bold', fontSize: 8.3, lineWidth: 0, valign: 'middle', cellPadding: { top: 2, bottom: 2, left: 2.5, right: 2.5 } }, columnStyles: Object.fromEntries(anchos.map((w, i) => [i, w ? { cellWidth: w } : {}])),
    didParseCell: c => { if (c.section === 'head') { if (cols.length > 5 && c.column.index > 1 && c.column.index < cols.length - 1) Object.assign(c.cell.styles, { halign: 'center', cellPadding: { top: 2, bottom: 2, left: 1, right: 1 } }); return; } const f = filas[c.row.index]; c.cell.styles.minCellHeight = Math.max(8.4, alto[c.row.index].h); if (f.r === 'NC') c.cell.styles.fillColor = [254, 246, 245]; if (!c.column.index) c.cell.styles.textColor = PDFC.gris; },
    didDrawCell: c => { if (c.section !== 'body') return; const f = filas[c.row.index], { x, y } = c.cell; if (c.column.index === 1) { const z = alto[c.row.index]; t.f(9, 1); d.text(z.a, x + 2.5, y + 5.2); if (z.b.length) { t.f(8, 0, PDFC.gris); d.text(z.b, x + 2.5, y + 5.9 + z.a.length * 3.9); } } else dibuja?.(f, c.column.index, c.cell); } });
  t.y = d.lastAutoTable.finalY + 8;
}
function etiquetaPDF(t, k, txt, c) { // ícono y texto; reduce la letra si el texto propio es largo
  const { d } = t, w = c.width - 5; t.f(8, 1, PDFC[k][0]); const m = Math.min(8, 8 * (w - 7.2) / d.getTextWidth(txt)); t.caja(c.x + 2.5, c.y + 1.9, w, 5.2, PDFC[k][1], 2.6); iconoPDF(d, k, c.x + 5.3, c.y + 4.5); t.f(m, 1, PDFC[k][0]); d.text(txt, c.x + 8.3, c.y + 4.5 + m * .125);
}
function piePDF(t, izq) {
  const { d } = t, n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); if (i > 1) { d.addImage(LOGO_PDF, 'PNG', MX, 9, 36, 5.3); t.f(8.5, 0, PDFC.gris); d.text(t.corta(izq, AN - 46, 8.5)[0], MX + AN, 13, { align: 'right' }); d.setFillColor(...PDFC.azul).rect(MX, 17.5, AN, .5, 'F'); }
    d.setDrawColor(...PDFC.linea).setLineWidth(.2).line(MX, 268, MX + AN, 268); t.f(7.8, 0, PDFC.gris); d.text(`Emitido el ${fchHora(new Date())} por ${usuario()}`, MX, 272.5); d.text(`Página ${i} de ${n}`, MX + AN, 272.5, { align: 'right' }); }
}
const guiaDe = q => [q.guia !== q.texto && q.guia, q.ref].filter(Boolean).join('\n');

async function pdfInspeccion(id) {
  const o = porId('inspecciones', id) || D.inspEliminadas.find(x => x.id === id); if (!o || !fueCerrada(o)) return aviso('El PDF se descarga cuando la inspección está cerrada', 'error');
  if (!window.jspdf) return aviso('No se pudo cargar el generador de PDF. Recarga la página e inténtalo de nuevo.', 'error');
  const i = o.previa || o, p = i.plantilla, r = resultado(i), T = opcInsp(i), fotos = [], sin = [], nv = (o.versiones || []).length, ult = nv && o.versiones[nv - 1], ctr = i.contratistaId && porId('contratistas', i.contratistaId);
  const num = p.secciones.flatMap((s, a) => s.items.map((q, b) => ({ q, s, n: `${a + 1}.${b + 1}`, a: i.respuestas[q.id] || {} })));
  for (const x of num) for (const a of x.a.archivos || []) { const f = await fotoPDF(a.id); f ? fotos.push({ ...f, k: `Punto ${x.n}${T[x.a.r] ? '. ' + T[x.a.r] : ''}`, e: x.a.r, t: x.a.obs || x.q.texto }) : sin.push(`Punto ${x.n}: ${a.nombre}`); }
  for (const a of i.anexos || []) { const f = /^image\//.test(a.tipo) && await fotoPDF(a.id); if (f) fotos.push({ ...f, k: 'Anexo', t: a.nombre }); }
  const t = hojaPDF(), { d } = t; encabezadoPDF(t, p.nombre, [i.folio, `ID ${i.uid || o.uid}`], [`Inspección realizada el ${fch(i.fecha)}${i.hora ? ', ' + i.hora : ''}`, (p.normas || []).map(x => 'ISO ' + x).join(', ')].filter(Boolean).join('. '));
  const est = o.eliminada ? `Inspección eliminada por ${o.eliminada.por}. Motivo: ${o.eliminada.motivo || 'sin motivo'}` : o.previa ? 'Inspección en corrección. Este documento muestra la última versión cerrada.' : nv ? `Corregida ${plural(nv, 'vez', 'veces')}. La última, el ${fchHora(ult.corregida)} por ${ult.corrige}. Motivo: ${ult.motivo}` : '';
  if (est) { const l = t.corta(est, AN - 10, 8.8); t.caja(MX, t.y, AN, 4.4 + l.length * 4, PDFC.SV[1]); t.f(8.8, 0, [92, 60, 0]); d.text(l, MX + 5, t.y + 5); t.y += 8.4 + l.length * 4; }
  // Resumen
  // Una sola franja sin fondos de color: el porcentaje manda y los totales acompañan
  const ks = clavesOpc(T), h = 13, w0 = 62, w = (AN - w0) / ks.length, tono = r.pct === null ? PDFC.gris : r.pct >= 90 ? PDFC.C[0] : r.pct >= 70 ? [176, 112, 0] : PDFC.NC[0], y = t.y;
  d.setDrawColor(...PDFC.linea).setLineWidth(.25).line(MX, y, MX + AN, y).line(MX, y + h, MX + AN, y + h);
  t.f(14, 1); const v = r.pct === null ? '—' : r.pct + '%'; d.text(v, MX, y + 8.2); const x0 = MX + 17; t.f(8, 0, PDFC.gris); d.text(`Cumplimiento, ${r.c} de ${r.c + r.nc}`, x0, y + 5.8);
  d.setFillColor(...PDFC.linea).roundedRect(x0, y + 8, 38, 1.3, .65, .65, 'F'); if (r.pct) d.setFillColor(...tono).roundedRect(x0, y + 8, Math.max(1.3, 38 * r.pct / 100), 1.3, .65, .65, 'F');
  ks.forEach((k, j) => { const x = MX + w0 + j * w, n = { C: r.c, NC: r.nc, SV: r.sv, NA: r.na }[k]; d.setDrawColor(...PDFC.linea).setLineWidth(.25).line(x, y + 3, x, y + h - 3); iconoPDF(d, k, x + 5, y + 6.5, 1.4); t.f(10.5, 1, n ? PDFC.tinta : PDFC.gris); d.text(String(n), x + 8.2, y + 7.8); const nx = x + 9.6 + d.getTextWidth(String(n)); t.f(8, 0, PDFC.gris); const an = x + w - 1.5 - nx; if (d.getTextWidth(T[k]) <= an) d.text(T[k], nx, y + 7.7); else { const z = t.corta(T[k], an, 6.8).slice(0, 2); t.f(6.8, 0, PDFC.gris); d.text(z, nx, y + (z.length > 1 ? 6 : 7.6)); } }); t.y += h + 7;
  t.titulo('Identificación'); datosPDF(t, [...(p.codigo ? [['Plantilla', p.codigo]] : []), ['Área', i.area ? rutaArea(i.area) : 'Sin asignar', (i.area || '').length > 34], ['Centro', i.centro], ...(i.lugar ? [['Lugar o equipo', i.lugar]] : []), ['Realizado por', nombre(i.inspector)], ['Fecha de cierre', fch(i.cierre || i.fecha)], ...(p.campos || []).map(c => [c.l, valorExtra(i, c)]), ...(ctr ? [['Contratista', ctr.razon]] : []), ...(actividadTxt(i) ? [['Actividad del programa', actividadTxt(i)]] : []), ...(i.participantes?.length ? [['Participantes', listaNom(i.participantes), 1]] : []), ...(i.referencia ? [['Referencia complementaria', i.referencia, 1]] : []), ...(i.anexos?.length ? [['Anexos', listaArc(i.anexos), 1]] : [])]);
  // Lo que exige acción va antes del detalle
  const hal = num.filter(x => x.a.r === 'NC').map(x => ({ ...x, h: porId('hallazgos', x.a.hallazgoId), m: x.a.hallazgoId && accionesDe('hallazgo', x.a.hallazgoId)[0] }));
  if (hal.length) { t.titulo('Requiere acción', plural(hal.length, 'punto')); tablaPuntos(t, hal.map(x => ({ q: { texto: x.q.texto, critico: x.q.critico }, guia: [x.a.obs, x.m && `Mejora: ${x.m.descripcion}`].filter(Boolean).join('\n'), r: '', celdas: [x.n, '', x.h?.folio || 'Sin hallazgo', x.h ? nombre((x.m || x.h).responsable) : '—', x.h ? fch((x.m || x.h).plazo) : '—'] })), ['N°', 'Punto y observación', 'Hallazgo', 'Responsable', 'Plazo'], null, [12, 84, 28, 0, 24]); }
  for (const [a, s] of p.secciones.entries()) { const l = num.filter(x => x.s === s); if (!l.length) continue; t.titulo(`${a + 1}. ${s.titulo}`, `${l.filter(x => x.a.r === 'C').length} de ${l.filter(x => ['C', 'NC'].includes(x.a.r)).length} evaluados cumplen`);
    tablaPuntos(t, l.map(x => ({ q: x.q, guia: guiaDe(x.q), r: x.a.r, celdas: [x.n, '', '', x.a.obs || ''] })), ['N°', 'Qué se revisa', 'Resultado', 'Observaciones'], (f, c, cel) => { if (c === 2 && f.r) etiquetaPDF(t, f.r, T[f.r] || '', cel); }, [12, 90, 36, 0]); }
  if (i.comentario) { const l = t.corta(i.comentario, AN - 10, 9.5); t.titulo('Comentario general'); while (l.length) { const n = Math.max(3, Math.floor((FIN - t.y - 6) / 3.9)), z = l.splice(0, n); t.caja(MX, t.y, AN, 5 + z.length * 3.9, PDFC.suave); t.f(9.5); d.text(z, MX + 5, t.y + 6); t.y += 12 + z.length * 3.9; if (l.length) { d.addPage(); t.y = 26; } } }
  if (fotos.length) { t.cabe(66); t.titulo('Registro fotográfico', plural(fotos.length, 'foto')); const wf = (AN - 8) / 3, hf = 42; fotos.forEach((f, j) => { const c = j % 3, l = t.corta(f.t, wf - 6, 8).slice(0, 2); if (!c) t.cabe(hf + 16); const x = MX + c * (wf + 4), k = Math.min(wf / f.w, hf / f.h); t.caja(x, t.y, wf, hf + 13, PDFC.suave); d.addImage(f.d, 'JPEG', x + (wf - f.w * k) / 2, t.y + (hf - f.h * k) / 2, f.w * k, f.h * k); if (f.e) iconoPDF(d, f.e, x + 4.3, t.y + hf + 3.6, 1.2); t.f(8, 1); d.text(t.corta(f.k, wf - 10, 8, 1)[0], x + (f.e ? 6.7 : 3), t.y + hf + 4.6); t.f(8, 0, PDFC.gris); d.text(l, x + 3, t.y + hf + 8.2); if (c === 2 || j === fotos.length - 1) t.y += hf + 17; }); }
  if (sin.length) { t.titulo('Fotos que no se pudieron incluir'); t.f(8.8); for (const x of sin) { t.cabe(5); t.f(8.8); d.text(x, MX, t.y + 3); t.y += 4.6; } }
  piePDF(t, `${i.folio}. ${p.nombre}`); return d.output('blob');
}
