// PRX Tune · "Trabaja con nosotros": formulario público para talleres + panel de solicitudes para el admin
(() => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG = window.PRX_CONFIG || {};
const ok = window.supabase && CFG.url && !/PEGAR/.test(CFG.url);
const sb = ok ? supabase.createClient(CFG.url, CFG.anonKey) : null;

const PROVS = ['A Coruña','Álava','Albacete','Alicante','Almería','Asturias','Ávila','Badajoz','Baleares','Barcelona','Burgos','Cáceres','Cádiz','Cantabria','Castellón','Ceuta','Ciudad Real','Córdoba','Cuenca','Girona','Granada','Guadalajara','Gipuzkoa','Huelva','Huesca','Jaén','La Rioja','Las Palmas','León','Lleida','Lugo','Madrid','Málaga','Melilla','Murcia','Navarra','Ourense','Palencia','Pontevedra','Salamanca','Santa Cruz de Tenerife','Segovia','Sevilla','Soria','Tarragona','Teruel','Toledo','Valencia','Valladolid','Bizkaia','Zamora','Zaragoza','Andorra','Portugal','Otro país'];
const TIPOS = ['Taller mecánico general','Taller preparador / especialista','Concesionario o servicio oficial','Taller de electrónica y diagnosis','Camión, agrícola u obra pública','Particular con experiencia','Otro'];
const ANIOS = ['Menos de 2 años','De 2 a 5 años','De 5 a 10 años','Más de 10 años'];
const NIVEL = ['Ninguna: quiero empezar','Básica: leo y grabo centralitas','Media: OBD, bench y boot, conozco los equipos','Avanzada: edito archivos (WinOLS u otros)'];
const EQUIPOS = ['KESS3','K-TAG','Autotuner','bFlash','Flex','CMD','MPPS','PCMflash','KTMflash','WinOLS','Ninguno'];
const INSTAL = ['Elevador','Banco de potencia','Máquina de diagnosis','Puesto de banco para centralitas'];
const VEH = ['Turismos','Furgonetas','Camiones','Agrícola','Motos','Náutica'];
const VOL = ['Todavía ninguna','1 a 5 al mes','6 a 20 al mes','21 a 50 al mes','Más de 50 al mes'];
const CONOCE = ['Google','Redes sociales','Otro taller','Feria o evento','Ya soy cliente','Otro'];
const ESTADOS = { nueva: 'Nueva', contactado: 'Contactado', aceptado: 'Aceptado', descartado: 'Descartado' };

const opt = (L, ph) => (ph ? `<option value="">${ph}</option>` : '') + L.map(v => `<option>${esc(v)}</option>`).join('');
const chk = (name, L) => `<div class="chips">${L.map((v, i) => `<label><input type="checkbox" name="${name}" value="${esc(v)}" id="${name}${i}"> ${esc(v)}</label>`).join('')}</div>`;

const css = document.createElement('style');
css.textContent = `
#colabora{padding:64px 0;background:var(--p1);border-top:1px solid var(--line)}
#colabora h2{font-size:clamp(28px,4vw,40px);margin-bottom:8px}
#colabora .intro{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;margin-bottom:24px}
#colabora .intro ul{margin:0;padding-left:18px;color:#c8c8c8}
#colabora .aviso{background:#1b1f00;border:1px solid var(--fl);border-radius:6px;padding:14px 16px;color:#ddd}
#colabora .aviso b{color:var(--fl)}
#fColab fieldset{border:1px solid var(--line);border-radius:6px;padding:16px;margin:0 0 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#fColab legend{font-family:Saira;font-weight:700;color:var(--fl);padding:0 6px;font-style:italic}
#fColab label{display:block;font-size:14px;color:#cfcfcf;margin-bottom:4px}
#fColab .full{grid-column:1/-1}
#fColab textarea,#colabAdmin textarea{width:100%;background:var(--p2);color:var(--ink);border:1px solid var(--line);border-radius:4px;padding:10px 12px;font:inherit;box-sizing:border-box}
#fColab .chips,#colabAdmin .chips{display:flex;flex-wrap:wrap;gap:6px}
#fColab .chips label{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:20px;padding:6px 12px;margin:0;cursor:pointer;min-height:32px}
#fColab .chips input{width:auto;min-height:0;margin:0;accent-color:var(--fl)}
#fColab .chips label:has(input:checked){border-color:var(--fl);color:var(--fl)}
#fColab .rgpd{display:flex;gap:10px;align-items:flex-start}
#fColab .rgpd input{width:auto;min-height:0;margin-top:4px;accent-color:var(--fl)}
#fColab .req{color:var(--fl)}
#fColab .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
#colabMsg{margin-top:10px}
#colabMsg.okk{color:var(--fl)}#colabMsg.bad{color:#ff6b6b}
#colabAdmin .tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
#colabAdmin .tools select{max-width:200px}
#colabAdmin .ccard{border:1px solid var(--line);border-radius:6px;padding:14px;margin-bottom:10px;background:var(--p2)}
#colabAdmin .ccard h3{margin:0 0 2px;font-size:18px}
#colabAdmin .ccard .meta{font-size:13px;color:var(--grey)}
#colabAdmin .ccard dl{display:grid;grid-template-columns:180px 1fr;gap:4px 12px;margin:10px 0;font-size:14px}
#colabAdmin .ccard dt{color:var(--grey)}#colabAdmin .ccard dd{margin:0;white-space:pre-wrap}
#colabAdmin .ccard .acc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
#colabAdmin .ccard .acc select{max-width:170px}
#colabAdmin .tag{display:inline-block;font-size:12px;border-radius:12px;padding:2px 10px;border:1px solid var(--line);margin-left:8px;vertical-align:middle}
#colabAdmin .tag.nueva{border-color:var(--fl);color:var(--fl)}
#colabBadge{background:var(--fl);color:#000;border-radius:12px;padding:1px 9px;font-size:13px;font-weight:700;margin-left:8px}
@media(max-width:700px){#fColab fieldset{grid-template-columns:minmax(0,1fr)}#colabAdmin .ccard dl{grid-template-columns:minmax(0,1fr)}}`;
document.head.appendChild(css);

/* ---------- Sección pública ---------- */
const destino = $('contacto');
if (destino) destino.insertAdjacentHTML('beforebegin', `
<section id="colabora"><div class="wrap">
  <h2>Trabaja con nosotros</h2>
  <div class="intro">
    <div>
      <p style="color:#c8c8c8;margin-top:0">¿Tienes taller y quieres ofrecer reprogramación con PRX Tune? Cuéntanos quién eres, qué equipos tienes y qué experiencia llevas. Revisamos cada solicitud y te llamamos.</p>
      <ul><li>Reprogramaciones hechas y probadas por nosotros para cada coche.</li><li>Agenda de trabajos y archivo de cada vehículo en el área de miembros.</li><li>Soporte directo con PRX Tune.</li></ul>
    </div>
    <div class="aviso"><b>No vendemos mapas ni archivos sueltos.</b> Cada reprogramación la hacemos nosotros o un taller de nuestra red, para un coche concreto y a partir de su lectura original.</div>
  </div>
  <form id="fColab" novalidate>
    <fieldset><legend>Datos de contacto</legend>
      <div><label for="coNombre">Nombre y apellidos <span class="req">*</span></label><input id="coNombre" required maxlength="80" autocomplete="name"></div>
      <div><label for="coTaller">Nombre del taller o empresa <span class="req">*</span></label><input id="coTaller" required maxlength="100" autocomplete="organization"></div>
      <div><label for="coTel">Teléfono <span class="req">*</span></label><input id="coTel" type="tel" required maxlength="30" autocomplete="tel"></div>
      <div><label for="coEmail">Email <span class="req">*</span></label><input id="coEmail" type="email" required maxlength="120" autocomplete="email"></div>
      <div><label for="coCif">CIF / NIF</label><input id="coCif" maxlength="20"></div>
      <div><label for="coWeb">Web o redes sociales</label><input id="coWeb" maxlength="200" placeholder="www.mitaller.es · @mitaller"></div>
    </fieldset>
    <fieldset><legend>Dónde estás</legend>
      <div class="full"><label for="coDir">Dirección del taller</label><input id="coDir" maxlength="160" autocomplete="street-address"></div>
      <div><label for="coCiudad">Ciudad <span class="req">*</span></label><input id="coCiudad" required maxlength="80" autocomplete="address-level2"></div>
      <div><label for="coProv">Provincia <span class="req">*</span></label><select id="coProv" required>${opt(PROVS, 'Elige provincia')}</select></div>
      <div><label for="coCp">Código postal</label><input id="coCp" maxlength="10" inputmode="numeric" autocomplete="postal-code"></div>
    </fieldset>
    <fieldset><legend>Tu taller</legend>
      <div><label for="coTipo">Tipo de negocio <span class="req">*</span></label><select id="coTipo" required>${opt(TIPOS, 'Elige')}</select></div>
      <div><label for="coAnios">Años en el sector <span class="req">*</span></label><select id="coAnios" required>${opt(ANIOS, 'Elige')}</select></div>
      <div><label for="coPersonas">Personas en el taller</label><input id="coPersonas" type="number" min="1" max="500"></div>
      <div><label for="coVol">Reprogramaciones que haces ahora</label><select id="coVol">${opt(VOL, 'Elige')}</select></div>
      <div class="full"><label>Instalaciones</label>${chk('coInst', INSTAL)}</div>
      <div class="full"><label>Vehículos con los que trabajas</label>${chk('coVeh', VEH)}</div>
    </fieldset>
    <fieldset><legend>Experiencia en reprogramación</legend>
      <div class="full"><label for="coNivel">Tu nivel <span class="req">*</span></label><select id="coNivel" required>${opt(NIVEL, 'Elige')}</select></div>
      <div class="full"><label>Equipos que tienes</label>${chk('coEq', EQUIPOS)}</div>
      <div class="full"><label for="coOtros">Otros equipos o software</label><input id="coOtros" maxlength="200" placeholder="Por ejemplo: Xprog, programador de eeprom…"></div>
      <div class="full"><label for="coExp">Cuéntanos tu experiencia <span class="req">*</span></label><textarea id="coExp" rows="5" required maxlength="4000" placeholder="Qué trabajos haces, marcas y centralitas que más tocas, desde cuándo reprogramas, con quién has trabajado…"></textarea></div>
      <div class="full"><label for="coBusca">¿Qué buscas con PRX Tune?</label><textarea id="coBusca" rows="3" maxlength="2000"></textarea></div>
      <div><label for="coConoce">¿Cómo nos has conocido?</label><select id="coConoce">${opt(CONOCE, 'Elige')}</select></div>
    </fieldset>
    <div class="hp" aria-hidden="true"><label for="coWeb2">No rellenar</label><input id="coWeb2" tabindex="-1" autocomplete="off"></div>
    <div class="rgpd"><input type="checkbox" id="coRgpd" required><label for="coRgpd" class="note" style="margin:0">Acepto que PRX Tune guarde estos datos para valorar la colaboración y ponerse en contacto conmigo. Puedo pedir que se borren escribiendo a info@prxtune.com. <span class="req">*</span></label></div>
    <p style="margin-top:14px"><button class="btn" id="coBtn">Enviar solicitud</button></p>
    <p id="colabMsg" role="status"></p>
  </form>
</div></section>`);

const nav = document.querySelector('header nav');
if (nav && !nav.querySelector('a[href="#colabora"]')) {
  const a = document.createElement('a'); a.href = '#colabora'; a.className = 'hide'; a.textContent = 'Trabaja con nosotros';
  nav.insertBefore(a, nav.querySelector('a[href="#contacto"]'));
}

const marcados = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value);
const val = id => ($(id)?.value || '').trim();
function msg(t, bien) { const m = $('colabMsg'); m.textContent = t; m.className = bien ? 'okk' : 'bad'; }

$('fColab')?.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (val('coWeb2')) { msg('Solicitud enviada. Gracias.', true); f.reset(); return; }   // trampa para bots
  const falta = [...f.querySelectorAll('[required]')].find(el => el.type === 'checkbox' ? !el.checked : !el.value.trim());
  if (falta) { msg(falta.id === 'coRgpd' ? 'Tienes que aceptar el uso de los datos para enviar la solicitud.' : 'Rellena los campos marcados con *.', false); falta.focus(); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('coEmail'))) { msg('Revisa el email.', false); $('coEmail').focus(); return; }
  if (!sb) { msg('El formulario no está disponible ahora. Escríbenos a info@prxtune.com.', false); return; }
  $('coBtn').disabled = true; msg('Enviando…', true);
  const fila = {
    nombre: val('coNombre'), taller: val('coTaller'), telefono: val('coTel'), email: val('coEmail'),
    cif: val('coCif') || null, web: val('coWeb') || null, direccion: val('coDir') || null,
    ciudad: val('coCiudad'), provincia: val('coProv'), cp: val('coCp') || null,
    tipo: val('coTipo'), anios: val('coAnios'), personas: parseInt(val('coPersonas'), 10) || null, volumen: val('coVol') || null,
    instalaciones: marcados('coInst'), vehiculos: marcados('coVeh'), nivel: val('coNivel'), equipos: marcados('coEq'),
    otros_equipos: val('coOtros') || null, experiencia: val('coExp'), busca: val('coBusca') || null,
    como_conocio: val('coConoce') || null, acepta: true
  };
  const { error } = await sb.from('colaboraciones').insert(fila);
  $('coBtn').disabled = false;
  if (error) { msg('No se ha podido enviar. Inténtalo de nuevo o escríbenos a info@prxtune.com.', false); return; }
  f.reset();
  msg('¡Solicitud enviada! La revisamos y te contactamos lo antes posible.', true);
});

/* ---------- Panel de solicitudes (solo admin) ---------- */
const panel = $('panelOk');
if (!panel || !sb) return;
panel.insertAdjacentHTML('beforeend', `
<div class="arch" id="colabAdmin" hidden><div class="panel">
  <div class="bar2"><h2>Solicitudes de talleres <span id="colabBadge" hidden></span></h2></div>
  <div class="tools">
    <select id="clEstado"><option value="">Todas</option>${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
    <input id="clQ" type="search" placeholder="Buscar taller, ciudad, provincia…" style="max-width:280px">
  </div>
  <div id="clList"><p class="note">Cargando…</p></div>
</div></div>`);

let SOL = [], esAdmin = false;
const fecha = d => new Date(d).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
const lista = a => (a && a.length) ? a.join(', ') : '—';
function pinta() {
  const c = $('clList'); if (!c) return;
  const e = $('clEstado').value, q = $('clQ').value.trim().toLowerCase();
  const L = SOL.filter(s => (!e || s.estado === e) && (!q || [s.taller, s.nombre, s.ciudad, s.provincia, s.email].join(' ').toLowerCase().includes(q)));
  const nuevas = SOL.filter(s => s.estado === 'nueva').length;
  const b = $('colabBadge'); b.hidden = !nuevas; b.textContent = nuevas + (nuevas === 1 ? ' nueva' : ' nuevas');
  c.innerHTML = L.length ? L.map(s => `<div class="ccard" data-id="${s.id}">
    <h3>${esc(s.taller)} <span class="tag ${esc(s.estado)}">${esc(ESTADOS[s.estado] || s.estado)}</span></h3>
    <div class="meta">${esc(s.nombre)} · ${esc([s.ciudad, s.provincia].filter(Boolean).join(', '))} · ${fecha(s.created_at)}</div>
    <details><summary class="note" style="cursor:pointer;margin-top:8px">Ver solicitud completa</summary>
    <dl>
      <dt>Teléfono</dt><dd><a href="tel:${esc(String(s.telefono).replace(/[^\d+]/g, ''))}">${esc(s.telefono)}</a></dd>
      <dt>Email</dt><dd><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></dd>
      <dt>CIF / NIF</dt><dd>${esc(s.cif || '—')}</dd>
      <dt>Web / redes</dt><dd>${esc(s.web || '—')}</dd>
      <dt>Dirección</dt><dd>${esc([s.direccion, s.cp, s.ciudad, s.provincia].filter(Boolean).join(', '))}</dd>
      <dt>Tipo de negocio</dt><dd>${esc(s.tipo)}</dd>
      <dt>Años en el sector</dt><dd>${esc(s.anios)}</dd>
      <dt>Personas</dt><dd>${esc(s.personas ?? '—')}</dd>
      <dt>Reprogramaciones ahora</dt><dd>${esc(s.volumen || '—')}</dd>
      <dt>Instalaciones</dt><dd>${esc(lista(s.instalaciones))}</dd>
      <dt>Vehículos</dt><dd>${esc(lista(s.vehiculos))}</dd>
      <dt>Nivel</dt><dd>${esc(s.nivel)}</dd>
      <dt>Equipos</dt><dd>${esc(lista(s.equipos))}${s.otros_equipos ? ' · ' + esc(s.otros_equipos) : ''}</dd>
      <dt>Experiencia</dt><dd>${esc(s.experiencia)}</dd>
      <dt>Qué busca</dt><dd>${esc(s.busca || '—')}</dd>
      <dt>Nos conoció por</dt><dd>${esc(s.como_conocio || '—')}</dd>
    </dl></details>
    <label class="note" for="clN${s.id}" style="display:block;margin-top:8px">Notas internas</label>
    <textarea id="clN${s.id}" class="clNotas" rows="2" maxlength="2000">${esc(s.notas_admin || '')}</textarea>
    <div class="acc">
      <select class="clSel" aria-label="Estado">${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}"${k === s.estado ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <button type="button" class="btn ghost clSave">Guardar</button>
      <button type="button" class="btn ghost clDist">Crear distribuidor</button>
      <button type="button" class="btn ghost clDel">Borrar</button>
      <span class="note clOk"></span>
    </div></div>`).join('') : '<p class="note">No hay solicitudes.</p>';
}
async function carga() {
  if (!esAdmin) return;
  const { data, error } = await sb.from('colaboraciones').select('*').order('created_at', { ascending: false });
  if (error) { $('clList').innerHTML = '<p class="note">No se han podido cargar las solicitudes.</p>'; return; }
  SOL = data || []; pinta();
}
$('clEstado').addEventListener('change', pinta);
$('clQ').addEventListener('input', pinta);
$('clList').addEventListener('click', async e => {
  const card = e.target.closest('.ccard'); if (!card) return;
  const id = Number(card.dataset.id), s = SOL.find(x => x.id === id); if (!s) return;
  const aviso = t => { card.querySelector('.clOk').textContent = t; };
  if (e.target.classList.contains('clSave')) {
    const { error } = await sb.from('colaboraciones').update({ estado: card.querySelector('.clSel').value, notas_admin: card.querySelector('.clNotas').value.trim() || null }).eq('id', id);
    if (error) { aviso('No se ha podido guardar.'); return; }
    carga();
  } else if (e.target.classList.contains('clDist')) {
    if (!confirm(`¿Crear «${s.taller}» como distribuidor? Se crea oculto; lo activas desde Distribuidores.`)) return;
    const { error } = await sb.from('distribuidores').insert({ nombre: s.taller, ciudad: s.ciudad, provincia: s.provincia, telefono: s.telefono, email: s.email, web: s.web, activo: false });
    if (error) { aviso('No se ha podido crear: ' + error.message); return; }
    await sb.from('colaboraciones').update({ estado: 'aceptado' }).eq('id', id);
    aviso('Creado. Actívalo en Distribuidores.'); setTimeout(() => location.reload(), 1200);
  } else if (e.target.classList.contains('clDel')) {
    if (!confirm(`¿Borrar la solicitud de «${s.taller}»? No se puede deshacer.`)) return;
    const { error } = await sb.from('colaboraciones').delete().eq('id', id);
    if (error) { aviso('No se ha podido borrar.'); return; }
    carga();
  }
});
sb.auth.onAuthStateChange(async (ev, ses) => {
  esAdmin = false;
  if (ses?.user) { const { data } = await sb.from('profiles').select('is_admin').eq('id', ses.user.id).single(); esAdmin = !!data?.is_admin; }
  $('colabAdmin').hidden = !esAdmin;
  if (esAdmin) carga();
});
})();
