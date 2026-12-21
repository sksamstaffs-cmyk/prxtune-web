// PRX Tune · disciplinas con fotos, nuestros coches, cita desde el buscador, "no encuentro mi coche", WhatsApp flotante
(() => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG = window.PRX_CONFIG || {};
const ok = window.supabase && CFG.url && !/PEGAR/.test(CFG.url);
const sb = ok ? window.prxClient : null;
const fotoUrl = p => p ? `${CFG.url}/storage/v1/object/public/fotos/${p.split('/').map(encodeURIComponent).join('/')}` : '';

const css = document.createElement('style');
css.textContent = `
#disciplinas{padding:64px 0}
#disciplinas h2,#garaje h2{font-size:clamp(28px,4vw,40px);margin-bottom:6px}
#disciplinas .sub,#garaje .sub{color:#c8c8c8;margin:0 0 24px}
.dsc{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.dsc article{position:relative;min-height:300px;border:1px solid var(--line);border-radius:6px;overflow:hidden;background:#111;display:flex;align-items:flex-end;isolation:isolate}
.dsc article img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .5s}
.dsc article:hover img{transform:scale(1.05)}
.dsc article::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.92))}
.dsc article.sinfoto{background:repeating-linear-gradient(-45deg,#151515 0 14px,#101010 14px 28px)}
.dsc article.sinfoto .big{position:absolute;top:18px;left:18px;right:18px;font-family:Saira;font-weight:800;font-style:italic;font-size:clamp(34px,4.5vw,54px);line-height:1;color:rgba(230,255,0,.12);text-transform:uppercase;white-space:nowrap;overflow:hidden}
.dsc .txt{padding:18px;border-left:4px solid var(--fl)}
.dsc h3{font-family:Saira;font-style:italic;font-size:28px;margin:0 0 4px;color:var(--fl);text-transform:uppercase}
.dsc p{margin:0;color:#ddd;font-size:15px}
#garaje{padding:64px 0;background:var(--p1);border-top:1px solid var(--line)}
#garaje .fil{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}
#garaje .fil button{background:transparent;color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:6px 14px;min-height:36px;cursor:pointer;font:inherit}
#garaje .fil button[aria-pressed=true]{border-color:var(--fl);color:#000;background:var(--fl)}
.gcars{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.gcar{background:var(--p2);border:1px solid var(--line);border-radius:6px;overflow:hidden}
.gcar .ph{aspect-ratio:16/10;background:#0d0d0d;display:block;width:100%;object-fit:cover}
.gcar .bd{padding:14px}
.gcar h3{margin:0;font-size:19px}
.gcar .tag{display:inline-block;font-size:12px;border:1px solid var(--fl);color:var(--fl);border-radius:12px;padding:1px 9px;margin:6px 0}
.gcar .pw{font-family:Saira;font-weight:700;font-size:22px}.gcar .pw b{color:var(--fl)}
.gcar p{margin:6px 0 0;color:#c8c8c8;font-size:14px}
.citaBox{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
.citaBox .btn{text-decoration:none;line-height:22px;display:inline-block}
.pct{font-family:Saira;font-weight:700;color:var(--fl)}
#noCoche{display:inline-block;margin-top:10px;font-size:14px}
.flot{position:fixed;right:16px;bottom:16px;z-index:40;display:flex;flex-direction:column;gap:10px}
.flot a{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.5);text-decoration:none}
.flot .wa{background:#25d366}.flot .tl{background:var(--fl)}
.flot svg{width:28px;height:28px}
#webAdmin h3{margin:18px 0 8px;font-family:Saira;color:var(--fl)}
#webAdmin .jform{grid-template-columns:repeat(3,minmax(0,1fr))}
#webAdmin textarea{width:100%;background:var(--p2);color:var(--ink);border:1px solid var(--line);border-radius:4px;padding:10px 12px;font:inherit;box-sizing:border-box}
#webAdmin .mini{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:6px;padding:8px;margin-bottom:8px;background:var(--p2)}
#webAdmin .mini img,#webAdmin .mini .noimg{width:96px;height:60px;object-fit:cover;border-radius:4px;background:#0d0d0d;flex:none}
#webAdmin .mini .grow{flex:1;min-width:0}
#webAdmin .mini .grow b{display:block}
#webAdmin .mini button{min-height:36px;padding:6px 12px}
#webAdmin .okmsg{color:var(--fl)}
@media(max-width:700px){#webAdmin .jform{grid-template-columns:minmax(0,1fr)}}`;
document.head.appendChild(css);

/* ---------- Secciones públicas ---------- */
const serv = $('servicios');
if (serv) serv.insertAdjacentHTML('afterend', `
<section id="disciplinas"><div class="wrap">
  <h2>Preparamos para todo</h2>
  <p class="sub">Drag, calle, campo, circuito… Cada coche tiene su uso y lo preparamos para eso.</p>
  <div class="dsc" id="dscGrid"></div>
</div></section>
<section id="garaje" hidden><div class="wrap">
  <h2>Nuestros coches</h2>
  <p class="sub">Algunos de los coches que hemos preparado.</p>
  <div class="fil" id="gFil"></div>
  <div class="gcars" id="gGrid"></div>
</div></section>`);
const nav = document.querySelector('header nav');
if (nav && !nav.querySelector('a[href="#disciplinas"]')) {
  const a = document.createElement('a'); a.href = '#disciplinas'; a.className = 'hide'; a.textContent = 'Disciplinas';
  nav.insertBefore(a, nav.querySelector('a[href="#servicios"]')?.nextSibling || null);
}

const DEF = [
  ['Drag', 'Salidas fuertes con launch control y la potencia donde la necesitas para el cuarto de milla.'],
  ['Street', 'Coches de calle con más empuje y buena respuesta para el día a día.'],
  ['Campo', '4x4 y coches de tierra: par desde abajo y respuesta suave en terreno difícil.'],
  ['Circuito', 'Tandas y track days: potencia que aguanta vuelta tras vuelta.'],
  ['Rally', 'Respuesta inmediata, anti-lag y mapas para tramo.'],
  ['Trabajo', 'Furgonetas, camiones y tractores: más par para cargar y remolcar.']
];
let DISC = [], GAR = [], AJ = {}, filtro = '';
function pintaDisc() {
  const g = $('dscGrid'); if (!g) return;
  const L = DISC.length ? DISC.filter(d => d.activo) : DEF.map(([titulo, texto]) => ({ titulo, texto }));
  g.innerHTML = L.map(d => `<article class="${d.foto ? '' : 'sinfoto'}">
    ${d.foto ? `<img src="${esc(fotoUrl(d.foto))}" alt="${esc(d.titulo)}: coche preparado por PRX Tune" loading="lazy">` : `<span class="big" aria-hidden="true">${esc(d.titulo)}</span>`}
    <div class="txt"><h3>${esc(d.titulo)}</h3><p>${esc(d.texto || '')}</p></div></article>`).join('');
}
function pintaGaraje() {
  const sec = $('garaje'); if (!sec) return;
  const act = GAR.filter(c => c.activo);
  sec.hidden = !act.length;
  const tipos = [...new Set(act.map(c => c.disciplina).filter(Boolean))];
  if (filtro && !tipos.includes(filtro)) filtro = '';
  $('gFil').innerHTML = tipos.length > 1 ? ['', ...tipos].map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="${t === filtro}">${esc(t || 'Todos')}</button>`).join('') : '';
  $('gGrid').innerHTML = act.filter(c => !filtro || c.disciplina === filtro).map(c => `<div class="gcar">
    ${c.foto ? `<img class="ph" src="${esc(fotoUrl(c.foto))}" alt="${esc(c.coche)}" loading="lazy">` : '<div class="ph"></div>'}
    <div class="bd"><h3>${esc(c.coche)}</h3>${c.disciplina ? `<span class="tag">${esc(c.disciplina)}</span>` : ''}
    ${c.cv_final ? `<div class="pw">${c.cv_serie ? `${c.cv_serie} → ` : ''}<b>${c.cv_final} cv</b>${c.nm_final ? ` · ${c.nm_final} Nm` : ''}</div>` : ''}
    ${c.texto ? `<p>${esc(c.texto)}</p>` : ''}</div></div>`).join('');
}
$('gFil')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filtro = b.dataset.t; pintaGaraje(); });
pintaDisc();

/* ---------- Buscador: % de mejora, pedir cita con el coche, "no encuentro mi coche" ---------- */
const val = id => ($(id)?.value || '').trim();
function cocheElegido() { return window.prxChosen || ''; }
function irContacto(coche, msj) {
  for (const [id,value] of [['cCoche',coche],['cMsj',msj]]) {
    const field = $(id);
    if (!field.value.trim() || field.value === field.dataset.suggestion) {
      field.value = value || '';
      field.dataset.suggestion = field.value;
    }
  }
  $('contacto')?.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => $(coche ? 'cNombre' : 'cCoche')?.focus({ preventScroll: true }), 600);
}
const res = $('result');
function extraResultado() {
  if (!res || res.querySelector('.citaBox')) return;
  const head = res.querySelector('.rhead'); if (!head) return;
  const stage = res.querySelector('.tabs button[aria-pressed="true"]')?.textContent || '';
  res.querySelectorAll('.bar').forEach(b => {
    const g = b.querySelector('.gain'), v = b.querySelector('.lbl b');
    if (!g || !v || b.querySelector('.pct')) return;
    const fin = parseInt(v.textContent, 10), mas = parseInt(g.textContent.replace(/[^\d]/g, ''), 10);
    if (fin > mas && mas > 0) g.insertAdjacentHTML('afterend', ` <span class="pct">(+${Math.round(mas / (fin - mas) * 100)}%)</span>`);
  });
  res.insertAdjacentHTML('beforeend', `<div class="citaBox"><button type="button" class="btn" id="citaBtn">Pedir presupuesto</button>${AJ.whatsapp ? '<a class="btn ghost" id="citaWa" target="_blank" rel="noopener">Preguntar por WhatsApp</a>' : ''}</div>`);
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn ghost';
  copy.textContent = 'Copiar ficha';
  copy.id = 'copyFicha';
  res.querySelector('.citaBox').append(copy);
  copy.onclick = async () => {
    const ficha = ['PRX Tune', coche, window.prxSummary, 'https://www.prxtune.com/#proyectos'].join('\n');
    try {
      await navigator.clipboard.writeText(ficha);
      copy.textContent = 'Ficha copiada ✓';
      setTimeout(()=>copy.textContent='Copiar ficha',2200);
    } catch {
      const area = res.querySelector('.copyManual') || document.createElement('textarea');
      area.className='copyManual';
      area.readOnly=true;
      area.setAttribute('aria-label','Ficha para copiar manualmente');
      area.rows=7;
      area.style.width='100%';
      area.value=ficha;
      res.append(area);
      area.focus();
      area.select();
      copy.textContent='Selecciona y copia el texto';
    }
  };
  if (!stage) $('citaBtn').textContent = 'Consultar este motor';
  const coche = cocheElegido();
  $('citaBtn').onclick = () => irContacto(coche, `Quiero ${stage || 'información'} para este coche.`);
  if ($('citaWa')) $('citaWa').href = waLink(`Hola PRX Tune, quiero información de ${stage || 'reprogramación'} para ${coche}.`);
}
if (res) { new MutationObserver(extraResultado).observe(res, { childList: true }); extraResultado(); }
const fin = $('proyectos');
const ancla = fin?.querySelector('#result');
if (ancla && !$('noCoche')) {
  ancla.insertAdjacentHTML('afterend', '<a href="#contacto" id="noCoche">¿No encuentras tu coche? Pregúntanos →</a>');
  $('noCoche').onclick = e => { e.preventDefault(); irContacto(window.prxChosen ? '' : $('quick').value.trim().slice(0,300), 'No encuentro mi coche en el buscador. Marca, modelo, año y motor: '); };
}

/* ---------- Botones flotantes WhatsApp / llamar ---------- */
const soloNum = t => String(t || '').replace(/[^\d]/g, '');
function waLink(txt) { let n = soloNum(AJ.whatsapp); if (n.length === 9) n = '34' + n; return `https://wa.me/${n}?text=${encodeURIComponent(txt)}`; }
const WA_SVG = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>';
const TL_SVG = '<svg viewBox="0 0 24 24" fill="#000" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .6 3.6 1 1 0 0 1-.3 1z"/></svg>';
function pintaFlot() {
  $('flot')?.remove();
  if (!AJ.whatsapp && !AJ.telefono) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="flot" id="flot">
    ${AJ.whatsapp ? `<a class="wa" href="${esc(waLink('Hola PRX Tune, quiero información.'))}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${WA_SVG}</a>` : ''}
    ${AJ.telefono ? `<a class="tl" href="tel:${esc(String(AJ.telefono).replace(/[^\d+]/g, ''))}" aria-label="Llámanos">${TL_SVG}</a>` : ''}</div>`);
}

async function cargaPublico() {
  if (!sb) return;
  const [d, g, a] = await Promise.all([
    sb.from('disciplinas').select('*').order('orden').order('id'),
    sb.from('garaje').select('*').order('orden').order('created_at', { ascending: false }),
    sb.from('ajustes').select('*')
  ]);
  if (!d.error) DISC = d.data || [];
  if (!g.error) GAR = g.data || [];
  if (!a.error) AJ = Object.fromEntries((a.data || []).map(x => [x.clave, x.valor]));
  pintaDisc(); pintaGaraje(); pintaFlot(); pintaAdmin();
  if (res) { res.querySelector('.citaBox')?.remove(); extraResultado(); }
}

/* ---------- Panel admin: fotos, disciplinas, nuestros coches, contacto rápido ---------- */
const panel = $('panelOk');
let esAdmin = false, editD = null, editG = null;
if (panel && sb) panel.insertAdjacentHTML('beforeend', `
<div class="arch" id="webAdmin" hidden><div class="panel">
  <div class="bar2"><h2>Web pública: fotos y contacto</h2></div>
  <h3>Contacto rápido</h3>
  <form id="fAj" class="jform">
    <div><label for="ajWa">WhatsApp</label><input id="ajWa" type="tel" maxlength="20" placeholder="600 000 000"></div>
    <div><label for="ajTel">Teléfono para llamar</label><input id="ajTel" type="tel" maxlength="20" placeholder="600 000 000"></div>
    <div style="display:flex;align-items:end;gap:8px"><button class="btn">Guardar</button><span class="note okmsg" id="ajMsg"></span></div>
  </form>
  <p class="note">Si los dejas vacíos, no salen los botones flotantes.</p>

  <h3>Disciplinas (Preparamos para todo)</h3>
  <div id="dAdmList"></div>
  <form id="fDsc" class="jform">
    <div><label for="dsTit">Título</label><input id="dsTit" required maxlength="30" placeholder="Drag"></div>
    <div><label for="dsOrden">Orden</label><input id="dsOrden" type="number" value="0"></div>
    <div><label for="dsAct">Visible</label><select id="dsAct"><option value="1">Sí</option><option value="0">No</option></select></div>
    <div class="full"><label for="dsTxt">Texto</label><textarea id="dsTxt" rows="2" maxlength="300"></textarea></div>
    <div class="full"><label for="dsFoto">Foto (opcional)</label><input id="dsFoto" type="file" accept="image/*"></div>
    <div class="full" style="display:flex;gap:8px;align-items:center"><button class="btn" id="dsBtn">Añadir disciplina</button><button type="button" class="btn ghost" id="dsCancel" hidden>Cancelar</button><span class="note okmsg" id="dsMsg"></span></div>
  </form>

  <h3>Nuestros coches</h3>
  <div id="gAdmList"></div>
  <form id="fGar" class="jform">
    <div><label for="gaCoche">Coche</label><input id="gaCoche" required maxlength="80" placeholder="Golf GTI Mk7 2.0 TSI"></div>
    <div><label for="gaDisc">Disciplina</label><input id="gaDisc" maxlength="30" list="gaDiscs" placeholder="Drag"></div>
    <div><label for="gaOrden">Orden</label><input id="gaOrden" type="number" value="0"></div>
    <div><label for="gaCvS">CV de serie</label><input id="gaCvS" type="number" min="1" max="3000"></div>
    <div><label for="gaCvF">CV finales</label><input id="gaCvF" type="number" min="1" max="3000"></div>
    <div><label for="gaNm">Nm finales</label><input id="gaNm" type="number" min="1" max="5000"></div>
    <div class="full"><label for="gaTxt">Qué se le ha hecho</label><textarea id="gaTxt" rows="2" maxlength="400" placeholder="Turbo híbrido, inyectores, launch control…"></textarea></div>
    <div><label for="gaFoto">Foto</label><input id="gaFoto" type="file" accept="image/*"></div>
    <div><label for="gaAct">Visible</label><select id="gaAct"><option value="1">Sí</option><option value="0">No</option></select></div>
    <div class="full" style="display:flex;gap:8px;align-items:center"><button class="btn" id="gaBtn">Añadir coche</button><button type="button" class="btn ghost" id="gaCancel" hidden>Cancelar</button><span class="note okmsg" id="gaMsg"></span></div>
  </form>
  <datalist id="gaDiscs"></datalist>
</div></div>`);

// Reduce la foto en el navegador (máx. 1600 px, JPEG) antes de subirla
async function subeFoto(file, carpeta) {
  if (!file) return null;
  if (!/^image\//.test(file.type)) throw new Error('El archivo no es una imagen.');
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
  const path = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await sb.storage.from('fotos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  return path;
}
const borraFoto = p => p ? sb.storage.from('fotos').remove([p]) : null;
const n = id => { const v = parseInt(val(id), 10); return Number.isFinite(v) ? v : null; };
const mini = (foto, titulo, sub, tipo, id, activo) => `<div class="mini">${foto ? `<img src="${esc(fotoUrl(foto))}" alt="">` : '<div class="noimg"></div>'}
  <div class="grow"><b>${esc(titulo)}${activo ? '' : ' <span class="note">(oculto)</span>'}</b><span class="note">${esc(sub || '')}</span></div>
  <button type="button" class="btn ghost" data-ed="${tipo}" data-id="${id}">Editar</button><button type="button" class="btn ghost" data-del="${tipo}" data-id="${id}">Borrar</button></div>`;
function pintaAdmin() {
  if (!$('webAdmin')) return;
  $('webAdmin').hidden = !esAdmin;
  if (!esAdmin) return;
  if (document.activeElement?.closest?.('#fAj') == null) { $('ajWa').value = AJ.whatsapp || ''; $('ajTel').value = AJ.telefono || ''; }
  $('dAdmList').innerHTML = DISC.map(d => mini(d.foto, d.titulo, d.texto, 'd', d.id, d.activo)).join('') || '<p class="note">Sin disciplinas.</p>';
  $('gAdmList').innerHTML = GAR.map(c => mini(c.foto, c.coche, [c.disciplina, c.cv_final ? c.cv_final + ' cv' : ''].filter(Boolean).join(' · '), 'g', c.id, c.activo)).join('') || '<p class="note">Todavía no has subido coches.</p>';
  $('gaDiscs').innerHTML = DISC.map(d => `<option value="${esc(d.titulo)}">`).join('');
}
function limpiaD() { editD = null; $('fDsc').reset(); $('dsBtn').textContent = 'Añadir disciplina'; $('dsCancel').hidden = true; }
function limpiaG() { editG = null; $('fGar').reset(); $('gaBtn').textContent = 'Añadir coche'; $('gaCancel').hidden = true; }
if ($('webAdmin')) {
  $('dsCancel').onclick = limpiaD; $('gaCancel').onclick = limpiaG;
  $('webAdmin').addEventListener('click', async e => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.ed === 'd') { const d = DISC.find(x => x.id === id); editD = d; $('dsTit').value = d.titulo; $('dsTxt').value = d.texto || ''; $('dsOrden').value = d.orden; $('dsAct').value = d.activo ? '1' : '0'; $('dsBtn').textContent = 'Guardar cambios'; $('dsCancel').hidden = false; $('fDsc').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (b.dataset.ed === 'g') { const c = GAR.find(x => x.id === id); editG = c; $('gaCoche').value = c.coche; $('gaDisc').value = c.disciplina || ''; $('gaOrden').value = c.orden; $('gaCvS').value = c.cv_serie || ''; $('gaCvF').value = c.cv_final || ''; $('gaNm').value = c.nm_final || ''; $('gaTxt').value = c.texto || ''; $('gaAct').value = c.activo ? '1' : '0'; $('gaBtn').textContent = 'Guardar cambios'; $('gaCancel').hidden = false; $('fGar').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (b.dataset.del) {
      const t = b.dataset.del === 'd' ? 'disciplinas' : 'garaje', L = b.dataset.del === 'd' ? DISC : GAR, x = L.find(y => y.id === id);
      if (!confirm(`¿Borrar «${x.titulo || x.coche}»? No se puede deshacer.`)) return;
      const { error } = await sb.from(t).delete().eq('id', id);
      if (error) { alert('No se ha podido borrar: ' + error.message); return; }
      await borraFoto(x.foto); cargaPublico();
    }
  });
  $('fAj').addEventListener('submit', async e => {
    e.preventDefault();
    const filas = [{ clave: 'whatsapp', valor: val('ajWa') }, { clave: 'telefono', valor: val('ajTel') }];
    const { error } = await sb.from('ajustes').upsert(filas);
    $('ajMsg').textContent = error ? 'No se ha podido guardar.' : 'Guardado.'; setTimeout(() => $('ajMsg').textContent = '', 3000);
    cargaPublico();
  });
  $('fDsc').addEventListener('submit', async e => {
    e.preventDefault(); $('dsBtn').disabled = true; $('dsMsg').textContent = 'Guardando…';
    try {
      const nueva = await subeFoto($('dsFoto').files[0], 'disciplinas');
      const fila = { titulo: val('dsTit'), texto: val('dsTxt') || null, orden: n('dsOrden') ?? 0, activo: $('dsAct').value === '1' };
      if (nueva) fila.foto = nueva;
      const { error } = editD ? await sb.from('disciplinas').update(fila).eq('id', editD.id) : await sb.from('disciplinas').insert(fila);
      if (error) { if (nueva) await borraFoto(nueva); throw error; }
      if (nueva && editD?.foto) await borraFoto(editD.foto);
      limpiaD(); $('dsMsg').textContent = 'Guardado.'; cargaPublico();
    } catch (err) { $('dsMsg').textContent = 'No se ha podido guardar: ' + err.message; }
    $('dsBtn').disabled = false;
  });
  $('fGar').addEventListener('submit', async e => {
    e.preventDefault(); $('gaBtn').disabled = true; $('gaMsg').textContent = 'Guardando…';
    try {
      const nueva = await subeFoto($('gaFoto').files[0], 'garaje');
      const fila = { coche: val('gaCoche'), disciplina: val('gaDisc') || null, orden: n('gaOrden') ?? 0, cv_serie: n('gaCvS'), cv_final: n('gaCvF'), nm_final: n('gaNm'), texto: val('gaTxt') || null, activo: $('gaAct').value === '1' };
      if (nueva) fila.foto = nueva;
      const { error } = editG ? await sb.from('garaje').update(fila).eq('id', editG.id) : await sb.from('garaje').insert(fila);
      if (error) { if (nueva) await borraFoto(nueva); throw error; }
      if (nueva && editG?.foto) await borraFoto(editG.foto);
      limpiaG(); $('gaMsg').textContent = 'Guardado.'; cargaPublico();
    } catch (err) { $('gaMsg').textContent = 'No se ha podido guardar: ' + err.message; }
    $('gaBtn').disabled = false;
  });
}

if (sb) {
  cargaPublico();
  document.addEventListener('prx-profile', event => {
  esAdmin = event.detail;
    pintaAdmin();
  });
}
})();
