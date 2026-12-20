// PRX Tune · apartados extra: "Cómo trabajamos", "Preguntas frecuentes" (parte pública) y "Mi cuenta" (miembros)
(() => {
/* ---------- Logo PRX: volver al inicio ---------- */
document.querySelector('header a[href="#inicio"]')?.addEventListener('click', e => {
  e.preventDefault();
  document.getElementById('privado')?.classList.remove('on');
  const pub = document.getElementById('publico'); if (pub) pub.style.display = '';
  history.replaceState(null, '', location.pathname);
  scrollTo({ top: 0, behavior: 'smooth' });
});
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Parte pública ---------- */
const css = document.createElement('style');
css.textContent = `
#trabajo{padding:64px 0;border-top:1px solid var(--line)}
#trabajo h2,#faq h2{font-size:clamp(28px,4vw,40px);margin-bottom:24px}
.pasos{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;counter-reset:p}
.pasos div{background:var(--p1);border:1px solid var(--line);border-radius:8px;padding:20px;position:relative}
.pasos div::before{counter-increment:p;content:counter(p);font-family:Saira;font-style:italic;font-weight:900;font-size:38px;color:var(--fl);line-height:1;display:block;margin-bottom:8px}
.pasos h3{font-size:20px;margin-bottom:6px}
.pasos p{margin:0;color:#c8c8c8;font-size:15px}
#faq{padding:64px 0;background:var(--p1)}
#faq details{border-bottom:1px solid var(--line);padding:14px 0}
#faq summary{cursor:pointer;font-family:Saira;font-weight:700;font-size:18px;list-style:none;display:flex;justify-content:space-between;gap:12px}
#faq summary::after{content:'+';color:var(--fl);font-size:22px;line-height:1}
#faq details[open] summary::after{content:'–'}
#faq details p{margin:10px 0 0;color:#c8c8c8;max-width:75ch}
#cuentaBox .jform{max-width:640px}
`;
document.head.appendChild(css);

const PASOS = [
  ['Lectura', 'Leemos la centralita de tu coche y guardamos el archivo original.'],
  ['Archivo a medida', 'Preparamos el mapa para tu coche y su estado: serie, escape, turbo…'],
  ['Grabación', 'Grabamos la reprogramación en la centralita de tu coche.'],
  ['Prueba', 'Comprobamos que todo funciona. El original queda guardado por si quieres volver a serie.']
];
const FAQ = [
  ['¿Qué es cada stage?', 'Stage 1 es para coche de serie. Stage 1+ para escape y admisión mejorados. Stage 2 para turbo mejorado. Stage 3 es una preparación a medida: consúltanos.'],
  ['¿Las potencias del buscador son exactas?', 'Son orientativas. Cada coche es distinto según su estado, kilómetros y piezas; la cifra real depende de la reprogramación hecha para tu coche.'],
  ['¿Se puede volver a serie?', 'Sí. Guardamos siempre la lectura original de tu centralita.'],
  ['¿Es legal circular con el coche modificado?', 'Una modificación de potencia en un coche que circula por vía pública debe homologarse en la ITV. Nuestras reprogramaciones están pensadas para uso en competición.'],
  ['¿Vendéis mapas o archivos?', 'No. No vendemos mapas, archivos ni damos sueltos. Cada reprogramación la hacemos nosotros o un taller de nuestra red, para un coche concreto y a partir de su lectura original.'],
  ['Soy taller, ¿cómo trabajo con vosotros?', 'Rellena el formulario «Trabaja con nosotros» contándonos tu taller, tus equipos y tu experiencia. Lo revisamos y, si encajamos, te damos acceso al área de miembros.'],
  ['¿Cómo pido presupuesto?', 'Desde el formulario de contacto de esta página. Indica coche, motor y lo que buscas.']
];
const serv = $('servicios');
if (serv) {
  serv.insertAdjacentHTML('afterend', `
  <section id="trabajo"><div class="wrap">
    <h2>Cómo trabajamos</h2>
    <div class="pasos">${PASOS.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  <section id="faq"><div class="wrap">
    <h2>Preguntas frecuentes</h2>
    ${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
  </div></section>`);
}
const nav = document.querySelector('header nav');
if (nav && !nav.querySelector('a[href="#faq"]')) {
  const a = document.createElement('a'); a.href = '#faq'; a.className = 'hide'; a.textContent = 'Preguntas';
  nav.insertBefore(a, nav.querySelector('a[href="#contacto"]'));
}

/* ---------- Mi cuenta (miembros) ---------- */
const CFG = window.PRX_CONFIG || {};
if (!window.supabase || !CFG.url || /PEGAR/.test(CFG.url)) return;
const sb = window.prxClient;
const ok = $('panelOk');
if (ok) {
  ok.insertAdjacentHTML('beforeend', `
  <div class="arch" id="cuentaBox"><div class="panel">
    <div class="bar2"><h2>Mi cuenta</h2></div>
    <form id="fCuenta" class="jform">
      <div><label for="cuNombre">Nombre o taller</label><input id="cuNombre" maxlength="80" required></div>
      <div><label for="cuTel">Teléfono</label><input id="cuTel" type="tel" maxlength="30"></div>
      <div class="full"><label>Email</label><input id="cuEmail" disabled></div>
      <div class="full"><button class="btn" id="cuBtn">Guardar cambios</button> <span class="note" id="cuMsg"></span></div>
    </form>
    <button class="dl" type="button" id="changePassword">Cambiar contraseña</button>
  </div></div>`);
}
async function cargarCuenta() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user || !$('cuNombre')) return;
  const { data: p } = await sb.from('profiles').select('nombre,telefono,email').eq('id', user.id).single();
  if (!p) return;
  $('cuNombre').value = p.nombre || ''; $('cuTel').value = p.telefono || ''; $('cuEmail').value = p.email || user.email;
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fCuenta') return;
  e.preventDefault();
  const { data: { user } } = await sb.auth.getUser(); if (!user) return;
  $('cuBtn').disabled = true;
  const { error } = await sb.from('profiles').update({ nombre: $('cuNombre').value.trim(), telefono: $('cuTel').value.trim() || null }).eq('id', user.id);
  $('cuBtn').disabled = false;
  $('cuMsg').textContent = error ? 'No se ha podido guardar.' : 'Guardado. Recarga para verlo en el panel.';
}, true);
sb.auth.onAuthStateChange((ev, s) => { if (s?.user) setTimeout(cargarCuenta, 300); });
})();
