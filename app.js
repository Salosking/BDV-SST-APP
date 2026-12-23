// Entrada, inicio y arranque
VISTAS.entrada = () => ({ t: '', h: `<div class="entrada"><div class="marca">${LOGO_WEB}</div><h2 class="grande">Gestión SST en terreno</h2><p>Lee los documentos vigentes, haz inspecciones y cierra lo que te asignan.</p>${D.personal.length ? btn('Indicar quién soy', llama('cambiarPersona'), 'pri ancho', 'persona') : `<label class="btn pri ancho">${ico('baja')}<span>Cargar archivo de la plataforma web</span><input type="file" onchange="recibir(this)"></label>${btn('Probar con datos de ejemplo', llama('probar'), 'ancho')}`}</div>` });
async function probar() { await cargarDemo(); pila = [{ r: ['inicio'], y: 0 }]; pintar(); }
(async () => {
  try {
    await Repo.abrir(); await leerTodo(); if (window.APP.demo && !D.personal.length) await cargarDemo();
    navigator.storage?.persist?.().catch(() => { }); $('#cargando').remove(); pintar();
    if (nativo()) plug('App').addListener('backButton', () => { if (!atras()) plug('App').minimizeApp(); });
  } catch (e) { console.error(e); $('#cargando').innerHTML = `<h2>No se pudo abrir la app</h2><p>${esc(e?.message || 'El teléfono no permite guardar datos.')}</p><p>Ciérrala y vuelve a abrirla. Si sigue igual, revisa que haya espacio disponible.</p>`; }
})();
