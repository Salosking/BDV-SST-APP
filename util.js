// Utilidades comunes. Mantienen el mismo comportamiento que nucleo.js de la plataforma web.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const hoy = () => iso(new Date());
const ahora = () => new Date().toTimeString().slice(0, 5);
const fch = f => f ? f.slice(0, 10).split('-').reverse().join('-') : '—';
const fchHora = t => t ? new Date(t).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : '—';
const difDias = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const sumarDias = (f, n) => { const d = new Date(f + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
function sumarMeses(f, n) { const d = new Date(f + 'T12:00'), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + Number(n)); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); }
const plural = (n, s, p) => `${n} ${n === 1 ? s : p || s + 's'}`;
const sinTilde = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const contiene = (q, ...c) => { const h = sinTilde(c.join(' ')); return sinTilde(q).split(/\s+/).every(p => h.includes(p)); };
const pct = (a, b) => b ? Math.round(a / b * 100) : null;
const SIGLAS = /^(I|II|III|IV|V|VI|VII|VIII|IX|X|APR|SST|PT)$/i;
const titulo = s => String(s || '').toLowerCase().replace(/[^\s(/-]+/g, (w, i) => SIGLAS.test(w) ? w.toUpperCase() : /^(de|del|y|la|el|los|las)$/.test(w) && i ? w : w[0].toUpperCase() + w.slice(1));
const frase = s => { const t = String(s || '').toLowerCase().replace(/[^\s()/-]+/g, w => SIGLAS.test(w) ? w.toUpperCase() : w); return t.charAt(0).toUpperCase() + t.slice(1); };
// "Hoy", "en 3 días", "hace 2 días": en terreno se lee antes que una fecha
function cuando(f) { const n = difDias(hoy(), f); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Venció ayer' : n < 0 ? `Venció hace ${-n} días` : n <= 14 ? `En ${n} días` : fch(f); }
const cargarJS = (src => { const ya = {}; return s => ya[s] ||= new Promise((ok, mal) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => { delete ya[s]; mal(new Error('No se pudo abrir un componente de la app. Ciérrala y vuelve a abrirla.')); }; document.head.append(e); }); })();
