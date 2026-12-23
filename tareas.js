// =====================================================================
// TAREAS: actividades de programas y acciones correctivas, con su cierre
// =====================================================================
VISTAS.tareas = () => {
  const f = F.tar, todas = f.de === 'todas'; let l;
  if (f.est === 'hacer') l = pendientes(todas).filter(p => p.k !== 'inspeccion');
  else l = [...D.acciones.filter(a => a.estado === 'cerrada' && (todas || esMiaAcc(a))).map(a => ({ k: 'accion', f: a.cierre, t: a.descripcion, s: origenTxt(a), est: estAcc(a), ir: ['accion', a.id], hecha: 1 })), ...D.actividades.filter(a => todas || esMiaAct(a)).flatMap(a => a.fechas.filter(o => o.estado === 'hecha').map(o => ({ k: 'actividad', f: o.realizada || o.fecha, t: a.nombre, s: porId('programas', a.programaId)?.nombre || 'Actividad', est: estOc(o), ir: ['actividad', a.id, o.id], hecha: 1 })))].sort((a, b) => String(b.f).localeCompare(String(a.f)));
  const n = k => l.filter(p => p.k === k).length, tot = l.length, na = n('accion'), nc = n('actividad'); if (f.k) l = l.filter(p => p.k === f.k); if (todas) l = l.map(p => ({ ...p, s: [p.s, p.quien && nombre(p.quien)].filter(Boolean).join(', ') }));
  return { t: 'Tareas', h: btn('Nueva actividad', llama('formActividad'), 'pri ancho', 'mas') + `<div class="dosf">${segm('tar', 'est', [['hacer', 'Por hacer'], ['cerradas', 'Cerradas']])}${segm('tar', 'de', [['mias', 'Mías'], ['todas', 'Todas']])}</div><div class="filtros">${[['', `Todo (${tot})`], ['accion', `Acciones correctivas (${na})`], ['actividad', `Actividades (${nc})`]].map(([k, t]) => `<button type="button" aria-pressed="${f.k === k}" ${llama('filtra', 'tar', 'k', k)}>${t}</button>`).join('')}</div>` +
    (l.length ? `<div class="lista">${l.slice(0, 80).map(filaP).join('')}</div>` : vacio(f.est === 'hacer' ? 'No hay tareas por hacer' : 'Aún no hay tareas cerradas', f.est === 'hacer' ? 'Aquí aparecen las acciones correctivas y las actividades que te asignen.' : 'Lo que cierres quedará aquí con su evidencia.')) };
};

// ---------- acción correctiva ----------
VISTAS.accion = id => {
  const a = porId('acciones', id); if (!a) return { t: 'Acción correctiva', h: vacio('Acción no encontrada', 'Puede haber sido eliminada en la plataforma web.') };
  const o = origenDe(a), cer = a.estado === 'cerrada', puede = !cer && (esMiaAcc(a) || esMaestro()), s = a.seguimientos?.length ? a.seguimientos : a.resultado ? [{ fecha: a.cierre, texto: a.resultado, archivos: a.archivos, lista: true }] : [];
  return { t: 'Acción correctiva', fijo: puede ? btn('Registrar avance', llama('formSeg', id, false)) + btn('Cerrar acción', llama('formSeg', id, true), 'pri', 'ok') : '', h: `<div class="tit"><h2>${esc(a.descripcion)}</h2>${chip(...estAcc(a))}</div>${cer ? '<p class="nota">La acción está implementada. La evaluación de eficacia se hace en la plataforma web.</p>' : puede ? '' : `<p class="nota">La cierra ${esc(nombre(a.responsable))}, que es responsable de esta acción.</p>`}
    ${panel('Datos', datosHTML([['Plazo', `${fch(a.plazo)}${cer ? '' : ` <small>${esc(cuando(a.plazo))}</small>`}`], ['Responsable', esc([a.responsable, ...(a.apoyo || [])].map(nombre).join(', '))], ['Tipo de control', `${esc(a.jerarquia)}. ${jer(a.jerarquia)}`], ['Origen', esc(origenTxt(a))], ['Número', esc(a.folio)], ['Cierre', cer && fch(a.cierre)]]))}
    ${o?.descripcion ? panel('Qué la originó', `<p>${esc(o.descripcion)}</p>${archivosHTML(o.archivos)}`) : ''}${panel('Seguimiento', s.length ? `<ol class="segs">${[...s].reverse().map(x => `<li><b>${fch(x.fecha)}</b>${chip(x.lista ? 'Implementada' : 'Avance', x.lista ? 'ok' : 'info')}<p>${esc(x.texto)}</p>${x.por ? `<small>${esc(nombre(x.por))}</small>` : ''}${archivosHTML(x.archivos)}</li>`).join('')}</ol>` : '<p>Aún no hay avances registrados.</p>')}` };
};
function formSeg(id, lista) {
  const a = porId('acciones', id), pide = a.nuevosRiesgos === undefined;
  hoja({ titulo: lista ? 'Cerrar acción' : 'Registrar avance', sub: a.descripcion, ok: lista ? 'Cerrar acción' : 'Guardar avance', campos: [{ k: 'texto', l: lista ? 'Qué se hizo y qué se comprobó' : 'Qué se ha avanzado', t: 'area', req: 1 }, { k: 'archivos', l: 'Evidencia', t: 'archivos' }, { k: 'fecha', l: 'Fecha', t: 'fecha', req: 1, def: hoy() },
    ...(lista ? [] : [{ k: 'proximo', l: 'Próximo seguimiento', t: 'fecha' }]), ...(pide && lista ? [{ k: 'nr', l: '¿Genera nuevos riesgos o modifica controles?', t: 'opciones', req: 1, op: [['No', 'No'], ['Sí', 'Sí']] }, { k: 'rd', l: 'Cuáles y cómo se controlan', t: 'area', req: 1, filas: 2, si: v => v.nr === 'Sí', ay: 'Avisa al área de SST para actualizar la MIPER.' }] : [])],
    validar: v => v.fecha > hoy() ? ['fecha', 'No puede ser una fecha futura.'] : null,
    alGuardar: async v => { const seg = { fecha: v.fecha, texto: v.texto, archivos: v.archivos, por: yo(), lista, at: new Date().toISOString() }; await aplicarSeg(a, { seguimiento: seg, ...(v.nr ? { nuevosRiesgos: v.nr, riesgoDetalle: v.rd || '' } : {}), proximo: v.proximo || '' }, usuario(), true); aviso(lista ? 'Acción cerrada' : 'Avance guardado'); } });
}
async function aplicarSeg(a, d, quien, encola) {
  const s = d.seguimiento; (a.seguimientos ||= []).push(s); if (d.nuevosRiesgos) { a.nuevosRiesgos = d.nuevosRiesgos; a.riesgoDetalle = d.riesgoDetalle; }
  if (s.lista) Object.assign(a, { estado: 'cerrada', cierre: s.fecha, resultado: s.texto, archivos: s.archivos, cerradoPor: quien }); else a.segPlazo = d.proximo;
  await guardar('acciones', a, s.lista ? 'Acción implementada' : 'Seguimiento registrado', encola ? { tipo: 'seguimiento', datos: { accionId: a.id, ...d } } : false);
}

// ---------- actividad de programa ----------
VISTAS.actividad = (id, oid) => {
  const a = porId('actividades', id), o = a?.fechas.find(x => x.id === oid); if (!o) return { t: 'Actividad', h: vacio('Actividad no encontrada', 'Puede haber sido eliminada en la plataforma web.') };
  const hecha = o.estado === 'hecha', puede = !hecha && (esMiaAct(a) || esMaestro()), i = porId('inspecciones', o.inspeccionId), otras = a.fechas.filter(x => x !== o && x.estado !== 'hecha' && x.fecha >= hoy()).slice(0, 4);
  return { t: 'Actividad', fijo: !puede ? '' : i ? btn('Continuar inspección', irA('inspeccion', i.id), 'pri') : a.plantillaId ? btn('Cerrar sin inspección', llama('formCerrarAct', id, oid)) + btn('Iniciar inspección', llama('formInspeccion', id, oid), 'pri') : btn('Cerrar actividad', llama('formCerrarAct', id, oid), 'pri', 'ok'),
    h: `<div class="tit"><h2>${esc(a.nombre)}</h2>${chip(...estOc(o))}</div>${hecha || puede ? '' : `<p class="nota">La cierra ${esc(a.responsables.map(nombre).join(' o '))}.</p>`}${panel('Datos', datosHTML([['Fecha programada', `${fch(o.fecha)}${hecha ? '' : ` <small>${esc(cuando(o.fecha))}</small>`}`], ['Responsables', esc(a.responsables.map(nombre).join(', '))], ['Centro', esc(a.centro || 'Todos')], ['Programa', esc(porId('programas', a.programaId)?.nombre)], ['Frecuencia', FREC[a.frecuencia]], ['Próximas fechas', otras.map(x => fch(x.fecha)).join(', ')]]))}${hecha ? panel('Cierre', datosHTML([['Realizada', fch(o.realizada)], ['Registró', esc(o.por)], ['Comentario', esc(o.nota)]]) + archivosHTML(o.archivos) + (i ? btn('Ver inspección', irA('inspeccion', i.id), 'ancho') : '')) : ''}` };
};
async function cerrarFecha(a, o, v) { const cambios = { estado: 'hecha', por: usuario(), ...v }; Object.assign(o, cambios); await guardar('actividades', a, `Realizada la actividad del ${fch(o.fecha)}`, { tipo: 'ocurrencia', datos: { actividadId: a.id, fechaId: o.id, cambios } }); }
function formCerrarAct(id, oid) {
  const a = porId('actividades', id), o = a.fechas.find(x => x.id === oid);
  hoja({ titulo: 'Cerrar actividad', sub: a.nombre, ok: 'Cerrar actividad', campos: [{ k: 'nota', l: a.plantillaId ? 'Por qué se cierra sin inspección' : 'Qué se hizo', t: 'area', req: a.plantillaId ? 1 : 0 }, { k: 'archivos', l: 'Evidencia', t: 'archivos' }, { k: 'realizada', l: 'Fecha en que se realizó', t: 'fecha', req: 1, def: hoy() }], validar: v => v.realizada > hoy() ? ['realizada', 'No puede ser una fecha futura.'] : null, alGuardar: async v => { await cerrarFecha(a, o, v); aviso('Actividad cerrada'); } });
}
function formActividad() {
  const ps = D.programas.filter(p => +p.anio >= +hoy().slice(0, 4)); if (!ps.length) return aviso('No hay un programa vigente en este teléfono. Los programas se crean en la plataforma web.', 1);
  hoja({ titulo: 'Nueva actividad', ok: 'Crear actividad', val: { programaId: ps.length === 1 ? ps[0].id : '', responsables: [yo()] }, campos: [{ k: 'nombre', l: 'Actividad', req: 1, ph: 'Charla de seguridad' }, { k: 'programaId', l: 'Programa', t: 'lista', req: 1, op: ps.map(p => [p.id, `${p.nombre} ${p.anio}`]) }, { k: 'responsables', l: 'Responsables', t: 'personas', req: 1 }, { k: 'inicio', l: 'Fecha', t: 'fecha', req: 1, def: hoy() }, { k: 'frecuencia', l: 'Se repite', t: 'lista', req: 1, def: 'unica', op: Object.entries(FREC) }, { k: 'centro', l: 'Centro de trabajo', t: 'lista', vacio: 'Todos', op: centros().map(c => [c, c]) }, { k: 'plantillaId', l: 'Plantilla de inspección', t: 'lista', vacio: 'No es una inspección', op: plantillasUso().map(p => [p.id, p.nombre]), ay: 'Si eliges una, la actividad se cierra sola al cerrar la inspección.' }],
    validar: v => { const an = porId('programas', v.programaId).anio; return v.inicio.slice(0, 4) !== String(an) ? ['inicio', `La fecha debe ser del año del programa, ${an}.`] : null; },
    alGuardar: async v => { const fin = `${porId('programas', v.programaId).anio}-12-31`, a = await guardar('actividades', { ...v, fin, fechas: fechasDe(v.frecuencia, v.inicio, fin) }, 'Actividad creada'); aviso(a.fechas.length > 1 ? `Actividad creada con ${a.fechas.length} fechas en el año` : 'Actividad creada'); if (!esMiaAct(a)) F.tar.de = 'todas'; } });
}
