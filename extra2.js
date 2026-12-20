// PRX Tune · diseño más visual (coche, franja animada, iconos) + Distribuidores
(() => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CAR = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 900 300\" role=\"img\" aria-label=\"Coche deportivo PRX\">\n<defs>\n<linearGradient id=\"bd\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3a3a3a\"/><stop offset=\".55\" stop-color=\"#161616\"/><stop offset=\"1\" stop-color=\"#050505\"/></linearGradient>\n<linearGradient id=\"gl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#1c2200\"/><stop offset=\"1\" stop-color=\"#3d4a00\"/></linearGradient>\n<radialGradient id=\"rim\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#e6ff00\"/><stop offset=\".25\" stop-color=\"#2a2a2a\"/><stop offset=\".85\" stop-color=\"#111\"/><stop offset=\"1\" stop-color=\"#000\"/></radialGradient>\n<filter id=\"glow\" x=\"-20%\" y=\"-50%\" width=\"140%\" height=\"200%\"><feGaussianBlur stdDeviation=\"6\"/></filter>\n</defs>\n<g opacity=\".9\">\n<rect x=\"0\" y=\"150\" width=\"140\" height=\"4\" fill=\"#e6ff00\" opacity=\".7\"/>\n<rect x=\"20\" y=\"175\" width=\"110\" height=\"3\" fill=\"#e6ff00\" opacity=\".45\"/>\n<rect x=\"0\" y=\"200\" width=\"160\" height=\"3\" fill=\"#e6ff00\" opacity=\".3\"/>\n<rect x=\"40\" y=\"125\" width=\"80\" height=\"2\" fill=\"#e6ff00\" opacity=\".35\"/>\n</g>\n<ellipse cx=\"500\" cy=\"262\" rx=\"360\" ry=\"14\" fill=\"#e6ff00\" opacity=\".18\" filter=\"url(#glow)\"/>\n<path d=\"M150 226 C150 204 158 188 186 180 L260 168 C330 130 410 108 500 106 C580 104 640 118 700 146 L800 158 C836 164 858 180 860 204 L862 222 C862 234 852 240 840 240 L770 240 A70 70 0 0 0 632 240 L362 240 A70 70 0 0 0 224 240 L166 240 C156 240 150 234 150 226 Z\" fill=\"url(#bd)\" stroke=\"#e6ff00\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>\n<path d=\"M300 166 C360 134 430 118 500 117 C560 116 615 128 662 150 L620 158 L318 168 Z\" fill=\"url(#gl)\" stroke=\"#e6ff00\" stroke-width=\"1.5\" opacity=\".95\"/>\n<path d=\"M505 118 L498 162\" stroke=\"#0a0a0a\" stroke-width=\"7\"/>\n<path d=\"M200 194 C330 186 600 182 850 190\" stroke=\"#e6ff00\" stroke-width=\"3\" fill=\"none\" opacity=\".9\"/>\n<path d=\"M205 205 L330 200\" stroke=\"#e6ff00\" stroke-width=\"6\" stroke-linecap=\"round\" opacity=\".25\"/>\n<path d=\"M800 168 L846 176 L848 188 L808 184 Z\" fill=\"#e6ff00\"/>\n<path d=\"M160 196 L188 192 L186 206 L158 210 Z\" fill=\"#ff2a2a\" opacity=\".85\"/>\n<path d=\"M168 178 L150 150 L240 146 L252 154 L196 158 L204 176 Z\" fill=\"#111\" stroke=\"#e6ff00\" stroke-width=\"2\"/>\n<path d=\"M780 240 L874 240 L870 248 L790 248 Z\" fill=\"#e6ff00\"/>\n<text x=\"560\" y=\"218\" font-family=\"Arial Black,Arial\" font-weight=\"900\" font-style=\"italic\" font-size=\"34\" fill=\"#e6ff00\" opacity=\".9\">PRX</text>\n<g><circle cx=\"293\" cy=\"240\" r=\"56\" fill=\"url(#rim)\" stroke=\"#222\" stroke-width=\"8\"/><circle cx=\"293\" cy=\"240\" r=\"34\" fill=\"none\" stroke=\"#e6ff00\" stroke-width=\"3\" stroke-dasharray=\"10 8\"/><circle cx=\"293\" cy=\"240\" r=\"9\" fill=\"#e6ff00\"/></g>\n<g><circle cx=\"701\" cy=\"240\" r=\"56\" fill=\"url(#rim)\" stroke=\"#222\" stroke-width=\"8\"/><circle cx=\"701\" cy=\"240\" r=\"34\" fill=\"none\" stroke=\"#e6ff00\" stroke-width=\"3\" stroke-dasharray=\"10 8\"/><circle cx=\"701\" cy=\"240\" r=\"9\" fill=\"#e6ff00\"/></g>\n</svg>\n";

/* ---------- Estilos ---------- */
const css = document.createElement('style');
css.textContent = `
#inicio{position:relative;overflow:hidden;background:
  repeating-linear-gradient(115deg,transparent 0 46px,rgba(230,255,0,.035) 46px 48px),
  radial-gradient(ellipse at 75% 10%,#323a00 0%,transparent 55%),
  radial-gradient(ellipse at 10% 100%,#1d2200 0%,transparent 50%),#0a0a0a}
#inicio h1{text-shadow:0 0 28px rgba(230,255,0,.18)}
.carband{position:relative;margin-top:28px}
.carband svg{display:block;width:100%;max-width:980px;height:auto;margin:0 auto;filter:drop-shadow(0 18px 30px rgba(0,0,0,.6))}
.carband .road{height:3px;max-width:980px;margin:-14px auto 0;background:linear-gradient(90deg,transparent,#e6ff00 30%,#e6ff00 70%,transparent);opacity:.5}
@keyframes prxdrive{0%{transform:translateX(-6%)}50%{transform:translateX(2%)}100%{transform:translateX(-6%)}}
.carband svg{animation:prxdrive 7s ease-in-out infinite}
.franja{background:#e6ff00;color:#000;transform:skewY(-2deg);margin:-10px 0 0;overflow:hidden;white-space:nowrap;border-top:4px solid #000;border-bottom:4px solid #000;position:relative;z-index:2}
.franja div{display:inline-block;padding:14px 0;font-family:Saira;font-style:italic;font-weight:900;font-size:22px;letter-spacing:.5px;animation:prxmarq 28s linear infinite}
.franja span{margin:0 22px}
@keyframes prxmarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.svc div{transition:transform .2s,box-shadow .2s}
.svc div:hover{transform:translateY(-3px);box-shadow:0 0 0 2px #e6ff00 inset}
.svc svg{width:36px;height:36px;margin-bottom:8px;display:block}
section h2::after{content:'';display:block;width:64px;height:5px;background:#e6ff00;margin-top:10px;transform:skewX(-20deg)}
#distribuidores{padding:64px 0;border-top:4px solid #e6ff00}
#distribuidores .top{display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between;margin-bottom:20px}
#distribuidores h2{font-size:clamp(28px,4vw,40px);margin:0}
#distribuidores select{max-width:260px}
.dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.dcard{background:var(--p1);border:1px solid var(--line);border-left:5px solid #e6ff00;border-radius:6px;padding:18px}
.dcard h3{font-size:21px;margin-bottom:4px}
.dcard .loc{color:var(--grey);font-size:14px;margin-bottom:10px}
.dcard a{display:block;color:var(--ink);text-decoration:none;font-size:15px;padding:3px 0}
.dcard a:hover{color:#e6ff00}
.dcard p{margin:8px 0 0;font-size:14px;color:#c8c8c8}
#distAdmin .jform{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:700px){#distAdmin .jform{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.carband svg,.franja div{animation:none!important}}
`;
document.head.appendChild(css);

/* ---------- Coche y franja ---------- */
const hero = document.querySelector('#inicio .wrap');
if (hero) hero.insertAdjacentHTML('afterend', `<div class="wrap carband">${CAR}<div class="road"></div></div>`);
const inicio = $('inicio');
const TXT = ['STAGE 1','STAGE 1+','STAGE 2','STAGE 3','MULTIMAPA','LAUNCH CONTROL','ROLLING'];
const linea = TXT.map(t => `<span>${t}</span><span>✦</span>`).join('');
if (inicio) inicio.insertAdjacentHTML('afterend', `<div class="franja" aria-hidden="true"><div>${linea}${linea}</div></div>`);

/* ---------- Iconos en servicios ---------- */
const ICO = {
  gauge: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><path d="M5 26a13 13 0 1 1 26 0"/><path d="M18 26l7-9"/><circle cx="18" cy="26" r="2.5" fill="#e6ff00"/></svg>',
  pipe: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><path d="M4 22h18l6-6h4"/><path d="M4 28h20l8-8"/><path d="M28 10l3-3M31 13l3-2"/></svg>',
  turbo: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><circle cx="18" cy="18" r="12"/><path d="M18 6c4 6 4 18 0 24M6 18c6-4 18-4 24 0"/><circle cx="18" cy="18" r="3" fill="#e6ff00"/></svg>',
  maps: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><rect x="4" y="6" width="12" height="10" rx="2"/><rect x="20" y="6" width="12" height="10" rx="2"/><rect x="12" y="20" width="12" height="10" rx="2"/></svg>',
  flag: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><path d="M8 32V5"/><path d="M8 6h20l-4 6 4 6H8"/></svg>',
  fire: '<svg viewBox="0 0 36 36" fill="none" stroke="#e6ff00" stroke-width="2.5"><path d="M18 32c-6 0-10-4-10-9 0-6 6-9 6-15 4 3 6 6 6 9 2-1 3-3 3-5 4 3 5 7 5 11 0 5-4 9-10 9z"/></svg>'
};
const orden = ['gauge','pipe','turbo','maps','flag','fire'];
document.querySelectorAll('#servicios .svc > div').forEach((d, i) => { if (!d.querySelector('svg')) d.insertAdjacentHTML('afterbegin', ICO[orden[i] || 'gauge']); });

/* ---------- Distribuidores (público) ---------- */
const CFG = window.PRX_CONFIG || {};
const ok = window.supabase && CFG.url && !/PEGAR/.test(CFG.url);
const sb = ok ? window.prxClient : null;
const contacto = $('contacto');
if (contacto) contacto.insertAdjacentHTML('beforebegin', `
<section id="distribuidores"><div class="wrap">
  <div class="top"><div><div class="eyebrow">Red PRX Tune</div><h2>Dónde estamos</h2></div>
    <div><label for="dSearch" class="note">Taller o localidad</label><input id="dSearch" type="search" placeholder="Busca por nombre o ciudad"></div>
    <div><label for="dProv" class="note">Provincia o zona</label><select id="dProv"><option value="">Todas</option></select></div>
  </div>
  <div class="network">
    <div class="atlas"><div class="mapbar"><strong id="mapHint">Selecciona una provincia</strong><span>Con distribuidores</span></div>
      <div id="spainMap"></div>
      <small>Cartografía adaptada de <a href="https://github.com/codeforamerica/click_that_hood/blob/master/public/data/spain-provinces.geojson" target="_blank" rel="noopener">CartoDB · Click That Hood</a></small>
    </div>
    <div id="zoneResults"><div class="mapbar"><h3 id="zoneTitle" aria-live="polite">Distribuidores</h3><button class="dl" id="allZones">Ver todos</button></div>
      <div class="dgrid" id="dGrid"><p class="note">Cargando distribuidores…</p></div>
    </div>
  </div>
</div></section>`);
const nav = document.querySelector('header nav');
if (nav && !nav.querySelector('a[href="#distribuidores"]')) {
  const a = document.createElement('a'); a.href = '#distribuidores'; a.className = 'hide'; a.textContent = 'Dónde estamos';
  nav.insertBefore(a, nav.querySelector('a[href="#contacto"]'));
}
const area = window.prxMap;
area.mount();
let DIST = [], locales = [];
const telHref = t => 'tel:' + String(t).replace(/[^\d+]/g, '');
const webHref = w => /^https?:\/\//i.test(w) ? w : 'https://' + w;
function instagram(value) {
  const name = (value || '').trim().replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i,'').split(/[?#]/)[0].replace(/\/$/,'').replace(/^@/,'');
  return /^[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?$/i.test(name) && !name.includes('..') ? name : '';
}
function googleMap(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    const h=url.hostname, path=url.pathname;
    if (h==='maps.app.goo.gl' && /^\/[a-z0-9_-]+\/?$/i.test(path)) return url.href;
    if (h==='goo.gl' && path.startsWith('/maps/')) return url.href;
    if (/^(www\.)?google\.(es|com|pt|fr|co\.uk)$/.test(h) && /^\/maps(\/|$)/.test(path)) return url.href;
    if (/^maps\.google\.(es|com|pt|fr|co\.uk)$/.test(h) && /^\/(maps\/?)?$/.test(path)) return url.href;
  } catch {}
  return '';
}
window.prxContactCheck = row => {
  if (row.instagram && !instagram(row.instagram)) return 'Escribe @usuario o el enlace a tu perfil de Instagram.';
  if (row.mapa && !googleMap(row.mapa)) return 'En Google Maps, pulsa Compartir y pega el enlace de la ubicación.';
  if (row.instagram) row.instagram=instagram(row.instagram);
  return '';
};
const zone = d => [...new Set([d.ciudad,d.provincia].filter(Boolean))].join(' · ');
function locationLinks(d) {
  const name=instagram(d.instagram);
  const url=googleMap(d.mapa) || (d.direccion ? 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([d.direccion,zone(d)].filter(Boolean).join(', ')) : '');
  return (url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ver ubicación en Google Maps ↗</a>` : '') +
    (name ? `<a href="https://www.instagram.com/${name}/" target="_blank" rel="noopener noreferrer">Instagram · @${name} ↗</a>` : '');
}
function pintaPublico() {
  const g = $('dGrid'); if (!g) return;
  const p = $('dProv').value;
  const clean = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const search = clean($('dSearch').value);
  const L = [...locales,...DIST].filter(d => d.activo && (!p || area.province(d) === p) && clean([d.nombre,d.ciudad,d.provincia].join(' ')).includes(search));
  area.update([...locales,...DIST],p,L.length);
  g.innerHTML = L.length ? L.map(d => `<div class="dcard"><h3>${esc(d.nombre)}</h3>
    <div class="loc">${!d.direccion && !googleMap(d.mapa) && zone(d) ? 'Zona de servicio · ' : ''}${esc(zone(d))}</div>
    ${d.direccion ? `<p>${esc(d.direccion)}</p>` : ''}
    ${locationLinks(d)}
    ${d.telefono ? `<a href="${esc(telHref(d.telefono))}">📞 ${esc(d.telefono)}</a>` : ''}
    ${d.email ? `<a href="mailto:${encodeURIComponent(d.email).replace(/%40/g,'@')}">✉ ${esc(d.email)}</a>` : ''}
    ${d.web ? `<a href="${esc(webHref(d.web))}" target="_blank" rel="noopener">↗ ${esc(d.web.replace(/^https?:\/\//, ''))}</a>` : ''}
    ${d.notas ? `<p>${esc(d.notas)}</p>` : ''}</div>`).join('')
    : '<p class="note">No hay fichas en esta zona. <a href="#contacto">Consulta tu ubicación con PRX</a>.</p>';
}
async function cargaDist() {
  if (!sb) { $('dGrid').innerHTML = ''; return; }
  const [{ data, error }, publicRows] = await Promise.all([sb.from('distribuidores').select('*').order('orden').order('nombre'),sb.rpc('prx_directorio_v2')]);
  locales = (publicRows.data || []).map(d=>({...d,activo:true}));
  if (error && publicRows.error) { $('dGrid').innerHTML = '<p class="note">No se han podido cargar los distribuidores.</p>'; return; }
  DIST = data || [];
  const provs = [...new Set([...area.all,...[...locales,...DIST].filter(d=>d.activo).map(area.province).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'es'));
  const sel = $('dProv'), cur = sel.value;
  sel.innerHTML = '<option value="">Todas</option>' + provs.map(p => `<option>${esc(p)}</option>`).join('');
  if (provs.includes(cur)) sel.value = cur;
  pintaPublico(); pintaAdmin();
}
document.addEventListener('prx-directory', cargaDist);
$('dSearch')?.addEventListener('input',pintaPublico);
$('dProv')?.addEventListener('change', () => { $('dSearch').value=''; pintaPublico(); });

/* ---------- Distribuidores (admin) ---------- */
const panel = $('panelOk');
let esAdmin = false, editId = null;
if (panel) panel.insertAdjacentHTML('beforeend', `
<div class="arch" id="distAdmin" hidden><div class="panel">
  <div class="bar2"><h2>Distribuidores</h2><span class="note">Solo tú los ves aquí; en la web pública salen los activos.</span></div>
  <form id="fDist" class="jform">
    <div><label for="diNombre">Nombre</label><input id="diNombre" required maxlength="120"></div>
    <div><label for="diCiudad">Localidad (opcional)</label><input id="diCiudad" maxlength="80"></div>
    <div><label for="diProv">Provincia o zona</label><input id="diProv" maxlength="60" list="provList"></div>
    <div><label for="diTel">Teléfono</label><input id="diTel" type="tel" maxlength="30"></div>
    <div><label for="diEmail">Email</label><input id="diEmail" type="email" maxlength="160"></div>
    <div><label for="diWeb">Web</label><input id="diWeb" maxlength="160" placeholder="www.ejemplo.com"></div>
    <div><label for="diInstagram">Instagram</label><input id="diInstagram" placeholder="@usuario o enlace al perfil" maxlength="300"></div>
    <div><label for="diDireccion">Dirección del taller</label><input id="diDireccion" maxlength="150" placeholder="Opcional"></div>
    <div><label for="diMapa">Google Maps</label><input type="url" id="diMapa" maxlength="2048" placeholder="Enlace de Compartir"></div>
    <p class="full note">Sin local físico, indica solo la zona (por ejemplo, Madrid) y deja la dirección y el mapa en blanco.</p>
    <div class="full"><label for="diNotas">Notas (se ven en la web)</label><input id="diNotas" maxlength="300" placeholder="Opcional: servicios, horario…"></div>
    <div><label for="diOrden">Orden</label><input id="diOrden" type="number" value="0"></div>
    <div><label for="diActivo">Visible en la web</label><select id="diActivo"><option value="1">Sí</option><option value="0">No</option></select></div>
    <div style="align-self:end;display:flex;gap:8px"><button class="btn" id="diBtn">Añadir</button><button type="button" class="btn ghost" id="diCancel" hidden>Cancelar</button></div>
  </form>
  <datalist id="provList">${['A Coruña','Álava','Albacete','Alicante','Almería','Asturias','Ávila','Badajoz','Barcelona','Burgos','Cáceres','Cádiz','Cantabria','Castellón','Ceuta','Ciudad Real','Córdoba','Cuenca','Girona','Granada','Guadalajara','Gipuzkoa','Huelva','Huesca','Illes Balears','Jaén','La Rioja','Las Palmas','León','Lleida','Lugo','Madrid','Málaga','Melilla','Murcia','Navarra','Ourense','Palencia','Pontevedra','Salamanca','Santa Cruz de Tenerife','Segovia','Sevilla','Soria','Tarragona','Teruel','Toledo','Valencia','Valladolid','Bizkaia','Zamora','Zaragoza'].map(p => `<option value="${p}">`).join('')}</datalist>
  <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Nombre</th><th>Zona</th><th>Contacto</th><th>Web</th><th>Visible</th><th></th></tr></thead><tbody id="diRows"></tbody></table></div>
</div></div>`);
const campos = { diNombre: 'nombre', diCiudad: 'ciudad', diProv: 'provincia', diTel: 'telefono', diEmail: 'email', diWeb: 'web', diNotas: 'notas', diInstagram:'instagram', diDireccion:'direccion', diMapa:'mapa' };
function limpiaForm() { editId = null; $('fDist').reset(); $('diOrden').value = 0; $('diBtn').textContent = 'Añadir'; $('diCancel').hidden = true; }
function pintaAdmin() {
  if (!esAdmin || !$('diRows')) return;
  $('diRows').innerHTML = DIST.length ? DIST.map(d => `<tr><td><b>${esc(d.nombre)}</b></td><td>${esc(zone(d))}</td>
    <td>${esc(d.telefono || '')}${d.email ? '<br><span class="note">' + esc(d.email) + '</span>' : ''}</td><td>${esc(d.web || '')}</td>
    <td>${d.activo ? '<span class="st hecho">sí</span>' : '<span class="st pendiente">no</span>'}</td>
    <td><button class="dl" data-de="${d.id}">Editar</button><button class="dl warn" data-dd="${d.id}">Borrar</button></td></tr>`).join('')
    : '<tr><td colspan="6" class="note">Aún no has añadido distribuidores.</td></tr>';
  $('diRows').querySelectorAll('[data-de]').forEach(b => b.onclick = () => {
    const d = DIST.find(x => x.id == b.dataset.de); editId = d.id;
    for (const [id, k] of Object.entries(campos)) $(id).value = d[k] || '';
    $('diOrden').value = d.orden || 0; $('diActivo').value = d.activo ? '1' : '0';
    $('diBtn').textContent = 'Guardar cambios'; $('diCancel').hidden = false; $('diNombre').focus();
  });
  $('diRows').querySelectorAll('[data-dd]').forEach(b => b.onclick = async () => {
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '¿Seguro?'; setTimeout(() => { b.dataset.ok = ''; b.textContent = 'Borrar'; }, 4000); return; }
    const { error } = await sb.from('distribuidores').delete().eq('id', b.dataset.dd);
    if (!error) cargaDist();
  });
}
document.addEventListener('click', e => { if (e.target.id === 'diCancel') limpiaForm(); });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fDist') return;
  e.preventDefault();
  const row = { orden: +$('diOrden').value || 0, activo: $('diActivo').value === '1' };
  for (const [id, k] of Object.entries(campos)) row[k] = $(id).value.trim() || null;
  const invalid=window.prxContactCheck(row);
  if(invalid) return alertaDist(invalid);
  $('diBtn').disabled = true;
  const q = editId ? sb.from('distribuidores').update(row).eq('id', editId) : sb.from('distribuidores').insert(row);
  const { error } = await q;
  $('diBtn').disabled = false;
  if (error) { alertaDist('No se ha podido guardar: ' + error.message); return; }
  limpiaForm(); cargaDist();
}, true);
function alertaDist(t) { const n = document.createElement('p'); n.className = 'err'; n.textContent = t; $('fDist').after(n); setTimeout(() => n.remove(), 5000); }

if (sb) {
  cargaDist();
  document.addEventListener('prx-profile', event => {
  esAdmin = event.detail;
    if ($('distAdmin')) $('distAdmin').hidden = !esAdmin;
    cargaDist();
  });
}
})();
